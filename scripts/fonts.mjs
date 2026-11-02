// Fontları Google Fonts'tan Türkçe'ye yetecek karakter alt kümesiyle (subset) indirir
// ve public/fonts/ altına koyar. Yalnızca karakter seti veya ağırlık değişirse çalıştır:
//   npm run fonts
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('public/fonts');

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');
// ASCII + Latin-1 (Ç Ö Ü â î û é …) + Türkçe (Ğ ğ İ ı Ş ş) + tipografik işaretler
const CHARS =
  range(0x20, 0x7e) +
  range(0xa0, 0xff) +
  'ĞğİıŞş' +
  '–—‘’‚“”„•…‹›€₺′″№';

const FONTS = [
  { family: 'Montserrat', weight: 800, file: 'montserrat-800.woff2' },
  { family: 'Open Sans', weight: 400, file: 'open-sans-400.woff2' },
  { family: 'Open Sans', weight: 600, file: 'open-sans-600.woff2' },
];

// woff2 dönmesi için güncel bir tarayıcı kimliği gerekiyor
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

await fs.mkdir(OUT, { recursive: true });
for (const f of FONTS) {
  const api = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family)}:wght@${f.weight}&text=${encodeURIComponent(CHARS)}&display=swap`;
  const css = await (await fetch(api, { headers: { 'User-Agent': UA } })).text();
  const src = css.match(/url\((https:[^)]+)\)\s*format\('woff2'\)/);
  if (!src) throw new Error(`${f.family} ${f.weight}: woff2 bulunamadı\n${css}`);
  const buf = Buffer.from(await (await fetch(src[1])).arrayBuffer());
  await fs.writeFile(path.join(OUT, f.file), buf);
  console.log(`${f.file}  ${(buf.length / 1024).toFixed(1)} KB`);
}
