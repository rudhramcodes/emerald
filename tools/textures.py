"""Makes the two photo textures of the 3D tour from the project's own renders. Run: python3 tools/textures.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'EMERALD 3D VIEWS', ROOT / 'site/tex'
Image.MAX_IMAGE_PIXELS = None
OUT.mkdir(exist_ok=True)

def rectify(im, tl, bl, br, tr, size):   # the four corners become an upright rectangle
    w, h = size
    rows, rhs = [], []
    for (x, y), (u, v) in zip([(0, 0), (0, h), (w, h), (w, 0)], [tl, bl, br, tr]):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; rhs += [u, v]
    return im.transform(size, Image.PERSPECTIVE, np.linalg.solve(np.array(rows, float), np.array(rhs, float)), Image.BICUBIC)

main = Image.open(SRC / 'EMERALD.jpg').convert('RGB')
shops = Image.new('RGB', (2048, 384))    # street level above, first floor below
shops.paste(rectify(main, (735, 4848), (735, 5006), (2200, 5028), (2200, 4788), (2048, 256)), (0, 0))
shops.paste(rectify(main, (735, 4690), (735, 4782), (2200, 4720), (2200, 4588), (2048, 128)), (0, 256))
shops.save(OUT / 'shops.webp', quality=80, method=6)

lawn = Image.open(SRC / 'Final_Render_cam-06.jpg').convert('RGB').crop((1500, 3300, 3300, 3740)).resize((768, 440), Image.LANCZOS)
a = np.asarray(lawn, float)[:, :, :]
a = a / np.asarray(lawn.filter(ImageFilter.GaussianBlur(45)), float)      # even brightness, detail only
g = a.mean(2, keepdims=True); a = g + (a - g) * .35
n, m = 512, 72                                                            # fold the edges over so that it repeats without a seam
a = np.concatenate([a, a[::-1, ::-1]])[:n + m, 60:60 + n + m]
f = np.linspace(0, 1, m)[:, None, None]
a[:m] = a[:m] * f + a[n:n + m] * (1 - f); a = a[:n]
f = f.transpose(1, 0, 2); a[:, :m] = a[:, :m] * f + a[:, n:n + m] * (1 - f); a = a[:, :n]
Image.fromarray(np.clip(a * 205, 0, 255).astype('uint8')).resize((384, 384), Image.LANCZOS).save(OUT / 'grass.webp', quality=60, method=6)
for p in OUT.iterdir(): print(p.name, p.stat().st_size // 1024, 'KB')
