#!/usr/bin/env python3
"""
Photo pipeline: reads data/photos.json and writes, from masters/images,
  public/img/<id>.jpg      corrected photo, max 2400 px (next/image serves AVIF/WebP from it)
  data/photos.meta.json    width, height and a tiny blur placeholder per photo

The correction only fixes the light, never the content (nothing added, removed or moved):
black point, deeper mid-tones, warm white balance, a little more colour on dull tones,
local contrast and sharpness. Whites stay where they are.

  python3 scripts/grade-photos.py            only missing or changed photos
  python3 scripts/grade-photos.py --force    everything
Needs Pillow and numpy.
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "masters/images")
OUT = os.path.join(ROOT, "public/img")
MAX = 2400
force = "--force" in sys.argv


def correct(im: Image.Image) -> Image.Image:
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    lo = np.percentile(a, 0.5)
    hi = max(np.percentile(a, 99.8), 0.97)
    a = np.clip((a - lo) / (hi - lo), 0, 1)
    a = a ** 1.12
    a = a + 0.10 * (a - 0.5) * (1 - np.abs(2 * a - 1))
    a[..., 0] *= 1.035
    a[..., 1] *= 1.01
    a[..., 2] *= 0.95
    l = a.mean(2, keepdims=True)
    sat = a.max(2, keepdims=True) - a.min(2, keepdims=True)
    a = np.clip(l + (a - l) * (1 + 0.22 * (1 - np.clip(sat * 2.5, 0, 1))), 0, 1)
    out = Image.fromarray((a * 255 + 0.5).astype(np.uint8))
    out = out.filter(ImageFilter.UnsharpMask(radius=35, percent=22, threshold=0))
    return out.filter(ImageFilter.UnsharpMask(radius=1.3, percent=80, threshold=2))


photos = json.load(open(os.path.join(ROOT, "data/photos.json"), encoding="utf8"))["photos"]
os.makedirs(OUT, exist_ok=True)
try:
    meta_old = json.load(open(os.path.join(ROOT, "data/photos.meta.json"), encoding="utf8"))
except Exception:
    meta_old = {}

meta, done = {}, 0
for p in photos:
    src = os.path.join(SRC, p["file"])
    out = os.path.join(OUT, f"{p['id']}.jpg")
    if force or p["id"] not in meta_old or not os.path.exists(out) or os.path.getmtime(src) > os.path.getmtime(out):
        im = correct(ImageOps.exif_transpose(Image.open(src)))
        im.thumbnail((MAX, MAX), Image.LANCZOS)
        im.save(out, "JPEG", quality=72, optimize=True, progressive=True, subsampling=2)
        done += 1
    im = Image.open(out)
    small = im.copy()
    small.thumbnail((16, 16))
    buf = io.BytesIO()
    small.save(buf, "JPEG", quality=50)
    meta[p["id"]] = {
        "src": f"/img/{p['id']}.jpg",
        "width": im.width,
        "height": im.height,
        "blur": "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode(),
    }

with open(os.path.join(ROOT, "data/photos.meta.json"), "w", encoding="utf8") as f:
    f.write(json.dumps(meta, indent=2) + "\n")
total = sum(os.path.getsize(os.path.join(OUT, f"{p['id']}.jpg")) for p in photos)
print(f"{len(photos)} photos ({done} written), {total / 1e6:.1f} Mo in public/img")
