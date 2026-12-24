// Furniture. Every piece is a function that adds its parts to a Kit.
import * as T from './vendor/three.js';

const H = 2.84;
// ---------- furniture: origin on the floor, back towards -z ----------
export const F = {
  legs(k, c, w, d, h, r = .025) { for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl('metal', c, x * (w / 2 - .06), 0, z * (d / 2 - .06), r, h, r, 8); },
  sofa(k, w = 2.4, c = '#cfc4b4', p = '#7f9a8b') {
    k.soft('grain', c, 0, .12, 0, w, .3, .92, .07); const n = Math.round(w / .8), s = (w - .36) / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + .18 + s * (i + .5); k.soft('grain', c, x, .4, .08, s - .02, .17, .74, .07); k.soft('grain', c, x, .42, -.33, s - .02, .46, .22, .1); }
    for (const x of [-1, 1]) { k.soft('grain', c, x * (w / 2 - .1), .12, 0, .2, .52, .92, .08); k.soft('grain', p, x * (w / 2 - .42), .56, -.14, .42, .38, .16, .08, x * -.2); }
    F.legs(k, '#4b3a2c', w, .9, .13);
  },
  armchair(k, c = '#7f9a8b') { k.soft('grain', c, 0, .2, 0, .78, .24, .76, .09); k.soft('grain', c, 0, .4, -.28, .78, .46, .2, .1); for (const x of [-.35, .35]) k.soft('grain', c, x, .3, .02, .14, .34, .7, .06); F.legs(k, '#4b3a2c', .7, .7, .22); },
  table(k, w, d, h, top = 'oak', c = '#9a6b45') { k.soft(top, c, 0, h - .05, 0, w, .05, d, .02); F.legs(k, '#2f2c2a', w, d, h - .04); },
  round(k, r, h, top = 'oak', c = '#9a6b45') { k.cyl(top, c, 0, h - .05, 0, r, .05, r, 28); k.cyl('metal', '#3a3633', 0, .03, 0, .05, h - .06, .05, 10); k.cyl('metal', '#3a3633', 0, 0, 0, r * .5, .03, r * .5, 20); },
  chair(k, c = '#8c9f8f', wood = '#7a5236') { k.soft('grain', c, 0, .42, 0, .46, .07, .46, .03); k.soft('grain', c, 0, .56, -.21, .44, .36, .05, .025); for (const x of [-.19, .19]) { k.bar('oak', wood, [x, .9, -.23], [x, 0, -.21], .035); k.bar('oak', wood, [x, .43, .19], [x, 0, .21], .035); } },
  bed(k, w = 1.8, cover = '#8fa39a', head = '#a98a6c') {
    k.soft('oak', '#8a5f3f', 0, .1, .05, w + .12, .22, 2.12, .03); k.soft('grain', '#f4f0e8', 0, .3, .05, w, .24, 2.02, .08); k.soft('grain', cover, 0, .33, .42, w + .05, .24, 1.3, .08); k.soft('grain', '#efe8dc', 0, .49, -.2, w + .04, .1, .3, .05);
    for (let i = 0, n = Math.round((w + .5) / .46); i < n; i++) k.soft('grain', head, -(w + .5) / 2 + (w + .5) / n * (i + .5), .1, -1.04, (w + .5) / n - .015, 1.12, .11, .04);
    for (const x of w > 1.3 ? [-w / 4, w / 4] : [0]) { k.soft('grain', '#fbf8f2', x, .53, -.72, .66, .16, .42, .08); k.soft('grain', cover, x, .57, -.48, .46, .2, .3, .09); }
  },
  side(k) { k.soft('oak', '#8a5f3f', 0, .08, 0, .46, .4, .4, .02); k.box('plain', '#5f4029', 0, .27, .2, .42, .01, .01); F.lamp(k, .48); },
  lamp(k, y = 0, h = .42) { k.cyl('metal', '#c2a067', 0, y, 0, .09, .02); k.cyl('metal', '#c2a067', 0, y, 0, .014, h, .014, 8); k.cyl('glow', '#ffe2ae', 0, y + h - .06, 0, .15, .2, .1, 20); },
  wardrobe(k, w, h = 2.4, c = '#d9cbb6') { k.box('oak', c, 0, 0, 0, w, h, .58); const n = Math.round(w / .6); for (let i = 0; i < n; i++) { const x = -w / 2 + w / n * (i + .5); k.box('oak', c, x, .06, .295, w / n - .012, h - .1, .02); k.box('metal', '#b28c55', x + (i % 2 ? -1 : 1) * (w / n / 2 - .05), h * .42, .315, .015, .4, .02); } },
  tv(k, w = 2.4) { k.soft('oak', '#7a5236', 0, .22, 0, w, .34, .4, .02); k.box('oak', '#a98560', 0, .7, -.17, w + .5, 1.7, .05); for (let i = 0; i < 16; i++) k.box('oak', '#8d6645', -w / 2 - .2 + i * (w + .4) / 15, .7, -.13, .045, 1.7, .05); k.box('metal', '#15181a', 0, 1.02, -.08, 1.45, .84, .05); k.box('plain', '#24303a', 0, 1.05, -.053, 1.39, .78, .005); k.box('glow', '#ffdca4', 0, .66, -.14, w + .4, .02, .05); },
  rug(k, w, d, c = '#c9bba4', e = '#a7957a') { k.box('grain', e, 0, .03, 0, w, .012, d); k.box('grain', c, 0, .034, 0, w - .24, .012, d - .24); },
  pot(k, s = 1, kind = 'blade', c = '#d8d2c6') { k.cyl('grain', c, 0, 0, 0, .15 * s, .36 * s, .2 * s, 16); k.cyl('plain', '#3f3024', 0, .33 * s, 0, .18 * s, .02, .18 * s, 12); k.plant(kind, 0, .36 * s, 0, kind === 'blade' ? s : .8 * s, undefined, kind === 'blade' ? s * 1.25 : s); },
  art(k, w, h, y, cs) { k.box('oak', '#5b4433', 0, y, 0, w, h, .035); k.box('plain', '#f3eee4', 0, y + .03, .019, w - .06, h - .06, .004); cs.forEach((c, i) => k.box('plain', c, (i - (cs.length - 1) / 2) * w * .22, y + h * (.2 + .1 * (i % 2)), .023, w * .2, h * (.5 - .1 * (i % 3)), .003)); },
  curtain(k, w, h = 2.62, c = '#e7ddcc') { const n = Math.round(w / .09); for (let i = 0; i < n; i++) k.cyl('grain', c, -w / 2 + w * (i + .5) / n, .03, (i % 2) * .045, .05, h, .045, 6); },
  pendant(k, y, r = .2, c = '#c2a067') { k.cyl('metal', '#5a5046', 0, y, 0, .008, H - y, .008, 6); k.cyl('metal', c, 0, y - .02, 0, r, .16, r * .4, 24); k.cyl('glow', '#ffe6b8', 0, y - .03, 0, r * .86, .02, r * .86, 20); },
  counter(k, w, c = '#e7e1d5', top = '#cfc7ba') { k.box('satin', c, 0, .1, 0, w, .76, .58); k.box('plain', '#3a3632', 0, 0, -.03, w, .1, .5); k.box('marble', top, 0, .86, .01, w, .04, .62); const n = Math.round(w / .6); for (let i = 1; i < n; i++) k.box('plain', '#a59b8b', -w / 2 + w * i / n, .12, .292, .008, .72, .006); k.box('metal', '#b28c55', 0, .82, .296, w - .04, .015, .015); },
  wc(k) { k.soft('marble', '#ffffff', 0, .06, .12, .36, .34, .5, .12); k.soft('marble', '#ffffff', 0, .39, .12, .37, .04, .5, .02); k.soft('marble', '#ffffff', 0, .3, -.2, .4, .5, .18, .04); },
  basin(k, w = .9) { k.box('oak', '#8a5f3f', 0, .45, 0, w, .36, .46); k.box('marble', '#f3efe8', 0, .81, 0, w + .02, .04, .5); k.cyl('marble', '#ffffff', 0, .85, 0, .15, .12, .21, 24); k.bar('metal', '#c2a067', [0, .85, -.18], [0, 1.12, -.18], .025); k.bar('metal', '#c2a067', [0, 1.12, -.18], [0, 1.1, -.02], .025); k.put('metal', '#dfe6e8', new T.CylinderGeometry(.34, .34, .02, 36).rotateX(Math.PI / 2).translate(0, 1.6, -.23)); k.put('glow', '#fff0d0', new T.TorusGeometry(.35, .012, 6, 40).translate(0, 1.6, -.225)); },
};
