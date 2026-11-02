// Hareket seviyesi:
//  none = prefers-reduced-motion → animasyon yok, GSAP/Lenis hiç yüklenmez
//  lite = zayıf cihaz / veri tasarrufu → hafif arka plan, smooth scroll ve magnetic yok
//  full = tüm efektler
export function detectMotionTier() {
  const mq = (q) => window.matchMedia(q).matches;
  if (mq('(prefers-reduced-motion: reduce)')) return 'none';
  const nav = navigator;
  const conn = nav.connection || {};
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return 'lite';
  if (nav.deviceMemory && nav.deviceMemory <= 2) return 'lite';
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4 && mq('(pointer: coarse)')) return 'lite';
  return 'full';
}

export function setMotionTier(tier) {
  document.documentElement.dataset.motion = tier;
}

export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
