// Build tarafı ortak yardımcılar: kaçış, saat biçimi, ikonlar.
// Bu klasördeki kod yalnızca Node'da (build/dev sırasında) çalışır, tarayıcıya gitmez.
import fs from 'node:fs';
import path from 'node:path';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const filled = (v) =>
  typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? v.length > 0 : v != null && v !== false;

// "09:00" -> "09.00" (Türkçe yazım)
export const trTime = (hhmm) => hhmm.replace(':', '.');

// ayarlar.start'tan tarih ve UTC farkı: "2026-12-05", "+03:00"
export function eventDay(settings) {
  const m = settings.start.match(/^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?([+-]\d{2}:\d{2})$/);
  return { date: m[1], offset: m[2] };
}
export const isoAt = (day, hhmm) => `${day.date}T${hhmm}:00${day.offset}`;

export function minutesBetween(a, b) {
  const [ah, am] = a.split(':').map(Number);
  const [bh, bm] = b.split(':').map(Number);
  return bh * 60 + bm - (ah * 60 + am);
}

export function initials(name) {
  const parts = name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (parts[0][0] + last).toLocaleUpperCase('tr-TR');
}

// Başlık kelimelerini kaydırarak açılma animasyonu için sarar (JS yoksa düz metin gibi görünür)
export const splitWords = (text) =>
  esc(text)
    .split(' ')
    .map((w) => `<span class="w"><span class="w__i">${w}</span></span>`)
    .join(' ');

// public/ altındaki dosyanın sayfadaki göreli yolu: "images/x.webp" -> "./images/x.webp"
export const publicPath = (p) => `./${p.replace(/^\.?\//, '')}`;

