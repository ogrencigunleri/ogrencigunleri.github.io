import { esc, icon, extLink, registration, instagramUrl, shareButton } from '../lib.js';
import { section } from './_section.js';

export const id = 'kayit';
export const nav = 'Kayıt';

// Form modunda bölüm yalnızca kayıt canlıyken (ya da yerel önizlemede) görünür
export const isVisible = (ctx) => {
  const k = ctx.c.kayit;
  return k.visible && (k.mode !== 'form' || registration(ctx.c, ctx.dev).show);
};

const field = ({ name, label, type = 'text', autocomplete, inputmode, placeholder, max, hint }) => `
          <div class="field">
            <label class="field__label" for="kayit-${name}">${esc(label)}</label>
            <input class="field__input" id="kayit-${name}" name="${name}" type="${type}" required
              ${autocomplete ? `autocomplete="${autocomplete}"` : ''} ${inputmode ? `inputmode="${inputmode}"` : ''}
              ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} maxlength="${max}"
              aria-describedby="${hint ? `kayit-${name}-ipucu ` : ''}kayit-${name}-hata">
            ${hint ? `<p class="field__hint" id="kayit-${name}-ipucu">${esc(hint)}</p>` : ''}
            <p class="field__error" id="kayit-${name}-hata" hidden></p>
          </div>`;

