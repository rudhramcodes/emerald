"""Builds the web images in site/img from the original renders. Run: python3 tools/prep.py"""
import numpy as np
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
R = Path(__file__).parent.parent
SRC, OUT = R / "EMERALD 3D VIEWS", R / "site/img"
load = lambda n: Image.open(SRC / n).convert("RGB")
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)

def save(im, name, w, q=80):
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=q, method=5)

def tower_src():
    return load("EMERALD.jpg").crop((36, 34, 3297, 5176))

def tower():
    """Portrait render extended to 16:9: sky continued from its own colours, tree line stretched and softened."""
    H, W, cx = 2400, 4268, .46
    t = tower_src(); t = t.resize((round(t.width * H / t.height), H), Image.LANCZOS)
    a = np.asarray(t, np.float32).copy(); w = t.width
    a[:, :14] = a[:, 14:15]; a[:, -14:] = a[:, -15:-14]     # drop the framed edge of the original
    x0 = round(W * cx - w * .50)
    xs = np.arange(W) - x0
    def far(d, s):                                    # reflect the edge, stretching more with distance
        u = 2 * s * (1 - np.exp(-d / (2 * s)))
        return np.where(u < s, u, 2 * s - u)
    idx = np.where(xs < 0, far(-xs, 300), np.where(xs >= w, w - 1 - far(xs - w, 330), xs)).clip(0, w - 1).astype(int)
    full = a[:, idx]
    d = np.maximum(-xs, xs - w).clip(0)
    soft = np.stack([nd.gaussian_filter(full[..., c], (13, 20)) for c in range(3)], -1)
    k1 = np.clip(d / 220, 0, 1)[None, :, None]
    out = full * (1 - k1) + soft * k1
    def sky(strip):
        L = lum(strip); ok = L > np.percentile(L, 60, axis=1, keepdims=True)
        c = (strip * ok[..., None]).sum(1) / ok.sum(1)[:, None]
        cut = int(H * .60); c[cut:] = c[cut - 60:cut].mean(0)
        t = np.linspace(-1, 1, H)
        return np.stack([np.polyval(np.polyfit(t, c[:, i], 2), t) for i in range(3)], -1)
    sl, sr = sky(a[:, 20:300]), sky(a[:, -300:-20])
    m = np.clip((xs - w * .15) / (w * .75), 0, 1)[None, :, None]
    m = m * m * (3 - 2 * m)
    base = sl[:, None] * (1 - m) + sr[:, None] * m
    y = np.arange(H) / H
    edge = 315 + 125 * np.clip((.70 - y) / .08, 0, 1)[:, None]      # wide blend above the podium, narrow beside it
    side = np.maximum(np.clip((edge - xs) / (edge - 190), 0, 1), np.clip((xs - (w - 330)) / 310, 0, 1))
    k2 = (side * side * (3 - 2 * side)) * np.clip((.845 - y) / .022, 0, 1)[:, None]
    out = out * (1 - k2[..., None]) + base * k2[..., None]
    haze = (.22 * k1[..., 0]) * (1 - k2)
    out = out * (1 - haze[..., None]) + base * haze[..., None]
    out += np.random.default_rng(1).normal(0, 1.1, out.shape[:2])[..., None]
    out = out.clip(0, 255)
    im = Image.fromarray(out.astype(np.uint8))
    save(im, "tower", 4268)

ROOMS = dict(lawn="Final_Render_cam-06.jpg", yoga="Final_Render_cam-08.jpg", lounge="Final_Render_cam-09.jpg",
    dining="Final_Render_cam-04.jpg", tables="Final_Render_cam-05.jpg", tennis="Final_Render_cam-03.jpg",
    playroom="Final_Kidsroom.jpg", shops="Final_Render_cam-01_1.jpg", entrance="Final_Render_cam-02.jpg")
def room(n):
    im = load(ROOMS[n])
    if n == 'shops': im = im.crop((int(im.width * .15), 0, int(im.width * .85), im.height))   # keeps the branded football shirts out
    save(im, n, 2800, 80); save(im, n + "-s", 480, 74)
def crops():
    g = load("Final_Render_cam-13.jpg").crop((2380, 1250, 4180, 2150)); save(g, "court", 1800, 84); save(g, "court-s", 480, 74)
    k = load("Final_Render_cam-15.jpg").crop((450, 700, 4150, 2250)); save(k, "playground", 2800, 82); save(k, "playground-s", 480, 74)

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        rest = [ex.submit(f) for f in (tower, crops)] + [ex.submit(room, n) for n in ROOMS]
        for r in rest: r.result()
