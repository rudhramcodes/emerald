// Outdoor places: rooftop, podium garden, kids' play area and playroom.
import * as T from './vendor/three.js';
import { rnd, PHONE } from './kit.js';
import { F } from './furniture.js';
import { C, DECK, ROOF, EDGE } from './model.js';

const pergola = (k, x, y, z, w, d, h, c, solid) => {
  for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box('wood', c, x + a * (w / 2 - .1), y, z + b * (d / 2 - .1), .18, h, .18); k.box('wood', c, x, y + h, z + a * (d / 2 - .1), w + .3, .2, .14); k.box('wood', c, x + a * (w / 2 - .1), y + h, z, .14, .2, d + .3); }
  const n = Math.round(w / (solid ? .2 : .42)); for (let i = 0; i <= n; i++) k.box('wood', c, x - w / 2 + w * i / n, y + h + .16, z, .08, .14, d + .2);
};
const strings = (k, x1, z1, x2, z2, y) => { for (let i = 0; i <= 10; i++) { const t = i / 10; k.ball('glow', '#ffe2a8', x1 + (x2 - x1) * t, y - Math.sin(t * Math.PI) * .35, z1 + (z2 - z1) * t, .05, 1, 6); } };
const seatRound = (k, x, y, z, umbrella) => k.at(x, y, z, 0, () => {
  F.round(k, .55, .74); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; k.at(Math.sin(a) * .95, 0, Math.cos(a) * .95, a + Math.PI, () => F.chair(k, '#e4dccd', '#5b4433')); }
  if (umbrella) { k.cyl('metal', '#55585a', 0, 0, 0, .035, 2.7, .035, 8); k.put('grain', '#8d9192', new T.CylinderGeometry(.05, 1.75, .6, 8).translate(0, 2.65, 0)); }
});

