import { esc, publicPath } from '../lib.js';
import { section } from './_section.js';

export const id = 'galeri';
export const nav = 'Galeri';

// Görseller scripts/galeri.py ile hazırlanır: <ad>.webp (büyük) + <ad>-480.webp (küçük)
export function render({ c }) {
  const g = c.galeri;
  const items = g.images
    .map((im) => {
      const big = publicPath(im.src);
      const small = publicPath(im.src.replace(/\.webp$/i, '-480.webp'));
      return `
        <li class="gallery__item">
          <a class="gallery__link" href="${esc(big)}" target="_blank" rel="noopener">
            <img src="${esc(small)}" srcset="${esc(small)} 480w, ${esc(big)} ${im.width}w"
              sizes="(min-width: 960px) 30vw, (min-width: 640px) 45vw, 80vw"
              width="${im.width}" height="${im.height}" alt="${esc(im.alt || '')}" loading="lazy" decoding="async">
          </a>
        </li>`;
    })
    .join('');
  const lead = g.intro ? `<p>${esc(g.intro)}</p>` : '';
  return section({ id, title: g.sectionTitle, lead, body: `<ul class="gallery" data-reveal>${items}</ul>` });
}
