import { esc, icon } from '../lib.js';
import { section } from './_section.js';

export const id = 'sss';
export const nav = 'SSS';

export function render({ c }) {
  const s = c.sss;
  const items = s.items
    .map(
      (q) => `
      <details class="faq" data-reveal>
        <summary><span>${esc(q.q)}</span>${icon('chevron-down', 'faq__chev')}</summary>
        <div class="faq__a"><p>${esc(q.a)}</p></div>
      </details>`,
    )
    .join('');
  return section({ id, title: s.sectionTitle, body: `<div class="faqs">${items}</div>` });
}
