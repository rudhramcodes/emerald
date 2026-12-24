// Lobby, hall and gym, drawn from the project's own videos. Each is built the first time it is opened.
import * as T from './vendor/three.js';
import { Kit, Garden, label } from './kit.js';
import { F } from './furniture.js';

const q = Math.PI / 2, WOOD = '#6f4a33', DARK = '#2b2826', GOLD = '#c2a067', CREAM = '#efe4d2';
const shell = (k, x, z, h, c) => k.box('plain', c, 0, h, 0, x * 2 + .4, .12, z * 2 + .4);
const frame = (k, c, x, y, z, w, h, t = .12, d = .1) => { for (const s of [-1, 1]) { k.box('oak', c, x + s * (w - t) / 2, y, z, t, h, d); k.box('oak', c, x, y + (s > 0 ? h - t : 0), z, w, t, d); } };
const globe = (k, x, y, z, r, top) => { k.cyl('metal', GOLD, x, y, z, .01, top - y, .01, 5); k.ball('glow', '#fff1d6', x, y, z, r, 1, 12); };
const outside = (k, g, x, z) => { k.box('pave', '#b9b0a4', x * 9, -.12, z * 9, 30, .1, 30); for (let i = -4; i <= 4; i++) g.add('tree', x * 15 + z * i * 3.4, 0, z * 17 + x * i * 3.4, 1.1).add('bush', x * 9 + z * i * 1.7, 0, z * 12 + x * i * 1.7, 1.6); };