export function roofGarden(k, g) {
  const y = ROOF, lawn = EDGE.filter(([, z]) => z > -2.9).map(([x, z]) => [x * .965, z - .5]);
  k.slab('grass', '#a9bd78', [[-13.7, -6.7], ...lawn, [13.7, -6.7]], y, .06);
  for (const [x, w] of [[-8.75, 10.6], [8.45, 11.2]]) k.box('plain', C.white, x, y, -6.95, w, 1.1, .2); for (const s of [-1, 1]) k.box('plain', C.white, s * 14.1, y, -5, .2, 1.1, 4);
  // dining pergola on the left
  k.box('wood', C.deck, -10.4, y + .05, -1.4, 6, .1, 6.4); pergola(k, -10.4, y + .15, -1.4, 5.6, 6, 2.8, '#a8713f');
  k.at(-10.4, y + .15, .2, 0, () => { F.table(k, 2.4, .95, .75, 'wood', '#8a5f3f'); for (const x of [-.8, 0, .8]) { k.at(x, 0, -.7, 0, () => F.chair(k, '#e4dccd')); k.at(x, 0, .7, Math.PI, () => F.chair(k, '#e4dccd')); } });
  k.at(-10.9, y + .15, -3.4, 0, () => { F.sofa(k, 2.4, '#e4dccd', '#a4523a'); k.at(0, 0, 1.1, 0, () => F.table(k, 1.1, .6, .38)); });
  k.at(-8.6, y + .15, -3.3, -.8, () => { k.ring('metal', '#5a5046', 0, 1.15, 0, .55, .03, false); k.ball('grain', '#e4dccd', 0, .7, 0, .42, .35); k.bar('metal', '#5a5046', [0, 1.7, 0], [0, 2.8, 0], .02); });
  strings(k, -13, 1.4, -7.8, 1.4, y + 2.9); strings(k, -13, -4.2, -7.8, -4.2, y + 2.9);
  // open lawn with stepping stones
  for (let i = 0; i < 9; i++) k.box('grain', '#b9b2a6', -6.6 + i * 1.05, y + .05, -4.6 + Math.sin(i * .8) * .25, .7, .05, .8, rnd(-.2, .2)); k.box('wood', '#8a5f3f', -3.6, y + .06, -5.9, 2.2, .42, .45);
  // lounge under a slatted roof
  k.box('wood', C.deck, 3.4, y + .05, 0, 6.2, .1, 5); pergola(k, 3.4, y + .15, 0, 6, 4.8, 2.7, '#9a6537', 1);
  k.at(3.4, y + .15, 1.7, Math.PI, () => F.sofa(k, 3.2, '#7a5b45', '#d6b98a')); k.at(1.1, y + .15, 0, Math.PI / 2, () => F.sofa(k, 2, '#7a5b45', '#d6b98a')); k.at(5.6, y + .15, -.2, -Math.PI / 2, () => F.armchair(k, '#8a6b52')); k.at(3.4, y + .15, 0, 0, () => { F.rug(k, 3, 2.2, '#cbbfa9'); F.table(k, 1.3, .7, .38); }); k.at(3.4, y + .15, 0, 0, () => { k.cyl('metal', '#5a5046', 0, 2.1, 0, .01, .6, .01, 6); k.ball('glow', '#ffe2ae', 0, 2.05, 0, .22); });
  // gravel garden and yoga deck on the right
  k.box('grain', '#cfcac0', 7.8, y + .05, -1.6, 2.1, .05, 9); for (let i = 0; i < 9; i++) k.box('plain', '#b7b1a5', 6.95 + i * .21, y + .1, -1.6, .05, .015, 8.8); for (const [x, z, r] of [[7.6, -4, .4], [8.1, -3.5, .26], [7.7, 1.4, .34]]) k.ball('stone', '#7c7a76', x, y + .15, z, r, .7);
  k.box('wood', C.deck, 11.2, y + .05, -2, 4.4, .16, 8.6); for (let i = 0; i < 3; i++) { k.soft('grain', '#3f74b8', 11, y + .21, -4.6 + i * 1.7, 1.9, .03, .7, .01); k.cyl('grain', '#6d97cc', 11.9, y + .24, -4.6 + i * 1.7 - .3, .07, .6, .07, 12); } for (const [z, c] of [[1, '#4d8f8a'], [1.7, '#8a6ea0']]) k.ball('plain', c, 12.6, y + .5, z, .3);
  k.cyl('stone', '#8a8782', 9.9, y + .2, 3.5, .8, .4, .9, 24); k.cyl('glass', '#8fc7d8', 9.9, y + .56, 3.5, .8, .02, .8, 24); k.cyl('stone', '#8a8782', 9.9, y + .5, 3.5, .1, .7, .16, 12); k.ball('stone', '#a19d97', 9.9, y + 1.3, 3.5, .22);
  // planting along the edges
  for (let i = 1; i < lawn.length; i++) { const [x, z] = lawn[i]; if (rnd() < .75) g.add(rnd() < .3 ? 'blade' : 'bush', x * .975, y + .05, z - .35, rnd(1.1, 1.9)); }
  g.row('bush', [-13, -6.3], [-4, -6.3], y, .55, 1.5); g.row('bush', [4.4, -6.3], [8.6, -6.3], y, .55, 1.6); g.row('blade', [-13.2, -5.6], [-13.2, 1], y, .8, 1.5); g.row('bush', [13.3, -5.8], [13.3, 1.6], y, .55, 1.6);
  for (const [x, z, s] of [[-13, 3.6, .55], [-12.4, -5.9, .6], [12.6, 4.4, .6], [6.4, 3.3, .5], [-5.6, 3.3, .5], [13, -5.8, .6]]) g.add('tree', x, y, z, s);
}

