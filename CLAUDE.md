# 5. Öğrenci Günleri — tanıtım ve kayıt sitesi

Lokman Hekim Üniversitesi Diş Hekimleri Topluluğu'nun (2019'dan beri, Instagram @lhudishekimligi) diş hekimliği
öğrencilerine yönelik kongresi. **5 Aralık 2026 Cumartesi, Ankara, Tarım ve Orman Bakanlığı Mehmet Akif
Ersoy Kongre Salonu.** Ziyaretçiler çoğunlukla Instagram story/bio linkinden, telefonla (uygulama içi
tarayıcı dahil) gelir. Dil Türkçe; ton genç ve enerjik ama güvenilir. Bütçe 0 TL: ücretli servis/API yok,
yayın GitHub Pages.

Site parça parça büyür: kullanıcı birkaç günde bir ham bilgi verir, biz ilgili içerik dosyasını güncelleriz.

## MUTLAK KURAL: uydurma bilgi yok

- Kullanıcının vermediği hiçbir bilgiyi yazma: konuşmacı, sponsor, fiyat, kayıt linki, konaklama,
  sertifika, ödül, adres, ulaşım, kontenjan… Örnek isim, logo, rakam veya "lorem ipsum" da yok.
- **Katılımcı sayısı / hedef kitle büyüklüğü sitede hiçbir yerde yer almaz.**
- Bilgisi gelmemiş bölüm `visible: false` kalır; canlı sitede hiç görünmez (HTML'e bile girmez).
- Bilgi eksik, belirsiz veya çelişkiliyse (yazım hatası dahil) **önce kullanıcıya sor**, sessizce düzeltme.
- Yalnızca verilen veriden türetilen ifadeler serbesttir (ör. "4 oturum", "60 dk", "09.00–17.15").

## Her oturumda çalışma düzeni

1. Bu dosyayı ve `docs/DURUM.md`'yi oku.
2. Kullanıcının ham bilgisini 3-5 satırda özetle, hangi içerik dosyalarını değiştireceğini söyle.
3. Yalnızca ilgili `src/content/*.json` dosyalarını (gerekirse o bölümün `build/sections/<id>.js` ve
   stilini) değiştir. Bölümü açmak = `visible: true`.
4. `npm run check` → `npm run build` → `npm run shots`. 390 px mobil + masaüstü görüntülerine bak,
   konsol hatası/yatay taşma olmamalı (script yakalar). Önemli görsel değişiklikte Lighthouse mobil ölç.
5. Ad/tarih/mekân değiştiyse `npm run og` ile paylaşım görselini yenile.
6. Anlamlı Türkçe mesajla commit et, `main`'e push et (Actions otomatik yayınlar).
7. `docs/DURUM.md`'yi güncelle (yapıldı / bekleyen bilgiler / sıradaki adım / riskler) ve oturum sonunda
   kullanıcıya "şu bilgilere ihtiyacım var" listesini ver.

## Yığın

Vite 8 + vanilla JS + GSAP 3 (ScrollTrigger) + Lenis. Gerekçe: tek sayfalık statik içerik için framework
yükü gereksiz; HTML build sırasında JSON'dan üretilir, JS yalnızca süsler.

- `build/plugin.js`: Vite eklentisi. `src/content/*.json`'u okur, `build/content.js` ile doğrular,
  `build/page.js` + `build/sections/*.js` ile HTML üretip `index.html`'deki `<!--app-head-->` /
  `<!--app-body-->` işaretlerine gömer; `takvim.ics` üretir; CSS'i HTML'e gömer (inline).
- İstemci JS (`src/main.js`, ~4 KB gzip): geri sayım, üst çubuk, "Şu an" işareti. Sayfa yüklendikten ve
  tarayıcı boşa çıktıktan sonra: hero arka planı (`src/js/hero-bg.js`) ve `src/js/motion.js`
  (GSAP+ScrollTrigger, masaüstünde Lenis) ayrı parça olarak yüklenir.
- Bağımlılıklar **sabit sürüm** (`.npmrc` save-exact). Yeni bağımlılık eklemeden önce iki kez düşün.
- `base: './'` (göreli yollar): site hem `kullanici.github.io/depo/` hem özel alan adında çalışır.

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu (http://localhost:5173). İçerik JSON'u değişince sayfa yenilenir; **`build/` altındaki şablonlar değişince sunucuyu yeniden başlat** (eski şablon önbellekte kalıyor). Tarayıcı paneli için `.claude/launch.json` → `site` |
| `npm run check` | İçerik doğrulama + gizli bölüm şablonlarını bellekte deneme |
| `npm run build` | `dist/` üretir (doğrulama hatasında durur) |
| `npm run preview` | `dist/`'i http://localhost:4173'te sunar. Telefonda bakmak için panelde `.claude/launch.json` → `telefon` (`--host`): aynı Wi-Fi'deki iPhone'dan `http://<bilgisayar IP>:4173`. Bu kopyadaki kayıt formu gerçek e-tabloya yazar |
| `npm run shots` | Build'i açıp `screenshots/` altına 390/360 mobil, 1440 masaüstü, reduced-motion ve `?simdi=` görüntüleri alır; konsol hatası/taşma varsa hata verir |
| `npm run og` | `public/og.jpg` (1200×630), `apple-touch-icon.png`, `favicon-32.png` üretir |
| `npm run fonts` | Fontları Türkçe alt kümesiyle yeniden indirir (yalnız karakter seti/ağırlık değişirse) |
| `npm run foto` | `kaynak/konusmacilar/*` portrelerini işler → `public/images/konusmacilar/` (aşağıya bak) |

KVKK aydınlatma metni `src/content/kvkk.json` (footer'da açılır, formdaki onay kutusu bağlantı verir);
kayıt alanları, saklama süresi ya da erişim değişirse metin ve `kayit.json > form.consent` birlikte güncellenmeli.
Workshop (4 Aralık): başvuru sayfası `public/workshop/index.html` (kendi Apps Script'i, workshop hesabındaki
tablo); ana sitedeki duyuru `workshop.json` — açılış/kapanış saati workshop tablosundaki "Ayarlar" ile aynı tutulmalı.
Kongre günü giriş (check-in): `public/giris/index.html` (noindex, sitede link yok) + `apps-script/giris.gs`
(topluluk hesabında ayrı "Öğrenci Günleri Giriş" projesi; kongre tablosundaki "Giriş" sütununa saat yazar).
Görevli linki `.../giris/#k=<anahtar>`; anahtar yalnız Script Properties'te, depoya yazılmaz.
Ziyaretçi sayacı: GoatCounter, `ayarlar.json > analytics.goatcounter` (kod). "Arkadaşına gönder" metni `ayarlar.json > share`.

### Konuşmacı fotoğrafları (`scripts/portre.py`, Python)

- Orijinaller `kaynak/konusmacilar/<konuşmacı-id>.jpeg` (dosya adı = `konusmacilar.json` id'si).
  `kaynak/` git'e girmez: orijinallerde EXIF/konum olabilir, depo herkese açık.
- Script: YuNet ile yüz + göz/ağız noktaları → göz çizgisi yataya, göz–ağız mesafesi eşit, gözler aynı
  yükseklikte → rembg (`isnet-general-use`) ile arka plan şeffaf, kenar renkleri arındırılır →
  `<id>.webp` (720×840, alt kenarı yumuşak biter) + `<id>-360.webp` (telefon, `srcset` ile seçilir) +
  `<id>-avatar.webp` (144×144, Program avatarı). Build, `-360`/`-avatar` dosyaları varsa kendiliğinden kullanır.
  Hizalama sabitleri (`EYE_Y`, `EYE_MOUTH`, `FADE_FROM`) script başında; değişirse **hepsini** yeniden üret.
- Kurulum (bir kez, proje kökünde; Python 3.11 var): `python -m venv .venv` →
  `.venv\Scripts\python -m pip install "rembg[cpu]==2.0.86" "opencv-python-headless==5.0.0.93"`.
  Modeller ilk çalıştırmada iner: rembg `%USERPROFILE%\.rembg\models` (~180 MB), YuNet `%USERPROFILE%\.u2net` (0.2 MB).
  `.venv/` git'e girmez (uygulama klasör taşırken de kopyalamaz; gerekirse yeniden kur).
- Tek kişi: `.venv\Scripts\python -I scripts/portre.py kaynak/konusmacilar public/images/konusmacilar --only <id>`.
- Sonucu mutlaka gözle kontrol et (saç kenarı, omuz kesiği); kart arkasındaki zemin CSS'te (`.speaker__media`).

Test için: adrese `?simdi=2026-12-05T10:30` eklemek o anı (İstanbul saati) simüle eder (geri sayım ve "Şu an").

### Kayıt formu (site içi, ücretsiz arka uç)

- Akış: `#kayit` bölümündeki form (`build/sections/kayit.js`, `src/js/register.js`) → JSON'u `text/plain`
  olarak Google Apps Script web uygulamasına POST eder (`apps-script/kayit.gs`) → dekont topluluğun
  Drive klasörüne, satır "Kayıtlar" e-tablosuna yazılır, `ÖG5-0001` gibi kayıt no döner.
  Kurulumu kullanıcı kendi Google hesabında yapar: `docs/KAYIT-KURULUM.md`.
- **Canlıya çıkma kuralı** (`build/lib.js > registration`): `kayit.json` → `mode: "form"`,
  `status: "acik"`, `endpoint` (https://script.google.com/macros/s/…/exec) **ve** `fee` dolu olmalı.
  Eksikse bölüm ve "Kayıt Ol" düğmeleri canlı HTML'e hiç girmez (build uyarı verir).
- `npm run dev`te canlı değilken form **test modunda** görünür: sarı "Test modu" bandı, istekler yerel
  `/__kayit-test` ucuna gider (Apps Script doğrulamasının aynısı, hiçbir şey kaydetmez, `TEST-0001` döner).
- Formdaki alan/sınıf listesi değişirse `apps-script/kayit.gs` (AYAR.siniflar, doğrulama) ve
  `build/plugin.js` test ucu da güncellenmeli; Apps Script'te "Yeni sürüm" dağıtılmalı (adres aynı kalır).
- Kurulu durum: topluluğun Workspace hesabında "5. Öğrenci Günleri Kayıtlar" e-tablosu + bağlı
  "Öğrenci Günleri Kayıt" projesi (web uygulaması, Ben / Herkes; şu an 4. sürüm). Tarayıcı panelinden
  güncellerken: panel yeni sekme açtırmaz (Uzantılar → Apps Komut Dosyası'nı kullanıcı tıklar); kodu
  editöre `monaco.editor.getEditors()[0]` + `executeEdits` ile koy (klavyeyle yazdırma otomatik parantez
  kapatma yüzünden kodu bozar); izin pencerelerini kullanıcı açar ve onaylar.
- IBAN build sırasında mod-97 ile doğrulanır. Gönder düğmesi JS yüklenene kadar kapalı (form verisi URL'ye
  düşmesin), form `method="post"`. Büyük fotoğraf dekontlar tarayıcıda ≤2000 px JPEG'e küçültülür, sınır 10 MB.
- Kayıt onayı: ekip e-tablodaki **Durum** sütunundan seçer (Kontrol bekliyor / Onaylandı / Sorunlu /
  İade edildi); katılımcı formun altındaki **Kaydını sorgula** kartında kayıt no + telefonla yalnızca durumu
  görür (`src/js/lookup.js` → Apps Script `islem: "sorgu"`). E-posta/mesajla onay gönderilmez.
  `npm run dev` test ucunda numaranın son rakamı 1/2/3/4 = onaylandı/bekliyor/sorunlu/iade.
- Kişisel veri: KVKK onay kutusu zorunlu (metin `kayit.json > form.consent`). E-tabloda formül enjeksiyonu
  engellenir. Dekont klasörü herkese açık paylaşılmamalı.

## Klasörler

```
src/content/*.json     ← TÜM metin ve veri (şema: docs/ICERIK.md)
build/                 ← Node tarafı: doğrulama, HTML üretimi, takvim (tarayıcıya gitmez)
  sections/<id>.js     ← her bölümün HTML şablonu (_section.js ortak kabuk, hero.js)
src/main.js, src/js/   ← tarayıcı JS
src/styles/            ← tokens.css (tasarım token'ları), base, components, hero, program, sections
public/                ← fontlar, favicon, og.jpg, ileride images/konusmacilar, images/sponsorlar
scripts/               ← check, shots, og, fonts (Playwright başsız Chromium kullanır)
docs/DURUM.md          ← oturumlar arası durum; docs/ICERIK.md ← içerik şeması
```

Bölüm id'leri: `program, workshop, hakkinda, konusmacilar, mekan, konaklama, sponsorlar, kayit, sss` (+ hero ve
footer/iletisim her zaman var). Sıra `ayarlar.json > sections`.

## Marka ve tasarım sistemi (`src/styles/tokens.css`)

- Zemin koyu lacivert `#08142e`; yüzeyler `#0f2247` ve yarı saydam lacivert.
- Vurgu turkuaz `#3ddbd3` (ana) → mavi `#5aa6ff` (ikincil) gradyanı. **Altın `#f0c35a` yalnızca küçük
  vurgu** (nokta, ince çizgi, kapanış ikonu, "Şu an" rozeti) — büyük alanlarda kullanılmaz.
- Başlıklar Montserrat ExtraBold (800), gövde Open Sans 400/600. Self-host, Türkçe alt küme woff2,
  `font-display: swap`, ilk ikisi preload, ölçü uyumlu yedek fontlar (CLS 0).
- Logo gelene kadar metin logo: altıgen içinde "5" + "Öğrenci Günleri".
- Boşluk 4 px tabanlı (`--s-1…--s-9`), akışkan tipografi (`clamp`), köşeler `--r-sm/md/lg/pill`.
- Kontrast AA: gövde `#ecf3fc`, ikincil `#a7b7d2`, en soluk `#8193b4` (yalnız küçük yardımcı metin).
- Mobil öncelikli: 360 px'ten başla. Dokunma hedefleri ≥ 44 px.

## Hareket kuralları

- Animasyon amaca hizmet eder; okunabilirliği ve kayıt butonunu **asla** gölgelemez.
- `prefers-reduced-motion` → `data-motion="none"`: CSS animasyonları kapalı, GSAP/Lenis hiç yüklenmez,
  hero kafesi tek kare.
- Zayıf cihaz (saveData, 2G, ≤2 GB RAM, ≤4 çekirdekli dokunmatik) → `lite`: kafes tek kare, Lenis/magnetic yok.
- Telefonda (`full` + dokunmatik) kafes bir kez çizilir; canlılık yalnız GPU'da çalışan CSS kayması ve
  ışık bandıyla. Canvas animasyonu yalnız masaüstü + fare; kare aralığı > 40 ms ise tek kareye düşer.
- İçerik JS olmadan görünür. Kaydırma ile açılma yalnızca ekranın altındaki öğelere uygulanır ve
  `opacity` kullanır (visibility değil → klavye odağı kaybolmaz).
- Hero başlığı (LCP) animasyonsuzdur; diğer hero öğeleri CSS ile kısa girişle gelir.
- Süre/eğri token'ları: `--dur-1..4`, `--ease-out` (JS'te `expo.out`).

## Performans bütçesi

- Lighthouse mobil Performance ≥ 90, LCP < 2.5 s, CLS ≈ 0. (2026-11-03 canlı ölçüm: 93–99 / 1.4–1.5 s / 0–0,002.)
- Toplam JS < 150 KB gzip (şu an ~55 KB; ilk yükte ~4 KB). Ağır işi `load` + boşta sonrasına ertele.
- Ana iş parçacığında sürekli çalışan iş (canvas döngüsü, her saniye reflow) yasak; ölç (Lighthouse TBT).
- Görseller: WebP, boyutları (`width/height`) belirtilmiş, `loading="lazy"`.

## Yayın (GitHub Pages)

- `.github/workflows/deploy.yml`: `main`'e push → `npm ci` → `check` → `build` (SITE_URL =
  Pages adresi, og:image mutlak olsun diye) → Pages. Depo ayarında Pages kaynağı "GitHub Actions" olmalı.
- Paylaşım önizlemesi (WhatsApp/Instagram) `og.jpg` + statik meta etiketlerinden gelir. WhatsApp
  önizlemeyi önbellekler; görsel değişirse dosya adını değiştirmek gerekebilir.

## Ortam notları (Windows, PowerShell)

- Node 26 LTS ve Git 2.56 winget ile kuruldu. Uygulama eski PATH'i görüyorsa komuttan önce:
  `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`
- Playwright: `playwright-core` + başsız Chromium (`npx playwright-core install --only-shell chromium`).
  Sistemdeki Edge 156 ile playwright-core 1.64 sayfa açamıyor; `channel: 'msedge'` kullanma.
- Commit mesajını PowerShell'de `-m` ile verme (Türkçe karakter/tırnak bozuluyor, scratchpad yolu da
  Windows'un uzunluk sınırını aşıyor): mesajı `.git/MSG_TMP`'ye yaz → `git commit -F .git/MSG_TMP` → sil.
- Lighthouse (bağımlılık değil, tek seferlik): `$env:CHROME_PATH` = ms-playwright altındaki
  `chrome-headless-shell.exe`, sonra `npx -y lighthouse@13.5.0 http://localhost:4173/ --only-categories=performance,accessibility,best-practices,seo`.

## Kapsam dışı (Faz 2 — şimdi yapma)

- Site içi yapay zekâ asistanı (bilgi kaynağı `src/content/*.json` olacak).
- QR biletli kayıt sistemi. Şimdilik kayıt = site içi form + Apps Script (e-tablo + Drive), yukarıda.

## Commit

Türkçe, kısa ve ne değiştiğini söyleyen mesaj: `Program: 2. oturum başlığı düzeltildi`,
`Konuşmacılar bölümü açıldı (4 fotoğraf + biyografi)`. Bir oturumdaki ilgili değişiklikler tek commit.
