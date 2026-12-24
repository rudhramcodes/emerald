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

def plate(im, name, night_im, w=3600):
    for s, i in (("", im), ("-night", night_im)):
        save(i, name + s, w)
        save(i, name + s + "-m", 1900, 76)

def night(im, lamps=(), windows=None):
    """Dusk grade: cool and darken, keep warm bright pixels lit, add lamp glow at fractional points."""
    a = np.asarray(im, np.float32) / 255
    L = lum(a)[..., None]
    n = (L * .55 + a * .45) ** 1.25 * np.array([.24, .31, .52], np.float32)
    h, w = L.shape[:2]
    lit = np.zeros((h, w, 1), np.float32)
    if windows is not None:
        lab, k = nd.label(nd.binary_opening(windows, iterations=2))
        on = np.random.default_rng(7).random(k + 1); on[0] = 0
        g = np.where(on > .45, on, 0)[lab].astype(np.float32)
        lit = nd.gaussian_filter(g, 1.2)[..., None]
        n = n * (1 - lit) + lit * (np.array([1, .72, .38], np.float32) * (.45 + .75 * L))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for fx, fy, r, p in lamps:
        d = ((xx - fx * w) ** 2 + (yy - fy * h) ** 2) / (r * w) ** 2
        g = (np.exp(-d * 2.2) * p)[..., None]
        n = n + g * (a * np.array([1.15, .78, .42], np.float32) + np.array([.10, .055, .015], np.float32))
    small = lit[::4, ::4, 0]
    if small.any():
        b = nd.zoom(nd.gaussian_filter(small, 8), 4, order=1)
        b = np.pad(b, ((0, max(0, h - b.shape[0])), (0, max(0, w - b.shape[1]))))[:h, :w, None]
        n = n + b * np.array([.32, .19, .07], np.float32)
    return Image.fromarray((np.clip(n, 0, 1) * 255).astype(np.uint8))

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
    r, g, b = (out[..., i] for i in range(3))
    win = (b > r * 1.18) & (b > 45)
    X = (np.arange(W) - x0) / w; Y = np.arange(H) / H
    inside = (X[None] > .315) & (X[None] < .625) & (Y[:, None] > .17) & (Y[:, None] < .72)
    # sky sits above the crown, whose edge climbs left to right
    crown = np.interp(X, [.30, .40, .50, .56, .60, .64], [.335, .315, .27, .205, .15, .12])
    inside &= Y[:, None] > crown[None] 
    plate(im, "tower", night(im, [((x0 + w * f) / W, .945, .05, .9) for f in (.28, .4, .5, .6, .7)], win & inside), 4268)
    return x0 / W, w / W

def arrival():
    im = tower_src().crop((0, 3290, 3261, 5124))
    plate(im, "arrival", night(im, [(x, .80, .09, 1.0) for x in (.25, .36, .47, .58)] + [(.70, .74, .06, .9)] + [(x, .45, .07, .45) for x in (.3, .45, .62)]))

def roof():
    im = load("Final_Render_cam-14.jpg")
    pts = [(1400 + 2 * x, 500 + 2 * y) for x, y in ((460, 690), (400, 570), (770, 520), (950, 400), (620, 330), (210, 860), (990, 920), (740, 1010))]
    plate(im, "roof", night(im, [(x / 5000, y / 3750, .035, 1.0) for x, y in pts]))

def garden():
    im = load("Final_Render_cam-13.jpg")
    plate(im, "garden", night(im, [(x / 1400, y / 700, r, p) for x, y, r, p in ((320, 325, .07, 1), (435, 325, .07, 1), (550, 325, .07, 1), (645, 175, .05, 1.2), (280, 505, .05, .7), (500, 470, .06, .8), (800, 500, .08, .6), (1000, 500, .08, .6), (555, 65, .02, .9), (760, 70, .03, .9), (755, 170, .03, .9))]))

def kids():
    im = load("Final_Render_cam-15.jpg")
    plate(im, "kids", night(im, [(.53, .30, .12, 1.25), (.49, .62, .10, .8), (.22, .55, .07, .7), (.70, .62, .07, .7)]))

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
        t = ex.submit(tower)
        rest = [ex.submit(f) for f in (arrival, roof, garden, kids, crops)] + [ex.submit(room, n) for n in ROOMS]
        for r in rest: r.result()
        print("tower x0,w fraction", t.result())
