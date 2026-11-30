# İçerik şeması (`src/content/*.json`)

Sitedeki **tüm metin ve veri** bu dosyalardadır; tasarım koduna metin yazılmaz.
Aynı dosyalar Faz 2'deki site içi yapay zekâ asistanının da tek bilgi kaynağı olacak.

Genel kurallar:

- Her dosyada `visible` (true/false) vardır. `false` olan bölüm canlı sitede **hiç** görünmez (HTML'e bile girmez).
- Boş metin `""`, boş liste `[]` demektir: "bilgi henüz gelmedi". Tahmini/örnek değer **yazılmaz**.
- Saatler `"09:00"` biçiminde (sitede `09.00` olarak görünür). Tarih-saatler `"2026-12-05T09:00:00+03:00"` (İstanbul = sabit UTC+3).
- Görseller `public/` altına konur ve göreli yolla yazılır: `"images/konusmacilar/duygu-tuncer.webp"`.
- Linkler `https://` ile başlamalıdır.
- `npm run check` hepsini doğrular; hata varsa build durur, yayına bozuk içerik çıkmaz.

## ayarlar.json — site geneli (her zaman `visible: true`)

| Alan | Açıklama |
| --- | --- |
| `edition`, `eventName`, `fullName` | "5.", "Öğrenci Günleri", "5. Öğrenci Günleri" |
| `tagline` | Hero ve paylaşım görselindeki tek cümle |
| `description` | Arama motoru ve paylaşım önizleme açıklaması (≈160 karakter) |
| `start`, `end` | Etkinlik başlangıç/bitiş (geri sayım ve takvim buradan) |
| `timezone` | `Europe/Istanbul` |
| `dateLabel` | "5 Aralık 2026, Cumartesi" |
| `organizer` | `name`, `since` (2019), `pastEditions` (4) |
| `siteUrl` | Boş bırakılır; GitHub Actions otomatik doldurur. Özel alan adı alınırsa buraya yazılır |
| `sections` | Bölümlerin sayfadaki sırası (id listesi) |
| `hero.presenter` | Başlık üstündeki düzenleyen satırı (logonun yanında topluluk adı) |
| `hero.registrationPendingNote` | Kayıt linki yokken butonun yerinde görünen not (+ Instagram linki) |
| `countdown` | `label`, `live` (etkinlik sırasında), `ended` (sonrasında) metinleri |

## program.json

```json
{ "start": "10:00", "end": "11:00", "type": "oturum", "label": "1. Oturum",
  "title": "Konu başlığı", "speaker": "konusmaci-id", "detail": "" }
```

`type`: `kayit` · `acilis` · `oturum` · `mola` · `yemek` · `kapanis` · `diger`.
`speaker` → `konusmacilar.json` içindeki `id`. `detail` küçük açıklama satırıdır (yemekte "Menü:" etiketiyle görünür).
Maddeler zaman sırasında olmalı, çakışmamalı.

## konusmacilar.json

```json
{ "id": "duygu-tuncer", "title": "Prof. Dr.", "name": "Duygu Tuncer",
  "affiliation": "Kurum / unvan satırı", "photo": "images/konusmacilar/duygu-tuncer.webp",
  "bio": ["1. paragraf", "2. paragraf"], "links": [{ "label": "", "url": "" }] }
```

`bio`: tek metin ya da paragraf listesi. 260 karakteri aşarsa kartta 4 satıra kısalır, tamamı
"Devamını oku" penceresinde görünür (`src/js/speakers.js`). Metin kullanıcının gönderdiği gibidir;
yalnızca onay alınan yazım düzeltmeleri yapılır.

Program, konuşmacı adını buradan alır (bölüm gizliyken bile). Fotoğraf yokken baş harfler gösterilir.
Fotoğraf: orijinal `kaynak/konusmacilar/<id>.jpeg` → `npm run foto` → `public/images/konusmacilar/<id>.webp`
(şeffaf, yüz hizalı; ayrıntı CLAUDE.md). JSON'a yazılan: `"photo": "images/konusmacilar/<id>.webp"`.

## hakkinda.json

`eyebrow` (kısa üst yazı), `paragraphs` (metin listesi), `reasons` (`[{ "title", "text" }]` "neden katılmalı" kartları).

## mekan.json

`name`, `city` (hero, takvim, paylaşım görseli), `campus` + `hall` + `address` (mekân kartı ve her
güzergâhın sonundaki otomatik "Varış" kutusu), `mapsUrl` (Google Haritalar paylaşım linki; boşsa buton yok) + `mapsLabel` (buton yazısı, varsayılan
"Haritada aç"; link mekân kartında ve her "Varış" kutusunda),
`routesTitle` ("Nereden geliyorsun?"), `notes`: metin listesi.

`routes`: sekmeli güzergâhlar (kaynak: kullanıcının "Kongre Ulaşım Rehberi" PDF'i)

```json
{ "id": "metro", "type": "metro|otogar|gar|havalimani|otobus|diger", "tab": "Sekme adı",
  "title": "Başlık", "summary": "", "note": "Altta küçük not",
  "steps": [
    { "title": "Kutu başlığı", "text": "alt satır", "next": "sonraki kutuya giden okun yazısı" },
    { "kind": "pass", "title": "6 durak geçilir", "text": "…" },
    { "title": "…", "lines": ["EGO 339 — açıklama"] },
    { "kind": "stop", "title": "İniş durağı adı", "text": "…", "next": "Kısa yürüyüş" }
  ] }
```

`kind`: `step` (varsayılan), `pass` (kesik çizgili ara kutu), `stop` (turkuaz "İniş durağı").
`lines` içindeki "X — Y" satırında X kalın yazılır.

## konaklama.json

`intro`, `options`: `[{ "name", "type", "area", "price", "url", "note" }]`, `notes`.

## workshop.json (ana sitedeki workshop duyurusu)

Başvuru sayfasının kendisi `public/workshop/index.html` (ayrı Apps Script'e bağlı); bu bölüm yalnızca duyuru
ve bağlantı. `eyebrow` (workshop günü), `url` (site içi yol, `workshop/`), `opensAt` / `closesAt`
(`+03:00`'lı tarih; **workshop tablosundaki "Ayarlar" sayfasıyla aynı olmalı**), `status` → `once` /
`acik` / `kapali` metinleri (sayfa saate göre birini gösterir, kapanınca düğme gizlenir), `paragraphs`,
`details` (çipler), `ctaText`, `buttonText`.

## sponsorlar.json

`eyebrow`, `intro` (teşekkür), `points`: `[{ "icon", "title", "text", "instagram": true }]` (bilgi kartları;
`instagram: true` karta `iletisim.instagram` bağlantısı ekler, `icon` `build/lib.js > ICONS` adlarından),
`tiers`: `[{ "name": "Stant sponsorları", "sponsors": [{ "name", "logo", "url" }] }]` (boş grup görünmez).
Logo: `public/images/sponsorlar/…` (SVG veya şeffaf PNG/WebP).

## kayit.json

| Alan | Açıklama |
| --- | --- |
| `mode` | `form` (site içi form + Apps Script) · `link` (harici form linki) |
| `status` | `yakinda` · `acik` · `kapali` |
| `endpoint` | `form` modunda Apps Script web uygulaması adresi (`docs/KAYIT-KURULUM.md`) |
| `fee` | Kayıt ücreti, ör. `"350 TL"`. **Form canlıda yalnızca `status: "acik"` + `endpoint` + `fee` doluyken görünür** (hero/üst çubuk/mobil alt çubuk "Kayıt Ol" dahil) |
| `url` | `link` modunda harici form (https) |
| `buttonText` | "Kayıt Ol" |
| `payment` | `{ "accountName", "iban" }` — IBAN build'de doğrulanır |
| `steps` | Formun yanındaki numaralı adımlar (metin listesi) |
| `form` | `grades` (sınıf seçenekleri), `consent` (KVKK onay metni), `submitText`, `successTitle` |
| `notes` | Ödeme kartının altında ve başarı ekranında görünen notlar |
| `refundNote` | İade notu; sonuna Instagram hesabı (`iletisim.json`) linki eklenir |
| `lookup` | "Kaydını sorgula" kartı (formun altında, kayıtlar kapansa da görünür): `title`, `intro`, `results` → `onaylandi`, `bekliyor`, `sorunlu` (sonuna Instagram linki eklenir), `iade`, `bulunamadi` metinleri. Kodlar `apps-script/kayit.gs > AYAR.durumlar` ile aynı olmalı |
| `intro`, `deadline`, `includes` | İsteğe bağlı |

## sss.json

`items`: `[{ "q": "Soru", "a": "Cevap" }]`.

## iletisim.json (`visible: true` → e-posta/telefon/WhatsApp footer'da görünür)

`instagram` (yalnızca kullanıcı adı, @ olmadan; her zaman görünür), `email`, `phone`, `whatsapp`, `note`.
