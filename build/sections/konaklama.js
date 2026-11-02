import { esc, icon, extLink } from '../lib.js';
import { section } from './_section.js';

export const id = 'konaklama';
export const nav = 'Konaklama';

export function render({ c }) {
  const k = c.konaklama;
  const options = (k.options || [])
    .map(
      (o) => `
      <li class="card stay" data-reveal data-spotlight>
        <p class="stay__type">${icon('bed')}${esc(o.type || 'Konaklama')}</p>
        <h3 class="card__title">${esc(o.name)}</h3>
        <dl class="stay__facts">
          ${o.area ? `<div><dt>Konum</dt><dd>${esc(o.area)}</dd></div>` : ''}
          ${o.price ? `<div><dt>Ücret</dt><dd>${esc(o.price)}</dd></div>` : ''}
        </dl>
        ${o.note ? `<p>${esc(o.note)}</p>` : ''}
        ${o.url ? `<a class="link-arrow" href="${esc(o.url)}" ${extLink}>Ayrıntılar${icon('external')}</a>` : ''}
      </li>`,
    )
    .join('');
  const notes = (k.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');
  const lead = k.intro ? `<p>${esc(k.intro)}</p>` : '';
  const body = `
    ${options ? `<ul class="grid grid--3">${options}</ul>` : ''}
    ${notes ? `<ul class="notes" data-reveal>${notes}</ul>` : ''}`;
  return section({ id, title: k.sectionTitle, lead, body });
}
