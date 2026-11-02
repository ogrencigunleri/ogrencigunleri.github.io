// Playwright'ın başsız Chromium'u. Bilgisayarda yoksa bir kez:
//   npx playwright-core install --only-shell chromium
// (Sistemdeki Edge 156 ile playwright-core 1.64 sayfa açamıyor; bu yüzden channel kullanılmıyor.)
import { chromium } from 'playwright-core';

export async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch (e) {
    throw new Error(
      `Başsız Chromium açılamadı. Kurmak için: npx playwright-core install --only-shell chromium\n${e.message}`,
    );
  }
}
