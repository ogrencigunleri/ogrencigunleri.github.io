// Kaydırmaya bağlı hareketler (GSAP + ScrollTrigger, masaüstünde Lenis).
// Sayfa yüklendikten sonra ayrı parça olarak gelir; reduced-motion'da hiç yüklenmez.
// Kural: içerik JS olmadan da görünür; yalnızca ekranın altında kalan öğeler önce gizlenip sonra açılır.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { finePointer } from './perf.js';

gsap.registerPlugin(ScrollTrigger);

// tokens.css'teki --ease-out / --dur-3 karşılıkları
const EASE = 'expo.out';
const DUR = 0.9;

const belowFold = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

export async function initMotion() {
  const tier = document.documentElement.dataset.motion;
  if (tier === 'none') return;
  const fine = finePointer();
  if (tier === 'full' && fine) await initLenis();

  scrollProgress();
  sectionHeads();
  reveals();
  timeline();
  if (tier === 'full') heroParallax();
  if (tier === 'full' && fine) magnetic();
  ScrollTrigger.refresh();
  // İçerik yüksekliği değişince (ör. ulaşım sekmesi) tetik noktalarını yeniden hesapla
  window.addEventListener('content:resize', () => ScrollTrigger.refresh());
}

async function initLenis() {
  const { default: Lenis } = await import('lenis');
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}

function scrollProgress() {
  const bar = document.querySelector('[data-scroll-progress]');
  if (!bar) return;
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

function sectionHeads() {
  for (const section of document.querySelectorAll('.section')) {
    gsap.fromTo(
      section,
      { '--divider': 0 },
      { '--divider': 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 55%', scrub: 0.5 } },
    );
    const title = section.querySelector('[data-split]');
    if (!title || !belowFold(title)) continue;
    const words = title.querySelectorAll('.w__i');
    gsap.set(words, { yPercent: 115 });
    ScrollTrigger.create({
      trigger: title,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.1, ease: EASE, stagger: 0.07 }),
    });
  }
}

// opacity kullanılır (visibility değil): gizli öğeler klavyeyle odaklanabilir kalsın
function reveals() {
  const items = gsap.utils.toArray('[data-reveal]').filter(belowFold);
  gsap.set(items, { opacity: 0, y: 26 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: DUR, ease: EASE, stagger: 0.08, overwrite: true }),
  });
}

function timeline() {
  const tl = document.querySelector('[data-timeline]');
  if (!tl) return;
  const progress = tl.querySelector('[data-timeline-progress]');
  gsap.fromTo(
    progress,
    { scaleY: 0 },
    { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } },
  );

  const items = [...tl.querySelectorAll('.tl-item')];
  for (const item of items) {
    ScrollTrigger.create({
      trigger: item.querySelector('.tl-dot'),
      start: 'center 65%',
      onEnter: () => item.classList.add('is-reached'),
      onLeaveBack: () => item.classList.remove('is-reached'),
    });
  }
  const hidden = items.filter(belowFold);
  gsap.set(hidden, { opacity: 0, x: -18 });
  ScrollTrigger.batch(hidden, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, duration: DUR, ease: EASE, stagger: 0.09, overwrite: true }),
  });
}

function heroParallax() {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 860px)', () => {
    const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('[data-hero-content]', { y: -70, opacity: 0.25, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__numeral', { yPercent: -38, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('.hero__canvas', { y: 90, ease: 'none', scrollTrigger: { ...st } });
  });
}

function magnetic() {
  const clamp = gsap.utils.clamp(-7, 7);
  for (const el of document.querySelectorAll('[data-magnetic]')) {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo(clamp((e.clientX - (r.left + r.width / 2)) * 0.18));
      yTo(clamp((e.clientY - (r.top + r.height / 2)) * 0.3));
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  }
}
