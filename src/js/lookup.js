// "Kaydını sorgula": kayıt no + telefon Apps Script'e gider, yalnızca durum kodu döner
// (apps-script/kayit.gs > sorgula). Sonuç metinleri HTML'de hazır (build: sections/kayit.js), burada açılır.
const MSG = {
  fill: 'Kayıt numaranı ve telefonunu yaz.',
  offline: 'Sorgulanamadı. İnternet bağlantını kontrol edip tekrar dene.',
};

export function initLookup(box) {
  const form = box.querySelector('[data-lookup-form]');
  const status = box.querySelector('[data-lookup-status]');
  const submit = form.querySelector('[data-lookup-submit]');
  const label = submit.querySelector('[data-lookup-label]');
  const idle = label.textContent;
  const results = box.querySelectorAll('[data-lookup-result]');

  function show(code, error = '') {
    for (const r of results) r.hidden = r.dataset.lookupResult !== code;
    status.textContent = error;
    status.hidden = !error;
  }
  show('');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    const no = form.elements.no.value.trim();
    const phone = form.elements.phone.value.trim();
    if (!/\d/.test(no) || phone.replace(/\D/g, '').length < 10) return show('', MSG.fill);
    form.dataset.busy = '1';
    submit.disabled = true;
    label.textContent = 'Sorgulanıyor…';
    show('');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      // text/plain gövde: CORS ön kontrolü yok (kayıt formuyla aynı yol)
      const res = await fetch(form.dataset.endpoint, {
        method: 'POST',
        body: JSON.stringify({ islem: 'sorgu', no, phone }),
        signal: ctrl.signal,
      });
      const out = await res.json().catch(() => ({ ok: false }));
      const code = out.ok ? out.durum : out.bulunamadi ? 'bulunamadi' : '';
      if (/^[a-z]+$/.test(code || '') && box.querySelector(`[data-lookup-result="${code}"]`)) show(code);
      else show('', out.hata || MSG.offline);
    } catch {
      show('', MSG.offline);
    } finally {
      clearTimeout(timer);
      delete form.dataset.busy;
      submit.disabled = false;
      label.textContent = idle;
    }
  });

  // JS hazır: düğme açılır (öncesinde telefon adres çubuğuna düşmesin diye kapalı)
  submit.disabled = false;
}
