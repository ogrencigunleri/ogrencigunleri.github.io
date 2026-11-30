// İçerikten sayfanın <head> ve <body> HTML'ini üretir.
import { esc, icon, iconSprite, instagramUrl, extLink, registration, publicPath, shareButton } from './lib.js';
import { renderHero } from './sections/hero.js';
import * as program from './sections/program.js';
import * as workshop from './sections/workshop.js';
import * as hakkinda from './sections/hakkinda.js';
import * as konusmacilar from './sections/konusmacilar.js';
import * as mekan from './sections/mekan.js';
import * as konaklama from './sections/konaklama.js';
import * as sponsorlar from './sections/sponsorlar.js';
import * as kayit from './sections/kayit.js';
import * as sss from './sections/sss.js';

export const SECTIONS = { program, workshop, hakkinda, konusmacilar, mekan, konaklama, sponsorlar, kayit, sss };

export const FONTS = [
  { file: 'montserrat-800.woff2', family: 'Montserrat', weight: 800, preload: true },
  { file: 'open-sans-400.woff2', family: 'Open Sans', weight: 400, preload: true },
  { file: 'open-sans-600.woff2', family: 'Open Sans', weight: 600, preload: false },
];

// Yedek fontları web fontunun ölçülerine yaklaştırır: font geç gelirse sayfa kaymaz (CLS)
const FALLBACK_FACES = `
@font-face{font-family:"Montserrat Fallback";src:local("Arial Bold"),local("Arial-BoldMT"),local("Roboto Bold"),local("Roboto-Bold");font-weight:800;size-adjust:112%;ascent-override:86%;descent-override:22%;line-gap-override:0%}
@font-face{font-family:"Open Sans Fallback";src:local("Arial"),local("ArialMT"),local("Roboto"),local("Roboto-Regular");font-weight:400 600;size-adjust:105.4%;ascent-override:101.4%;descent-override:27.8%;line-gap-override:0%}`;

// dev: `npm run dev` (kayıt formu canlı değilken yerel test ucuyla önizlenir)
export function buildContext(c, siteUrl, { dev = false } = {}) {
  const speakersById = Object.fromEntries(c.konusmacilar.speakers.map((s) => [s.id, s]));
  return { c, siteUrl, dev, speakersById };
}

export function renderSections(ctx) {
  const out = [];
  for (const sid of ctx.c.ayarlar.sections) {
    const mod = SECTIONS[sid];
    const visible = mod.isVisible ? mod.isVisible(ctx) : ctx.c[sid].visible;
    if (!visible) continue;
    out.push({ id: sid, nav: mod.nav, html: mod.render(ctx) });
  }
  return out;
}

function header(ctx, sections) {
  const { c } = ctx;
  const reg = registration(c, ctx.dev);
  // Kayıt açıkken "Kayıt Ol" düğmesi var; aynı yere giden menü linki tekrar etmesin
  const navSections = reg.cta ? sections.filter((s) => s.id !== 'kayit') : sections;
  const links = navSections.map((s) => `<li><a href="#${s.id}">${esc(s.nav)}</a></li>`).join('');
  // En fazla 2 link telefonda yan yana sığar; 3+ linkte telefonda menü düğmesi
  const compact = navSections.length <= 2;
  return `
<a class="skip-link" href="#main">İçeriğe geç</a>
<div class="scroll-progress" aria-hidden="true"><span data-scroll-progress></span></div>
<header class="site-header${compact ? ' site-header--compact' : ''}${navSections.length > 1 ? ' site-header--multi' : ''}" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="#top" aria-label="${esc(c.ayarlar.fullName)}, sayfa başı">
      <span class="brand__mark" aria-hidden="true"><svg viewBox="0 0 40 44"><path d="M20 2.5 37.5 12.5v19L20 41.5 2.5 31.5v-19z"/></svg><span>${esc(c.ayarlar.edition.replace(/\D/g, ''))}</span></span>
      <span class="brand__text" aria-hidden="true">${esc(c.ayarlar.eventName)}</span>
    </a>
    ${
      links
        ? `<nav class="site-nav" id="site-nav" aria-label="Bölümler"><ul>${links}</ul></nav>
    ${compact ? '' : `<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-nav-toggle><span class="sr-only">Menü</span>${icon('menu', 'nav-toggle__open')}${icon('close', 'nav-toggle__close')}</button>`}`
        : ''
    }
    ${reg.cta ? `<a class="btn btn--primary btn--sm site-header__cta" href="${esc(reg.href)}"${reg.external ? ` ${extLink}` : ''} data-reg-cta>${esc(c.kayit.buttonText)}</a>` : ''}
  </div>
</header>`;
}

