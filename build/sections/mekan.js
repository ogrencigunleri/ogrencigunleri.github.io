import { esc, icon, extLink } from '../lib.js';
import { section } from './_section.js';

export const id = 'mekan';
export const nav = 'Ulaşım';

const ROUTE_ICON = { metro: 'train', otogar: 'bus', gar: 'train', havalimani: 'plane', otobus: 'bus', diger: 'pin' };
const STEP_LABEL = { stop: 'İniş durağı' };

// "EGO 339 — Kızılay'dan…" → hat adı kalın, açıklama normal
function line(text) {
  const [head, ...rest] = text.split(' — ');
  return rest.length ? `<li><strong>${esc(head)}</strong> ${esc(rest.join(' — '))}</li>` : `<li>${esc(text)}</li>`;
}

function node({ kind = 'step', label, title, text, lines, extra = [], link, next }) {
  return `
        <li class="route-node route-node--${kind}">
          <div class="route-node__card">
            ${label ? `<p class="route-node__label">${esc(label)}</p>` : ''}
            <p class="route-node__title">${esc(title)}</p>
            ${text ? `<p class="route-node__text">${esc(text)}</p>` : ''}
            ${lines?.length ? `<ul class="route-node__lines">${lines.map(line).join('')}</ul>` : ''}
            ${extra.map((t) => `<p class="route-node__text">${esc(t)}</p>`).join('')}
            ${link ? `<a class="link-arrow route-node__link" href="${esc(link.url)}" ${extLink}>${icon('pin')}${esc(link.label)}${icon('external')}</a>` : ''}
          </div>
          ${next ? `<p class="route-node__next">${esc(next)}</p>` : ''}
        </li>`;
}

export function render({ c }) {
  const m = c.mekan;
  const routes = m.routes || [];
  const mapsLabel = m.mapsLabel || 'Haritada aç';
  const mapLink = m.mapsUrl ? { url: m.mapsUrl, label: mapsLabel } : null;
  // Her güzergâhın son kutusu: mekân bilgisinden (adres tek yerde durur)
  const arrival = node({
    kind: 'end',
    label: 'Varış',
    title: m.campus || m.name,
    extra: [m.address, m.hall].filter(Boolean),
    link: mapLink,
  });

  const tabs = routes
    .map(
      (r, i) => `
        <button class="routes__tab" type="button" role="tab" id="rota-tab-${esc(r.id)}" aria-controls="rota-${esc(r.id)}"
          aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${icon(ROUTE_ICON[r.type] || 'pin')}<span>${esc(r.tab)}</span></button>`,
    )
    .join('');

  const panels = routes
    .map(
      (r, i) => `
      <div class="route" id="rota-${esc(r.id)}" role="tabpanel" aria-labelledby="rota-tab-${esc(r.id)}" tabindex="0"${i ? ' hidden' : ''}>
        <h4 class="route__title">${icon(ROUTE_ICON[r.type] || 'pin')}${esc(r.title)}</h4>
        ${r.summary ? `<p class="route__summary">${esc(r.summary)}</p>` : ''}
        <ol class="route__steps">${r.steps.map((s) => node({ ...s, label: STEP_LABEL[s.kind] })).join('')}${arrival}</ol>
        ${r.note ? `<p class="route__note">${icon('info')}<span>${esc(r.note)}</span></p>` : ''}
      </div>`,
    )
    .join('');

  const notes = (m.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');

  const body = `
    <div class="venue">
      <div class="card venue__card" data-reveal>
        <p class="venue__label">${icon('pin')}Mekân</p>
        <h3 class="venue__name">${esc(m.hall || m.name)}</h3>
        ${m.campus ? `<p class="venue__campus">${esc(m.campus)}</p>` : ''}
        <p class="venue__addr">${esc([m.address, m.city].filter(Boolean).join(', '))}</p>
        ${m.mapsUrl ? `<a class="btn btn--primary" href="${esc(m.mapsUrl)}" ${extLink} data-magnetic>${icon('map')}<span>${esc(mapsLabel)}</span>${icon('external')}</a>` : ''}
      </div>
      ${
        routes.length
          ? `<div class="routes" data-routes data-reveal>
        <h3 class="routes__heading" id="rota-baslik">${esc(m.routesTitle || 'Nasıl gelinir?')}</h3>
        <div class="routes__tabs" role="tablist" aria-labelledby="rota-baslik">${tabs}</div>
        ${panels}
      </div>`
          : ''
      }
    </div>
    ${notes ? `<ul class="notes" data-reveal>${notes}</ul>` : ''}`;
  return section({ id, title: m.sectionTitle, body });
}
