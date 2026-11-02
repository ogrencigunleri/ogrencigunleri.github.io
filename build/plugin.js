// Vite eklentisi: içerik JSON'larını okuyup doğrular ve index.html'e HTML olarak gömer.
// Böylece sayfa JS beklemeden okunur (hızlı LCP), paylaşım önizlemeleri statik meta etiketlerinden gelir.
import path from 'node:path';
import { loadContent } from './content.js';
import { buildContext, renderHead, renderBody } from './page.js';
import { buildIcs } from './calendar.js';

const HEAD_MARK = '<!--app-head-->';
const BODY_MARK = '<!--app-body-->';

export function contentPlugin() {
  let root = process.cwd();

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
    },

    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const { content, siteUrl } = load();
        const ctx = buildContext(content, siteUrl);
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
