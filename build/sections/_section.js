import { esc, splitWords } from '../lib.js';

// Tüm bölümlerin ortak kabuğu: başlık, üst yazı, giriş metni.
export function section({ id, title, eyebrow, lead, body, cls = '' }) {
  return `
<section class="section section--${id}${cls ? ' ' + cls : ''}" id="${id}" aria-labelledby="${id}-title">
  <div class="container">
    <header class="section__head">
      ${eyebrow ? `<p class="eyebrow" data-reveal>${esc(eyebrow)}</p>` : ''}
      <h2 class="section__title" id="${id}-title" tabindex="-1" data-split>${splitWords(title)}</h2>
      ${lead ? `<div class="section__lead" data-reveal>${lead}</div>` : ''}
    </header>
    ${body}
  </div>
</section>`;
}

export const paragraphs = (list = []) => list.map((p) => `<p>${esc(p)}</p>`).join('');
