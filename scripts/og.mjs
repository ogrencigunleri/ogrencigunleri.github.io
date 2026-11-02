// Paylaşım görseli (public/og.jpg, 1200x630) ve ikonları (apple-touch-icon.png, favicon-32.png)
// içerik dosyalarından üretir. Ad, tarih veya mekân değişince çalıştır:  npm run og
import fs from 'node:fs';
import path from 'node:path';
import { loadContent } from '../build/content.js';
import { launchBrowser } from './browser.mjs';

const root = process.cwd();
const pub = (f) => path.join(root, 'public', f);
const { content: c, errors } = loadContent(root);
if (errors.length) throw new Error(errors.join('\n'));
const s = c.ayarlar;

const font = (file) => `data:font/woff2;base64,${fs.readFileSync(pub(`fonts/${file}`)).toString('base64')}`;
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const favicon = fs.readFileSync(pub('favicon.svg'), 'utf8');
// Düzenleyen satırında topluluk logosu (yoksa etkinliğin "5" işareti)
const logoFile = s.organizer.logo && pub(s.organizer.logo.replace(/^\.?\//, ''));
const orgMark = logoFile
  ? `<img src="data:image/${path.extname(logoFile).slice(1)};base64,${fs.readFileSync(logoFile).toString('base64')}" alt="">`
  : favicon;

const css = `
@font-face{font-family:M;font-weight:800;src:url(${font('montserrat-800.woff2')})}
@font-face{font-family:O;font-weight:400;src:url(${font('open-sans-400.woff2')})}
@font-face{font-family:O;font-weight:600;src:url(${font('open-sans-600.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#08142e;color:#ecf3fc;font-family:O,sans-serif}
.bg{position:absolute;inset:0;background:radial-gradient(60% 70% at 92% 10%,rgba(61,219,211,.22),transparent 70%),radial-gradient(55% 60% at 0% 100%,rgba(47,128,245,.26),transparent 70%)}
canvas{position:absolute;inset:0}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,20,46,.94) 0%,rgba(8,20,46,.7) 50%,rgba(8,20,46,.1) 85%)}
.num{position:absolute;right:-40px;top:-70px;font:800 760px/1 M;background:linear-gradient(160deg,rgba(61,219,211,.2) 10%,rgba(90,166,255,.04) 75%);-webkit-background-clip:text;color:transparent}
.wrap{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column}
.org{display:flex;align-items:center;gap:16px;font-weight:600;font-size:24px;color:#a7b7d2}
.org svg{width:52px;height:52px}
.org img{width:64px;height:64px;border-radius:50%}
h1{margin-top:auto;font:800 118px/0.98 M;letter-spacing:-0.035em}
h1 span{background:linear-gradient(100deg,#8af0ea,#3ddbd3 40%,#5aa6ff);-webkit-background-clip:text;color:transparent}
.tag{margin-top:18px;font-size:30px;color:#c7d3e6}
.meta{margin-top:34px;display:flex;flex-direction:column;gap:12px;font-weight:600;font-size:26px}
.meta div{display:flex;align-items:center;gap:14px}
.dot{width:12px;height:12px;border-radius:50%;background:#3ddbd3;flex:none}
.dot.g{background:#f0c35a}`;

// Hero'daki kafesin hareketsiz bir karesi
const lattice = `
const cv=document.querySelector('canvas'),x=cv.getContext('2d');cv.width=1200;cv.height=630;
const S=58,H=S*Math.sqrt(3)/2,C=Math.ceil(1200/S)+3,R=Math.ceil(630/H)+3,P=[];
for(let r=0;r<R;r++)for(let c=0;c<C;c++){const px=(c-1)*S+(r%2?S/2:0),py=(r-1)*H;
const w=.62*Math.sin(px*.0062+py*.0041-2.1)+.38*Math.sin(px*.003-py*.0057+2.6);P.push([px,py,Math.pow((w+1)/2,3)])}
const g=x.createLinearGradient(1200,0,0,630);g.addColorStop(0,'#3ddbd3');g.addColorStop(1,'#5aa6ff');x.strokeStyle=g;
const L=(a,b)=>{if(!b)return;x.globalAlpha=.05+Math.pow((a[2]+b[2])/2,1.4)*.55;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()};
for(let r=0;r<R;r++)for(let c=0;c<C;c++){const i=r*C+c,o=r%2;if(c+1<C)L(P[i],P[i+1]);if(r+1<R){const dl=c-(o?0:1),dr=c+(o?1:0);if(dl>=0)L(P[i],P[(r+1)*C+dl]);if(dr<C)L(P[i],P[(r+1)*C+dr])}}
x.fillStyle='#8af0ea';for(const p of P)if(p[2]>.25){x.globalAlpha=Math.min(1,p[2]);x.beginPath();x.arc(p[0],p[1],1+p[2]*2,0,7);x.fill()}`;

const ogHtml = `<!doctype html><html lang="tr"><meta charset="utf-8"><style>${css}</style>
<div class="bg"></div><canvas></canvas><div class="num">${esc(s.edition.replace(/\D/g, ''))}</div><div class="shade"></div>
<div class="wrap">
  <div class="org">${orgMark}${esc(s.organizer.name)}</div>
  <h1><span>${esc(s.edition)}</span> ${esc(s.eventName)}</h1>
  <p class="tag">${esc(s.tagline)}</p>
  <div class="meta">
    <div><span class="dot g"></span>${esc(s.dateLabel)}</div>
    <div><span class="dot"></span>${esc(c.mekan.name)}, ${esc(c.mekan.city)}</div>
  </div>
</div><script>${lattice}</script></html>`;

const iconHtml = (size) => `<!doctype html><style>*{margin:0}body{width:${size}px;height:${size}px;background:#08142e;display:grid;place-items:center}
svg{width:${Math.round(size * 0.86)}px;height:${Math.round(size * 0.86)}px}</style>${favicon}`;

const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogHtml);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: pub('og.jpg'), type: 'jpeg', quality: 88 });
  for (const [file, size] of [
    ['apple-touch-icon.png', 180],
    ['favicon-32.png', 32],
  ]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(iconHtml(size));
    await page.screenshot({ path: pub(file), omitBackground: false });
  }
  for (const f of ['og.jpg', 'apple-touch-icon.png', 'favicon-32.png'])
    console.log(`${f}  ${(fs.statSync(pub(f)).size / 1024).toFixed(1)} KB`);
} finally {
  await browser.close();
}
