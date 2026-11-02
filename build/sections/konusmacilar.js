import { esc, initials, trTime, extLink, icon, publicPath, variantPath } from '../lib.js';
import { section } from './_section.js';

export const id = 'konusmacilar';
export const nav = 'Konuşmacılar';

export function render({ c }) {
  const k = c.konusmacilar;
  const talks = Object.fromEntries(c.program.items.filter((i) => i.speaker).map((i) => [i.speaker, i]));

  const cards = k.speakers
    .map((sp) => {
      const talk = talks[sp.id];
      // Portreler şeffaf (scripts/portre.py); arkadaki zemin CSS'te
      const small = sp.photo && variantPath(sp.photo, '360');
      const srcset = small
        ? ` srcset="${esc(publicPath(small))} 360w, ${esc(publicPath(sp.photo))} 720w" sizes="(min-width: 960px) 270px, (min-width: 640px) 45vw, 38vw"`
        : '';
      const photo = sp.photo
        ? `<img class="speaker__photo" src="${esc(publicPath(sp.photo))}"${srcset} width="720" height="840" alt="${esc(`${sp.title} ${sp.name}`)}" loading="lazy" decoding="async">`
        : `<span class="speaker__mono" aria-hidden="true">${esc(initials(sp.name))}</span>`;
      const links = (sp.links || [])
        .map((l) => `<a href="${esc(l.url)}" ${extLink}>${esc(l.label)}${icon('external')}</a>`)
        .join('');
      return `
      <li class="card speaker" id="konusmaci-${esc(sp.id)}" data-reveal data-spotlight>
        <div class="speaker__media">${photo}</div>
        <div class="speaker__body">
          <p class="speaker__title">${esc(sp.title)}</p>
          <h3 class="speaker__name">${esc(sp.name)}</h3>
          ${sp.affiliation ? `<p class="speaker__aff">${esc(sp.affiliation)}</p>` : ''}
          ${
            talk
              ? `<p class="speaker__talk"><a href="#program"><span class="chip chip--accent">${esc(talk.label || 'Oturum')} · ${trTime(talk.start)}</span><span>${esc(talk.title)}</span></a></p>`
              : ''
          }
          ${sp.bio ? `<p class="speaker__bio">${esc(sp.bio)}</p>` : ''}
          ${links ? `<p class="speaker__links">${links}</p>` : ''}
        </div>
      </li>`;
    })
    .join('');

  const lead = k.intro ? `<p>${esc(k.intro)}</p>` : '';
  return section({ id, title: k.sectionTitle, lead, body: `<ul class="grid grid--4 speakers">${cards}</ul>` });
}