function form(ctx, reg) {
  const r = ctx.c.kayit;
  const f = r.form;
  const ig = ctx.c.iletisim.instagram;
  const grades = f.grades
    .map(
      (g) => `
              <label class="choice"><input type="radio" name="grade" value="${esc(g)}" required><span>${esc(g)}</span></label>`,
    )
    .join('');
  const pay = r.payment;
  const steps = (r.steps || []).map((s, i) => `<li><span class="reg-steps__no" aria-hidden="true">${i + 1}</span><span>${esc(s)}</span></li>`).join('');
  const notes = (r.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');
  const refund =
    r.refundNote && ig
      ? `<li>${icon('instagram')}<span>${esc(r.refundNote)} <a href="${instagramUrl(ig)}" ${extLink}>@${esc(ig)}</a></span></li>`
      : '';

  const includes = (r.includes || []).map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('');
  const closed = `
    <div class="card reg-closed" data-reg-closed${reg.closed ? '' : ' hidden'}>
      ${icon('clock', 'reg-closed__icon')}
      <p>${esc(r.closedText || 'Kayıtlar kapandı.')}</p>
      ${ig ? `<a class="link-arrow" href="${instagramUrl(ig)}" ${extLink}>${icon('instagram')}@${esc(ig)}</a>` : ''}
    </div>`;

  return `${closed}
    <div class="register" data-reg-root${r.closesAt ? ` data-closes-at="${esc(r.closesAt)}"` : ''}${reg.closed ? ' hidden' : ''}>
      <div class="register__info" data-reveal>
        ${steps ? `<ol class="reg-steps">${steps}</ol>` : ''}
        <div class="card pay-card">
          <p class="pay-card__label">${icon('ticket')}Ödeme bilgileri</p>
          <dl class="pay-card__list">
            ${r.fee ? `<div><dt>Tutar</dt><dd class="pay-card__fee">${esc(r.fee)}</dd></div>` : ''}
            <div><dt>Hesap adı</dt><dd>${esc(pay.accountName)}</dd></div>
            <div><dt>IBAN</dt><dd class="pay-card__iban">
              <span class="iban" data-iban>${esc(pay.iban)}</span>
              <button class="copy-btn" type="button" data-copy="${esc(pay.iban.replace(/\s/g, ''))}">${icon('copy')}<span data-copy-label>Kopyala</span></button>
            </dd></div>
            ${pay.description ? `<div><dt>Havale açıklaması</dt><dd>${esc(pay.description)}</dd></div>` : ''}
          </dl>
          ${includes ? `<div class="pay-card__includes"><p class="pay-card__sub">Ücrete dahil</p><ul class="checklist">${includes}</ul></div>` : ''}
        </div>
        ${notes || refund ? `<ul class="notes reg-notes">${notes}${refund}</ul>` : ''}
      </div>

      <div class="card register__form-wrap" data-reveal>
        ${
          reg.preview
            ? `<p class="test-banner" role="note">${icon('alert')}<span><strong>Test modu.</strong> Bu form yalnızca bu bilgisayarda görünür; gönderilenler hiçbir yere kaydedilmez.</span></p>`
            : ''
        }
        <form class="reg-form" data-reg-form data-endpoint="${esc(reg.endpoint)}" method="post" novalidate>
          <noscript><p class="reg-form__status is-error">Kayıt formu için tarayıcında JavaScript açık olmalı.</p></noscript>
          <h3 class="reg-form__title">Kayıt formu</h3>
          ${field({ name: 'name', label: 'Ad Soyad', autocomplete: 'name', max: 80 })}
          ${field({ name: 'university', label: 'Üniversite', autocomplete: 'organization', max: 120, hint: f.universityHint })}
          <fieldset class="field" aria-describedby="kayit-grade-hata">
            <legend class="field__label">Sınıf</legend>
            <div class="choices">${grades}
            </div>
            <p class="field__error" id="kayit-grade-hata" hidden></p>
          </fieldset>
          ${field({ name: 'phone', label: 'Telefon', type: 'tel', autocomplete: 'tel', inputmode: 'tel', placeholder: '05xx xxx xx xx', max: 20 })}
          ${field({ name: 'email', label: 'E-posta', type: 'email', autocomplete: 'email', inputmode: 'email', max: 120 })}
          <div class="field">
            <span class="field__label" id="kayit-file-etiket">Dekont</span>
            <label class="dropzone" data-dropzone>
              <input class="dropzone__input" id="kayit-file" name="file" type="file" required
                accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"
                aria-labelledby="kayit-file-etiket" aria-describedby="kayit-file-bilgi kayit-file-hata">
              ${icon('upload', 'dropzone__icon')}
              <span class="dropzone__text" data-file-name>Dekontunu seç</span>
              <span class="dropzone__hint" id="kayit-file-bilgi">PDF, JPG ya da PNG · en fazla 10 MB</span>
            </label>
            <p class="field__error" id="kayit-file-hata" hidden></p>
          </div>
          <div class="field">
            <label class="check">
              <input type="checkbox" name="consent" required aria-describedby="kayit-consent-hata">
              <span class="check__box" aria-hidden="true">${icon('check')}</span>
              <span class="check__text">${esc(f.consent)}</span>
            </label>
            ${ctx.c.kvkk?.visible ? `<a class="link-arrow check__link" href="#kvkk">${icon('info')}Aydınlatma metnini oku</a>` : ''}
            <p class="field__error" id="kayit-consent-hata" hidden></p>
          </div>
          <div class="hp" aria-hidden="true"><label>Web sitesi <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <button class="btn btn--primary btn--lg btn--block reg-form__submit" type="submit" data-reg-submit disabled>
            <span data-submit-label>${esc(f.submitText)}</span>${icon('arrow-right')}
          </button>
          <p class="reg-form__status" data-reg-status role="status" aria-live="polite"></p>
        </form>
        <div class="reg-success" data-reg-success hidden tabindex="-1">
          ${icon('check-circle', 'reg-success__icon')}
          <h3 class="reg-success__title">${esc(f.successTitle)}</h3>
          <p class="reg-success__label">Kayıt numaran</p>
          <p class="reg-success__no" data-reg-no></p>
          ${f.successNote ? `<p class="reg-success__shot">${icon('alert')}<span>${esc(f.successNote)}</span></p>` : ''}
          ${(r.notes || []).map((n) => `<p class="reg-success__note">${esc(n)}</p>`).join('')}
          ${shareButton(ctx.c, ctx.siteUrl, 'share-btn--success')}
        </div>
      </div>
    </div>`;
}

// "Kaydını sorgula": kayıt no + telefon → Apps Script yalnızca durum kodu döner (kayit.gs > sorgula).
// Kayıtlar kapansa da görünür kalır; sonuç metinleri kayit.json > lookup.results
const LOOKUP_ICONS = { onaylandi: 'check-circle', bekliyor: 'clock', sorunlu: 'alert', iade: 'info', bulunamadi: 'alert' };
function lookup(ctx, reg) {
  const l = ctx.c.kayit.lookup;
  if (!l) return '';
  const ig = ctx.c.iletisim.instagram;
  const results = Object.entries(l.results)
    .map(
      ([code, text]) => `
          <p class="lookup__result lookup__result--${code}" data-lookup-result="${code}" hidden>${icon(LOOKUP_ICONS[code] || 'info')}<span>${esc(text)}${
            code === 'sorunlu' && ig ? ` <a href="${instagramUrl(ig)}" ${extLink}>@${esc(ig)}</a>` : ''
          }</span></p>`,
    )
    .join('');
  return `
    <div class="card lookup" id="kayit-sorgu" data-lookup data-reveal>
      <div class="lookup__head">
        <h3 class="lookup__title">${icon('search')}${esc(l.title)}</h3>
        ${l.intro ? `<p>${esc(l.intro)}</p>` : ''}
      </div>
      <div class="lookup__body">
      <form class="lookup__form" data-lookup-form data-endpoint="${esc(reg.endpoint)}" method="post" novalidate>
        <div class="field">
          <label class="field__label" for="sorgu-no">Kayıt numarası</label>
          <input class="field__input" id="sorgu-no" name="no" type="text" required placeholder="ÖG5-0001" maxlength="12"
            autocomplete="off" autocapitalize="characters" spellcheck="false">
        </div>
        <div class="field">
          <label class="field__label" for="sorgu-tel">Telefon</label>
          <input class="field__input" id="sorgu-tel" name="phone" type="tel" required placeholder="05xx xxx xx xx" maxlength="20"
            autocomplete="tel" inputmode="tel">
        </div>
        <button class="btn btn--ghost lookup__submit" type="submit" data-lookup-submit disabled><span data-lookup-label>Sorgula</span></button>
      </form>
      <div class="lookup__out" role="status" aria-live="polite">
        <p class="lookup__status" data-lookup-status></p>${results}
      </div>
      </div>
    </div>`;
}

function linkMode(ctx, reg) {
  const r = ctx.c.kayit;
  const notes = (r.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');
  return `
    <div class="card register register--link" data-reveal>
      ${r.intro ? `<p>${esc(r.intro)}</p>` : ''}
      ${reg.live ? `<a class="btn btn--primary btn--lg" href="${esc(r.url)}" ${extLink} data-magnetic><span>${esc(r.buttonText)}</span>${icon('arrow-right')}</a>` : ''}
    </div>
    ${notes ? `<ul class="notes" data-reveal>${notes}</ul>` : ''}`;
}

export function render(ctx) {
  const r = ctx.c.kayit;
  const reg = registration(ctx.c, ctx.dev);
  const lead = [
    r.intro && `<p>${esc(r.intro)}</p>`,
    r.deadline && !reg.closed && `<p class="reg-deadline">${icon('clock')}<span>Son kayıt: ${esc(r.deadline)}</span></p>`,
  ]
    .filter(Boolean)
    .join('');
  const body = reg.form ? form(ctx, reg) + lookup(ctx, reg) : linkMode(ctx, reg);
  return section({ id, title: r.sectionTitle, lead: reg.form ? lead : '', body });
}
