import './styles/main.css';
import { detectMotionTier, setMotionTier, finePointer } from './js/perf.js';
import { initHeader } from './js/header.js';
import { initCountdown } from './js/countdown.js';
import { initProgramNow } from './js/program-now.js';
import { initSpeakers } from './js/speakers.js';
import { initRoutes } from './js/routes.js';
import { initShare } from './js/share.js';
import { now } from './js/clock.js';
import { startHeroBackground } from './js/hero-bg.js';

const tier = detectMotionTier();
setMotionTier(tier);

initHeader();
initCountdown(tier !== 'none');
initProgramNow();
initSpeakers();
initRoutes();
initShare();

// KVKK aydınlatma metni footer'da kapalı durur; #kvkk bağlantısı (ya da adres) açar.
// Capture aşaması: Lenis'in kaydırma işleyicisinden önce açılsın ki doğru yere kaysın.
const kvkkBox = document.getElementById('kvkk');
if (kvkkBox) {
  if (location.hash === '#kvkk') kvkkBox.open = true;
  document.addEventListener('click', (e) => e.target.closest?.('a[href="#kvkk"]') && (kvkkBox.open = true), true);
}

// Son kayıt zamanı geçtiyse formu "Kayıtlar kapandı" kartına çevir, "Kayıt Ol" düğmelerini gizle
// (sayfa son tarihten önce derlenmiş olsa da). Apps Script de geç gelen kaydı reddeder.
const regRoot = document.querySelector('[data-closes-at]');
const regClosed = regRoot && now() >= Date.parse(regRoot.dataset.closesAt);
if (regClosed) {
  regRoot.hidden = true;
  document.querySelector('[data-reg-closed]')?.removeAttribute('hidden');
  document.querySelector('.reg-deadline')?.setAttribute('hidden', '');
  for (const el of document.querySelectorAll('[data-reg-cta], [data-reg-bar]')) el.hidden = true;
}

// Workshop duyurusu: açılış/kapanış saatine göre metin ve düğme (sayfa daha önce derlenmiş olabilir;
// sayfa açıkken saat gelince de değişir)
const ws = document.querySelector('[data-ws]');
if (ws) {
  const opens = Date.parse(ws.dataset.opensAt);
  const closes = Date.parse(ws.dataset.closesAt);
  const update = () => {
    const t = now();
    const s = t < opens ? 'once' : t > closes ? 'kapali' : 'acik';
    for (const el of ws.querySelectorAll('[data-ws-state]')) el.hidden = el.dataset.wsState !== s;
    ws.querySelector('[data-ws-cta]').hidden = s === 'kapali';
    const next = (s === 'once' ? opens : closes) - t;
    if (s !== 'kapali' && next < 864e5) setTimeout(update, next + 500);
  };
  update();
}

// Kayıt formu ve "Kaydını sorgula" kodu bölüm ekrana yaklaşınca yüklenir (sorgu, kayıtlar kapansa da)
const regSection = document.getElementById('kayit');
const lookupBox = regSection?.querySelector('[data-lookup]');
if (regSection && (!regClosed || lookupBox)) {
  const loadRegister = () => {
    if (!regClosed) import('./js/register.js').then((m) => m.initRegister(regSection));
    if (lookupBox) import('./js/lookup.js').then((m) => m.initLookup(lookupBox));
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        loadRegister();
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(regSection);
  } else loadRegister();
}

// Kartlarda imleci izleyen ışık (yalnız fare/trackpad)
if (finePointer()) {
  document.addEventListener(
    'pointermove',
    (e) => {
      const el = e.target.closest?.('[data-spotlight]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}

// Hero arka planı ve GSAP/Lenis sayfa yüklendikten sonra, boşta iken başlar:
// ilk boyamayı, LCP'yi ve kayıt butonunu geciktirmez
const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300));
function afterLoad() {
  idle(
    () => {
      const canvas = document.querySelector('.hero__canvas');
      if (canvas) startHeroBackground(canvas, tier, () => setMotionTier('lite'));
      if (tier !== 'none') import('./js/motion.js').then((m) => m.initMotion());
    },
    { timeout: 2500 },
  );
}
if (document.readyState === 'complete') afterLoad();
else window.addEventListener('load', afterLoad, { once: true });
