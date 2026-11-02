import { now } from './clock.js';

const DAY = 864e5;
const HOUR = 36e5;
const MIN = 6e4;

// Hero geri sayımı: ayarlar.json'daki start/end (data-* olarak HTML'de) kullanılır.
export function initCountdown(animate) {
  const el = document.querySelector('[data-countdown]');
  if (!el) return;
  const start = Date.parse(el.dataset.start);
  const end = Date.parse(el.dataset.end);
  const status = el.querySelector('[data-countdown-status]');
  const cells = {};
  for (const n of el.querySelectorAll('[data-unit]')) cells[n.dataset.unit] = n;
  const prev = {};
  let timer = 0;

  const set = (unit, value) => {
    const text = String(value).padStart(2, '0');
    if (prev[unit] === text) return;
    const node = cells[unit];
    node.textContent = text;
    // Web Animations: sınıf ekle/çıkar yöntemindeki zorunlu reflow olmadan
    if (animate && prev[unit] !== undefined && node.animate)
      node.animate(
        [
          { opacity: 0.25, transform: 'translateY(-30%)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    prev[unit] = text;
  };

  const showStatus = (state, text) => {
    el.dataset.state = state;
    status.textContent = text;
    status.hidden = false;
  };

  function tick() {
    const t = now();
    if (t >= end) {
      showStatus('ended', el.dataset.ended);
      return clearInterval(timer);
    }
    if (t >= start) return showStatus('live', el.dataset.live);
    let diff = start - t;
    const d = Math.floor(diff / DAY);
    diff -= d * DAY;
    const h = Math.floor(diff / HOUR);
    diff -= h * HOUR;
    const m = Math.floor(diff / MIN);
    const s = Math.floor((diff - m * MIN) / 1000);
    set('d', d);
    set('h', h);
    set('m', m);
    set('s', s);
  }

  tick();
  // Saniye sınırına hizala, sonra her saniye
  setTimeout(() => {
    tick();
    timer = setInterval(tick, 1000);
  }, 1000 - (now() % 1000));
}