function lobby(k, g, group) {
  const X = 6, Z = 8, H = 6;
  k.box('marble', '#f0e6d6', 0, -.05, 0, X * 2, .05, Z * 2); for (let i = -5; i <= 5; i += 2) k.box('metal', '#9c8761', i, 0, 0, .014, .003, Z * 2); for (let i = -7; i <= 7; i += 2) k.box('metal', '#9c8761', 0, 0, i, X * 2, .003, .014);
  k.box('marble', CREAM, 0, 0, -Z - .1, X * 2, H, .2); k.box('marble', CREAM, X + .1, 0, 0, .2, H, Z * 2);
  for (const y of [1.5, 3, 4.5]) { k.box('plain', '#8d7753', 0, y, -Z + .004, X * 2, .016, .01); k.box('plain', '#8d7753', X - .004, y, 0, .01, .016, Z * 2); }
  for (let i = -6; i <= 6; i += 2) k.box('plain', '#8d7753', X - .004, 0, i, .01, H, .016);
  // reception: slatted screen, round sign, marble desk
  k.at(0, 0, -Z + .12, 0, () => {
    k.box('oak', '#3d2a20', 0, .2, 0, 5.6, 4.4, .08); frame(k, WOOD, 0, .1, .1, 5.8, 4.6, .16, .3);
    for (let i = 0; i < 46; i++) k.box('oak', ['#4b3326', '#5d4030', '#38271e'][i % 3], -2.6 + i * .1155, .3, .1 + (i * 7 % 5) * .022, .06, 4.2, .08 + (i * 3 % 4) * .02);
    k.put('plain', '#f3ead9', new T.CylinderGeometry(1.05, 1.05, .08, 40).rotateX(q).translate(0, 2.95, .3)); k.ring('oak', '#8a5f3f', 0, 2.95, .3, 1.08, .07, false); k.ring('glow', '#ffdca4', 0, 2.95, .22, 1.2, .025, false);
  });
  const name = label('Emerald', 1.7, '#3c5a4c'); name.position.set(0, 2.92, -Z + .47); group.add(name);
  k.at(0, 0, -5.7, 0, () => { k.soft('marble', '#f6efe3', 0, .08, 0, 3.8, 1.02, .8, .03); k.box('glow', '#ffd9a0', 0, .03, .3, 3.5, .05, .06); k.box('metal', GOLD, 0, .55, .402, 3.8, .025, .01); k.box('plain', DARK, .7, 1.1, -.1, .5, .32, .03); k.at(-1.4, 1.1, 0, 0, () => F.pot(k, .55)); });
  // stone wall with rows of small rod lights
  k.box('stone', '#a19080', -X - .1, 0, 0, .2, H, Z * 2);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const z = -4.6 + i * .8, y = 1.2 + j * .7 + (i % 2) * .35; k.cyl('glow', '#ffe3b4', -X + .07, y, z, .018, .32, .018, 6); k.box('metal', GOLD, -X + .05, y - .03, z, .07, .03, .05); }
  // lifts, backlit panel, round mirror, planted window
  for (const z of [-4.6, -2.4]) k.at(X - .02, 0, z, -q, () => { frame(k, WOOD, 0, 0, 0, 1.7, 2.6, .16, .16); for (const s of [-1, 1]) k.box('oak', '#4a3022', s * .34, 0, 0, .67, 2.44, .06); k.box('metal', GOLD, 0, 0, .035, .012, 2.44, .01); k.box('glow', '#ffd9a0', 1.05, 1.15, .02, .05, .1, .02); });
  k.at(X - .03, 0, .4, -q, () => { k.box('glow', '#e8d6b4', 0, .4, 0, 2.6, 2.6, .02); for (let i = 0; i <= 4; i++) { k.box('plain', DARK, -1.3 + i * .65, .4, .02, .025, 2.6, .02); k.box('plain', DARK, 0, .4 + i * .65, .02, 2.6, .025, .02); } k.put('metal', '#e6ecee', new T.CylinderGeometry(.62, .62, .03, 40).rotateX(q).translate(0, 1.75, .06)); k.ring('glow', '#fff0d0', 0, 1.75, .05, .66, .02, false); k.soft('grain', '#3b3734', 0, .3, .45, 1.9, .16, .5, .05); F.legs(k, DARK, 1.8, .9, .3); });
  k.at(X - .04, 0, 4.6, -q, () => { k.box('glow', '#8fc4e6', 0, 1.2, 0, 2.2, 1.7, .02); frame(k, WOOD, 0, 1.1, .05, 2.4, 1.9, .1, .16); for (let i = 0; i < 7; i++) k.plant('vine', -.9 + i * .3, 2.9, .16, .7, undefined, .5 + (i * 5 % 4) * .22); });
  // seating
  for (const s of [-1, 1]) k.at(s * 3.1, 0, 1.4, 0, () => { F.rug(k, 3.4, 3.6, '#d9cdb9'); k.at(s * 1.35, 0, 0, -s * q, () => F.sofa(k, 2.7, '#ece2d2', '#b9683c')); k.at(-s * .95, 0, 0, s * (q + .1), () => F.armchair(k, '#a77b56')); F.round(k, .45, .38, 'marble', '#efe8dc'); k.plant('blade', 0, .38, 0, .35); for (const z of [-1.9, 1.9]) k.at(s * 1.4, 0, z, 0, () => F.pot(k, 1.5)); });
  // front: glass doors with long black handles
  for (let i = -3; i <= 3; i++) k.box('plain', DARK, i * 2 * .99, 0, Z, .07, H, .12); for (const y of [0, 2.9, H - .08]) k.box('plain', DARK, 0, y, Z, X * 2, .08, .12);
  k.box('glass', '#cfe2e6', 0, 0, Z, X * 2, H, .02); for (const x of [-.14, .14]) k.cyl('plain', '#141312', x, .5, Z - .1, .025, 1.9, .025, 10); outside(k, g, 0, 1);
  // ceiling: raised middle with hidden light, drops and globes
  shell(k, X, Z, H, '#f7f1e6'); for (const s of [-1, 1]) { k.box('plain', '#fbf6ec', s * 4.9, H - .45, 0, 2.2, .45, Z * 2); k.box('plain', '#fbf6ec', 0, H - .45, s * 6.7, 7.6, .45, 2.6); k.box('glow', '#ffdba8', s * 3.7, H - .4, 0, .05, .06, 10.6); k.box('glow', '#ffdba8', 0, H - .4, s * 5.3, 7.4, .06, .05); }
  { const e = new T.TorusGeometry(1.7, .11, 8, 48).rotateX(q).scale(1, 1, .7); k.put('oak', '#8a5f3f', e.translate(0, H - .12, 1.2)); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; globe(k, Math.cos(a) * 1.25, 4.35 + (i % 3) * .16, 1.2 + Math.sin(a) * .88, .12, H); }
  for (let i = 0; i < 60; i++) { const a = i * 2.4, r = .16 * Math.sqrt(i); k.cyl(i % 3 ? 'metal' : 'glow', i % 3 ? '#e9dfc8' : '#fff0d2', Math.cos(a) * r, 4.3 + (i * 7 % 11) * .09, -3 + Math.sin(a) * r, .018, .35, .018, 5); }
  for (const s of [-1, 1]) for (const z of [-6, -3, 0, 3, 6]) k.cyl('glow', '#fff0d0', s * 4.9, H - .46, z, .09, .012, .09, 14);
}

