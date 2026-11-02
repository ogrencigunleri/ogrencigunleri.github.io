import { esc, icon, extLink } from '../lib.js';
import { section } from './_section.js';

export const id = 'mekan';
export const nav = 'Ulaşım';

const MODE_ICON = { metro: 'train', otobus: 'bus', arac: 'car', diger: 'pin' };

export function render({ c }) {
  const m = c.mekan;
  const transport = (m.transport || [])
    .map(
      (t) => `
      <li class="card transport" data-reveal>
        <span class="transport__icon">${icon(MODE_ICON[t.type] || 'pin')}</span>
        <div><h3 class="card__title">${esc(t.title)}</h3>${t.text ? `<p>${esc(t.text)}</p>` : ''}</div>
      </li>`,
    )
    .join('');
  const notes = (m.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');

  const body = `
    <div class="venue">
      <div class="card venue__card" data-reveal>
        <p class="venue__label">${icon('pin')}Mekân</p>
        <h3 class="venue__name">${esc(m.name)}</h3>
        <p class="venue__addr">${esc([m.address, m.city].filter(Boolean).join(', '))}</p>
        ${m.mapsUrl ? `<a class="btn btn--primary" href="${esc(m.mapsUrl)}" ${extLink} data-magnetic>${icon('map')}<span>Haritada aç</span></a>` : ''}
      </div>
      ${transport ? `<ul class="venue__transport">${transport}</ul>` : ''}
    </div>
    ${notes ? `<ul class="notes" data-reveal>${notes}</ul>` : ''}`;
  return section({ id, title: m.sectionTitle, body });
}