export function deckGarden(k, g) {
  const y = DECK + .42;
  k.box('pave', '#8d8781', -4, y - .02, 9.4, 26, .05, 7.6); k.box('wood', C.deck, 6, y - .01, 7.6, 7.4, .06, 6.4);
  // lawn with tables, water planter
  k.box('grass', '#a9bd78', -21, y - .02, -4.6, 11.4, .06, 17.6); for (const [x, z, u] of [[-22.6, -9, 0], [-22.4, -4.2, 1], [-22.8, .4, 0]]) seatRound(k, x, y + .04, z, u);
  // timber deck with a bar and dining under a grey pergola
  k.box('wood', C.deck, -16.7, y, -2.4, 4, .1, 9.6);
  for (const z of [-7, -2.4, 2.2]) for (const x of [-18.5, -14.9]) k.box('plain', '#6f7476', x, y + .1, z, .16, 2.7, .16); for (const x of [-18.5, -14.9]) k.box('plain', '#6f7476', x, y + 2.8, -2.4, .16, .18, 9.6); for (let i = 0; i < 24; i++) k.box('plain', '#7d8284', -16.7, y + 2.94, -7 + i * .4, 3.9, .1, .1);
  for (const z of [-3.8, -.6]) k.at(-16.8, y + .1, z, Math.PI / 2, () => { F.table(k, 1.9, .9, .75, 'wood', '#8a5f3f'); for (const x of [-.5, .5]) { k.at(x, 0, -.68, 0, () => F.chair(k, '#d8cdbb')); k.at(x, 0, .68, Math.PI, () => F.chair(k, '#d8cdbb')); } });
  k.at(-16, y + .1, -6.2, 0, () => { F.counter(k, 1.8, '#8a5f3f'); for (const x of [-.5, .1, .7]) { k.cyl('metal', '#4a4a48', x, 0, .7, .02, .7, .02, 8); k.cyl('grain', '#d8cdbb', x, .68, .7, .17, .06, .17, 16); } }); strings(k, -18.4, -6.8, -18.4, 2, y + 2.75); strings(k, -15, -6.8, -15, 2, y + 2.75);
  k.box('stone', '#8a8782', -19.6, y, -11.6, 2.6, .5, 1.4); k.box('glass', '#8fc7d8', -19.6, y + .46, -11.6, 2.4, .02, 1.2);
  // netted court
  k.box('grain', '#2f7a4c', -21.4, y - .02, 8.7, 10, .07, 8.6); for (const [x, z, w, d] of [[-21.4, 4.9, 9, .07], [-21.4, 12.5, 9, .07], [-25.9, 8.7, .07, 7.6], [-16.9, 8.7, .07, 7.6], [-21.4, 8.7, .07, 7.6], [-23.6, 8.7, .05, 7.6], [-19.2, 8.7, .05, 7.6]]) k.box('plain', '#f4f2ea', x, y + .05, z, w, .012, d);
  k.box('glass', '#f0f0ea', -21.4, y + .25, 8.7, .03, .75, 7.8); k.box('plain', '#f4f2ea', -21.4, y + 1, 8.7, .05, .06, 7.8);
  for (const x of [-26.3, -21.4, -16.5]) for (const z of [4.5, 12.9]) k.box('plain', '#6f7476', x, y, z, .1, 3.6, .1); for (const h of [1.8, 3.5]) { for (const z of [4.5, 12.9]) k.box('plain', '#6f7476', -21.4, y + h, z, 9.8, .06, .06); for (const x of [-26.3, -16.5]) k.box('plain', '#6f7476', x, y + h, 8.7, .06, .06, 8.4); }
  // shortcut: the net is a coarse grid of thin bars, use an alpha texture if it is ever seen close up
  for (const z of [4.5, 12.9]) for (let i = 1; i < 28; i++) k.box('plain', '#a9adad', -26.3 + i * .35, y, z, .012, 3.5, .012);
  // table tennis
  for (let i = 0; i < 6; i++) k.box('grain', i % 2 ? '#a59d92' : '#bdb6aa', -12.8 + i * 1.3, y + .02, 10, 1.26, .03, 4.6, .16);
  k.at(-9.6, y + .05, 10, .16, () => { k.box('plain', '#2d5f94', 0, .72, 0, 2.74, .05, 1.52); for (const [x, z, w, d] of [[0, 0, 2.74, .02], [0, .75, 2.74, .02], [0, -.75, 2.74, .02], [1.36, 0, .02, 1.52], [-1.36, 0, .02, 1.52]]) k.box('plain', '#f4f2ea', x, .771, z, w, .004, d); k.box('glass', '#f0f0ea', 0, .77, 0, .02, .16, 1.8); for (const x of [-.9, .9]) k.box('metal', '#55585a', x, 0, 0, .08, .72, 1.2); });
  k.at(-4.2, y + .05, 11, Math.PI, () => F.sofa(k, 2.4, '#e4dccd', '#a4523a')); k.at(-4.2, y + .05, 9.6, 0, () => F.table(k, 1.1, .6, .38));
  // hedge and trees
  g.row('bush', [-26.4, -13.3], [-26.4, 3.8], y, .45, 1.9, 0, 2.6); g.row('bush', [-26, -13.3], [14, -13.3], y, .6, 1.8, 0, 2.2); g.row('bush', [-15.6, 13.3], [13, 13.3], y, .5, 1.5); g.row('blade', [-15, 12.9], [13, 12.9], y, 1.3, 1.5);
  for (const [x, z, s] of [[-25, -11.6, .8], [-19.2, 2.8, .6], [-14.6, 12.4, .75], [-7, 12.6, .7], [2.4, 12.4, .8], [9.6, 12.5, .85], [-16, -11.6, .8], [9, -11.8, .7], [20.8, -12, .9]]) g.add('tree', x, y, z, s);
}

