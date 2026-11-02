import { esc, extLink } from '../lib.js';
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
  return section({ id, title: s.sectionTitle, lead, body: tiers });
}