// KVKK aydınlatma metni: footer'da açılır kapanır (kayıt formu #kvkk ile bağlantı verir)
function kvkk({ c }) {
  const k = c.kvkk;
  if (!k.visible) return '';
  const block = (s) => `
      <h3>${esc(s.heading)}</h3>
      ${s.text ? `<p>${esc(s.text)}</p>` : ''}
      ${s.items?.length ? `<ul>${s.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  const sections = [...k.sections];
  if (c.ayarlar.analytics?.goatcounter && k.analyticsNote)
    sections.push({ heading: 'Çerezler ve ziyaret istatistikleri', text: k.analyticsNote });
  return `
  <details class="container legal" id="kvkk">
    <summary>${icon('info')}<span>${esc(k.title)}</span>${icon('chevron-down', 'legal__chev')}</summary>
    <div class="legal__body">
      <p>${esc(k.intro)}</p>
      ${sections.map(block).join('')}
      <p class="legal__updated">Son güncelleme: ${esc(k.updated)}</p>
    </div>
  </details>`;
}

function footer(ctx) {
  const { c } = ctx;
  const s = c.ayarlar;
  const i = c.iletisim;
  const contacts = [
    i.instagram && `<li><a href="${instagramUrl(i.instagram)}" ${extLink}>${icon('instagram')}@${esc(i.instagram)}</a></li>`,
    i.visible && i.email && `<li><a href="mailto:${esc(i.email)}">${icon('mail')}${esc(i.email)}</a></li>`,
    i.visible && i.phone && `<li><a href="tel:${esc(i.phone.replace(/[^\d+]/g, ''))}">${icon('phone')}${esc(i.phone)}</a></li>`,
    i.visible && i.whatsapp && `<li><a href="https://wa.me/${esc(i.whatsapp.replace(/\D/g, ''))}" ${extLink}>${icon('chat')}WhatsApp</a></li>`,
  ].filter(Boolean);
  return `
<footer class="site-footer" id="iletisim">
  <div class="container site-footer__inner">
    <div class="site-footer__brand">
      ${s.organizer.logo ? `<img class="site-footer__logo" src="${esc(publicPath(s.organizer.logo))}" width="72" height="72" alt="${esc(s.organizer.name)} logosu" loading="lazy" decoding="async">` : ''}
      <div>
        <p class="site-footer__event">${esc(s.fullName)}</p>
        <p class="site-footer__org">${esc(s.organizer.name)}</p>
        ${i.visible && i.note ? `<p class="site-footer__note">${esc(i.note)}</p>` : ''}
      </div>
    </div>
    <div class="site-footer__actions">
      ${contacts.length ? `<ul class="site-footer__contacts" aria-label="İletişim">${contacts.join('')}</ul>` : ''}
      ${shareButton(c, ctx.siteUrl)}
    </div>
  </div>
  ${kvkk(ctx)}
  <div class="container site-footer__bottom">
    <p>© ${s.start.slice(0, 4)} ${esc(s.organizer.name)}</p>
    <a class="link-arrow" href="#top">Başa dön${icon('arrow-up')}</a>
  </div>
</footer>`;
}

function regBar({ c, dev }) {
  const reg = registration(c, dev);
  if (!reg.cta) return '';
  return `<div class="reg-bar" data-reg-bar><a class="btn btn--primary btn--block" href="${esc(reg.href)}"${reg.external ? ` ${extLink}` : ''}><span>${esc(c.kayit.buttonText)}</span>${icon('arrow-right')}</a></div>`;
}

export function renderBody(ctx) {
  const sections = renderSections(ctx);
  const main = `
${header(ctx, sections)}
<main id="main" tabindex="-1">
  ${renderHero({ ...ctx, firstSectionId: sections[0]?.id })}
  ${sections.map((s) => s.html).join('\n')}
</main>
${footer(ctx)}
${regBar(ctx)}`;
  return iconSprite(main) + main;
}

export function renderHead({ c, siteUrl }) {
  const s = c.ayarlar;
  const title = `${s.fullName} · ${s.dateLabel.split(',')[0]}, ${c.mekan.city}`;
  const abs = (p) => (siteUrl ? `${siteUrl}/${p}` : `./${p}`);
  const ogImage = abs('og.jpg');
  const ogAlt = `${s.fullName}: ${s.dateLabel}, ${c.mekan.name}, ${c.mekan.city}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: s.fullName,
    description: s.description,
    startDate: s.start,
    endDate: s.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: 'tr',
    location: {
      '@type': 'Place',
      name: c.mekan.name,
      address: {
        '@type': 'PostalAddress',
        ...(c.mekan.address ? { streetAddress: c.mekan.address } : {}),
        addressLocality: c.mekan.city,
        addressCountry: 'TR',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: s.organizer.name,
      ...(c.iletisim.instagram ? { url: instagramUrl(c.iletisim.instagram) } : {}),
      ...(siteUrl && s.organizer.logo ? { logo: abs(publicPath(s.organizer.logo).slice(2)) } : {}),
    },
    ...(siteUrl ? { url: `${siteUrl}/`, image: [ogImage] } : {}),
  };

  const fontFaces = FONTS.map(
    (f) =>
      `@font-face{font-family:"${f.family}";font-style:normal;font-weight:${f.weight};font-display:swap;src:url(./fonts/${f.file}) format("woff2")}`,
  ).join('');

  return `
<title>${esc(title)}</title>
<meta name="description" content="${esc(s.description)}">
${siteUrl ? `<link rel="canonical" href="${esc(siteUrl)}/">` : ''}
<meta name="theme-color" content="#08142e">
<meta name="color-scheme" content="dark">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="./favicon.svg" type="image/svg+xml">
<link rel="icon" href="./favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${esc(s.fullName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(s.description)}">
${siteUrl ? `<meta property="og:url" content="${esc(siteUrl)}/">` : ''}
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(s.description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
${FONTS.filter((f) => f.preload)
  .map((f) => `<link rel="preload" href="./fonts/${f.file}" as="font" type="font/woff2" crossorigin>`)
  .join('\n')}
<style>${fontFaces}${FALLBACK_FACES}</style>
<script>document.documentElement.classList.replace('no-js','js')</script>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
${
  // Ziyaretçi sayacı: GoatCounter (çerezsiz; localhost'u saymaz). Kod ayarlar.json > analytics.goatcounter
  s.analytics?.goatcounter
    ? `<script data-goatcounter="https://${esc(s.analytics.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
    : ''
}`;
}
