// src/content/*.json dosyalarını okur ve doğrular.
// Hata = build durur (bozuk içerik yayına çıkmaz). Uyarı = build devam eder, konsolda görünür.
import fs from 'node:fs';
import path from 'node:path';
import { validIban, hasIcon } from './lib.js';

export const CONTENT_FILES = [
  'ayarlar',
  'program',
  'workshop',
  'hakkinda',
  'konusmacilar',
  'mekan',
  'konaklama',
  'sponsorlar',
  'kayit',
  'sss',
  'iletisim',
  'kvkk',
];

export const SECTION_IDS = ['program', 'workshop', 'hakkinda', 'konusmacilar', 'mekan', 'konaklama', 'sponsorlar', 'kayit', 'sss'];
export const PROGRAM_TYPES = ['kayit', 'acilis', 'oturum', 'mola', 'yemek', 'kapanis', 'diger'];
const KAYIT_STATUS = ['yakinda', 'acik', 'kapali'];
export const ROUTE_TYPES = ['metro', 'otogar', 'gar', 'havalimani', 'otobus', 'diger'];
const STEP_KINDS = ['step', 'pass', 'stop'];

export function loadContent(root) {
  const dir = path.join(root, 'src/content');
  const c = {};
  for (const name of CONTENT_FILES) {
    const file = path.join(dir, `${name}.json`);
    if (!fs.existsSync(file)) throw new Error(`İçerik dosyası eksik: src/content/${name}.json`);
    try {
      c[name] = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      throw new Error(`src/content/${name}.json geçerli JSON değil: ${e.message}`);
    }
  }
  const { errors, warnings } = validate(c, root);
  return { content: c, errors, warnings };
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?[+-]\d{2}:\d{2}$/;
const isHttps = (u) => /^https:\/\/\S+$/.test(u);
const str = (v) => typeof v === 'string' && v.trim() !== '';

function validate(c, root) {
  const errors = [];
  const warnings = [];
  const err = (f, m) => errors.push(`${f}.json: ${m}`);
  const warn = (f, m) => warnings.push(`${f}.json: ${m}`);
  const publicFile = (f, p, field) => {
    if (str(p) && !fs.existsSync(path.join(root, 'public', p.replace(/^\.?\//, ''))))
      err(f, `${field} dosyası public/ altında yok: ${p}`);
  };

  for (const name of CONTENT_FILES) {
    if (typeof c[name].visible !== 'boolean') err(name, '"visible" alanı true/false olmalı');
  }

  // ayarlar
  const s = c.ayarlar;
  if (!ISO_OFFSET.test(s.start || '') || !ISO_OFFSET.test(s.end || ''))
    err('ayarlar', 'start/end "2026-12-05T09:00:00+03:00" biçiminde olmalı');
  else if (Date.parse(s.end) <= Date.parse(s.start)) err('ayarlar', 'end, start\'tan sonra olmalı');
  for (const k of ['fullName', 'edition', 'eventName', 'tagline', 'description', 'dateLabel'])
    if (!str(s[k])) err('ayarlar', `"${k}" boş olamaz`);
  if (!str(s.organizer?.name)) err('ayarlar', 'organizer.name boş olamaz');
  publicFile('ayarlar', s.organizer?.logo, 'organizer.logo');
  if (!Array.isArray(s.sections)) err('ayarlar', '"sections" bir liste olmalı');
  else
    for (const id of s.sections)
      if (!SECTION_IDS.includes(id)) err('ayarlar', `sections içinde bilinmeyen bölüm: "${id}"`);
  if (str(s.siteUrl) && !isHttps(s.siteUrl)) err('ayarlar', 'siteUrl https:// ile başlamalı');

  // konuşmacılar
  const k = c.konusmacilar;
  const ids = new Set();
  for (const sp of k.speakers || []) {
    if (!str(sp.id) || !str(sp.name)) err('konusmacilar', 'her konuşmacının "id" ve "name" alanı olmalı');
    if (ids.has(sp.id)) err('konusmacilar', `tekrarlanan id: ${sp.id}`);
    ids.add(sp.id);
    publicFile('konusmacilar', sp.photo, `${sp.id} fotoğrafı`);
    const bio = sp.bio ?? '';
    if (!(typeof bio === 'string' || (Array.isArray(bio) && bio.every(str))))
      err('konusmacilar', `${sp.id}: "bio" metin ya da dolu paragraflardan oluşan bir liste olmalı`);
  }
  if (k.visible && !(k.speakers || []).length) err('konusmacilar', 'visible:true ama konuşmacı yok');

  // program
  const p = c.program;
  let prevEnd = null;
  for (const [i, it] of (p.items || []).entries()) {
    const at = `items[${i}]`;
    if (!HHMM.test(it.start || '') || !HHMM.test(it.end || '')) err('program', `${at}: start/end "09:00" biçiminde olmalı`);
    else {
      if (it.end <= it.start) err('program', `${at}: bitiş başlangıçtan sonra olmalı`);
      if (prevEnd && it.start < prevEnd) err('program', `${at}: önceki maddeyle çakışıyor (${it.start} < ${prevEnd})`);
      prevEnd = it.end;
    }
    if (!PROGRAM_TYPES.includes(it.type)) err('program', `${at}: type şunlardan biri olmalı: ${PROGRAM_TYPES.join(', ')}`);
    if (!str(it.title)) err('program', `${at}: "title" boş olamaz`);
    if (it.speaker && !ids.has(it.speaker)) err('program', `${at}: konusmacilar.json içinde olmayan konuşmacı: "${it.speaker}"`);
    if (it.type === 'oturum' && !it.speaker) warn('program', `${at}: oturumda konuşmacı yok`);
  }
  if (p.visible && !(p.items || []).length) err('program', 'visible:true ama madde yok');

  // kayıt: mode "form" (site içi form + Apps Script) ya da "link" (harici form)
  const r = c.kayit;
  const mode = r.mode || 'link';
  if (!KAYIT_STATUS.includes(r.status)) err('kayit', `status şunlardan biri olmalı: ${KAYIT_STATUS.join(', ')}`);
  if (!['form', 'link'].includes(mode)) err('kayit', 'mode "form" ya da "link" olmalı');
  if (str(r.url) && !isHttps(r.url)) err('kayit', 'url https:// ile başlamalı');
  if (str(r.endpoint) && !isHttps(r.endpoint)) err('kayit', 'endpoint https:// ile başlamalı');
  if (mode === 'form') {
    if (!validIban(r.payment?.iban)) err('kayit', 'payment.iban geçersiz (TR + 24 hane; sağlama haneleri tutmuyor)');
    if (!str(r.payment?.accountName)) err('kayit', 'payment.accountName boş olamaz');
    if (!(r.form?.grades || []).length) err('kayit', 'form.grades boş olamaz');
    if (!str(r.form?.consent)) err('kayit', 'form.consent (KVKK onay metni) boş olamaz');
    if (str(r.closesAt) && !ISO_OFFSET.test(r.closesAt))
      err('kayit', 'closesAt "2026-12-03T23:59:59+03:00" biçiminde olmalı');
    if (r.status === 'acik' && !(isHttps(r.endpoint) && str(r.fee)))
      err('kayit', 'status "acik" için endpoint (Apps Script adresi) ve fee (ücret) dolu olmalı');
    const l = r.lookup;
    if (l) {
      if (!str(l.title)) err('kayit', 'lookup.title dolu olmalı');
      for (const code of ['onaylandi', 'bekliyor', 'sorunlu', 'iade', 'bulunamadi'])
        if (!str(l.results?.[code])) err('kayit', `lookup.results.${code} dolu olmalı (apps-script/kayit.gs > durumlar ile aynı kodlar)`);
    }
    if (r.visible && r.status !== 'acik')
      warn('kayit', 'form canlıda gizli (status/endpoint/fee bekleniyor); `npm run dev`de test modunda görünür');
  } else {
    if (r.status === 'acik' && !isHttps(r.url)) err('kayit', 'status "acik" ise url https:// ile başlayan bir link olmalı');
    if (str(r.url) && r.status !== 'acik') warn('kayit', 'url dolu ama status "acik" değil; buton görünmeyecek');
  }

  // diğer bölümler: görünürse boş olmasın
  const needs = [
    ['hakkinda', (x) => (x.paragraphs || []).length, 'paragraf yok'],
    ['mekan', (x) => str(x.address) || str(x.mapsUrl) || (x.routes || []).length, 'adres/harita/güzergâh bilgisi yok'],
    ['konaklama', (x) => (x.options || []).length || (x.notes || []).length, 'seçenek veya not yok'],
    ['sponsorlar', (x) => (x.points || []).length || (x.tiers || []).some((t) => (t.sponsors || []).length), 'bilgi kartı veya sponsor yok'],
    ['sss', (x) => (x.items || []).length, 'soru yok'],
  ];
  const ws = c.workshop;
  if (ws.visible) {
    if (!str(ws.url) || /^[a-z]+:/i.test(ws.url)) err('workshop', '"url" site içi yol olmalı (ör. "workshop/")');
    else publicFile('workshop', ws.url.replace(/\/?$/, '/index.html'), 'başvuru sayfası');
    for (const k of ['opensAt', 'closesAt'])
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?\+03:00$/.test(ws[k] || '')) err('workshop', `"${k}" "2026-11-30T19:00:00+03:00" biçiminde olmalı`);
    for (const k of ['once', 'acik', 'kapali']) if (!str(ws.status?.[k])) err('workshop', `status.${k} dolu olmalı`);
    if (!str(ws.buttonText)) err('workshop', '"buttonText" dolu olmalı');
  }
  for (const [f, ok, msg] of needs) if (c[f].visible && !ok(c[f])) err(f, `visible:true ama ${msg}`);
  if (!str(c.mekan.name)) err('mekan', '"name" boş olamaz (hero\'da kullanılıyor)');
  if (str(c.mekan.mapsUrl) && !isHttps(c.mekan.mapsUrl)) err('mekan', 'mapsUrl https:// ile başlamalı');
  const routeIds = new Set();
  for (const [i, r] of (c.mekan.routes || []).entries()) {
    const at = `routes[${i}]`;
    if (!/^[a-z0-9-]+$/.test(r.id || '')) err('mekan', `${at}: "id" küçük harf/rakam/tire olmalı`);
    if (routeIds.has(r.id)) err('mekan', `${at}: tekrarlanan id "${r.id}"`);
    routeIds.add(r.id);
    if (!ROUTE_TYPES.includes(r.type)) err('mekan', `${at}: type şunlardan biri olmalı: ${ROUTE_TYPES.join(', ')}`);
    if (!str(r.tab) || !str(r.title)) err('mekan', `${at}: "tab" ve "title" dolu olmalı`);
    if (!(r.steps || []).length) err('mekan', `${at}: en az bir adım olmalı`);
    for (const [j, s] of (r.steps || []).entries()) {
      if (!str(s.title)) err('mekan', `${at}.steps[${j}]: "title" dolu olmalı`);
      if (s.kind && !STEP_KINDS.includes(s.kind)) err('mekan', `${at}.steps[${j}]: kind şunlardan biri olmalı: ${STEP_KINDS.join(', ')}`);
    }
  }

  for (const [i, p] of (c.sponsorlar.points || []).entries()) {
    if (!str(p.title)) err('sponsorlar', `points[${i}]: "title" dolu olmalı`);
    if (p.icon && !hasIcon(p.icon)) err('sponsorlar', `points[${i}]: "${p.icon}" diye bir ikon yok (build/lib.js > ICONS)`);
  }
  for (const t of c.sponsorlar.tiers || [])
    for (const sp of t.sponsors || []) {
      if (!str(sp.name)) err('sponsorlar', 'her sponsorun "name" alanı olmalı');
      publicFile('sponsorlar', sp.logo, `${sp.name} logosu`);
    }
  for (const [i, q] of (c.sss.items || []).entries()) {
    if (!str(q.q) || !str(q.a)) err('sss', `items[${i}]: "q" ve "a" dolu olmalı`);
    if (q.link && !(str(q.link.label) && (isHttps(q.link.href) || /^#[a-z0-9-]+$/.test(q.link.href || ''))))
      err('sss', `items[${i}].link: "label" dolu, "href" https:// ya da #bolum olmalı`);
  }

  // KVKK aydınlatma metni (footer'da; kayıt formu bağlantı verir)
  const kv = c.kvkk;
  if (kv.visible) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kv.contactEmail || '')) err('kvkk', 'contactEmail geçerli bir e-posta olmalı');
    if (!(kv.sections || []).every((s) => str(s.heading) && (str(s.text) || (s.items || []).length)))
      err('kvkk', 'her bölümün "heading" ve "text" ya da "items" alanı olmalı');
  }
  if (c.kayit.mode === 'form' && c.kayit.visible && !kv.visible)
    warn('kvkk', 'kayıt formu açık ama aydınlatma metni gizli');
  const gc = s.analytics?.goatcounter;
  if (str(gc) && !/^[a-z0-9-]+$/.test(gc)) err('ayarlar', 'analytics.goatcounter yalnızca GoatCounter kodu olmalı (ör. ogrenci-gunleri)');

  // iletişim
  const ig = c.iletisim.instagram;
  if (str(ig) && !/^[A-Za-z0-9._]+$/.test(ig)) err('iletisim', 'instagram yalnızca kullanıcı adı olmalı (@ ve link olmadan)');

  return { errors, warnings };
}
