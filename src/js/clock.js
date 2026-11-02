// Şimdiki zaman. Test için adrese ?simdi=2026-12-05T10:30 eklenirse o an (İstanbul saati) varsayılır.
// İstanbul 2016'dan beri sabit UTC+3 (yaz saati yok); tarihler bu yüzden "+03:00" ile tutuluyor.
let offsetMs = 0;
try {
  const q = new URLSearchParams(location.search).get('simdi');
  if (q) {
    const t = Date.parse(/[+-]\d{2}:\d{2}$|Z$/.test(q) ? q : `${q}+03:00`);
    if (!Number.isNaN(t)) offsetMs = t - Date.now();
  }
} catch {
  /* yok say */
}

export const now = () => Date.now() + offsetMs;
