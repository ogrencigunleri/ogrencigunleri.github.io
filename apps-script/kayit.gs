/**
 * 5. Öğrenci Günleri — kayıt formu arka ucu (Google Apps Script, ücretsiz).
 *
 * Sitedeki form buraya gönderir; dekont Drive'daki klasöre kaydedilir, kayıt e-tabloya satır olarak eklenir.
 * Ekip dekontu kontrol edince "Durum" sütununu değiştirir; katılımcı sitedeki "Kaydını sorgula" ile
 * (kayıt no + telefon) yalnızca bu durumu görür.
 * Kurulum ve güncelleme adımları: docs/KAYIT-KURULUM.md
 *
 * Bu dosyayı e-tabloya bağlı Apps Script projesine (Uzantılar → Apps Script) yapıştırın.
 * Kodu değiştirince: Dağıt → Dağıtımları yönet → Düzenle (kalem) → Sürüm: Yeni sürüm → Dağıt
 * (adres aynı kalır).
 */

const AYAR = {
  sayfa: 'Kayıtlar',
  klasor: '5. Öğrenci Günleri — Dekontlar',
  onEk: 'ÖG5-',
  maxBayt: 10 * 1024 * 1024,
  turler: {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/heic': 'heic',
    'image/heif': 'heif',
  },
  siniflar: ['1', '2', '3', '4', '5'],
  kapanis: new Date('2026-12-03T23:59:59+03:00'), // son kayıt (sitedeki kayit.json > closesAt ile aynı)
  // "Durum" sütunundaki seçenekler → sitede gösterilen sonuç (kayit.json > lookup.results)
  durumlar: {
    'Kontrol bekliyor': 'bekliyor',
    'Onaylandı': 'onaylandi',
    'Sorunlu': 'sorunlu',
    'İade edildi': 'iade',
  },
  renkler: {
    'Kontrol bekliyor': '#fff2c7',
    'Onaylandı': '#cfeedd',
    'Sorunlu': '#f8d3cf',
    'İade edildi': '#e3e6ea',
  },
  sorguSiniri: 10, // aynı kayıt no için 10 dakikada en fazla bu kadar sorgu
};

const BASLIKLAR = [
  'Kayıt No',
  'Tarih',
  'Ad Soyad',
  'Üniversite',
  'Sınıf',
  'Telefon',
  'E-posta',
  'Dekont',
  'KVKK onayı',
  'Durum',
  'Not',
];
const SUTUN = (ad) => BASLIKLAR.indexOf(ad);

/** Tarayıcıda adres açılınca servisin çalıştığını gösterir. */
function doGet() {
  return cevap({ ok: true, mesaj: 'Kayıt servisi çalışıyor.' });
}

/** Sitedeki formdan gelen kayıt. Gövde JSON (text/plain olarak gönderilir). */
function doPost(e) {
  let veri;
  try {
    veri = JSON.parse(e.postData.contents);
  } catch (_) {
    return cevap({ ok: false, hata: 'Geçersiz istek.' });
  }
  if (veri.islem === 'sorgu') return sorgula(veri);
  // Bal küpü alanı: insanlar görmez, botlar doldurur
  if (veri.website) return cevap({ ok: true, no: '' });
  if (new Date() > AYAR.kapanis) return cevap({ ok: false, hata: 'Kayıtlar kapandı.' });

  const k = {
    ad: temiz(veri.name, 80),
    uni: temiz(veri.university, 120),
    sinif: String(veri.grade || ''),
    tel: temiz(veri.phone, 20),
    eposta: temiz(veri.email, 120),
  };
  const dosya = veri.file || {};
  const uzanti = AYAR.turler[dosya.type];

  const hatali = [];
  if (k.ad.length < 3) hatali.push('Ad Soyad');
  if (k.uni.length < 2) hatali.push('Üniversite');
  if (AYAR.siniflar.indexOf(k.sinif) < 0) hatali.push('Sınıf');
  if (!/^\+?[0-9 ()-]{10,20}$/.test(k.tel)) hatali.push('Telefon');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k.eposta)) hatali.push('E-posta');
  if (veri.consent !== true) hatali.push('KVKK onayı');
  if (!uzanti || !dosya.data) hatali.push('Dekont');
  if (hatali.length) return cevap({ ok: false, hata: 'Eksik ya da hatalı: ' + hatali.join(', ') });

  const bayt = Utilities.base64Decode(dosya.data);
  if (bayt.length > AYAR.maxBayt) return cevap({ ok: false, hata: "Dekont 10 MB'tan büyük olamaz." });

  // Aynı anda gelen kayıtlar sırayla numaralansın
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(30000)) return cevap({ ok: false, hata: 'Yoğunluk var, lütfen birkaç saniye sonra tekrar dene.' });
  try {
    const sayfa = sayfaAl();
    // Numara = en büyük kayıt no + 1 (satır silinse de numara tekrarlanmaz). Aynı telefon ya da
    // e-postayla önceki kayıt varsa "Not" sütununa yazılır; ekip karar verir.
    let enBuyuk = 0;
    const tekrar = [];
    const tel = telRakam(k.tel);
    for (const r of kayitlar(sayfa)) {
      const n = parseInt(String(r[0]).replace(AYAR.onEk, ''), 10);
      if (n > enBuyuk) enBuyuk = n;
      if (telRakam(r[SUTUN('Telefon')]) === tel || String(r[SUTUN('E-posta')]).toLowerCase() === k.eposta.toLowerCase())
        tekrar.push(r[0]);
    }
    const no = AYAR.onEk + String(enBuyuk + 1).padStart(4, '0');
    const not = tekrar.length ? 'Aynı telefon/e-posta ile önceki kayıt: ' + tekrar.join(', ') : '';
    const dekont = klasorAl().createFile(Utilities.newBlob(bayt, dosya.type, no + ' ' + k.ad + '.' + uzanti));
    // Telefon metin olarak yazılsın: yoksa e-tablo sayıya çevirip baştaki 0'ı siler
    sayfa.appendRow(
      [no, new Date(), k.ad, k.uni, k.sinif, "'" + k.tel, k.eposta, dekont.getUrl(), 'Evet', 'Kontrol bekliyor', not].map(hucre),
    );
    return cevap({ ok: true, no: no });
  } catch (err) {
    console.error(err);
    return cevap({ ok: false, hata: 'Kayıt sırasında bir sorun oldu, lütfen tekrar dene.' });
  } finally {
    kilit.releaseLock();
  }
}

