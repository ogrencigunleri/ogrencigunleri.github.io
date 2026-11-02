// Hero arka planı: diş minesinin prizmatik/kristal yapısından esinli üçgen-altıgen kafes.
// Masaüstü + fare (full): kafes canvas'ta canlı; üzerinden ışık dalgası geçer, imleç çevresi parlar.
// Telefon / diğer durumlar: kafes bir kez çizilir; canlılığı yalnız GPU'da çalışan CSS kayması
// ve ışık geçişi verir (ana iş parçacığına yük yok). Kare süresi uzarsa canvas tek kareye düşer.
import { finePointer } from './perf.js';

const TAU = Math.PI * 2;
const BUCKETS = 6;
const STATIC_T = 4.2; // hareketsiz karede kullanılan an (s)

export function startHeroBackground(canvas, tier, onSlowDevice) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const hero = canvas.closest('.hero');
  const fine = finePointer();
  let animated = tier === 'full' && fine;

  let w = 0;
  let h = 0;
  let n = 0;
  let xs, ys, phase, px, py, glow, edges;
  const edgeBuckets = Array.from({ length: BUCKETS }, () => []);
  const nodeBuckets = Array.from({ length: 4 }, () => []);
  const pointer = { x: -1e5, y: -1e5 };
  let raf = 0;
  let last = 0;
  let inView = true;
  const t0 = performance.now();
  const gaps = [];

  function build() {
    // offset* düzen boyutudur; kayma animasyonunun scale'inden etkilenmez
    w = canvas.offsetWidth;
    h = canvas.offsetHeight;
    if (!w || !h) return false;
    // Hareketsiz kafes soluk bir arka plan: 1x çizmek yeterli ve tek seferlik çizimi ~2 kat hızlandırır
    const dpr = animated ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spacing = w < 640 ? 46 : 62;
    const rowH = (spacing * Math.sqrt(3)) / 2;
    const cols = Math.ceil(w / spacing) + 3;
    const rows = Math.ceil(h / rowH) + 3;
    n = cols * rows;
    xs = new Float32Array(n);
    ys = new Float32Array(n);
    phase = new Float32Array(n);
    px = new Float32Array(n);
    py = new Float32Array(n);
    glow = new Float32Array(n);
    const e = [];
    for (let r = 0; r < rows; r++) {
      const odd = r % 2;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        xs[i] = (c - 1) * spacing + (odd ? spacing / 2 : 0);
        ys[i] = (r - 1) * rowH;
        phase[i] = Math.random() * TAU;
        if (c + 1 < cols) e.push(i, i + 1);
        if (r + 1 < rows) {
          const dl = c - (odd ? 0 : 1);
          const dr = c + (odd ? 1 : 0);
          if (dl >= 0) e.push(i, (r + 1) * cols + dl);
          if (dr < cols) e.push(i, (r + 1) * cols + dr);
        }
      }
    }
    edges = Uint32Array.from(e);
    return true;
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const amp = animated ? 3 : 0;
    const R = 180;
    for (let i = 0; i < n; i++) {
      const x = xs[i];
      const y = ys[i];
      const ph = phase[i];
      px[i] = x + Math.sin(t * 0.55 + ph) * amp;
      py[i] = y + Math.cos(t * 0.45 + ph * 1.7) * amp;
      const wave =
        0.62 * Math.sin(x * 0.0062 + y * 0.0041 - t * 0.5) + 0.38 * Math.sin(x * 0.003 - y * 0.0057 + t * 0.3 + 1.3);
      let g = (wave + 1) * 0.5;
      g = g * g * g; // ince ışık bantları
      if (animated) {
        const dx = px[i] - pointer.x;
        const dy = py[i] - pointer.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) g += (1 - d / R) * 0.6;
      }
      glow[i] = g > 1 ? 1 : g;
    }

    for (const b of edgeBuckets) b.length = 0;
    for (let k = 0; k < edges.length; k += 2) {
      const a = edges[k];
      const b = edges[k + 1];
      const bi = Math.min(BUCKETS - 1, ((glow[a] + glow[b]) * 0.5 * BUCKETS) | 0);
      edgeBuckets[bi].push(a, b);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#3ddbd3';
    for (let bi = 0; bi < BUCKETS; bi++) {
      const list = edgeBuckets[bi];
      if (!list.length) continue;
      ctx.globalAlpha = 0.05 + Math.pow(bi / (BUCKETS - 1), 1.5) * 0.5;
      ctx.beginPath();
      for (let j = 0; j < list.length; j += 2) {
        ctx.moveTo(px[list[j]], py[list[j]]);
        ctx.lineTo(px[list[j + 1]], py[list[j + 1]]);
      }
      ctx.stroke();
    }

    for (const b of nodeBuckets) b.length = 0;
    for (let i = 0; i < n; i++) if (glow[i] > 0.2) nodeBuckets[Math.min(3, ((glow[i] - 0.2) * 5) | 0)].push(i);
    ctx.fillStyle = '#8af0ea';
    for (let bi = 0; bi < 4; bi++) {
      const list = nodeBuckets[bi];
      if (!list.length) continue;
      const r = 1 + bi * 0.55;
      ctx.globalAlpha = 0.35 + bi * 0.2;
      ctx.beginPath();
      for (const i of list) {
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(time) {
    raf = requestAnimationFrame(frame);
    // Kareler arası süre çizim + boyama maliyetini de yansıtır; ilk 40 karede ölçülür
    if (gaps.length < 40 && last) {
      gaps.push(time - last);
      if (gaps.length === 40) {
        gaps.sort((a, b) => a - b);
        if (gaps[20] > 40) return downgrade();
      }
    }
    if (time - last < 1000 / 60 - 2) return;
    last = time;
    draw((time - t0) / 1000);
  }

  function downgrade() {
    animated = false;
    stop();
    draw(STATIC_T);
    onSlowDevice?.();
  }
  const start = () => {
    if (animated && !raf && inView && !document.hidden) raf = requestAnimationFrame(frame);
  };
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  if (!build()) return;
  draw(animated ? 0 : STATIC_T);
  canvas.classList.add('is-ready');
  if (!animated && tier === 'full') hero.classList.add('hero--drift');
  start();

  let resizeQueued = false;
  new ResizeObserver(() => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      if (build()) draw(animated ? (performance.now() - t0) / 1000 : STATIC_T);
    });
  }).observe(canvas);

  if (!animated) return;
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    inView ? start() : stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  hero.addEventListener(
    'pointermove',
    (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -1e5;
  });
}
