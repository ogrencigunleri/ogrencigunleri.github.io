// Kayıt formu: doğrulama, dekont küçültme, gönderim (Apps Script ya da yerel test ucu), IBAN kopyalama.
// Kayıt bölümü ekrana yaklaşınca yüklenir (main.js). Sunucu tarafı: apps-script/kayit.gs
const MAX_BYTES = 10 * 1024 * 1024;
const SHRINK_OVER = 1.5 * 1024 * 1024; // bundan büyük fotoğraflar küçültülür
const TYPES = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};
const MSG = {
  name: 'Adını ve soyadını yaz.',
  university: 'Üniversiteni yaz.',
  grade: 'Sınıfını seç.',
  phone: 'Geçerli bir telefon numarası yaz (ör. 0532 123 45 67).',
  email: 'Geçerli bir e-posta adresi yaz.',
  file: 'Dekontunu yükle.',
  fileType: 'Dekont PDF, JPG ya da PNG olmalı.',
  fileSize: "Dekont 10 MB'tan büyük olamaz.",
  consent: 'Devam etmek için onay vermelisin.',
  fix: 'Lütfen işaretli alanları düzelt.',
  offline: 'Gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.',
  timeout: 'Bağlantı zaman aşımına uğradı. İnternetini kontrol edip tekrar dene.',
};

const fmtSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const typeOf = (f) => f.type || TYPES[(f.name.split('.').pop() || '').toLowerCase()] || '';

