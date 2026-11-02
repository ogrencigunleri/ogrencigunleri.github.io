import { esc, icon, extLink, instagramUrl } from '../lib.js';
import { section } from './_section.js';

export const id = 'sponsorlar';
export const nav = 'Sponsorlar';

function logo(sp) {
  const inner = sp.logo
    ? `<img src="./${esc(sp.logo.replace(/^\.?\//, ''))}" alt="${esc(sp.name)}" loading="lazy" decoding="async">`
    : `<span class="sponsor__name">${esc(sp.name)}</span>`;
  return sp.url
    ? `<a class="sponsor" href="${esc(sp.url)}" ${extLink} data-reveal>${inner}</a>`
    : `<div class="sponsor" data-reveal>${inner}</div>`;
}

export function render({ c }) {
  const s = c.sponsorlar;
  const ig = c.iletisim.instagram;
  // Logolar gelmeden önce de bölüm açık: stant, ödül ve Instagram bilgisi kartlarda
  const points = (s.points || [])
    .map(
      (p) => `
      <li class="card sponsor-point" data-reveal data-spotlight>
        <span class="sponsor-point__icon">${icon(p.icon || 'info')}</span>
        <h3 class="card__title">${esc(p.title)}</h3>
        ${p.text ? `<p>${esc(p.text)}</p>` : ''}
        ${p.instagram && ig ? `<a class="link-arrow sponsor-point__link" href="${instagramUrl(ig)}" ${extLink}>${icon('instagram')}@${esc(ig)}</a>` : ''}
      </li>`,
    )
    .join('');
  const tiers = (s.tiers || [])
    .filter((t) => (t.sponsors || []).length)
    .map(
      (t) => `
      <div class="sponsor-tier">
        ${t.name ? `<h3 class="sponsor-tier__name" data-reveal>${esc(t.name)}</h3>` : ''}
        <div class="sponsor-grid">${t.sponsors.map((sp) => `<div class="sponsor-cell">${logo(sp)}</div>`).join('')}</div>
      </div>`,
    )
    .join('');
  const lead = s.intro ? `<p>${esc(s.intro)}</p>` : '';
  const body = `${points ? `<ul class="grid grid--3 sponsor-points">${points}</ul>` : ''}${tiers}`;
  return section({ id, title: s.sectionTitle, eyebrow: s.eyebrow, lead, body });
}