export function kidsArea(k, g) {
  const y = DECK + .42, x0 = 14.9, R = '#d3502f';
  k.box('grain', R, 17.7, y - .02, 2.4, 8, .08, 21.4);
  let up = .055; const patch = (x, z, r, c) => k.cyl('grain', c, x, y + (up += .004), z, r, .012, r, 36);   // each a little higher, as some overlap patch(18.6, 8.4, 2.5, '#eeb52f'); patch(18.8, 8.6, 1.6, '#5fa84e'); patch(16.4, 3.4, 1.9, '#3f8fc4'); patch(19.6, -.6, 1.9, '#eeb52f'); patch(17.2, -4.6, 2.1, '#5fa84e'); patch(17, -4.8, 1.2, '#f1dc84');
  k.at(18.4, y + .06, 8.2, -.7, () => {      // slide tower
    for (const a of [-.65, .65]) for (const b of [-.65, .65]) k.cyl('plain', '#3f8fc4', a, 0, b, .07, 2.7, .07, 12); k.box('plain', '#eeb52f', 0, 1.35, 0, 1.5, .1, 1.5); k.cyl('plain', '#2f74b0', 0, 2.65, 0, 1.25, 1.05, .02, 28); k.ball('plain', '#eeb52f', 0, 3.75, 0, .11);
    for (const a of [-.66, .66]) k.box('plain', '#5fa84e', a, 1.45, 0, .06, .6, 1.3); k.bar('plain', '#f2c230', [0, 1.42, .7], [0, .22, 2.9], .6, .06); k.bar('plain', '#f2c230', [0, .2, 2.88], [0, .16, 3.5], .6, .06); for (const a of [-.31, .31]) k.bar('plain', '#e2a91d', [a, 1.55, .7], [a, .34, 2.9], .05, .24);
    for (const a of [-.35, .35]) k.bar('plain', R, [a, 1.4, -.75], [a, 0, -1.5], .06); for (let i = 1; i < 6; i++) k.bar('plain', R, [-.35, i * .235, -1.5 + i * .127], [.35, i * .235, -1.5 + i * .127], .05);
  });
  k.at(16.6, y + .06, 3.2, 0, () => { k.cyl('plain', '#eeb52f', 0, .18, 0, 1.15, .07, 1.15, 32); k.cyl('plain', '#eeb52f', 0, 0, 0, .1, .95, .1, 14); k.ring('plain', '#eeb52f', 0, .92, 0, .5, .035); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.at(Math.sin(a) * .8, .25, Math.cos(a) * .8, a, () => { k.soft('plain', '#3f8fc4', 0, .16, 0, .5, .08, .34, .03); k.soft('plain', '#3f8fc4', 0, .24, .16, .5, .32, .06, .03); k.cyl('plain', '#eeb52f', 0, 0, 0, .04, .18); }); } });
  for (const [x, z, c, r] of [[19.8, 4, '#5fa84e', .4], [20, .6, '#3f8fc4', -.3]]) k.at(x, y + .06, z, r, () => { k.put('plain', '#eeb52f', new T.CylinderGeometry(.02, .32, .5, 4).translate(0, .25, 0)); k.bar('plain', c, [0, .36, -1.4], [0, .7, 1.4], .22, .07); for (const s of [-1, 1]) { k.soft('plain', R, 0, .53 + s * .15, s * 1.2, .34, .06, .34, .02); k.bar('plain', '#eeb52f', [-.16, .8 + s * .12, s * .95], [.16, .8 + s * .12, s * .95], .04); } });
  for (const z of [-7.4, 11.8]) { k.box('stone', '#8a8782', 18, y, z, 5, .5, .8); g.row('blade', [15.9, z], [20.2, z], y + .5, .45, 1.6); g.row('bush', [15.9, z], [20.2, z], y + .5, .8, 1.3); } g.row('bush', [21.3, -7], [21.3, 13], y, .7, 1.5, 0, 2);
  // playroom behind the glass
  const h = 3.1, X = 9.3, Z = -1.6, W = 9.6, D = 9; k.box('wood', '#d9b98c', X, y - .02, Z, W, .05, D); k.box('grain', '#fbf4e6', X, y + h, Z, W + .3, .12, D + .3); k.box('grain', '#bfe0d6', X, y, Z - D / 2, W, h, .16); k.box('grain', '#fbeecb', X - W / 2, y, Z, .16, h, D);
  for (let i = 0; i < 4; i++) for (const [a, b, c, d] of [[X - W / 2 + 1.2 + i * 2.4, Z + D / 2, 2.4, .06]]) { k.box('glass', '#bcd8e2', a, y, b, c, h, d); k.box('plain', C.dark, a - 1.2, y, b, .07, h, .1); for (const v of [.05, 1.05, 2.05]) k.box('plain', C.dark, a, y + v, b, c, .06, .08); } 
  for (let i = 0; i < 4; i++) { const z = Z - D / 2 + 1.12 + i * 2.25; k.box('glass', '#bcd8e2', X + W / 2, y, z, .04, h, 2.25); k.box('plain', C.dark, X + W / 2, y, z - 1.12, .1, h, .07); for (const v of [.05, 1.05, 2.05]) k.box('plain', C.dark, X + W / 2, y + v, z, .08, .06, 2.25); }
  k.at(X, y + .03, Z - D / 2 + .1, 0, () => { // painted wall: hills, sun, lion
    const disc = (c, x, v, r, t, sy = 1) => k.put('plain', c, new T.CylinderGeometry(r, r, .02, 40).rotateX(Math.PI / 2).scale(1, sy, 1).translate(x, v, t)); const hill = (c, x, r, t) => k.put('plain', c, new T.CylinderGeometry(r, r, .02, 40, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(-Math.PI / 2).rotateZ(Math.PI).translate(x, .02, t)); hill('#8cc27a', -3, 1.5, .01); hill('#6fae62', 1.2, 1.2, .02); hill('#a6d08a', 3.6, 1.1, .01); disc('#f6cf5a', 3.2, 2.45, .36, .02);
    disc('#c9722a', -.9, 1.5, .78, .04); disc('#f0b553', -.9, 1.48, .54, .06); disc('#fbe3b0', -.9, 1.3, .24, .08); for (const e of [-1.08, -.72]) disc('#2b2320', e, 1.6, .055, .08); disc('#7a3b1c', -.9, 1.4, .07, .1); for (const e of [-1.45, -.35]) disc('#f0b553', e, 2, .17, .05);
  });
  k.at(X + .4, y + .03, Z + .6, 0, () => { k.cyl('grain', '#f2b7c4', 0, 0, 0, 1.9, .02, 1.9, 40); for (const [x, z] of [[-.7, .2], [1.1, -.6]]) k.at(x, 0, z, 0, () => { k.cyl('plain', '#ffffff', 0, .46, 0, .5, .05, .5, 30); k.cyl('plain', '#ffffff', 0, 0, 0, .07, .46, .07, 12); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; k.at(Math.sin(a) * .75, 0, Math.cos(a) * .75, a + Math.PI, () => { const c = ['#f3c24b', '#8cc6d8', '#ee9aa8'][i]; k.soft('plain', c, 0, .22, 0, .34, .08, .32, .03); k.soft('plain', c, 0, .3, -.14, .32, .24, .05, .02); for (const e of [-.08, .08]) k.soft('plain', c, e, .5, -.14, .08, .22, .04, .02); F.legs(k, '#d9b98c', .34, .32, .23, .018); }); } }); });
  k.at(X - 4.45, y + .03, Z + 1, Math.PI / 2, () => { k.box('wood', '#e3c79a', 0, 0, 0, 3, 1.3, .36); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { k.box('plain', '#6e5a41', -1.12 + i * .75, .1 + j * .6, .17, .66, .5, .03); k.box('plain', ['#d3502f', '#3f8fc4', '#eeb52f', '#5fa84e'][(i + j) % 4], -1.2 + i * .75, .12 + j * .6, .2, .3, .26, .2); } });
  k.at(X - 4.7, y, Z - 2.7, Math.PI / 2, () => { k.box('wood', '#d9b98c', 0, 0, .02, 2, 2.8, .05); for (let i = 0; i < 26; i++) k.ball('plain', ['#d3502f', '#3f8fc4', '#eeb52f', '#5fa84e'][i % 4], rnd(-.85, .85), rnd(.25, 2.6), .08, .07, 1, 8); }); k.soft('grain', '#5f92c4', X - 3.9, y + .03, Z - 2.7, 1.3, .16, 2, .05);
  k.at(X + 3, y + .03, Z - 3, -.5, () => { k.soft('plain', '#f6f3ee', 0, .12, 0, .6, .3, 1.1, .12); k.soft('plain', '#ee9aa8', 0, .38, -.1, .5, .2, .4, .08); for (const a of [-.3, .3]) for (const b of [-.34, .34]) k.put('plain', '#33363a', new T.CylinderGeometry(.13, .13, .08, 16).rotateZ(Math.PI / 2).translate(a, .13, b)); });
  for (const dx of [-3, 0, 3]) for (const dz of [-2.4, 1.6]) k.cyl('glow', '#fff0d0', X + dx, y + h - .03, Z + dz, .22, .03, .22, 20);
}
