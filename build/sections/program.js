import { esc, icon, initials, eventDay, isoAt, trTime, minutesBetween, extLink, publicPath, avatarPath } from '../lib.js';
import { googleCalendarUrl } from '../calendar.js';
import { section } from './_section.js';

export const id = 'program';
export const nav = 'Program';

const TYPE_ICON = { kayit: 'badge', acilis: 'mic', mola: 'coffee', yemek: 'meal', kapanis: 'trophy', diger: 'clock' };
const DETAIL_LABEL = { yemek: 'Menü' };

function avatar(sp) {
  if (sp.photo)
    return `<img class="avatar avatar--photo" src="${esc(publicPath(avatarPath(sp.photo)))}" width="48" height="48" alt="" loading="lazy" decoding="async">`;
  return `<span class="avatar avatar--mono" aria-hidden="true">${esc(initials(sp.name))}</span>`;
}

function item(it, ctx, sessionNo) {
  const day = eventDay(ctx.c.ayarlar);
  const start = isoAt(day, it.start);
  const end = isoAt(day, it.end);
  const mins = minutesBetween(it.start, it.end);
  const isSession = it.type === 'oturum';
  const sp = it.speaker ? ctx.speakersById[it.speaker] : null;
  const speakerLink = sp && ctx.c.konusmacilar.visible ? `#konusmaci-${sp.id}` : '';

  const time = `<div class="tl-time"><time datetime="${start}">${trTime(it.start)}</time><span aria-hidden="true">–</span><span class="sr-only">ile</span><time datetime="${end}">${trTime(it.end)}</time></div>`;
  const node = `<div class="tl-node" aria-hidden="true"><span class="tl-dot">${isSession ? sessionNo : icon(TYPE_ICON[it.type] || 'clock')}</span></div>`;
  const now = `<span class="tl-now" hidden><span class="tl-now__pulse"></span>Şu an</span>`;
  const meta = `<span class="tl-dur">${mins} dk</span>${now}`;

  let card;
  if (isSession) {
    const name = sp ? `<span class="tl-speaker__title">${esc(sp.title)}</span> ${esc(sp.name)}` : '';
    card = `
      <div class="tl-card tl-card--session" data-spotlight>
        <p class="tl-label"><span class="chip chip--accent">${esc(it.label || `${sessionNo}. Oturum`)}</span>${meta}</p>
        <h3 class="tl-title">${esc(it.title)}</h3>
        ${
          sp
            ? `<p class="tl-speaker">${avatar(sp)}${speakerLink ? `<a href="${speakerLink}">${name}</a>` : `<span>${name}</span>`}</p>`
            : ''
        }
        ${it.detail ? `<p class="tl-detail">${esc(it.detail)}</p>` : ''}
      </div>`;
  } else {
    const label = DETAIL_LABEL[it.type];
    card = `
      <div class="tl-card tl-card--compact">
        <div class="tl-compact__head"><h3 class="tl-title">${esc(it.title)}</h3>${meta}</div>
        ${it.detail ? `<p class="tl-detail">${label ? `<span class="tl-detail__label">${label}:</span> ` : ''}${esc(it.detail)}</p>` : ''}
      </div>`;
  }

  return `
    <li class="tl-item tl-item--${it.type}" data-tl-item data-start="${start}" data-end="${end}">
      ${time}${node}${card}
    </li>`;
}

export function render(ctx) {
  const p = ctx.c.program;
  const s = ctx.c.ayarlar;
  const items = p.items;
  let n = 0;
  const list = items.map((it) => item(it, ctx, it.type === 'oturum' ? ++n : 0)).join('');
  const speakers = new Set(items.map((i) => i.speaker).filter(Boolean)).size;

  const facts = [
    `${icon('clock')}${trTime(items[0].start)}–${trTime(items[items.length - 1].end)}`,
    n && `${icon('mic')}${n} oturum`,
    speakers && `${icon('badge')}${speakers} konuşmacı`,
  ].filter(Boolean);

  const lead = `
    ${p.intro ? `<p>${esc(p.intro)}</p>` : ''}
    <ul class="facts">${facts.map((f) => `<li>${f}</li>`).join('')}</ul>`;

  const body = `
    <div class="timeline" data-timeline>
      <div class="timeline__rail" aria-hidden="true"><div class="timeline__progress" data-timeline-progress></div></div>
      <ol class="timeline__list">${list}</ol>
    </div>
    <div class="program__actions" data-reveal>
      <a class="btn btn--ghost btn--sm" href="${esc(googleCalendarUrl(ctx.c, ctx.siteUrl))}" ${extLink}>${icon('calendar-plus')}<span>Google Takvim'e ekle</span></a>
      <a class="btn btn--ghost btn--sm" href="./takvim.ics" download="ogrenci-gunleri.ics">${icon('download')}<span>Takvim dosyası (.ics)</span></a>
    </div>`;

  return section({ id, title: p.sectionTitle, eyebrow: s.dateLabel, lead, body });
}
