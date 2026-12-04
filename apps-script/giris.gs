/**
 * 5. Öğrenci Günleri — kongre günü giriş (check-in) servisi (Google Apps Script, ücretsiz).
 *
 * Kongre kayıt tablosundaki "Kayıtlar" sayfasını okur; görevli "Giriş yaptı" dediğinde aynı sayfadaki
 * "Giriş" sütununa saati yazar. Sayfa: https://ogrencigunleri.github.io/giris/ (public/giris/index.html).
 * Kayıt formunun projesinden (kayit.gs) ayrı, topluluk hesabında bağımsız bir projedir.
 *
 * Erişim: giriş anahtarı (Proje ayarları → Komut dosyası özellikleri → ANAHTAR). Görevliler linki
 * .../giris/#k=<anahtar> biçiminde açar; anahtar depoya hiç yazılmaz.
 * Kurulum: kurulum() bir kez çalıştırılır ("Giriş" sütununu ekler, anahtarı üretir, linki günlüğe yazar).
 * Dağıt → Yeni dağıtım → Web uygulaması: Ben olarak çalıştır, Herkes erişebilir.
 * Etkinlikten sonra dağıtımı arşivleyin.
 */

const AYAR = {
  tablo: '1iwJSHCHFe835ke8XkCyQJdo1S8k7wKfatQ2_LsPerio',
  sayfa: 'Kayıtlar',
  giris: 'Giriş',
};

function doGet() {
  return cevap({ ok: true, mesaj: 'Giriş servisi çalışıyor.' });
}

/** Gövde JSON (text/plain): { anahtar, islem: "liste" | "giris" | "geriAl", no } */
function doPost(e) {
  let v;
  try {
    v = JSON.parse(e.postData.contents);
  } catch (_) {
    return cevap({ ok: false, hata: 'Geçersiz istek.' });
  }
  const anahtar = PropertiesService.getScriptProperties().getProperty('ANAHTAR');
  if (!anahtar || String(v.anahtar || '') !== anahtar) {
    Utilities.sleep(800);
    return cevap({ ok: false, yetki: true, hata: 'Giriş kodu geçersiz.' });
  }
  try {
    if (v.islem === 'liste') return cevap({ ok: true, kayitlar: liste_() });
    if (v.islem === 'giris' || v.islem === 'geriAl') return cevap(isaretle_(String(v.no || '').trim(), v.islem === 'giris'));
    return cevap({ ok: false, hata: 'Bilinmeyen işlem.' });
  } catch (err) {
    console.error(err);
    return cevap({ ok: false, hata: 'Bir sorun oldu, tekrar dene.' });
  }
}

/** [kayıt no, ad soyad, üniversite, sınıf, durum, giriş zamanı (ISO) ya da ""]; telefon/e-posta dönmez */
function liste_() {
  const s = sayfa_();
  const c = sutunlar_(s);
  const n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s
    .getRange(2, 1, n, s.getLastColumn())
    .getValues()
    .filter((r) => String(r[c.no]).trim())
    .map((r) => [
      String(r[c.no]).trim(),
      String(r[c.ad]).trim(),
      c.uni >= 0 ? String(r[c.uni]).trim() : '',
      c.sinif >= 0 ? String(r[c.sinif]).trim() : '',
      c.durum >= 0 ? String(r[c.durum]).trim() : '',
      zaman_(r[c.giris]),
    ]);
}

/** Aynı anda basan iki görevli aynı satırı bozmasın diye kilitli yazar */
function isaretle_(no, giris) {
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(15000)) return { ok: false, hata: 'Yoğunluk var, tekrar dene.' };
  try {
    const s = sayfa_();
    const c = sutunlar_(s);
    const n = s.getLastRow() - 1;
    const nolar = n > 0 ? s.getRange(2, c.no + 1, n, 1).getValues().map((r) => String(r[0]).trim()) : [];
    const i = nolar.indexOf(no);
    if (!no || i < 0) return { ok: false, hata: 'Kayıt bulunamadı.' };
    const hucre = s.getRange(i + 2, c.giris + 1);
    const mevcut = hucre.getValue();
    if (giris) {
      if (mevcut !== '' && mevcut !== null) return { ok: true, zaten: true, no: no, giris: zaman_(mevcut) };
      const t = new Date();
      hucre.setValue(t);
      SpreadsheetApp.flush();
      return { ok: true, no: no, giris: t.toISOString() };
    }
    hucre.clearContent();
    SpreadsheetApp.flush();
    return { ok: true, no: no, giris: '' };
  } finally {
    kilit.releaseLock();
  }
}

/** Bir kez editörden çalıştırın: "Giriş" sütununu ekler, anahtarı üretir, linki günlüğe yazar. */
function kurulum() {
  const s = sayfa_();
  const basliklar = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map((x) => String(x).trim());
  if (basliklar.indexOf(AYAR.giris) < 0) {
    const sutun = s.getLastColumn() + 1;
    s.getRange(1, sutun).setValue(AYAR.giris).setFontWeight('bold');
    s.getRange(2, sutun, s.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  }
  const ozellik = PropertiesService.getScriptProperties();
  let anahtar = ozellik.getProperty('ANAHTAR');
  if (!anahtar) {
    anahtar = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    ozellik.setProperty('ANAHTAR', anahtar);
  }
  console.log('Giriş linki: https://ogrencigunleri.github.io/giris/#k=' + anahtar);
}

function sayfa_() {
  const s = SpreadsheetApp.openById(AYAR.tablo).getSheetByName(AYAR.sayfa);
  if (!s) throw new Error('Sayfa yok: ' + AYAR.sayfa);
  return s;
}

function sutunlar_(s) {
  const b = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map((x) => String(x).trim());
  const c = {
    no: b.indexOf('Kayıt No'),
    ad: b.indexOf('Ad Soyad'),
    uni: b.indexOf('Üniversite'),
    sinif: b.indexOf('Sınıf'),
    durum: b.indexOf('Durum'),
    giris: b.indexOf(AYAR.giris),
  };
  if (c.no < 0 || c.ad < 0 || c.giris < 0) throw new Error('Sütun bulunamadı (kurulum çalıştırıldı mı?)');
  return c;
}

function zaman_(x) {
  if (x instanceof Date) return x.toISOString();
  return x === '' || x === null ? '' : String(x);
}

function cevap(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
