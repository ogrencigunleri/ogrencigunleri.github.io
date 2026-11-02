# Kayıt formu kurulumu (Google E-Tablolar + Apps Script, ücretsiz)

Sitedeki kayıt formu, topluluğun Google hesabındaki bir e-tabloya yazar. Dekontlar aynı hesabın
Drive'ında bir klasöre kaydedilir. Katılımcılardan Google girişi istenmez.

Bu adımları **topluluğun Google hesabıyla** (kayıtları ve dekontları kimin görmesi gerekiyorsa onun
hesabıyla) bir kez yap. Süre: ~10 dakika.

## 1. E-tabloyu oluştur

1. https://sheets.google.com → **Boş e-tablo**.
2. Sol üstteki adı **5. Öğrenci Günleri Kayıtlar** yap.
3. **Dosya → Ayarlar → Saat dilimi: (GMT+03:00) İstanbul → Ayarları kaydet.**

## 2. Kodu ekle

1. E-tabloda **Uzantılar → Apps Script**.
2. Açılan sayfada `Kod.gs` içindeki her şeyi sil.
3. Projedeki `apps-script/kayit.gs` dosyasının içeriğinin tamamını yapıştır.
4. Sol üstte proje adını **Öğrenci Günleri Kayıt** yap, **Kaydet** (disket simgesi ya da Ctrl+S).

## 3. İzinleri ver ve test et

1. Üstteki fonksiyon listesinde **kurulumTesti** seçili olsun → **Çalıştır**.
2. "Yetkilendirme gerekli" → **İzinleri incele** → topluluk hesabını seç.
3. "Google bu uygulamayı doğrulamadı" uyarısı çıkar (kod senin; normal) →
   **Gelişmiş → Öğrenci Günleri Kayıt (güvenli değil) sayfasına git → İzin ver**.
4. Altta "Yürütme tamamlandı" görünmeli. E-tabloda **Kayıtlar** sayfası, Drive'da
   **5. Öğrenci Günleri — Dekontlar** klasörü oluşmuş olmalı.

## 4. Web uygulaması olarak yayınla

1. Sağ üstte **Dağıt → Yeni dağıtım**.
2. "Tür seçin" yanındaki dişli → **Web uygulaması**.
3. Açıklama: `Kayıt v1` · **Şu kullanıcı olarak yürüt: Ben** · **Erişimi olan kişiler: Herkes**.
4. **Dağıt** → çıkan **Web uygulaması URL'sini** kopyala
   (`https://script.google.com/macros/s/…/exec` şeklinde).
5. Bu adresi ve **kayıt ücretini** Claude'a gönder. Form ancak ikisi gelince canlıda açılır.

Kontrol: adresi tarayıcıda açınca `{"ok":true,"mesaj":"Kayıt servisi çalışıyor."}` görünmeli.

## Kayıtları takip etme

- Her kayıt bir satır: **Kayıt No** (ÖG5-0001…), tarih, ad soyad, üniversite, sınıf, telefon,
  e-posta, **Dekont** linki, KVKK onayı, **Durum**, Not.
- Dekontu kontrol edince **Durum** hücresinden seç (açılır liste, renkli): `Kontrol bekliyor` (yeni kayıt) ·
  `Onaylandı` · `Sorunlu` · `İade edildi`. Açıklamayı **Not**'a yaz. Liste ve renkler `onayKurulumu`
  işleviyle eklendi (editörde bir kez çalıştırılır; sayfa yeniden oluşturulursa tekrar çalıştır).
- Katılımcı sitedeki **Kaydını sorgula** kartına kayıt no + formdaki telefonu yazınca yalnızca bu durumu
  görür (Onaylandı / İnceleniyor / Sorun var → Instagram'a yaz / İade). Ad, e-posta vb. gösterilmez;
  aynı numara için 10 dakikada en fazla 10 deneme. Durum seçenekleri değişirse `AYAR.durumlar` ile
  `kayit.json > lookup.results` birlikte güncellenmeli.
- Aynı telefon ya da e-postayla ikinci kayıt gelirse **Not** sütununa "Aynı telefon/e-posta ile önceki
  kayıt: ÖG5-…" yazılır; hangisinin geçerli olduğuna ekip karar verir.
- **Satır silme**, durumu değiştir (`İade edildi` / `Sorunlu`). Kayıt no en büyük numara + 1 olduğu için
  silmek numarayı bozmaz, ama silinen kişinin sorgusu "bulunamadı" der.
- Yaka kartları ve karşılama listesi bu sayfadan hazırlanır.
- E-tabloyu yalnızca organizasyon ekibiyle **kişi adıyla** paylaş. Dekont klasörünü
  "Bağlantıya sahip herkes" olarak **paylaşma** (kişisel veri ve banka bilgisi içerir).

## Kod değişirse

Apps Script'te kodu güncelle → **Dağıt → Dağıtımları yönet → Düzenle (kalem) → Sürüm: Yeni sürüm → Dağıt**.
Adres aynı kalır; sitede değişiklik gerekmez.

## Sınırlar

Ücretsiz Google hesabı bu ölçekte rahat yeter. Dekont en fazla 10 MB; telefondan çekilen büyük
fotoğraflar sitede gönderilmeden önce küçültülür.
