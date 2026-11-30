import { esc, icon } from '../lib.js';
import { section, paragraphs } from './_section.js';

export const id = 'workshop';
export const nav = 'Workshop';

// Başvuru sayfası public/workshop/ (kendi Apps Script'i var). Bu bölüm yalnızca duyuru + bağlantı:
// durum build anına göre yazılır, main.js sayfa açıkken saate göre günceller.
// Saatler workshop tablosundaki "Ayarlar" sayfasıyla aynı tutulmalı.
export const stateAt = (w, t) => (t < Date.parse(w.opensAt) ? 'once' : t > Date.parse(w.closesAt) ? 'kapali' : 'acik');
const STATUS_ICON = { once: 'clock', acik: 'check-circle', kapali: 'clock' };

export function render({ c }) {
  const w = c.workshop;
  const now = stateAt(w, Date.now());
  const status = Object.entries(w.status)
    .map(
      ([s, text]) => `
      <p class="ws__status ws__status--${s}" data-ws-state="${s}"${s === now ? '' : ' hidden'}>${icon(STATUS_ICON[s])}<span>${esc(text)}</span></p>`,
    )
    .join('');
  const details = (w.details || []).map((d) => `<li class="chip chip--muted">${esc(d)}</li>`).join('');
  const body = `
    <div class="card ws" data-ws data-opens-at="${esc(w.opensAt)}" data-closes-at="${esc(w.closesAt)}" data-reveal>
      ${status}
      <div class="ws__text">${paragraphs(w.paragraphs)}</div>
      ${details ? `<ul class="ws__details">${details}</ul>` : ''}
      <div class="ws__cta" data-ws-cta${now === 'kapali' ? ' hidden' : ''}>
        ${w.ctaText ? `<p>${esc(w.ctaText)}</p>` : ''}
        <a class="btn btn--primary" href="./${esc(w.url)}"><span>${esc(w.buttonText)}</span>${icon('arrow-right')}</a>
      </div>
    </div>`;
  return section({ id, title: w.sectionTitle, eyebrow: w.eyebrow, body });
}
