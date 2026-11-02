import { esc, icon, extLink } from '../lib.js';
import { section } from './_section.js';

export const id = 'sss';
export const nav = 'SSS';

function item(q) {
  const external = q.link && /^https?:/.test(q.link.href);
  const link = q.link
    ? `<a class="link-arrow faq__link" href="${esc(q.link.href)}"${external ? ` ${extLink}` : ''}>${esc(q.link.label)}${icon(external ? 'external' : 'arrow-right')}</a>`
    : '';
  return `
        <details class="faq">
          <summary><span>${esc(q.q)}</span>${icon('chevron-down', 'faq__chev')}</summary>
          <div class="faq__a"><p>${esc(q.a)}</p>${link}</div>
        </details>`;
}

// Sorular `group` alanına göre başlıklar altında toplanır (sıra dosyadaki ilk görülme sırası)
export function render({ c }) {
  const s = c.sss;
  const groups = new Map();
  for (const q of s.items) {
    const g = q.group || '';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(q);
  }
  const body = [...groups]
    .map(
      ([name, qs]) => `
      <div class="faq-group" data-reveal>
        ${name ? `<h3 class="faq-group__title">${esc(name)}</h3>` : ''}
        <div class="faqs">${qs.map(item).join('')}</div>
      </div>`,
    )
    .join('');
  return section({ id, title: s.sectionTitle, body: `<div class="faq-groups">${body}</div>` });
}
