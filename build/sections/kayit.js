import { esc, icon, extLink, isRegistrationOpen } from '../lib.js';
import { section } from './_section.js';

export const id = 'kayit';
export const nav = 'Kayıt';

const STATUS = {
  yakinda: { label: 'Yakında', cls: 'chip--muted' },
  acik: { label: 'Kayıtlar açık', cls: 'chip--accent' },
  kapali: { label: 'Kayıtlar kapandı', cls: 'chip--muted' },
};

export function render({ c }) {
  const r = c.kayit;
  const open = isRegistrationOpen(r);
  const st = STATUS[r.status];
  const fees = (r.fees || [])
    .map(
      (f) => `
      <li class="fee">
        <span class="fee__label">${esc(f.label)}</span>
        <span class="fee__price">${esc(f.price)}</span>
        ${f.note ? `<span class="fee__note">${esc(f.note)}</span>` : ''}
      </li>`,
    )
    .join('');
  const includes = (r.includes || []).map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('');
  const notes = (r.notes || []).map((n) => `<li>${icon('info')}<span>${esc(n)}</span></li>`).join('');

  const body = `
    <div class="card register" data-reveal>
      <div class="register__head">
        <span class="chip ${st.cls}">${icon('ticket')}${st.label}</span>
        ${r.deadline ? `<span class="register__deadline">${icon('clock')}Son kayıt: ${esc(r.deadline)}</span>` : ''}
      </div>
      ${r.intro ? `<p class="register__intro">${esc(r.intro)}</p>` : ''}
      ${fees ? `<ul class="fees">${fees}</ul>` : ''}
      ${includes ? `<ul class="checklist">${includes}</ul>` : ''}
      ${open ? `<a class="btn btn--primary btn--lg" href="${esc(r.url)}" ${extLink} data-magnetic><span>${esc(r.buttonText)}</span>${icon('arrow-right')}</a>` : ''}
    </div>
    ${notes ? `<ul class="notes" data-reveal>${notes}</ul>` : ''}`;
  return section({ id, title: r.sectionTitle, body });
}