function hall(k, g) {
  const X = 5, Z = 12, H = 4.4, low = 4;
  k.box('marble', '#f5f1ea', 0, -.05, 0, X * 2, .05, Z * 2); for (let i = -10; i <= 10; i += 2) k.box('plain', '#d8cebf', 0, 0, i, X * 2, .002, .01); k.box('plain', '#d8cebf', 0, 0, 0, .01, .002, Z * 2);
  // lowered ceiling with three rounded openings
  const rr = (w, d, r) => { const s = new T.Shape(); s.absarc(w - r, d - r, r, 0, q); s.absarc(-w + r, d - r, r, q, q * 2); s.absarc(-w + r, -d + r, r, q * 2, q * 3); s.absarc(w - r, -d + r, r, q * 3, q * 4); s.closePath(); return s; }, up = (shape, h, y) => new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-q).translate(0, y, 0);
  const lid = new T.Shape([[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(p => new T.Vector2(...p)));
  for (const z of [-7.6, 0, 7.6]) lid.holes.push(new T.Path(rr(2.6, 2.7, .9).getPoints(6).map(p => new T.Vector2(p.x, p.y + z))));
  k.put('plain', '#fbf8f2', up(lid, .08, low)); shell(k, X, Z, H, '#fbf8f2');
  for (const z of [-7.6, 0, 7.6]) k.at(0, 0, z, 0, () => {
    const edge = rr(2.75, 2.85, 1); edge.holes.push(new T.Path(rr(2.55, 2.65, .85).getPoints(6))); k.put('oak', '#7c5237', up(edge, .16, low - .06));
    for (const s of [-1, 1]) { k.box('glow', '#ffe2b6', s * 2.72, low + .14, 0, .05, .05, 4.4); k.box('glow', '#ffe2b6', 0, low + .14, s * 2.82, 4.2, .05, .05); }
    k.box('metal', '#8a8f8c', 0, H - .16, 0, 2.5, .05, 1.2);
    for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) { const n = i * 5 + j * 3, c = ['#1f8a60', '#2fb07c', '#d9efe3', '#14694a', '#8fa9a0'][n % 5]; k.box(n % 3 ? 'glow' : 'metal', c, -1.15 + i * .164, H - .42 - (n % 4) * .1, -.5 + j * .167, .07, .26, .07, n); }
  });
  for (let z = -11; z <= 11; z += 2.2) for (const x of [-3.9, 3.9]) k.cyl('glow', '#fff4dd', x, low - .012, z, .08, .014, .08, 14);
  // panelled wall
  k.box('plain', '#d9cbb4', -X - .1, 0, 0, .2, H, Z * 2);
  for (let i = 0; i < 6; i++) k.at(-X + .04, 0, -10 + i * 4, q, () => { frame(k, '#4a3125', 0, .12, .02, 3.5, 3.7, .14, .1); for (let j = 0; j < 17; j++) k.box('plain', '#eee3d0', 0, .3 + j * .2, .02, 3.2, .17, .05); for (const x of [-1.86, 1.86]) k.box('metal', GOLD, x, .1, .02, .05, 3.8, .05); });
  // glazing towards the garden
  for (let z = -Z; z <= Z; z += 2) k.box('plain', '#2a2c2e', X, 0, z, .12, low, .08); for (const y of [0, 2.7, low - .1]) k.box('plain', '#2a2c2e', X, y, 0, .12, .1, Z * 2); k.box('glass', '#6d7f86', X, 0, 0, .02, low, Z * 2); outside(k, g, 1, 0);
  // both ends: doors between fluted panels
  for (const s of [-1, 1]) k.at(0, 0, s * (Z - .05), s < 0 ? 0 : Math.PI, () => { k.box('plain', '#e6dac6', 0, 0, -.1, X * 2, H, .1); for (let i = 0; i < 40; i++) if (Math.abs(i - 19.5) > 7.5) k.box('plain', '#f0e7d8', -4.88 + i * .25, .1, -.03, .17, low - .15, .05); frame(k, '#4a3125', 0, 0, .02, 3.4, 3.1, .18, .14); for (const x of [-.76, .76]) { k.box('oak', WOOD, x, 0, 0, 1.5, 2.92, .06); k.cyl('metal', GOLD, x - Math.sign(x) * .62, .7, .08, .02, 1.3, .02, 10); } });
  for (const z of [-3.8, 3.8]) k.at(-4.45, 0, z, q, () => { k.soft('grain', '#cbb99e', 0, .28, 0, 2, .16, .55, .06); F.legs(k, DARK, 1.9, .5, .3); });
}

