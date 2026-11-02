import { now } from './clock.js';

// Etkinlik günü o an süren maddeyi "Şu an" ile işaretler, bitenleri soluklaştırır.
export function initProgramNow() {
  const items = [...document.querySelectorAll('[data-tl-item]')].map((el) => ({
    el,
    start: Date.parse(el.dataset.start),
    end: Date.parse(el.dataset.end),
    badge: el.querySelector('.tl-now'),
  }));
  if (!items.length) return;
  const dayStart = items[0].start - 2 * 36e5;
  const dayEnd = items[items.length - 1].end + 36e5;

  function update() {
    const t = now();
    for (const it of items) {
      const live = t >= it.start && t < it.end;
      it.el.classList.toggle('is-now', live);
      it.el.classList.toggle('is-done', t >= it.end && t < dayEnd);
      if (it.badge) it.badge.hidden = !live;
    }
  }

  const t = now();
  if (t < dayStart - 864e5 || t > dayEnd) return; // etkinlik günü değil
  update();
  setInterval(update, 30000);
}