// Fotoğrafın scripts/portre.py'nin ürettiği bir sürümü (<id>-avatar.webp, <id>-360.webp) varsa onu verir
export function variantPath(photo, suffix) {
  const v = photo.replace(/\.webp$/i, `-${suffix}.webp`);
  return v !== photo && fs.existsSync(path.join(process.cwd(), 'public', v.replace(/^\.?\//, ''))) ? v : null;
}
export const avatarPath = (photo) => variantPath(photo, 'avatar') || photo;

const isHttps = (u) => /^https:\/\/\S+$/.test(u || '');

// Kayıt durumu. mode "form": site içi form (Apps Script ucu), "link": harici form linki.
// live    → canlıda açık (form için status "acik" + endpoint + fee gerekir)
// preview → yalnız `npm run dev`te, canlı değilken yerel test ucuyla gösterilir
// cta     → "Kayıt Ol" düğmeleri gösterilir (açık ve son tarih geçmemiş)
export function registration(c, dev = false) {
  const k = c.kayit;
  const form = k.mode === 'form';
  const live = form
    ? k.visible && k.status === 'acik' && isHttps(k.endpoint) && filled(k.fee)
    : k.status === 'acik' && isHttps(k.url);
  const preview = dev && form && k.visible && !live;
  // Son kayıt zamanı geçtiyse (build anında) bölüm "Kayıtlar kapandı" kartını gösterir;
  // build daha önce yapıldıysa aynı geçişi tarayıcıda src/main.js yapar
  const closed = form && filled(k.closesAt) && Date.now() >= Date.parse(k.closesAt);
  return {
    form,
    live,
    preview,
    closed,
    show: live || preview,
    cta: (live || preview) && !closed,
    href: form ? '#kayit' : k.url,
    external: !form,
    endpoint: live ? k.endpoint : '/__kayit-test',
  };
}

// IBAN sağlama (mod 97): yazım hatası varsa build durur
export function validIban(iban) {
  const s = String(iban || '').replace(/\s/g, '').toUpperCase();
  if (!/^TR\d{24}$/.test(s)) return false;
  const digits = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (ch) => ch.charCodeAt(0) - 55);
  let m = 0;
  for (const d of digits) m = (m * 10 + Number(d)) % 97;
  return m === 1;
}

export const instagramUrl = (handle) => `https://www.instagram.com/${handle}/`;

export const extLink = 'target="_blank" rel="noopener"';

/* ---------- İkonlar (24x24, çizgi) ---------- */
const ICONS = {
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  'calendar-plus':
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.8v5M9.5 15.3h5"/>',
  pin: '<path d="M12 21.5s-6.5-5.9-6.5-11.2a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11.2-6.5 11.2z"/><circle cx="12" cy="10.3" r="2.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  coffee:
    '<path d="M5 9.5h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14V9.5z"/><path d="M16 11h1.3a2.2 2.2 0 0 1 0 4.4H16"/><path d="M8.5 3.5c-.6.9.6 1.6 0 2.5M12 3.5c-.6.9.6 1.6 0 2.5M4 21h14"/>',
  meal: '<path d="M7 3v7.5M4.8 3v4.8a2.2 2.2 0 0 0 4.4 0V3M7 10.5V21"/><path d="M17.5 21V3c-2 1.2-3.3 3.6-3.3 6.8v3.7h3.3"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11.2a6.2 6.2 0 0 0 12.4 0M12 17.4V21M9 21h6"/>',
  badge:
    '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M10 3.5V6h4V3.5"/><circle cx="12" cy="11.2" r="2.4"/><path d="M8.3 17a3.9 3.9 0 0 1 7.4 0"/>',
  trophy:
    '<path d="M8 4h8v5.5a4 4 0 0 1-8 0V4z"/><path d="M8 6.2H5.2c0 2.6 1.3 4.3 3.2 4.7M16 6.2h2.8c0 2.6-1.3 4.3-3.2 4.7M12 13.5V17M8.5 20.5h7M9.5 20.5c0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5"/>',
  'arrow-right': '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  'arrow-down': '<path d="M12 4.5v15M6 13.5l6 6 6-6"/>',
  'arrow-up': '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>',
  external:
    '<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  instagram:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  map: '<path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2-6-2zM9 4.5v13M15 6.5v13"/>',
  train:
    '<rect x="5.5" y="3.5" width="13" height="13" rx="3"/><path d="M5.5 10.5h13M9 13.5h.01M15 13.5h.01M8.5 20.5l2-4M15.5 20.5l-2-4"/>',
  bus: '<rect x="4.5" y="3.5" width="15" height="14" rx="2.5"/><path d="M4.5 10.5h15M8 14h.01M16 14h.01M7 17.5V20M17 17.5V20"/>',
  car: '<path d="M5 12l1.8-4.6A1.5 1.5 0 0 1 8.2 6.5h7.6a1.5 1.5 0 0 1 1.4.9L19 12"/><rect x="4" y="12" width="16" height="5" rx="1.5"/><path d="M7 17v2.5M17 17v2.5M7.5 14.5h.01M16.5 14.5h.01"/>',
  plane:
    '<path d="M12 2.5c.8 0 1.4.7 1.4 1.5v5.2l7.1 4.1v2l-7.1-2.1v4.6l2.1 1.6v1.6L12 20l-3.5 1v-1.6l2.1-1.6v-4.6L3.5 15.3v-2l7.1-4.1V4c0-.8.6-1.5 1.4-1.5z"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 2.5 2.5V21M8.5 11.5 11 8l3 1 2 3.5M11 8l-1 5.5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.5 4.5"/>',
  store:
    '<path d="M4 9.5 5.6 4.5h12.8L20 9.5"/><path d="M4 9.5a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0 2.67 2.67 0 0 0 5.33 0"/><path d="M5.5 12.2v7.3h13v-7.3M10 19.5v-4.5h4v4.5"/>',
  bed:'<path d="M3.5 18.5v-12M3.5 13.5h17v5M20.5 13.5V11a2.5 2.5 0 0 0-2.5-2.5h-7v5"/><circle cx="7.3" cy="10.5" r="1.8"/>',
  ticket:
    '<path d="M3.5 8.5v-2A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v2a3.5 3.5 0 0 0 0 7v2A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5v-2a3.5 3.5 0 0 0 0-7zM14 7v1.5M14 11.2v1.6M14 15.5V17"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  phone:
    '<path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.5z"/>',
  'chevron-down': '<path d="m6 9.5 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  share:
    '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  upload: '<path d="M12 15.5V4M7 9l5-5 5 5M5 20h14"/>',
  alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3h.01"/>',
  'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/>',
};

// "Arkadaşına gönder": baştan görünen WhatsApp linki (JS'siz de çalışır, sonradan belirip sayfayı
// kaydırmaz); src/js/share.js varsa telefonun paylaşım menüsünü açar
export function shareButton(c, siteUrl, cls = '') {
  const sh = c.ayarlar.share;
  if (!sh) return '';
  const url = siteUrl ? `${siteUrl}/` : '';
  const wa = `https://wa.me/?text=${encodeURIComponent(url ? `${sh.text} ${url}` : sh.text)}`;
  return `<a class="share-btn${cls ? ' ' + cls : ''}" href="${esc(wa)}" ${extLink} data-share
    data-share-title="${esc(c.ayarlar.fullName)}" data-share-text="${esc(sh.text)}"${url ? ` data-share-url="${esc(url)}"` : ''}>${icon('share')}<span data-share-label>${esc(sh.buttonText)}</span></a>`;
}

export const hasIcon = (name) => Object.hasOwn(ICONS, name);

export const icon = (name, cls = '') =>
  `<svg class="i${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

// Sayfada kullanılan ikonlardan tek bir sprite üretir
export function iconSprite(html) {
  const used = new Set([...html.matchAll(/#i-([a-z-]+)"/g)].map((m) => m[1]));
  const symbols = [...used]
    .filter((n) => ICONS[n])
    .map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24">${ICONS[n]}</symbol>`)
    .join('');
  return `<svg class="sprite" aria-hidden="true" focusable="false"><defs>${symbols}</defs></svg>`;
}
