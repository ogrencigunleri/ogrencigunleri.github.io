// Vite eklentisi: içerik JSON'larını okuyup doğrular ve index.html'e HTML olarak gömer.
// Böylece sayfa JS beklemeden okunur (hızlı LCP), paylaşım önizlemeleri statik meta etiketlerinden gelir.
import path from 'node:path';
import { loadContent } from './content.js';
import { buildContext, renderHead, renderBody } from './page.js';
import { buildIcs } from './calendar.js';

const HEAD_MARK = '<!--app-head-->';
const BODY_MARK = '<!--app-body-->';

// Yalnız `npm run dev`: Apps Script'in doğrulamasını taklit eden, hiçbir şey kaydetmeyen kayıt test ucu
function registrationTestEndpoint(req, res) {
  let size = 0;
  const chunks = [];
  req.on('data', (c) => {
    size += c.length;
    if (size < 20e6) chunks.push(c);
  });
  req.on('end', () => {
    let d = {};
    try {
      d = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      /* boş kalır */
    }
    // "Kaydını sorgula" denemesi: numaranın son rakamı 1 onaylandı, 2 bekliyor, 3 sorunlu, 4 iade; diğerleri bulunamadı
    if (d.islem === 'sorgu') {
      const digits = String(d.no || '').match(/(\d{1,4})\s*$/)?.[1];
      const ok = digits && String(d.phone || '').replace(/\D/g, '').length >= 10;
      const durum = { 1: 'onaylandi', 2: 'bekliyor', 3: 'sorunlu', 4: 'iade' }[digits?.slice(-1)];
      console.log(`[sorgu testi] ${d.no} → ${ok ? durum || 'bulunamadi' : 'eksik'}`);
      setTimeout(() => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(!ok ? { ok: false, hata: 'Kayıt numaranı ve telefonunu yaz.' } : durum ? { ok: true, durum } : { ok: false, bulunamadi: true }));
      }, 600);
      return;
    }
    const bad = [];
    if (String(d.name || '').trim().length < 3) bad.push('Ad Soyad');
    if (String(d.university || '').trim().length < 2) bad.push('Üniversite');
    if (!/^[1-5]$/.test(String(d.grade || ''))) bad.push('Sınıf');
    if (!/^\+?[0-9 ()-]{10,20}$/.test(String(d.phone || ''))) bad.push('Telefon');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || ''))) bad.push('E-posta');
    if (d.consent !== true) bad.push('KVKK onayı');
    if (!d.file?.data) bad.push('Dekont');
    const kb = d.file?.data ? Math.round((d.file.data.length * 3) / 4 / 1024) : 0;
    console.log(`[kayıt testi] ${bad.length ? 'HATA ' + bad.join(', ') : 'ok'} · ${d.file?.type || '-'} ${kb} KB`);
    setTimeout(() => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(bad.length ? { ok: false, hata: `Eksik ya da hatalı: ${bad.join(', ')}` } : { ok: true, no: 'TEST-0001' }));
    }, 900);
  });
}

export function contentPlugin() {
  let root = process.cwd();
  let dev = false;

  function load() {
    const { content, errors, warnings } = loadContent(root);
    for (const w of warnings) console.warn(`\x1b[33m[içerik uyarı]\x1b[0m ${w}`);
    if (errors.length) throw new Error(`İçerik hatası:\n  - ${errors.join('\n  - ')}`);
    const siteUrl = (process.env.SITE_URL || content.ayarlar.siteUrl || '').replace(/\/+$/, '');
    return { content, siteUrl };
  }

  return {
    name: 'ogrenci-gunleri-content',

    configResolved(config) {
      root = config.root;
      dev = config.command === 'serve';
    },

    configureServer(server) {
      const dir = path.join(root, 'src', 'content') + path.sep;
      server.watcher.on('change', (file) => {
        if (path.normalize(file).startsWith(dir)) server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use('/takvim.ics', (_req, res) => {
        const { content, siteUrl } = load();
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.end(buildIcs(content, siteUrl));
      });
      server.middlewares.use('/__kayit-test', (req, res, next) =>
        req.method === 'POST' ? registrationTestEndpoint(req, res) : next(),
      );
    },

    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const { content, siteUrl } = load();
        const ctx = buildContext(content, siteUrl, { dev });
        if (!html.includes(HEAD_MARK) || !html.includes(BODY_MARK))
          throw new Error('index.html içinde <!--app-head--> / <!--app-body--> işaretleri yok');
        return html.replace(HEAD_MARK, renderHead(ctx)).replace(BODY_MARK, renderBody(ctx));
      },
    },

    generateBundle() {
      const { content, siteUrl } = load();
      this.emitFile({ type: 'asset', fileName: 'takvim.ics', source: buildIcs(content, siteUrl) });
    },
  };
}

// Tek CSS dosyasını (~7 KB gzip) HTML'e gömer: render'ı engelleyen bir ağ turu kalkar (daha hızlı FCP/LCP)
export function inlineCssPlugin() {
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    name: 'ogrenci-gunleri-inline-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') return;
      let src = String(html.source);
      for (const [file, asset] of Object.entries(bundle)) {
        if (asset.type !== 'asset' || !file.endsWith('.css')) continue;
        const tag = new RegExp(`<link rel="stylesheet"[^>]*href="\\./${escapeRe(file)}"[^>]*>`);
        if (!tag.test(src)) continue;
        src = src.replace(tag, () => `<style>${asset.source}</style>`);
        delete bundle[file];
      }
      html.source = src;
    },
  };
}
