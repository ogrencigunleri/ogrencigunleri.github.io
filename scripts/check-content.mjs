// İçerik dosyalarını doğrular ve tüm bölüm şablonlarını (gizliler dahil) bellekte bir kez çalıştırır.
//   npm run check
import { loadContent } from '../build/content.js';
import { buildContext, renderBody, renderHead, SECTIONS } from '../build/page.js';

const { content, errors, warnings } = loadContent(process.cwd());
for (const w of warnings) console.warn(`uyarı  ${w}`);
for (const e of errors) console.error(`HATA   ${e}`);

// Gizli bölümlerin şablonları da hatasız çalışmalı (sadece bellekte; yayına çıkmaz)
const all = structuredClone(content);
for (const id of Object.keys(SECTIONS)) all[id].visible = true;
let crashed = 0;
for (const [id, mod] of Object.entries(SECTIONS)) {
  try {
    mod.render(buildContext(all, ''));
  } catch (e) {
    crashed++;
    console.error(`HATA   ${id} şablonu çöktü: ${e.message}`);
  }
}
renderHead(buildContext(content, ''));
renderBody(buildContext(content, ''));

const visible = Object.keys(SECTIONS).filter((id) => content[id].visible);
console.log(`\nGörünür bölümler: ${visible.join(', ') || '(yok)'}`);
console.log(`Gizli bölümler:   ${Object.keys(SECTIONS).filter((id) => !content[id].visible).join(', ')}`);
if (errors.length || crashed) {
  console.error(`\n${errors.length + crashed} hata var.`);
  process.exit(1);
}
console.log('\nİçerik geçerli.');