/**
 * "Kaydını sorgula": kayıt no + telefon eşleşirse yalnızca durum kodu döner (ad, e-posta vb. dönmez).
 * Bulunamazsa numara mı telefon mu yanlış söylenmez.
 */
function sorgula(veri) {
  const m = String(veri.no || '').match(/(\d{1,4})\s*$/);
  const tel = telRakam(veri.phone);
  if (!m || tel.length < 10) return cevap({ ok: false, hata: 'Kayıt numaranı ve telefonunu yaz.' });
  const no = AYAR.onEk + m[1].padStart(4, '0');

  // Aynı numara için çok deneme: başkasının telefonunu tahmin etmeyi zorlaştırır
  const onbellek = CacheService.getScriptCache();
  const anahtar = 'sorgu-' + m[1].padStart(4, '0');
  const deneme = Number(onbellek.get(anahtar) || 0);
  if (deneme >= AYAR.sorguSiniri) return cevap({ ok: false, hata: 'Çok fazla deneme yapıldı. 10 dakika sonra tekrar dene.' });
  onbellek.put(anahtar, String(deneme + 1), 600);

  for (const r of kayitlar(sayfaAl())) {
    if (String(r[0]) === no && telRakam(r[SUTUN('Telefon')]) === tel)
      return cevap({ ok: true, durum: AYAR.durumlar[String(r[SUTUN('Durum')]).trim()] || 'bekliyor' });
  }
  return cevap({ ok: false, bulunamadi: true });
}

/** Onay sistemi için bir kez editörden çalıştırın: "Durum" sütununa açılır liste ve renkler ekler. */
function onayKurulumu() {
  const sayfa = sayfaAl();
  const alan = sayfa.getRange(2, SUTUN('Durum') + 1, sayfa.getMaxRows() - 1, 1);
  const secenekler = Object.keys(AYAR.durumlar);
  alan.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(secenekler, true).setAllowInvalid(false).build());
  sayfa.setConditionalFormatRules(
    secenekler.map((d) =>
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(d).setBackground(AYAR.renkler[d]).setRanges([alan]).build(),
    ),
  );
  console.log('Durum sütunu hazır: ' + secenekler.join(' / '));
}

/** Kurulumda bir kez editörden çalıştırın: izinleri ister, sayfayı ve klasörü oluşturur. */
function kurulumTesti() {
  const sayfa = sayfaAl();
  const klasor = klasorAl();
  console.log('Sayfa: ' + sayfa.getName() + ' | Klasör: ' + klasor.getName() + ' (' + klasor.getUrl() + ')');
}

function sayfaAl() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sayfa = ss.getSheetByName(AYAR.sayfa);
  if (!sayfa) {
    sayfa = ss.insertSheet(AYAR.sayfa);
    sayfa.appendRow(BASLIKLAR);
    sayfa.getRange(1, 1, 1, BASLIKLAR.length).setFontWeight('bold');
    sayfa.setFrozenRows(1);
  }
  return sayfa;
}

/** Başlık hariç tüm kayıt satırları (değerler). */
function kayitlar(sayfa) {
  const n = sayfa.getLastRow() - 1;
  return n > 0 ? sayfa.getRange(2, 1, n, BASLIKLAR.length).getValues() : [];
}

/** Telefonun son 10 rakamı: "+90 532…", "0532…" ve "532…" aynı sayılır. */
function telRakam(v) {
  return String(v == null ? '' : v).replace(/\D/g, '').slice(-10);
}

function klasorAl() {
  const ozellik = PropertiesService.getScriptProperties();
  const id = ozellik.getProperty('KLASOR_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (_) {
      /* klasör silinmiş: yeniden oluştur */
    }
  }
  const klasor = DriveApp.createFolder(AYAR.klasor);
  ozellik.setProperty('KLASOR_ID', klasor.getId());
  return klasor;
}

function temiz(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

// "=", "+", "-", "@" ile başlayan değer e-tabloda formül sanılmasın (formül enjeksiyonu)
function hucre(v) {
  return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
}

function cevap(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
