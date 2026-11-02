"""Topluluk logosunu (beyaz zeminli yuvarlak rozet) koyu zemine uygun hâle getirir:
rozetin çemberini bulur, dışını şeffaf yapar (kenar yumuşatmalı), kare WebP/PNG üretir.

Kullanım (proje kökünden):
  .venv\\Scripts\\python -I scripts/logo.py kaynak/logo/topluluk.webp public/images/logo
Çıktı: topluluk.webp (256 px, sitede) ve topluluk-512.png (paylaşım görseli üretimi için).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

SS = 4  # kenar yumuşatma için maskeyi büyük çizip küçült


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    src_img = ImageOps.exif_transpose(Image.open(src)).convert('RGBA')
    # Saydam köşeler varsa beyaza oturt (kenarda koyu çizgi kalmasın)
    img = Image.alpha_composite(Image.new('RGBA', src_img.size, (255, 255, 255, 255)), src_img).convert('RGB')
    rgb = np.asarray(img).astype(int)

    # Rozetin dış halkası mavi: sınırlarından çember
    blue = (rgb[:, :, 2] - rgb[:, :, 0] > 60) & (rgb[:, :, 2] > 150)
    ys, xs = np.where(blue)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    r = max(x1 - x0, y1 - y0) / 2 - 1.5  # dıştaki açık hareyi bırakmamak için hafif içeri
    print(f'çember: merkez ({cx:.0f}, {cy:.0f}), yarıçap {r:.0f} px, görsel {img.width}x{img.height}')

    side = int(2 * r)
    left, top = int(round(cx - r)), int(round(cy - r))
    crop = img.crop((left, top, left + side, top + side))
    big = side * SS
    yy, xx = np.mgrid[0:big, 0:big]
    c = (big - 1) / 2
    mask = ((xx - c) ** 2 + (yy - c) ** 2 <= (big / 2) ** 2).astype(np.uint8) * 255
    alpha = Image.fromarray(mask, 'L').resize((side, side), Image.LANCZOS)
    crop.putalpha(alpha)

    for size, name, fmt in [(256, 'topluluk.webp', 'WEBP'), (512, 'topluluk-512.png', 'PNG')]:
        im = crop.convert('RGBa').resize((size, size), Image.LANCZOS).convert('RGBA')
        kw = {'quality': 90, 'alpha_quality': 95, 'method': 6} if fmt == 'WEBP' else {'optimize': True}
        im.save(out / name, fmt, **kw)
        print(f'{name}  {(out / name).stat().st_size / 1024:.1f} KB')
    return 0


if __name__ == '__main__':
    sys.exit(main())
