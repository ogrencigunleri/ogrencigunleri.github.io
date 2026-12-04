# Durum

_Son güncelleme: 2026-12-04 (6. oturum)_

## Yapıldı

### 6. oturum (3–4 Aralık) — Elle kayıtlar, workshop mailleri, kongre günü giriş sistemi

- Kongre tablosuna kullanıcı listesiyle 23 kişi elle eklendi (ÖG5-0099–0121; Durum Onaylandı, Not "Elle eklendi",
  dekont/KVKK boş). Toplam 121 kayıt. Workshop tablosunda iki ".con" adresi düzeltildi (kongre tablosunda
  aynı iki adresi kullanıcı düzeltecek).
- **Giriş (check-in) sistemi**: `public/giris/` telefon sayfası (ad ya da kayıt no ile anlık arama, Türkçe harf
  duyarsız; "Girişi kaydet" / "Geri al"; onaylı olmayan kayıtta kırmızı uyarı + iki dokunuş; 30 sn'de bir yenileme)
  + `apps-script/giris.gs` (topluluk hesabında "Öğrenci Günleri Giriş", web uygulaması Ben/Herkes, anahtar
  Script Properties > ANAHTAR). Kongre tablosuna "Giriş" sütunu (L) eklendi. Telefon/e-posta servisten dönmez.
  Etkinlikten sonra dağıtım arşivlenmeli.

### 5. oturum (28–30 Kasım) — Workshop başvuru sayfası ve ana sitede duyuru

- **1 Aralık**: Isıtılmış Kompozit (W2) ve Dijital Ölçü (W4) 2., 3., 4. ve 5. sınıflara açıldı (kullanıcı isteği).
  Workshop Apps Script'te genel liste `SINIFLAR = ['2','3','4','5']` ve hata metni güncellendi, **sürüm 3**
  dağıtıldı; tabloda "Workshoplar" > Sınıflar W2/W4 = "2, 3, 4, 5". Canlı servis W2/W4 için `["2","3","4","5"]`
  döndürüyor. Başvuru sayfasına 2. sınıf seçeneği (telefonda 2×2), etiket metni "2., 3., 4. ve 5. sınıf"
  biçiminde; ana sitede çip "2., 3., 4. ve 5. sınıflar". Workshop projesi: script.google.com'da
  "Workshop Başvuru" (workshop hesabı); `Claude outputs/workshop.gs` yayındaki koddan eski.
- 30 Kasım: kullanıcının istediği 10 kişi (ÖG5-0001, 0035, 0036, 0039, 0040, 0041, 0042, 0045, 0046, 0047)
  "Başvurular" sayfasının en üstüne elle eklendi, bilgileri kongre tablosundan dolduruldu, satırlar sarı.
  Başvurular açıldıktan sonra elle ekleme sarı bloğun içine yeni satır açılarak yapılmalı (sona yazılırsa
  formdan gelen başvuruyla çakışabilir).

- Kullanıcının hazırladığı `public/workshop/index.html` (4 Aralık workshop başvurusu, ayrı Apps Script
  + workshop hesabındaki tablo) ve KVKK/onay metnine workshop maddesi commit edildi (28 Kasım); 30 Kasım'da
  3. sınıf seçeneği ve sınıfa göre süzme (W5 "Laminate Veneerlerde Klinik İş Akışı" yalnız 3. sınıf).
  Canlı servis `siniflar` alanını döndürüyor. `Claude outputs/` klasörü (workshop.gs kopyası vb.) git dışı
  bırakıldı; oradaki workshop.gs yayındakinden eski (SINIFLAR yalnız 4–5).
- Ana siteye **Workshop** bölümü (`workshop.json`, Program'dan sonra, menüde): kullanıcının metni sitenin
  "sen" diliyle: "Workshop başvuruları 30 Kasım 19.00'da açılıyor." + "Kontenjanlar sınırlı; katılım hakkı
  başvuru sırasına göre belirlenecek." + çipler (3., 4. ve 5. sınıflar · Kongre kaydı onaylanmış olanlar ·
  Kişi başı 1 workshop; workshop sayfasındaki bilgiler) + "Başvurunu bu bağlantıdan yapabilirsin:" düğmesi
  (`workshop/`). Saat 19.00'da metin kendiliğinden "Workshop başvuruları açık!" olur, 3 Aralık 23.59'dan
  sonra "kapandı" ve düğme gizlenir (sayfa açıkken de geçiyor; `?simdi=` ile denendi). Kontenjan sayısı
  ana sitede yok.
- Menüye 7. link girince 860–1023 px'te "Kayıt Ol" sıkışıyordu: o aralıkta link boşlukları daraltıldı,
  düğme küçülmez.

### 4. oturum (28 Kasım) — Ücret 250 TL, öğle yemeği yerine soğuk sandviç

- Kullanıcıdan: kayıt ücreti **700 TL → 250 TL**; öğle yemeği olmayacak, yerine **soğuk sandviç servisi**.
- Değişen yerler: `kayit.json` (fee, "Ücrete dahil": "Öğle arasında soğuk sandviç servisi"), `sss.json`
  (nasıl kayıt olurum → 250 TL; ücrete neler dahil), `program.json` (12.30–14.00 "Öğle Arası",
  Menü: "Soğuk sandviç servisi"; eski menü "Tavuk Sote, Pirinç Pilavı, Salata" kaldırıldı; saat aynı),
  `hakkinda.json` ("öğle yemeği" → "öğle arası"). Apps Script ücreti tutmuyor, değişiklik gerekmedi.
- Açık soru (kullanıcıya soruldu): daha önce 700 TL yatıranlar için sitede bir not (fark iadesi vb.)
  olacak mı? Kullanıcı söylemeden hiçbir şey yazılmadı.

### 3. oturum (devam) — Erhan Dursun biyografisi yenilendi, hero'dan "sunar" kalktı

- Erhan Dursun: kullanıcının yeni metni (3 paragraf). Kullanıcı onayıyla: "(APF)" kısaltması aynen
  kaldı (eski metinde EFP vardı; kullanıcı "APF kalsın" dedi), "Ankarada" → "Ankara'da", cümle ortasında
  "doçentliğe / profesörlüğe" küçük harf. PDF'ten gelen harf aralıklı satır ("U z m a n l ı k…")
  düzeltildi. Kurum satırı "EOT Klinik Ankara" (yeni metindeki yazım; eski "Eot" sorusu kapandı).
- Hero üst satırı: "Lokman Hekim Üniversitesi Diş Hekimleri Topluluğu" ("sunar" kaldırıldı, `ayarlar.json >
  hero.presenter`). Paylaşım görselinde bu satır yok, `npm run og` gerekmedi.

### 3. oturum (devam) — Yayına çıktı: https://ogrencigunleri.github.io/

- GitHub hesabı `ogrencigunleri` (kullanıcı açtı), depo `ogrencigunleri.github.io`, Pages → GitHub Actions.
  İlk push kullanıcının Terminal panelinden (Git Credential Manager tarayıcı girişi; Claude'un kabuğunda
  etkileşim kapalı olduğu için oradan açılamadı). Actions ilk çalıştırma başarılı.
- Canlı kontrol: tüm dosyalar 200, og:image/og:url mutlak, paylaş linki canlı adres, form canlı uca bağlı.
- Lighthouse canlı (mobil): ilk soğuk ölçümde Perf 57 / **CLS 0,318**; sonraki iki ölçüm 99 / CLS 0.
  Neden yeniden üretildi: HTML yavaş ve parça parça gelince hero içeriği dikey ortalandığı için önce
  ekranın ortasında çiziliyor, geri kalanı gelince yukarı kayıyordu (yerel parçalı sunucu testi: 0,29).
  Ayrıca "Arkadaşına gönder" JS gelince beliriyordu (0,005). Düzeltme: telefonda hero içeriği üstten
  başlar (`hero.css`, görünüm aynı); paylaş düğmesi baştan görünen WhatsApp linki (`lib.js > shareButton`),
  JS paylaşım menüsü/kopyalama ekler. Aynı test sonrası: 0,0015. Canlıda yeniden: 93 (soğuk, CLS 0,002) ve
  99 (CLS 0); erişilebilirlik / iyi uygulamalar / SEO 100.
- Telefonda yerel ağ önizlemesi: `.claude/launch.json > telefon` (iPhone aynı Wi-Fi'de `http://<IP>:4173`).

### 3. oturum (devam) — Kayıt onayı: e-tabloda Durum + sitede "Kaydını sorgula"

- Kullanıcı seçimi: **sitede sorgulama** (e-posta yok; SSS'deki "e-posta ile onay gönderilmez" kuralı kaldı).
- **E-tablo**: Durum sütunu açılır liste + renk (Kontrol bekliyor / Onaylandı / Sorunlu / İade edildi),
  `onayKurulumu` editörde çalıştırıldı. Aynı telefon/e-postayla ikinci kayıtta Not'a uyarı yazılır.
  Kayıt no artık "en büyük no + 1" (satır silinse de numara tekrar etmez; eskiden satır sayısıydı).
- **Apps Script v4** dağıtıldı (kullanıcı onayıyla; adres aynı). Canlı uçta salt okuma deneme:
  `doGet` ok, uydurma telefonla sorgu → `bulunamadi`, eksik → hata metni. Test satırı ÖG5-0001 kullanıcı
  tarafından silinmiş (tablo boş; gerçek kayıtlar ÖG5-0001'den başlar).
- **Site**: Kayıt bölümünde formun altında "Kaydını sorgula" kartı (kayıt no + telefon → 5 sonuç metni,
  `kayit.json > lookup`); kayıtlar kapanınca da görünür ve çalışır (`src/js/lookup.js`, 0.7 KB gzip, bölüme
  yaklaşınca yüklenir). Başarı notuna sorgu cümlesi, SSS'ye "Kaydımın onaylandığını nasıl öğrenirim?",
  KVKK amaçlarına "kayıt durumunu sitede sorgulayabilmen" eklendi. Yerel test ucu sorguyu da taklit eder.
- Kullanıcı onayıyla "Kayıt olup dekontunu yükleyen herkes katılımcı listesine yazılır" →
  **"Dekontu onaylanan herkes katılımcı listesine yazılır."** (`kayit.json > notes`, SSS; başarı ekranında da görünür).

### 3. oturum (devam) — Sponsorlar açıldı, galeri kaldırıldı

- **Galeri**: kullanıcı vazgeçti ("boşver"); bölüm, `galeri.json`, şablon, `scripts/galeri.py`,
  `npm run galeri` ve stilleri tamamen silindi.
- **Sponsorlar** (`sponsorlar.json`, açık, menüde): isim/logo yok. Üst yazı "Teşekkürler", teşekkür
  metni + 3 bilgi kartı (`points`): fuaye alanında stantlar, Kahoot ödüllerini sponsorlar sağlıyor
  (kullanıcının önceki bilgisi), sponsorlar Instagram'dan paylaşılıyor (+ @lhudishekimligi bağlantısı).
  Yeni `store` ikonu. Logolar gelirse `tiers` doldurulur, kartların altında ızgara olarak çıkar.
- **Kayıt onayı**: kullanıcıyla seçenekler konuşuluyor (aşağıda "Sıradaki adım").

### 3. oturum (3 Kasım) — Neden katılmalısın, galeri kabuğu, KVKK metni, paylaş, SSS

- **SSS** (önceki adım): 17 soru, 4 grup (`sss.json`, `group` + isteğe bağlı `link`). Kullanıcının
  istemedikleri yok: grup indirimi, vejetaryen/alerjen, kontenjan.
- **Kayıt**: son kayıt 3 Aralık 23.59 (`closesAt`) → sonra form "Kayıtlar kapandı" kartına döner,
  "Kayıt Ol" düğmeleri gizlenir (build ya da tarayıcı); Apps Script **v3** de reddeder. Ücrete dahil
  olanlar, havale açıklaması (Ad Soyad – Üniversite), Arş. Gör./doktora ipucu (5'i seç + parantez),
  e-sertifika notu, iade son tarihi 30 Kasım 2026 (kullanıcı "31 Kasım" yazmıştı, onayla düzeltildi),
  başarı ekranında "ekran görüntüsü al" notu. Ulaşım'a otopark notu.
- **Neden katılmalısın?** (`hakkinda.json`, açık): kullanıcının 5 başlığı (network, sosyalleşmek,
  4 konuşmacı, ödüllü Kahoot, e-sertifika) programdaki bilgilerle yazıldı.
- **Galeri** kabuğu ve **Sponsor** kademeleri hazırlandı (galeri sonra kaldırıldı, sponsorlar açıldı; yukarıda).
- **KVKK aydınlatma metni** (`kvkk.json`): footer'da açılır; formdaki onay kutusunun altında bağlantı.
  Kullanıcıdan: yalnız yönetim kurulu erişir; veriler e-sertifikalar gönderilince, en geç 30 gün sonra
  (4 Ocak 2027) silinir; başvuru lhu.dishekimleri@lhu.edu.tr. Eklenen: Google'ın yurt dışı sunucuları
  (m. 9) ve m. 11 hakları; onay metni buna göre güncellendi. **Hukuki kontrol önerilir** (üniversite).
- **Arkadaşına gönder**: hero, footer, kayıt başarı ekranı; telefonda paylaşım menüsü, yoksa link kopyalanır.
- **Ziyaretçi sayacı**: GoatCounter bağlantısı hazır (`ayarlar.json > analytics.goatcounter`); kullanıcı
  hesap açıp kodu verince çalışır (localhost'u saymaz). KVKK metnine çerezsiz istatistik notu o zaman eklenir.
  3 Kasım 2026: kullanıcı "sayaç şimdilik kalsın" dedi; hesap açılmadı, kod boş (site sayaçsız yayında kalır).

### 2. oturum (devam) — Topluluk logosu, resmi ad

- Logo (`kaynak/logo/topluluk.webp`, git dışı) `scripts/logo.py` ile işlendi: mavi halkadan çember bulundu,
  dışı şeffaf → `public/images/logo/topluluk.webp` (256 px, 20 KB). `ayarlar.json >
  organizer.logo`. Eklendiği yerler: hero "… sunar" satırı (altın noktanın yerine), footer, Event JSON-LD
  organizer.logo, paylaşım görseli (`npm run og` yeniden üretildi). Üst çubuk "5" işareti ve favicon
  etkinliğin kendi işareti olarak kaldı.
- Kullanıcı onayıyla topluluk adı her yerde logodaki resmi ad: **Lokman Hekim Üniversitesi Diş Hekimleri
  Topluluğu** (hero, footer, KVKK onay metni, Hakkında taslağı, OG, dokümanlar, git yazar adı).
- Lighthouse mobil 99/100/100/100.

### 2. oturum (devam) — Kayıt arka ucu kuruldu, form açık (`status: "acik"`)

- Kullanıcı isteğiyle kurulum tarayıcı panelinden yapıldı (giriş ve iki izin adımını kullanıcı yaptı):
  topluluğun lhu.edu.tr Google Workspace hesabında **"5. Öğrenci Günleri Kayıtlar"** e-tablosu
  (yerel ayar Türkiye, saat dilimi İstanbul) → bağlı Apps Script projesi **"Öğrenci Günleri Kayıt"**
  (kod `apps-script/kayit.gs` ile birebir) → `kurulumTesti` ile "Kayıtlar" sayfası ve Drive'da
  "5. Öğrenci Günleri — Dekontlar" klasörü → web uygulaması (Ben / Herkes), kullanıcı onayıyla.
- `kayit.json`: `endpoint` = web uygulaması adresi, `fee` = 700 TL, `status: "acik"` → form canlı build'de.
- Uçtan uca deneme (kullanıcı onayıyla, sahte verilerle): yerel siteden gönderim 4 sn'de **ÖG5-0001**
  döndü; e-tabloda satır + Drive'da dekont oluştu. **Bu test satırı ve dosyası silinmeli** (aşağıda).
- Bulunan hata: boşluksuz telefon (05…) e-tabloda sayıya dönüp baştaki 0'ı kaybediyordu → telefon metin
  olarak yazılıyor; Apps Script'te **2 numaralı sürüm** aynı adreste yayınlandı.
- Not: Panel yeni sekme açtırmıyor; Apps Script düzenleyicisini kullanıcı açtı. Kod editöre Monaco
  arayüzüyle birebir yerleştirildi (yazdırınca otomatik parantez kapatma kodu bozuyor).

### 2. oturum (devam) — Site içi kayıt formu

- İstek: form siteye gömülü olsun, dekont yüklensin, kayıtlar e-tabloda listelensin. Çözüm: kendi
  tasarımımızda form + Google Apps Script (ücretsiz; katılımcıdan Google girişi istemez, Instagram uygulama
  içi tarayıcıda çalışır) → "Kayıtlar" e-tablosu + Drive'da "Dekontlar" klasörü. Kod `apps-script/kayit.gs`,
  kurulum `docs/KAYIT-KURULUM.md` (kullanıcı kendi Google hesabında yapacak).
- Alanlar (kullanıcı onayıyla): Ad Soyad, Üniversite, Sınıf (yalnız 1–5), Telefon, E-posta (zorunlu),
  Dekont (PDF/JPG/PNG/HEIC, ≤10 MB), KVKK onayı (önerilen metin + telefon/e-posta eklendi). Bal küpü alanı.
- Ödeme kartı: Lokman Hekim Üniversitesi İktisadi İşletmesi, IBAN TR83 0003 2000 0000 0135 3163 37
  (mod-97 geçerli, banka kodu 00032; kopyala düğmesi). Notlar: "Kayıt olup dekontunu yükleyen herkes
  katılımcı listesine yazılır. Yaka kartları kongre günü karşılamada verilir." + iade için Instagram.
- Kayıt açıkken hero/üst çubuk/mobil alt çubukta "Kayıt Ol" → `#kayit`; menüdeki "Kayıt" linki tekrar
  etmesin diye çıkarılır.
- Canlı kuralı: `status: "acik"` + `endpoint` + `fee` olmadan form canlı HTML'e girmez; `npm run dev`te
  "Test modu" bandıyla yerel test ucuna gönderir. Uçtan uca test (boş gönderim → 7 hata, doldurma,
  dekont, TEST-0001 başarı ekranı, IBAN kopyalama) mobil + masaüstü geçti.
- Hata düzeltmesi: `[hidden]` özniteliği bileşen `display` kurallarınca eziliyordu (başarı paneli baştan
  görünüyordu); temel stile `[hidden]{display:none!important}` eklendi.
- Lighthouse mobil 100/100/100/100.

### 2. oturum (devam) — Mekân ve Ulaşım bölümü açıldı

- Kaynak: kullanıcının `Masaüstü\Kongre Ulaşım Rehberi.pdf` (5 sayfa akış şeması). `mekan.json` →
  adres (Dumlupınar Bulvarı No: 161, Çankaya), yerleşke, salon ve 5 güzergâh: Metro, AŞTİ, Ankara Gar
  (YHT), Esenboğa, otobüs/dolmuş. Her güzergâhın sonundaki "Varış" kutusu mekân bilgisinden üretiliyor.
- Kullanıcı onayıyla: PDF'in Metro sayfasındaki "Kızılay · Ulus · Sıhhiye · Batıkent · Eryaman · Sincan —
  hepsi aynı hat, aktarma yok" ifadesi (M1/M3 durakları; yanlış yönlendirme riski) yerine yalnız
  "Kızılay — M2 hattında Koru yönündeki trene binin."; salon adı her yerde "Kongre Salonu" (PDF'te
  "Konferans"); harita linki kullanıcı gönderene kadar yok.
- Tasarım: mekân kartı (masaüstünde yapışkan) + "Nereden geliyorsun?" sekmeleri (WAI-ARIA, ok tuşları;
  JS yoksa tüm güzergâhlar alt alta) + PDF'teki kutu → tarifli ok → kutu akışı, iniş durağı turkuaz.
- Hero adres satırına "Nasıl gidilir?" linki. Menü 3 link olunca telefonda açılır menüye geçiyor
  (≤2 link yan yana); açma/kapama/Esc test edildi.
- Lighthouse mobil 100/100/100/100, LCP 1.5 s, CLS 0.

### 2. oturum (devam) — Konuşmacı özgeçmişleri

- 4 özgeçmiş + kurum satırı eklendi (`konusmacilar.json`, `bio` artık paragraf listesi). Kullanıcı
  onayıyla: Erhan Dursun her yerde "Prof. Dr." (metindeki "Doç. Dr." ifadeleri dahil); Duygu Tuncer
  metnindeki eksik anabilim dalı "Restoratif Diş Tedavisi"; yazım düzeltmeleri (Heklimliği, Prof.Dr.,
  ünvan→unvan, ` işaretleri, kesme işaretleri, çift boşluk). Kurum satırları metinlerden çıkarıldı ve onaylandı.
- Kartta özgeçmiş 4 satıra kısalıp soluklaşır; "Devamını oku" fotoğraflı özgeçmiş penceresi açar
  (masaüstünde ortada, telefonda alttan panel; Esc/dış tıklama ile kapanır, odak düğmeye döner,
  Lenis durur). JS ya da `<dialog>` desteği yoksa metnin tamamı kartta görünür.
- Doğrulama: pencere iki ekranda açma/kapama testi, konsol hatası yok; Lighthouse mobil 100/100/100/100,
  LCP 1.5 s, CLS 0.

### 2. oturum — Konuşmacılar bölümü açıldı

- 4 konuşmacı fotoğrafı (`kaynak/konusmacilar/<id>.jpeg`, git dışı) `scripts/portre.py` ile işlendi:
  YuNet yüz tespiti → göz çizgisi yatay, göz–ağız mesafesi ve göz yüksekliği herkeste aynı → rembg ile
  şeffaf arka plan → `public/images/konusmacilar/<id>.webp` (720×840) + `-360` + `-avatar`. Eşleşme
  orijinal dosyaların özetiyle (SHA-256) doğrulandı. `npm run foto` hepsini yeniden üretir.
- Konuşmacılar bölümü açıldı (`visible: true`): fotoğraf, unvan, ad, oturum etiketi + saat, konuşma
  başlığı (Program'a link). Kurum ve özgeçmiş kullanıcı isteğiyle şimdilik boş. Telefonda yatay kart,
  640 px+ 2'li, 960 px+ 4'lü dikey kart. Fotoğraf arkasında turkuaz ışıma + kristal kafes deseni.
- Program'daki konuşmacı avatarları fotoğraflı (halkalı, yüz ortalı).
- Dar ekranda (≤419 px) 2+ menü linki varsa logo yazısı gizlenir (altıgen kalır).
- Telefondaki hero ışık bandının sol kenarda bıraktığı keskin dikey çizgi düzeltildi; hareketsiz kafes
  1x çiziliyor (Lighthouse TBT).
- `npm run shots` artık her görünür bölümün yakın çekimini de alıyor (`*-bolum-<id>.png`).
- Taşınırken kopyalanmayan `.git`, `.npmrc`, `node_modules` yeni klasörde tamamlandı; `.claude/launch.json`
  (önizleme) eklendi.
- Lighthouse mobil (yerel, 2 ölçüm): Performance 99/100, Erişilebilirlik 100, En iyi uygulamalar 100,
  SEO 100; LCP 1.2–1.4 s, CLS 0.

### 1. oturum

- Repo iskeleti: Vite 8.3.4 + vanilla JS + GSAP 3.15.0 + Lenis 1.3.27 (sabit sürümler), `CLAUDE.md`,
  içerik şeması (`docs/ICERIK.md`), 10 içerik dosyası (`src/content/*.json`, hepsinde `visible`).
- Build eklentisi: içerik doğrulama (hata → build durur), JSON'dan statik HTML, takvim dosyası
  (`takvim.ics`), Google Takvim linki, Event JSON-LD, Open Graph/Twitter meta, CSS'in HTML'e gömülmesi.
- Tasarım sistemi (`src/styles/tokens.css`): renk, tipografi, boşluk, köşe, gölge, hareket token'ları.
  Montserrat 800 + Open Sans 400/600 self-host, Türkçe alt küme (3 × ~17 KB).
- **Hero**: düzenleyen satırı, "5. Öğrenci Günleri", slogan, tarih/saat, mekân, Europe/Istanbul geri
  sayımı (etkinlik sırasında/sonrasında ayrı metin), "Programı incele" butonu, kayıt linki gelene kadar
  Instagram notu. Arka plan: mine prizması esinli kafes (masaüstü canlı canvas + imleç ışığı; telefonda
  tek kare + GPU'da kayma/ışık bandı).
- **Program**: 10 maddelik animasyonlu zaman çizelgesi (kaydırdıkça dolan çizgi, dolan noktalar,
  oturum kartları, mola/yemek/kapanış kompakt satırları, süreler, etkinlik günü "Şu an" rozeti),
  Google Takvim + .ics butonları. 2. oturum başlığı kullanıcı onayıyla "İnsan Odaklı…" olarak düzeltildi.
- Gizli bölüm kabukları (`visible: false`): Hakkında, Konuşmacılar, Mekân ve Ulaşım, Konaklama,
  Sponsorlar, Kayıt, SSS. Şablon ve stilleri hazır; `npm run check` gizli şablonları da dener.
- Footer: düzenleyen adı + Instagram (@lhudishekimligi).
- Kayıt butonu mantığı hazır: `kayit.json` → `status: "acik"` + `url` girilince hero'da, üst çubukta ve
  mobilde altta sabit "Kayıt Ol" çıkar.
- Paylaşım görseli `public/og.jpg` (1200×630, 81 KB), favicon (SVG + 32 px), apple-touch-icon.
- GitHub Actions: `main`'e push → kontrol → build → GitHub Pages.
- Doğrulama: 390/360 px mobil, 1440 masaüstü, reduced-motion ve `?simdi=2026-12-05T10:30` ekran
  görüntüleri; konsol hatası yok, yatay taşma yok. Lighthouse mobil (yerel): Performance 100,
  Erişilebilirlik 100, En iyi uygulamalar 100, SEO 100; LCP 1.2 s, CLS 0, TBT 50 ms.
- Ortam: Node 26.13 LTS + Git 2.56 kuruldu, Playwright başsız Chromium indirildi.

## Bekleyen bilgiler (öncelik sırasıyla)

1. Kayıt tamam (700 TL, arka uç kurulu). İsteğe bağlı: ücrete dahil olanlar, son kayıt tarihi.
2. **Kullanıcı yapacak:** test satırı silindi (3 Kasım'da tablo boş görüldü). Drive'daki
   "ÖG5-0001 TEST Silinecek.png" dosyası da silinmeli (kontrol edilmedi). E-tabloyu yalnız organizasyon
   ekibiyle kişi adıyla paylaşmak; dekontları kimin, neye bakarak onaylayacağı (İktisadi İşletme hesap
   hareketleri) netleşmeli.
3. Konuşmacılar tamam (fotoğraf + özgeçmiş + kurum). Açık küçük noktalar: Zerrin Işık Tüfekçi metninde
   "Pisa kentindeki Guglielmo Marconi Üniversitesi" geçiyor (üniversite Roma merkezli bilinir; aynen
   bırakıldı, kullanıcıya not edildi).
4. **Mekân**: harita linki tamam (`maps.app.goo.gl/adDDDg5hZXizAvF78` → kullanıcının işaretlediği nokta
   39.905708, 32.750995; buton "Haritada aç", mekân kartı + her "Varış" kutusu). Varsa otopark / araçla
   geliş bilgisi.
5. **GoatCounter kodu** ertelendi (kullanıcı isteyince: goatcounter.com/signup, hesabı kullanıcı açar).
   **Kayıt onayı** kuruldu ve metinler güncellendi.
6. **Konaklama** önerileri (şehir dışından gelenler için) → `konaklama.json`.
7. **Sponsorlar** (isteğe bağlı): sitede de logo istenirse isim, logo (SVG/şeffaf PNG), grup, link →
   `sponsorlar.json > tiers`. Şu an bölüm logosuz açık.
8. **SSS** soruları ve cevapları → `sss.json`.
9. İletişim e-postası / telefon / WhatsApp (isteğe bağlı) → `iletisim.json`.
10. Etkinliğin kendi logosu varsa (topluluk logosu eklendi).

## Sıradaki adım

1. Proje klasörü: `Masaüstü\ogrenci-gunleri-site` (2026-11-02'de geçici oturum klasöründen taşındı).
2. **Yayın (3 Kasım)**: GitHub hesabı `ogrencigunleri` (topluluk e-postasıyla, kullanıcı açtı), depo
   `ogrencigunleri/ogrencigunleri.github.io` (herkese açık), Pages kaynağı "GitHub Actions", adres
   **https://ogrencigunleri.github.io/** (`ayarlar.json > siteUrl`). Commit e-postası
   `351726281+ogrencigunleri@users.noreply.github.com` (depoya özel). Ücretsiz özel alan adı için
   üniversiteden alt alan adı (ör. ogrencigunleri.lhu.edu.tr → CNAME) sorulabilir; gelirse Pages → Custom domain.
3. Canlı linkte: WhatsApp/Instagram DM'de link önizlemesini dene, Lighthouse'u canlı adreste tekrar ölç,
   gerçek telefonda (Instagram uygulama içi tarayıcı, iOS + Android) hızlı test.
4. Kayıt linki gelince: `kayit.json` → `status: "acik"`, `url`, `visible: true`.

## Riskler

- Depo herkese açık (Pages ücretsiz planı): çalışma notları dahil her şey görünür; gizli bilgi
  (tablo kimliği, şifre, kişisel telefon) depoya konmamalı. Orijinal fotoğraflar `kaynak/` git dışı.
- Lighthouse yerel sunucuda ölçüldü; GitHub Pages'te ağ gecikmesi farklı olabilir (yine de hedef rahat).
- Canlı canvas animasyonu yalnız masaüstünde; telefonda tek kare + CSS. Gerçek cihazda görsel his
  kontrol edilmeli.
- WhatsApp paylaşım önizlemesini önbellekler: `og.jpg` sonradan değişirse eski görsel görünebilir.
- GitHub Pages ücretsiz planda depo herkese açık olmalı (içerik zaten herkese açık; sorun değil).
- Sistemdeki Edge 156 Playwright ile uyumsuz; script'ler Playwright'ın kendi Chromium'unu kullanıyor.
- Kayıt arka ucu topluluğun üniversite (Workspace) hesabında; üniversite BT yönetimi "Herkes" erişimli
  web uygulamalarını kapatırsa form çalışmaz (o hesapla tarayıcıda adres açılıp `{"ok":true…}` kontrol edilir).
  Canlıya çıkınca ilk gerçek kayıtlar e-tabloda izlenmeli.
- Ulaşım bilgileri kullanıcının PDF'ine dayanıyor; EGO hat numaraları (442, 339, 419) değişebilir,
  sitede "EGO Cep'ten kontrol edin" notu var. Etkinlik haftası bir kez gözden geçirilmeli.
- Orijinal fotoğraflar (`kaynak/`) git'te değil (EXIF/konum riski); yedekleri Masaüstü'ndeki kopyalar.
- Erhan Dursun'un fotoğrafı göz hizası için 5.6° döndürüldü; omuz eğimi gerçek cihazda göze batarsa
  `MAX_TILT` düşürülebilir.
