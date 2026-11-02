import { defineConfig } from 'vite';
import { contentPlugin, inlineCssPlugin } from './build/plugin.js';

export default defineConfig({
  // Göreli yollar: site hem kullanici.github.io/depo/ alt yolunda hem özel alan adında çalışır
  base: './',
  plugins: [contentPlugin(), inlineCssPlugin()],
  build: {
    target: ['es2020', 'safari14'],
    assetsInlineLimit: 0,
    reportCompressedSize: true,
  },
  server: { port: 5173 },
});