function gym(k, g, group) {
  const X = 7, Z = 5, H = 3.3, BRICK = '#8d7468';
  k.box('tile', '#9a9b9a', 0, -.05, 0, X * 2, .05, Z * 2); k.box('grain', '#3a3c3e', -3.6, 0, -1.2, 5.6, .015, 6); shell(k, X, Z, H, '#e9e7e2');
  k.box('stone', BRICK, 0, 0, -Z - .1, X * 2, H, .2); k.box('stone', BRICK, -X - .1, 0, 0, .2, H, Z * 2); k.box('plain', '#ddd8cf', X + .1, 0, 0, .2, H, Z * 2);
  // shortcut: mirrors show the sky tint only, add three's Reflector if real reflections are wanted
  for (const x of [-5.1, -2.5]) { k.box('metal', '#d7e0e3', x, .35, -Z + .02, 2.4, 2.3, .02); frame(k, DARK, x, .3, -Z + .03, 2.5, 2.4, .05, .04); }
  const aim = label('AIM HIGH', 2.9, '#1b1a19', '800 104px Arial, sans-serif'); aim.position.set(1.4, 2.35, -Z + .03); group.add(aim);
  k.at(X - .03, 0, -1.2, -q, () => { k.box('plain', '#2a2150', 0, .7, 0, 3, 1.9, .03); ['#5b3fae', '#2f6fd0', '#8a4bc4', '#3aa0e0', '#6a35b0', '#2a4fb8'].forEach((c, i) => k.box('plain', c, -1.2 + i * .48, .8 + (i % 3) * .2, .02 + i * .002, .34, 1.1 + (i % 2) * .25, .01)); });
  k.at(X - .15, 2.6, 2.6, -q, () => k.soft('plain', '#f5f5f3', 0, 0, 0, 1.1, .32, .24, .05));
  // rack with three rows of dumbbells
  k.at(-3.8, 0, -4.4, 0, () => { for (const x of [-1.25, 1.25]) { k.bar('metal', '#38393b', [x, 0, .3], [x, 1.15, -.2], .06); k.box('metal', '#38393b', x, 0, 0, .08, .06, .7); } for (let r = 0; r < 3; r++) { k.box('metal', '#4b4d50', 0, .3 + r * .36, .17 - r * .17, 2.5, .04, .26); for (let i = 0; i < 8; i++) { const x = -1.08 + i * .31, s = .055 + r * .008; for (const d of [-.1, .1]) k.put('plain', '#222325', new T.CylinderGeometry(s, s, .09, 8).rotateX(q).translate(x, .42 + r * .36, .17 - r * .17 + d)); k.put('metal', '#c4c8ca', new T.CylinderGeometry(.016, .016, .2, 6).rotateX(q).translate(x, .42 + r * .36, .17 - r * .17)); } } });
  const bench = () => { k.soft('grain', '#1f2022', 0, .42, .3, .3, .09, .95, .04); k.at(0, .46, -.2, 0, () => k.put('grain', '#1f2022', new T.BoxGeometry(.3, .09, .72).rotateX(.75).translate(0, .24, -.24))); k.box('metal', '#8f9497', 0, .06, .1, .07, .36, .07); k.box('metal', '#8f9497', 0, .03, 0, .06, .05, 1.3); for (const z of [-.6, .7]) k.box('metal', '#8f9497', 0, 0, z, .6, .05, .07); };
  k.at(-4.9, 0, -2.1, .25, bench); k.at(-2.7, 0, -2, -.2, bench);
  const run = () => { k.soft('plain', '#2a2c2e', 0, .06, 0, .85, .16, 1.9, .05); k.box('grain', '#17181a', 0, .225, .05, .54, .006, 1.7); for (const x of [-.38, .38]) { k.bar('metal', '#a9aeb1', [x, .2, -.75], [x, 1.25, -.95], .07); k.bar('plain', '#1c1d1f', [x, 1.05, -.9], [x, .98, -.35], .05); } k.soft('plain', '#1c1d1f', 0, 1.2, -.95, .85, .3, .1, .04); k.box('glow', '#69c3e8', 0, 1.27, -.895, .4, .17, .01); };
  for (const x of [.5, 1.8, 3.1]) k.at(x, 0, -3.5, 0, run);
  // cable machine
  k.at(-6.2, 0, .8, q, () => { for (const x of [-1.2, 1.2]) { k.box('plain', '#1b1c1e', x, 0, 0, .12, 2.3, .5); for (let i = 0; i < 12; i++) k.box('metal', '#55595c', x * .84, .12 + i * .075, 0, .24, .065, .32); k.cyl('metal', '#cfd3d5', x * .84, 1, 0, .015, 1.2, .015, 6); k.bar('plain', '#111', [x, 2.1, .25], [x * .7, 1.2, .5], .015); } k.box('plain', '#1b1c1e', 0, 2.2, 0, 2.6, .12, .16); k.bar('metal', '#d0d4d6', [-.55, 2.05, .1], [.55, 2.05, .1], .04); });
  // bike, balls, mats
  k.at(4.9, 0, -3.3, -.3, () => { k.put('plain', '#232527', new T.CylinderGeometry(.3, .3, .1, 24).rotateZ(q).translate(0, .42, -.45)); k.bar('plain', '#d8dadb', [0, .4, -.4], [0, .55, .25], .1); k.bar('metal', '#9aa0a3', [0, .3, .3], [0, .95, .38], .06); k.soft('plain', '#1c1d1f', 0, .95, .38, .2, .08, .28, .03); k.bar('metal', '#9aa0a3', [0, .45, -.4], [0, 1.15, -.5], .06); k.bar('plain', '#1c1d1f', [-.25, 1.15, -.45], [.25, 1.15, -.45], .04); for (const z of [-.7, .55]) k.box('plain', '#232527', 0, 0, z, .5, .06, .08); k.box('plain', '#232527', 0, .04, 0, .08, .06, 1.2); });
  for (const [x, z, r, c] of [[5.9, 3.9, .34, '#3a78c8'], [5.1, 4.2, .32, '#e8ecee'], [6.2, 3, .3, '#5a9ad8']]) k.ball('plain', c, x, r, z, r, 1, 22);
  for (const [x, c] of [[2.2, '#3f6f9e'], [3.5, '#6d9a86']]) k.soft('grain', c, x, 0, 2.4, .7, .02, 1.8, .01); k.at(6.3, 0, 1.4, 0, () => F.pot(k, 1.5));
  // glazed front between brick piers
  for (const x of [-6.7, -2.3, 2.3, 6.7]) k.box('stone', BRICK, x, 0, Z + .05, .62, H, .4); k.box('glass', '#cfe2e6', 0, 0, Z + .1, X * 2, H, .02); for (const x of [-4.5, 0, 4.5]) k.box('plain', DARK, x, 0, Z + .1, .07, H, .08); for (const y of [0, 2.5, H - .08]) k.box('plain', DARK, 0, y, Z + .1, X * 2, .08, .08); outside(k, g, 0, 1);
  for (const x of [-4.8, -1.6, 1.6, 4.8]) for (const z of [-2.6, 1.4]) { k.box('metal', '#c9cccd', x, H - .05, z, 1.5, .05, .26); k.box('glow', '#fdfaf2', x, H - .056, z, 1.42, .01, .18); }
}

// eye = where you stand, look = what you face first, lamp = up to four light positions
export const INSIDE = {
  lobby: { build: lobby, eye: [0, 1.65, 1.2], look: [0, 2.1, -8], lamp: [[0, 4.2, -3.5], [0, 4, 1.2], [-3.6, 3, 1.4], [3.6, 3, -3]] },
  hall: { build: hall, eye: [.6, 1.65, 8.8], look: [-.4, 2, -8], lamp: [[0, 3.2, -7.6], [0, 3.2, 0], [0, 3.2, 7.6]] },
  gym: { build: gym, eye: [2.6, 1.6, 3], look: [-2.6, 1.3, -4.4], lamp: [[-4, 2.4, -1], [0, 2.4, -1], [4, 2.4, -1], [1, 2.4, 3]] },
};
const made = {};
export function inside(id) {
  if (!made[id]) { const group = made[id] = new T.Group(), k = new Kit(), g = new Garden(); group.name = id; INSIDE[id].build(k, g, group); k.build(group); g.plant(group); }
  return made[id];
}
