/**
 * 5. Öğrenci Günleri — kayıt formu arka ucu (Google Apps Script, ücretsiz).
 *
 * Sitedeki form buraya gönderir; dekont Drive'daki klasöre kaydedilir, kayıt e-tabloya satır olarak eklenir.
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
    const no = AYAR.onEk + String(sayfa.getLastRow()).padStart(4, '0'); // 1. satır başlık
    const dekont = klasorAl().createFile(Utilities.newBlob(bayt, dosya.type, no + ' ' + k.ad + '.' + uzanti));
    // Telefon metin olarak yazılsın: yoksa e-tablo sayıya çevirip baştaki 0'ı siler
    sayfa.appendRow(
      [no, new Date(), k.ad, k.uni, k.sinif, "'" + k.tel, k.eposta, dekont.getUrl(), 'Evet', 'Kontrol bekliyor', ''].map(hucre),
    );
    return cevap({ ok: true, no: no });
  } catch (err) {
    console.error(err);
    return cevap({ ok: false, hata: 'Kayıt sırasında bir sorun oldu, lütfen tekrar dene.' });
  } finally {
    kilit.releaseLock();
  }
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