export function initRegister(root) {
  initCopy(root);
  const form = root.querySelector('[data-reg-form]');
  if (!form) return;
  const el = form.elements;
  const drop = form.querySelector('[data-dropzone]');
  const fileName = form.querySelector('[data-file-name]');
  const status = form.querySelector('[data-reg-status]');
  const submit = form.querySelector('[data-reg-submit]');
  const label = form.querySelector('[data-submit-label]');
  const success = root.querySelector('[data-reg-success]');
  const idleLabel = label.textContent;
  const idleFile = fileName.textContent;

  function setError(name, msg) {
    const box = form.querySelector(`#kayit-${name}-hata`);
    if (!box) return;
    box.textContent = msg;
    box.hidden = !msg;
    const target = name === 'grade' ? box.closest('fieldset') : el[name];
    if (target?.setAttribute) msg ? target.setAttribute('aria-invalid', 'true') : target.removeAttribute('aria-invalid');
    if (name === 'grade') box.closest('fieldset').classList.toggle('is-invalid', !!msg);
    if (name === 'file') drop.classList.toggle('is-invalid', !!msg);
  }

  function validate() {
    const errors = {};
    const v = (n) => el[n].value.trim();
    if (v('name').length < 3 || !/\S\s+\S/.test(v('name'))) errors.name = MSG.name;
    if (v('university').length < 2) errors.university = MSG.university;
    if (!form.querySelector('input[name="grade"]:checked')) errors.grade = MSG.grade;
    const digits = v('phone').replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13 || !/^\+?[0-9 ()-]+$/.test(v('phone'))) errors.phone = MSG.phone;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) errors.email = MSG.email;
    const f = el.file.files[0];
    if (!f) errors.file = MSG.file;
    else if (!Object.values(TYPES).includes(typeOf(f))) errors.file = MSG.fileType;
    else if (f.size > MAX_BYTES * 3) errors.file = MSG.fileSize; // fotoğraflar küçültülecek; PDF sınırı aşağıda
    if (!el.consent.checked) errors.consent = MSG.consent;
    for (const n of ['name', 'university', 'grade', 'phone', 'email', 'file', 'consent']) setError(n, errors[n] || '');
    return errors;
  }

  function focusField(name) {
    const t = name === 'grade' ? form.querySelector('input[name="grade"]') : el[name];
    t?.focus();
    t?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }

  // Kullanıcı son hatayı da düzeltince alttaki "düzelt" uyarısı kalksın
  function clearStatusIfFixed() {
    if (status.classList.contains('is-error') && !form.querySelector('.field__error:not([hidden])')) {
      status.textContent = '';
      status.classList.remove('is-error');
    }
  }

  el.file.addEventListener('change', () => {
    const f = el.file.files[0];
    fileName.textContent = f ? `${f.name} · ${fmtSize(f.size)}` : idleFile;
    drop.classList.toggle('has-file', !!f);
    setError('file', '');
    clearStatusIfFixed();
  });
  for (const t of ['dragenter', 'dragover'])
    drop.addEventListener(t, (e) => {
      e.preventDefault();
      drop.classList.add('is-drag');
    });
  for (const t of ['dragleave', 'drop']) drop.addEventListener(t, () => drop.classList.remove('is-drag'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    if (!e.dataTransfer?.files.length) return;
    el.file.files = e.dataTransfer.files;
    el.file.dispatchEvent(new Event('change'));
  });
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (n && n !== 'file' && n !== 'website') setError(n, '');
    clearStatusIfFixed();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    status.classList.remove('is-error');
    // Sayfa açıkken son kayıt saati geçtiyse göndermeyi baştan engelle (sunucu da reddeder)
    const closesAt = Date.parse(root.querySelector('[data-closes-at]')?.dataset.closesAt || '');
    if (closesAt && Date.now() >= closesAt) {
      status.textContent = 'Kayıtlar kapandı.';
      status.classList.add('is-error');
      return;
    }
    const errors = validate();
    const first = Object.keys(errors)[0];
    if (first) {
      status.textContent = MSG.fix;
      status.classList.add('is-error');
      focusField(first);
      return;
    }
    form.dataset.busy = '1';
    submit.disabled = true;
    label.textContent = 'Gönderiliyor…';
    status.textContent = '';
    try {
      const file = await shrink(el.file.files[0]);
      if (file.size > MAX_BYTES) {
        setError('file', MSG.fileSize);
        throw new Error(MSG.fix);
      }
      const payload = {
        name: el.name.value.trim(),
        university: el.university.value.trim(),
        grade: form.querySelector('input[name="grade"]:checked').value,
        phone: el.phone.value.trim(),
        email: el.email.value.trim(),
        consent: true,
        website: el.website.value,
        file: { name: file.name, type: typeOf(file), data: await toBase64(file) },
      };
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 90000);
      let res;
      try {
        // text/plain gövde: tarayıcı ön kontrol (CORS preflight) yapmaz, Apps Script'e doğrudan gider
        res = await fetch(form.dataset.endpoint, { method: 'POST', body: JSON.stringify(payload), signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
      const out = await res.json().catch(() => ({ ok: false }));
      if (!out.ok) throw new Error(out.hata || MSG.offline);
      showSuccess(out.no);
    } catch (err) {
      status.textContent = err.name === 'AbortError' ? MSG.timeout : err instanceof TypeError ? MSG.offline : err.message;
      status.classList.add('is-error');
    } finally {
      delete form.dataset.busy;
      submit.disabled = false;
      label.textContent = idleLabel;
    }
  });

  function showSuccess(no) {
    form.hidden = true;
    root.querySelector('.test-banner')?.setAttribute('hidden', '');
    success.querySelector('[data-reg-no]').textContent = no;
    success.hidden = false;
    success.focus({ preventScroll: true });
    success.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // JS hazır: gönder düğmesi açılır (öncesinde kişisel veri adres çubuğuna düşmesin diye kapalı)
  submit.disabled = false;
}

// Büyük telefon fotoğrafını en fazla 2000 px, JPEG %85'e indirir; olmazsa olduğu gibi gönderir
async function shrink(file) {
  const type = typeOf(file);
  if (file.size <= SHRINK_OVER || !['image/jpeg', 'image/png', 'image/webp'].includes(type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; // şeffaf PNG siyaha dönmesin
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function initCopy(root) {
  for (const btn of root.querySelectorAll('[data-copy]')) {
    const label = btn.querySelector('[data-copy-label]');
    const idle = label.textContent;
    btn.addEventListener('click', async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        ok = true;
      } catch {
        // Eski/uygulama içi tarayıcı: metni seçip kopyala
        const span = btn.parentElement.querySelector('[data-iban]');
        const range = document.createRange();
        range.selectNodeContents(span);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        ok = document.execCommand?.('copy');
      }
      label.textContent = ok ? 'Kopyalandı' : 'Seçildi, kopyala';
      btn.classList.toggle('is-done', ok);
      setTimeout(() => {
        label.textContent = idle;
        btn.classList.remove('is-done');
      }, 2200);
    });
  }
}
