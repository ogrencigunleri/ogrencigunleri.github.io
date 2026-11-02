"""Konuşmacı portrelerini hazırlar: yüz tespiti → göz hizasına göre ölçekleme/döndürme/kırpma →
arka plan kaldırma (şeffaf) → WebP.

Her çıktıda gözler aynı yükseklikte ve göz–ağız mesafesi aynı; böylece kartlarda yüzler aynı boyda
ve aynı hizada durur.

Kullanım (proje kökünden, kurulum CLAUDE.md'de):
  .venv\\Scripts\\python -I scripts/portre.py kaynak/konusmacilar public/images/konusmacilar

Girdi dosya adı = konuşmacı id'si (ör. kaynak/konusmacilar/duygu-tuncer.jpeg).
Çıktı: <id>.webp (720x840, kart), <id>-360.webp (küçük ekran) ve <id>-avatar.webp (144x144, program avatarı).
Orijinallerdeki EXIF (konum vb.) çıktılara taşınmaz.
"""

import argparse
import math
import sys
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps
from pymatting import estimate_foreground_ml
from rembg import new_session, remove

OUT_W, OUT_H = 720, 840  # kart oranı 6:7
EYE_Y = 0.36 * OUT_H  # göz çizgisinin yüksekliği
EYE_MOUTH = 0.125 * OUT_H  # göz merkezi ile ağız merkezi arası
FADE_FROM = 0.86  # alt kenarda yumuşak geçiş başlangıcı (yükseklik oranı)
AVATAR = 144  # 48 px avatar × 3 piksel yoğunluğu
MAX_TILT = 8  # derece; daha eğik fotoğrafta döndürme sınırlanır

YUNET_URL = (
    'https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/'
    'face_detection_yunet_2023mar.onnx'
)
MODEL_DIR = Path.home() / '.u2net'  # rembg modelleriyle aynı yer


def yunet_path() -> Path:
    path = MODEL_DIR / 'face_detection_yunet_2023mar.onnx'
    if not path.exists():
        MODEL_DIR.mkdir(parents=True, exist_ok=True)
        print(f'YuNet yüz modeli indiriliyor → {path}')
        urllib.request.urlretrieve(YUNET_URL, path)
    return path


def detect_face(rgb: np.ndarray, detector) -> dict:
    h, w = rgb.shape[:2]
    k = min(1.0, 1024 / max(h, w))  # tespit için küçültülmüş kopya
    small = cv2.resize(rgb, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA)
    detector.setInputSize((small.shape[1], small.shape[0]))
    _, faces = detector.detect(cv2.cvtColor(small, cv2.COLOR_RGB2BGR))
    if faces is None or not len(faces):
        raise RuntimeError('yüz bulunamadı')
    f = max(faces, key=lambda r: r[2] * r[3]) / k
    pt = lambda i: np.array([f[i], f[i + 1]], dtype=np.float64)  # noqa: E731
    return {
        'eye_r': pt(4),  # kişinin sağ gözü (görüntüde solda)
        'eye_l': pt(6),
        'mouth_r': pt(10),
        'mouth_l': pt(12),
        'score': float(f[14] * k),
        'faces': len(faces),
    }


def cutout(img: Image.Image, session) -> Image.Image:
    """Arka planı kaldırır; kenar renklerini arka plandan arındırır (koyu zeminde açık hare kalmasın)."""
    mask = remove(img, session=session, only_mask=True, post_process_mask=False)
    a = np.asarray(mask, dtype=np.float64) / 255.0
    a = np.where(a < 0.04, 0.0, np.where(a > 0.97, 1.0, a))
    rgb = np.asarray(img, dtype=np.float64) / 255.0
    fg = estimate_foreground_ml(rgb, a)
    out = np.dstack([np.clip(fg, 0, 1), a])
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')


