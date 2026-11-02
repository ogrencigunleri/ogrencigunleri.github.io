// Build çıktısını (dist/) yerel sunucuda açar, ekran görüntüsü alır, konsol hatalarını yakalar.
//   npm run build && npm run shots
// Çıktı: screenshots/*.png (git'e girmez). Konsol hatası veya taşma varsa çıkış kodu 1.
import fs from 'node:fs';
import { preview } from 'vite';
import { launchBrowser } from './browser.mjs';

const OUT = 'screenshots';
fs.mkdirSync(OUT, { recursive: true });

const server = await preview({ preview: { port: 4174, strictPort: true }, logLevel: 'warn' });
const base = server.resolvedUrls.local[0];
const browser = await launchBrowser();
const problems = [];

async function open(name, { width, height, mobile = false, reducedMotion = 'no-preference', query = '' }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion,
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
  });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`[${name}] konsol: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`[${name}] hata: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`[${name}] istek başarısız: ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`[${name}] ${r.status()}: ${r.url()}`));
  await page.goto(base + query, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

// Sayfayı yavaşça kaydırıp kaydırmaya bağlı animasyonları tetikler
async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y <= h; y += Math.round(vh * 0.6)) {
    await page.evaluate((yy) => (window.__lenis ? window.__lenis.scrollTo(yy, { immediate: true }) : window.scrollTo(0, yy)), y);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1200);
}

async function overflowCheck(page, name) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (over > 0) problems.push(`[${name}] yatay taşma: ${over}px`);
}

const runs = [
  { name: 'mobil-390', width: 390, height: 844, mobile: true },
  { name: 'mobil-360', width: 360, height: 740, mobile: true },
  { name: 'masaustu-1440', width: 1440, height: 900 },
];

for (const r of runs) {
  const { ctx, page } = await open(r.name, r);
  await page.waitForTimeout(2200); // hero giriş animasyonu
  await page.screenshot({ path: `${OUT}/${r.name}-ilk-ekran.png` });
  await overflowCheck(page, r.name);
  await scrollThrough(page);
  // Görünür her bölümün yakın çekimi: screenshots/<çalıştırma>-bolum-<id>.png
  if (r.name !== 'mobil-360')
    for (const id of await page.$$eval('main > section.section', (els) => els.map((e) => e.id)))
      await page.locator(`#${id}`).screenshot({
        path: `${OUT}/${r.name}-bolum-${id}.png`,
        // Sabit öğeler uzun öğe çekiminde içeriğin üstüne biner; yalnız çekim sırasında gizlenir
        style: '.site-header,.skip-link,.scroll-progress,.reg-bar{visibility:hidden!important}',
      });
  await page.evaluate(() => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${r.name}-tam.png`, fullPage: true });
  await ctx.close();
}

// Hareketsiz sürüm (prefers-reduced-motion) ve etkinlik günü "Şu an" durumu
{
  const { ctx, page } = await open('azaltilmis-hareket', { width: 390, height: 844, mobile: true, reducedMotion: 'reduce' });
  const motion = await page.evaluate(() => document.documentElement.dataset.motion);
  if (motion !== 'none') problems.push(`[azaltilmis-hareket] data-motion="${motion}", "none" bekleniyordu`);
  await page.screenshot({ path: `${OUT}/azaltilmis-hareket-tam.png`, fullPage: true });
  await ctx.close();
}
{
  const { ctx, page } = await open('etkinlik-gunu', { width: 390, height: 844, mobile: true, query: '?simdi=2026-12-05T10:30' });
  const now = await page.locator('.tl-item.is-now .tl-title').allTextContents();
  const status = await page.locator('[data-countdown-status]').textContent();
  console.log(`?simdi=2026-12-05T10:30 → şu an: ${now.join(' | ') || '(yok)'} / geri sayım: ${status}`);
  if (!now.length) problems.push('[etkinlik-gunu] "Şu an" işaretlenmedi');
  await page.locator('.tl-item.is-now').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/etkinlik-gunu-simdi.png` });
  await ctx.close();
}

await browser.close();
await server.close();

for (const f of fs.readdirSync(OUT)) console.log(`${OUT}/${f}`);
if (problems.length) {
  console.error(`\n${problems.length} sorun:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('\nKonsol hatası yok, yatay taşma yok.');
