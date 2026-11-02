import { esc } from '../lib.js';
import { section, paragraphs } from './_section.js';

export const id = 'hakkinda';
export const nav = 'Hakkında';

export function render({ c }) {
  const a = c.hakkinda;
  const reasons = (a.reasons || [])
    .map(
      (r, i) => `
      <li class="card reason" data-reveal data-spotlight>
        <span class="reason__no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="card__title">${esc(r.title)}</h3>
        ${r.text ? `<p>${esc(r.text)}</p>` : ''}
      </li>`,
    )
    .join('');
  const body = `
    <div class="prose about__text" data-reveal>${paragraphs(a.paragraphs)}</div>
    ${reasons ? `<ul class="grid grid--3 reasons">${reasons}</ul>` : ''}`;
  return section({ id, title: a.sectionTitle, eyebrow: a.eyebrow, body });
}