def align(rgba: Image.Image, face: dict) -> tuple[Image.Image, float, float]:
    eye = (face['eye_r'] + face['eye_l']) / 2
    mouth = (face['mouth_r'] + face['mouth_l']) / 2
    v = face['eye_l'] - face['eye_r']
    tilt = math.degrees(math.atan2(v[1], v[0]))
    tilt = max(-MAX_TILT, min(MAX_TILT, tilt))
    # Ölçek: göz–ağız mesafesi (baş hafif yana dönükse de kararlı kalır)
    s = EYE_MOUTH / float(np.linalg.norm(mouth - eye))

    # Premultiplied alfa (RGBa) ile ölçekle/döndür: kenarlarda koyu çizgi oluşmaz
    im = rgba.convert('RGBa')
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    ex, ey = eye * s
    im = im.rotate(tilt, resample=Image.BICUBIC, center=(ex, ey))
    left, top = round(ex - OUT_W / 2), round(ey - EYE_Y)
    im = im.crop((left, top, left + OUT_W, top + OUT_H)).convert('RGBA')
    src_bottom = (rgba.height * s - top) / OUT_H  # kaynak fotoğrafın alt kenarı, kırpım yüksekliğine oranla
    return im, tilt, src_bottom


def fade_bottom(im: Image.Image) -> Image.Image:
    a = np.asarray(im.getchannel('A'), dtype=np.float64)
    y = np.linspace(0, 1, im.height)[:, None]
    ramp = np.clip((1 - y) / (1 - FADE_FROM), 0, 1)
    ramp = ramp * ramp * (3 - 2 * ramp)  # yumuşak (smoothstep)
    out = im.copy()
    out.putalpha(Image.fromarray((a * ramp).astype(np.uint8), 'L'))
    return out


def avatar(im: Image.Image) -> Image.Image:
    side = round(EYE_MOUTH * 4.4)
    cy = EYE_Y + EYE_MOUTH * 0.55
    box = (round(OUT_W / 2 - side / 2), round(cy - side / 2))
    sq = im.convert('RGBa').crop((box[0], box[1], box[0] + side, box[1] + side))
    return sq.resize((AVATAR, AVATAR), Image.LANCZOS).convert('RGBA')


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # Windows konsolu (cp1254) için
    ap = argparse.ArgumentParser()
    ap.add_argument('src', type=Path)
    ap.add_argument('out', type=Path)
    ap.add_argument('--model', default='isnet-general-use', help='rembg modeli')
    ap.add_argument('--only', help='yalnız bu id')
    args = ap.parse_args()

    files = sorted(p for p in args.src.iterdir() if p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp'})
    if args.only:
        files = [p for p in files if p.stem == args.only]
    if not files:
        print('İşlenecek görsel yok.')
        return 1
    args.out.mkdir(parents=True, exist_ok=True)
    detector = cv2.FaceDetectorYN.create(str(yunet_path()), '', (320, 320), 0.7, 0.3, 50)
    session = new_session(args.model)

    warnings = []
    for p in files:
        img = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        face = detect_face(np.asarray(img), detector)
        rgba = cutout(img, session)
        aligned, tilt, bottom = align(rgba, face)
        card = fade_bottom(aligned)
        card.save(args.out / f'{p.stem}.webp', 'WEBP', quality=84, alpha_quality=90, method=6)
        # Telefonda kart fotoğrafı ~260 px genişlikte: küçük sürüm (srcset ile seçilir)
        small = card.convert('RGBa').resize((OUT_W // 2, OUT_H // 2), Image.LANCZOS).convert('RGBA')
        small.save(args.out / f'{p.stem}-360.webp', 'WEBP', quality=84, alpha_quality=90, method=6)
        avatar(aligned).save(args.out / f'{p.stem}-avatar.webp', 'WEBP', quality=86, alpha_quality=90, method=6)
        print(f'{p.stem}: {img.width}x{img.height}, eğim {tilt:+.1f}°, yüz güveni {face["score"]:.2f}')
        if face['faces'] > 1:
            warnings.append(f'{p.stem}: {face["faces"]} yüz bulundu, en büyüğü kullanıldı')
        if bottom < FADE_FROM:
            warnings.append(f'{p.stem}: fotoğraf alttan kısa kalıyor (kırpımın %{bottom * 100:.0f}\'inde bitiyor)')

    for w in warnings:
        print(f'UYARI {w}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
