import { esc, icon, instagramUrl, extLink, registration, trTime, publicPath, shareButton } from '../lib.js';

export function renderHero({ c, dev, siteUrl, firstSectionId }) {
  const s = c.ayarlar;
  const ig = c.iletisim.instagram;
  const reg = registration(c, dev);
  const regOpen = reg.show;
  const startTime = trTime(s.start.slice(11, 16));
  const numeral = s.edition.replace(/\D/g, '');

  const actions = [
    reg.cta &&
      `<a class="btn btn--primary btn--lg" href="${esc(reg.href)}"${reg.external ? ` ${extLink}` : ''} data-magnetic data-reg-cta><span>${esc(c.kayit.buttonText)}</span>${icon(reg.external ? 'arrow-right' : 'arrow-down', reg.external ? '' : 'i--down')}</a>`,
    c.program.visible &&
      `<a class="btn ${reg.cta ? 'btn--ghost' : 'btn--primary'} btn--lg" href="#program" data-magnetic><span>Programı incele</span>${icon('arrow-down', 'i--down')}</a>`,
  ].filter(Boolean);

  return `
<section class="hero" id="top" aria-labelledby="hero-title">
  <div class="hero__bg" aria-hidden="true">
    <canvas class="hero__canvas"></canvas>
    <div class="hero__sweep"></div>
    <div class="hero__numeral">${esc(numeral)}</div>
  </div>
  <div class="container hero__inner" data-hero-content>
    <p class="hero__presenter hero-in" style="--i:0">${
      s.organizer.logo
        ? `<img class="hero__org-logo" src="${esc(publicPath(s.organizer.logo))}" width="32" height="32" alt="" decoding="async">`
        : '<span class="hero__spark" aria-hidden="true"></span>'
    }${esc(s.hero.presenter)}</p>
    <h1 class="hero__title" id="hero-title"><span class="hero__edition">${esc(s.edition)}</span> ${esc(s.eventName)}</h1>
    <p class="hero__tagline hero-in" style="--i:1">${esc(s.tagline)}</p>
    <ul class="hero__meta hero-in" style="--i:2">
      <li>${icon('calendar')}<span><time datetime="${esc(s.start)}">${esc(s.dateLabel)}</time> · ${startTime}</span></li>
      <li>${icon('pin')}<span>${esc(c.mekan.name)}, ${esc(c.mekan.city)}${c.mekan.visible ? ` <a class="hero__meta-link" href="#mekan">Nasıl gidilir?</a>` : ''}</span></li>
    </ul>
    <div class="countdown hero-in" style="--i:3" data-countdown data-start="${esc(s.start)}" data-end="${esc(s.end)}"
      data-live="${esc(s.countdown.live)}" data-ended="${esc(s.countdown.ended)}">
      <p class="countdown__label" id="countdown-label">${esc(s.countdown.label)}</p>
      <div class="countdown__grid" role="timer" aria-labelledby="countdown-label">
        ${[
          ['d', 'Gün'],
          ['h', 'Saat'],
          ['m', 'Dakika'],
          ['s', 'Saniye'],
        ]
          .map(
            ([u, label]) =>
              `<div class="countdown__cell"><span class="countdown__num" data-unit="${u}">--</span><span class="countdown__unit">${label}</span></div>`,
          )
          .join('')}
      </div>
      <p class="countdown__status" data-countdown-status hidden></p>
    </div>
    ${actions.length ? `<div class="hero__actions hero-in" style="--i:4">${actions.join('')}</div>` : ''}
    ${
      !regOpen && ig
        ? `<p class="hero__note hero-in" style="--i:5">${esc(s.hero.registrationPendingNote)} <a href="${instagramUrl(ig)}" ${extLink}>${icon('instagram')}@${esc(ig)}</a></p>`
        : ''
    }
    <div class="hero-in" style="--i:5">${shareButton(c, siteUrl, 'share-btn--hero')}</div>
  </div>
  ${firstSectionId ? `<a class="hero__scroll" href="#${firstSectionId}" aria-label="Aşağı kaydır" tabindex="-1">${icon('arrow-down')}</a>` : ''}
</section>`;
}
