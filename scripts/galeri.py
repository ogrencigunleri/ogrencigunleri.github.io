"""Galeri görsellerini hazırlar ve src/content/galeri.json'daki listeyi günceller.

Her görsel için: EXIF/konum silinir, yönü düzeltilir, uzun kenar en fazla 1600 px WebP (<ad>.webp)
ve 480 px küçük sürüm (<ad>-480.webp). Mevcut alt metinler korunur.

Kullanım (proje kökünden):
  .venv\\Scripts\\python -I scripts/galeri.py kaynak/galeri public/images/galeri src/content/galeri.json
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

BIG, SMALL = 1600, 480
EXTS = {'.jpg', '.jpeg', '.png', '.webp'}
DEFAULT_ALT = "4. Öğrenci Günleri'nden bir kare"


def fit(img: Image.Image, longest: int) -> Image.Image:
    k = min(1, longest / max(img.size))
    return img if k == 1 else img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    src, out, content = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    data = json.loads(content.read_text(encoding='utf-8'))
    alts = {Path(im['src']).stem: im.get('alt', '') for im in data.get('images', [])}

    images = []
    for i, p in enumerate(sorted(q for q in src.iterdir() if q.suffix.lower() in EXTS), 1):
        name = f'{i:02d}'
        img = ImageOps.exif_transpose(Image.open(p)).convert('RGB')  # EXIF burada düşer
        big = fit(img, BIG)
        big.save(out / f'{name}.webp', 'WEBP', quality=80, method=6)
        fit(img, SMALL).save(out / f'{name}-480.webp', 'WEBP', quality=78, method=6)
        images.append({
            'src': f'images/galeri/{name}.webp',
            'width': big.width,
            'height': big.height,
            'alt': alts.get(name) or DEFAULT_ALT,
        })
        print(f'{p.name} -> {name}.webp {big.width}x{big.height}')

    data['images'] = images
    content.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(images)} görsel; galeri.json güncellendi')
    return 0


if __name__ == '__main__':
    sys.exit(main())
