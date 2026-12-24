// The building outside: site, podium, tower, crown. Sizes are read off the renders, not from drawings.
import * as T from './vendor/three.js';
import { Kit, Garden, M, rnd, PHONE, label } from './kit.js';
import { roofGarden, deckGarden, kidsArea } from './garden.js';

export const FLOORS = 12, FLOOR_H = 3.2, DECK = 18.5, BASE = DECK + 4, ROOF = BASE + FLOORS * FLOOR_H;
export const floorY = n => BASE + (n - 1) * FLOOR_H;
export const C = { white: '#f1eee8', beige: '#dcc7a4', terra: '#9c6a5a', soffit: '#96695a', dark: '#3a3d40', glass: '#a4cbe8', grey: '#8c8b88', grass: '#5f8038', deck: '#a8683f', gold: '#c99b3f' };
const SIDES = [-1, 1];

// ---------- the one curve everything follows ----------
const spline = (pts, n) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(n).map(p => [p.x, p.z]);
const half = [[15.3, -3], [15.4, 2.6], [14.7, 5.9], [12.3, 7.5], [9.2, 6.7], [6, 4.85], [3, 3.85]];
const front = mid => { const l = half.map(([x, z]) => [-x, z]); return spline([...l, [0, mid], ...half.toReversed()], PHONE ? 56 : 88); };
export const EDGE = front(3.55), EDGE_TOP = spline([[-15.3, -3], [-15.4, 2.6], [-14.7, 5.9], [-12.3, 7.7], [-9.2, 7.3], [-6.6, 6.7], [-3, 6], [0, 5.8], [3, 6], [6.6, 6.7], [9.2, 7.3], [12.3, 7.7], [14.7, 5.9], [15.4, 2.6], [15.3, -3]], PHONE ? 56 : 88);
export const outline = edge => [[-14.2, -7.1], [-14.2, -3], ...edge, [14.2, -3], [14.2, -7.1]];
const lerpAt = (t, x) => { let i = 1; while (i < t.length - 1 && t[i][0] < x) i++; const [a, p] = t[i - 1], [b, q] = t[i]; return p + (q - p) * (x - a) / (b - a); };
const WALL = [[0, 3], [4.6, 3.5], [6.9, 4.6], [8.6, 5.4], [11, 5.95], [14, 5]];
export const wallZ = x => lerpAt(WALL, Math.abs(x));
const STOPS = [[14, 'p'], [13.3, 'w'], [11.4, 'p'], [10.7, 'w'], [8.6, 'p'], [8, 'l'], [6.9, 'w'], [5.5, 'p'], [4.6, 'g'], [1, 'p'], [0]];    // pier, window, louvre, window with rail

export function windowIn(k, p, q, y, h, glows) {         // glazing between two plan points
  const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx);
  k.at((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, ry, () => {
    k.box('glass', C.glass, 0, 0, 0, L, h, .03);
    for (const s of SIDES) k.box('plain', C.white, s * (L / 2 - .04), -.06, .1, .1, h + .12, .22);
    const n = Math.max(1, Math.round(L / .85)); for (let i = 1; i < n; i++) k.box('plain', C.dark, -L / 2 + L * i / n, 0, 0, .045, h, .07);
    k.box('plain', C.dark, 0, h * .3, 0, L, .045, .07); for (const v of [0, h - .06]) k.box('plain', C.dark, 0, v, 0, L, .06, .09);
  });
  glows?.push([(p[0] + q[0]) / 2, y + h / 2, (p[1] + q[1]) / 2, L, h, ry]);
}
const louvre = (k, p, q, y, h) => { for (let i = 0; i < 9; i++) k.wall('plain', '#c9b48f', p, q, y + h * i / 9, .1, .16); k.wall('plain', '#6d6250', p, q, y, h, .05); k.wall('grain', C.white, [p[0], p[1] - .14], [q[0], q[1] - .14], y, h, .06); };

// one storey of the tower: slab, soffits, facade. h is lower when the storey is shown open.
export function storey(k, { top = false, h = FLOOR_H - .34, glows } = {}) {
  const edge = top ? EDGE_TOP : EDGE;
  k.slab('plain', C.white, outline(edge), -.34, .34);
  for (const s of SIDES) {
    const bay = edge.filter(([x]) => s * x > 8.1).map(([x, z]) => [x * .985, z - .18]);
    k.slab('wood', C.soffit, [...bay, [s * 14, s > 0 ? -3 : -2.9], [s * 8.1, 4]].sort((a, b) => Math.atan2(a[1] - 3, a[0] - s * 11.5) - Math.atan2(b[1] - 3, b[0] - s * 11.5)), -.37, .04);
    for (let i = 1; i < STOPS.length; i++) {
      const a = STOPS[i - 1][0], b = STOPS[i][0], t = STOPS[i - 1][1], set = t === 'l' ? .35 : 0;
      let p = [s * a, wallZ(a) - set], q = [s * b, wallZ(b) - set]; if (s > 0) [p, q] = [q, p];
      if (t === 'p') k.wall('grain', C.beige, p, q, 0, h, .34);
      else if (t === 'l') { louvre(k, p, q, 0, h); for (const [x, z] of [p, q]) k.wall('grain', C.white, [x, z + set], [x, z - .2], 0, h, .12); }   // side returns close the set-back
      else {
        k.wall('grain', C.beige, p, q, 0, .3, .2); if (h > 2.6) k.wall('grain', C.beige, p, q, 2.58, h - 2.58, .2);
        windowIn(k, p, q, .3, Math.min(h, 2.6) - .32, glows);
        if (t === 'g' && !top) { const o = .5; k.wall('glass', '#cfe4ee', [p[0], p[1] + o], [q[0], q[1] + o], .12, .9, .02); k.wall('plain', C.white, [p[0], p[1] + o], [q[0], q[1] + o], 1.02, .07, .07); }
      }
    }
    // side and rear walls
    const X = s * 14, parts = [[-7, -4.4], [-3.6, -.6], [.6, wallZ(14)]]; for (const [a, b] of parts) k.wall('grain', C.white, [X, a], [X, b], 0, h, .24);
    k.wall('grain', C.white, [X, -4.4], [X, -3.6], 0, h, .1); for (const j of [0, 1, 2, 3]) k.box('plain', C.dark, X + s * .06, 0, -4.3 + j * .2, .06, h, .06);
    k.wall('grain', C.white, [X, -.6], [X, .6], 0, 1.2, .24); if (h > 2.4) k.wall('grain', C.white, [X, -.6], [X, .6], 2.2, h - 2.2, .24);
    windowIn(k, s < 0 ? [X, -.6] : [X, .6], s < 0 ? [X, .6] : [X, -.6], 1.2, 1, glows);
    const rear = [[14, 0], [12.7, 1], [10.9, 0], [8.8, 1], [6.9, 0], [5.2, 1], [3.8, 0], [0]];
    for (let i = 1; i < rear.length; i++) {
      const a = [s * rear[i - 1][0], -7], b = [s * rear[i][0], -7];
      if (!rear[i - 1][1]) { k.wall('grain', C.white, a, b, 0, h, .24); continue; }
      k.wall('grain', C.white, a, b, 0, .9, .24); if (h > 2.4) k.wall('grain', C.white, a, b, 2.2, h - 2.2, .24);
      windowIn(k, s > 0 ? a : b, s > 0 ? b : a, .9, 1.3, glows);
      k.wall('plain', C.white, [a[0], -7.4], [b[0], -7.4], 2.3, .1, .7);
    }
  }
  k.box('grain', C.beige, -8.15, -.34, 5.45, .75, FLOOR_H, 1.7);          // the pier that cuts the slabs beside the left bay
  // terracotta sticks around the outer corner of each bay
  let last = null;
  for (const [x, z] of edge) if (Math.abs(x) > 14.1 && z > -.5 || x > 12.6 && z > 5) {
    const r = .955; if (last && Math.hypot(x - last[0], z - last[1]) < .34) continue; last = [x, z];
    k.box('plain', C.terra, x * r, 0, z > 5 ? z - .35 : z, .13, [1.1, 1.7, 1.35, .9, 1.55][Math.floor(rnd(0, 5))], .13, .4);
  }
  if (top) { const r = edge.filter(([x]) => Math.abs(x) < 7.4); for (let i = 1; i < r.length; i++) { const a = [r[i - 1][0], r[i - 1][1] - .15], b = [r[i][0], r[i][1] - .15]; k.wall('glass', '#cfe4ee', a, b, 0, 1.05, .03); k.wall('plain', C.white, a, b, 1.05, .05, .06); } k.slab('wood', C.soffit, [...r.map(([x, z]) => [x, z - .2]), [7.4, 4.6], [0, 3], [-7.4, 4.6]], -.37, .04); }
  // stair and lift block at the back, rounded louvred shaft on the right
  k.box('grain', C.white, -.2, 0, -10.6, 6.4, h, 7);
  k.cyl('grain', C.beige, 15.56, -.34, -5.6, 1.35, h + .34, 1.35, 20); k.box('grain', C.beige, 14.94, -.34, -6.6, 1.6, h + .34, 2.6);
  for (let i = 0; i < 8 && h > 2.8; i++) k.cyl('plain', C.white, 15.56, .5 + i * .22, -5.6, 1.43, .09, 1.43, 20);
}

function crownWall(k) {                  // sloping parapet: low on the left, tall rounded peak on the right
  const pts = EDGE.filter(([, z]) => z > -2.6), n = pts.length - 1, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const H = i => { const t = i / n; return (3.3 + 6.4 * sm(.36, .87, t) ** 1.25) * (1 - .55 * sm(.9, 1.02, t) ** 2) * (.72 + .28 * sm(0, .05, t)); };
  pts.forEach((p, i) => {
    const y = ROOF, h = H(i);
    if (i) {
      const q = pts[i - 1], g = H(i - 1), mid = Math.abs(p[0]) < 9.4;
      k.bar('plain', C.white, [q[0], y + g, q[1]], [p[0], y + h, p[1]], .5, .26);
      if (mid) { k.wall('stone', '#77736f', q, p, y, Math.min(g, h), .22); }
      else for (const f of [.25, .75]) k.box('plain', C.terra, q[0] + (p[0] - q[0]) * f, y, q[1] + (p[1] - q[1]) * f, .12, g + (h - g) * f, .2, -Math.atan2(p[1] - q[1], p[0] - q[0]) + Math.PI / 2);
    }
  });
}

function podium(k, g) {
  const L = -27, R = 22, F = 13.5, B = -14, W = R - L, X = (L + R) / 2, Z = (F + B) / 2, D = F - B;
  // shops: two glazed storeys with sign bands
  k.box('grain', '#d9cfc0', X - 1, 0, Z - .6, W - 4, 8.4, D - 3.6);
  for (const [y, v0, v1] of [[0, .3333, 1], [4.2, 0, .3333]]) {   // glass fronts, people and displays from the main render
    const g = new T.PlaneGeometry(W - 4, 3.3), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, v0 + .004 + (v1 - v0 - .008) * u.getY(i));
    k.put('shop', '#fff', g.translate(X - 1, y + 1.7, F - 1.92));
    if (y) for (let i = 0; i < 16; i++) k.box('plain', C.dark, L + 1.2 + i * 3, y + .1, F - 1.84, .08, 3.2, .1);
    k.box('plain', '#efe9dd', X - 1, y + 3.3, F - 1.6, W - 3.6, .84, .8); for (const v of [3.26, 4.1]) k.box('metal', C.gold, X - 1, y + v, F - 1.54, W - 3.5, .07, .84);
  }
  k.box('grain', C.beige, R - 2.7, 0, F - 2, .7, 8.4, 1); k.box('grain', C.beige, L + 1, 0, F - 2, .7, 8.4, 1);
  k.box('grain', '#3f6229', R - 2.95, 0, Z, .3, 8.4, D - 6);                         // green wall
  g.row('vine', [R - 2.7, 9], [R - 2.7, -9], 0, 99, 1); g.list.vine = [];
  for (let i = 0; i < (PHONE ? 90 : 230); i++) g.add('vine', R - 2.75, rnd(1, 8.3), rnd(-10, 10), rnd(1, 1.6), 0, rnd(1, 1.7), Math.PI / 2);
  // three open planted levels
  for (let l = 0; l < 4; l++) {
    const y = 8.4 + l * 3.36, last = l === 3;
    k.box('plain', C.white, X, y, Z, W, .42, D); if (l < 3) for (let i = 0; i < 16; i++) k.box('glow', '#fff0d2', L + 2 + i * 3, y + 3.31, F - 1.6, .16, .02, .16); k.box('wood', C.soffit, X, y - .03, Z, W - .5, .04, D - .5);
    if (last) break;
    k.box('grain', '#b9a78c', X, y + .42, Z - 2, W - 14, 2.94, D - 11);
    for (let i = 0; i < 7; i++) k.cyl('plain', C.white, L + 4 + i * 6.8, y + .42, F - 3, .24, 2.94, .24, 12);
  }
  k.cyl('plain', C.white, R - 1, 8.4, F - 1, .42, 10.2, .42, 20);
  // terracotta slat screens and planters on the front, left and right faces
  const face = (len, put) => { for (let l = 0; l < 3; l++) for (let x = 0; x < len - .1;) {
    const w = Math.min(len - x, rnd(2, 4.6)), y = 8.6 + l * 3.36, tall = rnd() < .36, hh = tall ? 3.4 : 1.15;
    for (let i = 0; i <= w / .34; i++) put('box', C.terra, x + i * .34, y, .13, hh, .1);
    put('box', C.terra, x + w / 2, y + hh - .12, w, .13, .16); if (tall) put('box', C.terra, x + .06, y - .1, .16, hh + .2, .2);
    put('green', tall, x, y, w); x += w + (tall ? 0 : rnd(0, .5));
  } };
  const FLOWER = [, , '#c9443f', '#e0b93a', , '#a2559a', , '#d9698c'];
  const on = (ox, oz, ux, uz, ry) => (what, a, x, y, w, h, d) => {
    const px = ox + ux * x, pz = oz + uz * x, nx = Math.sin(ry), nz = Math.cos(ry);
    if (what === 'box') return k.box('plain', a, px + nx * .1, y, pz + nz * .1, w, h, d, ry);
    const at = (t, off) => [ox + ux * (x + w * t) + nx * off, oz + uz * (x + w * t) + nz * off], n = Math.round(w * (PHONE ? .9 : 2.6));
    k.box('stone', '#8a8178', ...[at(.5, -.5)[0], y + .2, at(.5, -.5)[1]], w, .5, .7, ry);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = at(t, a ? -.45 : -.3); g.add(['blade', 'fern', 'bush', 'bush'][i % 4], p[0], y + .7, p[1], rnd(1, 1.7), rnd() < .3 ? FLOWER[Math.floor(rnd(0, 8))] : 0); }
    if (a || rnd() < .35) for (let i = 0; i < w * (PHONE ? .7 : 1.6); i++) { const p = at(rnd(), .26); g.add('vine', p[0], y + (a ? rnd(2, 3.5) : .9), p[1], rnd(.9, 1.4), 0, rnd(1, 2.5), ry + rnd(-.3, .3)); }
  };
  face(W - 8, on(L, F, 1, 0, 0)); face(D, on(L, B, 0, 1, -Math.PI / 2)); face(D - 6, on(R, F - 6, 0, -1, Math.PI / 2));
  for (const y of [8.8, 12.2]) { g.row('bush', [R - 8, F - .5], [R - .5, F - .5], y, .5, 1.5, 0); g.row('blade', [R - 8, F - .7], [R - .4, F - .7], y + .1, .8, 1.5); g.row('bush', [R - 6, F - .4], [R - .4, F - .4], y + .2, 1.1, 1.3, '#c9443f'); g.row('vine', [R - 8, F + .06], [R, F + .06], y + .2, .4, 1.2, 0, 1.2); k.box('plain', C.white, R - 4, y - .5, F - .1, 8, .6, .5); }
  g.row('vine', [R - 8, F + .06], [R, F + .06], DECK + .3, .28, 1.3, 0, 1.7);
  // deck edge: hedge with a terracotta parapet, glass rail on the right front corner
  k.box('plain', C.terra, X, DECK + .3, B + .1, W, .9, .16); k.box('plain', C.terra, L + .1, DECK + .3, Z, .16, .9, D); k.box('plain', C.terra, X - 4, DECK + .3, F - .1, W - 8, .7, .16);
  k.box('glass', '#cfe4ee', R - 4, DECK + .4, F - .1, 8, 1, .04); k.box('glass', '#cfe4ee', R - .1, DECK + .4, Z, .04, 1, D); k.box('plain', C.white, R - 4, DECK + 1.4, F - .1, 8, .06, .08); k.box('plain', C.white, R - .1, DECK + 1.4, Z, .08, .06, D);
}

function site(k, g) {
  k.cyl('grass', '#c6c48c', 0, -.4, 0, 420, .3, 420, 48); k.box('tile', '#b9b2a6', 0, -.1, 37.6, 460, .13, 2.6);
  k.box('road', '#6f7072', 0, -.12, 25, 460, .1, 13); k.box('plain', '#e2c23c', 0, -.02, 18.9, 460, .02, .18);
  for (let i = -28; i < 28; i++) k.box('plain', '#dedbd2', i * 7, -.02, 25, 3, .02, .14);
  k.box('pave', '#cbbfae', -2, -.1, 15.6, 60, .16, 6); k.box('tile', '#bdb6aa', 0, -.1, 34, 460, .16, 4.6); for (const z of [18.65, 31.6]) k.box('grain', '#c9c4ba', 0, -.1, z, 460, .2, .3);
  k.box('tile', '#a9a49b', -32, -.1, -1, 9, .14, 30); k.box('tile', '#a9a49b', 25.5, -.1, -1, 7, .14, 30);
  for (let i = 0; i < 9; i++) { const x = -23 + i * 5; k.box('wood', '#b79a78', x, .06, 15.4, 3.4, .03, 3, .5); if (i % 2) { k.box('stone', '#7d766c', x + 2.4, .05, 15.6, 1.6, .5, 1.2); g.row('bush', [x + 1.9, 15.6], [x + 2.9, 15.6], .5, .5, .8); } } for (const x of [-23.8, -8, 7.8]) g.add('tree', x, 0, 15, 1.12); for (const x of [-16, 0, 15.5]) g.add('palm', x, 0, 16.6, 1.25);
  // neighbours stay plain on purpose
  const B = [[-62, -22, 26, 20, 22, '#b7a48f'], [-66, 12, 20, 11, 18, '#d2cfc9'], [-30, -52, 24, 27, 18, '#a78d7c'], [22, -56, 26, 24, 16, '#bdb6ac'], [58, -26, 22, 15, 22, '#cfccc6'], [66, 8, 18, 10, 14, '#dad7d0'], [-58, 84, 22, 9, 16, '#d6d3cd'], [-34, 92, 20, 8, 16, '#c4beb6'], [150, 20, 24, 14, 16, '#dedbd5'], [128, 70, 22, 9, 18, '#b9aa98'], [98, -34, 24, 26, 26, '#c3bdb5'], [-104, -30, 26, 30, 24, '#c9c4bc'], [-100, 54, 30, 20, 20, '#bdb7ae'], [100, 56, 30, 22, 20, '#cbc6be'], [-70, -84, 40, 24, 20, '#c5c0b8'], [70, -90, 40, 30, 20, '#b9b3aa'], [0, -104, 34, 20, 20, '#cfcac3'], [0, 124, 50, 14, 20, '#c8c3bb']];
  for (let [x, z, w, h, d, c] of B) { h = Math.round(h / 3.3) * 3.3; k.box('block', c, x, 0, z, w, h, d); k.box('grain', '#aaa69f', x, h, z, w + .5, .9, d + .5); k.box('grain', '#bdb8b0', x + w * .2, h + .9, z, 5, 2.4, 4); k.cyl('plain', '#3d4145', x - w * .25, h + .9, z, 1, 1.5, 1, 12); }
  for (let i = 0; i < 130; i++) { const a = i * 2.4, r = 135 + i * 1.7, z = Math.sin(a) * r; if (Math.abs(z - 25) > 24 && Math.hypot(Math.cos(a) * r - 80, z - 108) > 34) { const x = Math.cos(a) * r, w = rnd(12, 26), h = rnd(6, 24), d = rnd(12, 24), ry = rnd(-.2, .2); k.box('block', ['#d2ccc2', '#c2ae98', '#dedad3', '#c6beb2'][i % 4], x, 0, z, w, h, d, ry); k.box('grain', '#b5b0a7', x, h, z, w + .4, .6, d + .4, ry); } }   // the rest of the city, plain blocks in the haze, none over the opening camera
  for (let i = 0; i < (PHONE ? 90 : 210); i++) {
    const a = rnd(0, 6.283), r = rnd(38, 130), x = Math.cos(a) * r, z = Math.sin(a) * r * .9; if (z > 15 && z < 37 || B.some(b => Math.abs(x - b[0]) < b[2] / 2 + 2 && Math.abs(z - b[1]) < b[4] / 2 + 2) || Math.abs(x) < 34 && z > -20 && z < 18 || Math.abs(x) < 45 && z > 37 && z < 76) continue;
    if (z > 37 && Math.abs(x + 2 - z * .76) < 22) continue;      // keeps the opening view of the tower free
    g.add('far', x, 0, z, rnd(1.1, 2.1));
  }
  for (let x = -100; x < 100; x += 12) if (x < -8 || x > 42) g.add('tree', x + rnd(-2, 2), 0, 33.6, rnd(.9, 1.3));
  for (const [x, z] of [[-34, 14], [-35, 4], [-36, -8], [-33, -18], [-20, -19], [-8, -20], [6, -19], [18, -20], [30, -16], [31, -4], [30, 8]]) g.add('tree', x, 0, z, rnd(1.2, 1.6));
  const car = (x, z, c, ry) => k.at(x, 0, z, ry, () => { const side = (mat, col, pts, w) => k.put(mat, col, new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: w, bevelSize: .07, bevelThickness: .07, bevelSegments: 2 }).translate(0, 0, -w / 2)); side('plain', c, [[-2.15, .34], [2.15, .34], [2.18, .7], [1.1, .92], [-1.75, .96], [-2.15, .86]], 1.6); side('plain', '#1f262c', [[-1.7, .96], [1.05, .92], [.35, 1.38], [-1.1, 1.4]], 1.3); side('plain', c, [[-1.08, 1.4], [.32, 1.38], [.3, 1.42], [-1.05, 1.44]], 1.24); for (const a of [-1.4, 1.4]) for (const b of [-.82, .82]) k.put('plain', '#181818', new T.CylinderGeometry(.34, .34, .2, 14).rotateX(Math.PI / 2).translate(a, .34, b)); k.box('glow', '#fff3d6', 2.19, .62, .6, .04, .12, .3); k.box('glow', '#fff3d6', 2.19, .62, -.6, .04, .12, .3); });
  car(-24, 21.4, '#5c7796', 0); car(12, 28.6, '#d8d5cd', Math.PI); car(40, 21.6, '#3b3e42', 0); car(-52, 28.4, '#8e2f2a', Math.PI); car(25.5, 9, '#e8e4d8', -Math.PI / 2);
}

function podiumFloor(k) {                // the level the tower stands on, behind the garden
  const y = DECK + .42, h = BASE - .34 - y;
  k.box('grain', C.white, -4.5, y, -1.6, 17, h, 10.4); k.box('grain', C.white, -.2, y, -10.6, 6.4, h, 7); k.box('grain', C.beige, 14.94, y, -6.6, 1.6, h, 2.6); k.cyl('grain', C.beige, 15.56, y, -5.6, 1.35, h, 1.35, 20);
  for (const s of SIDES) for (const a of [12, 8.4]) k.box('grain', C.beige, s * a, y, wallZ(a) - .3, .8, h, .8);
  for (let i = 0; i < 4; i++) { windowIn(k, [-11 + i * 3.6, 3.65], [-8.2 + i * 3.6, 3.65], y + .1, 3); k.box('glow', '#ffdca6', -9.6 + i * 3.6, y + .1, 3.61, 2.7, 3, .02); }
}

export function buildModel(scene) {
  const base = new T.Group(), roof = new T.Group(), storeys = [], glows = [];
  { const k = new Kit(), g = new Garden(); site(k, g); podium(k, g); podiumFloor(k); deckGarden(k, g); kidsArea(k, g); k.build(base); g.plant(base); const s = label('Emerald', 9, '#e3bd6a'); s.position.set(19.75, 5, 5); s.rotation.y = Math.PI / 2; base.add(s);   // gold lettering on the green side wall
  }
  { const k = new Kit(); k.slab('plain', C.white, outline(EDGE), ROOF - .34, .34); crownWall(k); k.box('grain', C.white, -.2, ROOF - .34, -10.6, 6.4, 4.6, 7); k.box('plain', '#dcd9d3', -.2, ROOF + 4.2, -10.6, 6.8, .2, 7.4); k.cyl('grain', C.beige, 15.56, ROOF - .34, -5.6, 1.35, 2, 1.1, 20); const g = new Garden(); roofGarden(k, g); k.build(roof); g.plant(roof); }
  const o = new T.Object3D();
  for (const [top, from, count] of [[false, 1, FLOORS - 2], [true, FLOORS - 1, 2]]) {
    const k = new Kit(), list = []; storey(k, { top, glows: list });
    for (const [mat, geo] of k.geos()) {
      const im = new T.InstancedMesh(geo, M[mat], count); im.userData.from = from; im.castShadow = mat !== 'glass'; im.receiveShadow = true; if (mat === 'glass') im.renderOrder = 2;
      storeys.push(im); base.add(im);
    }
    for (let i = 0; i < count; i++) for (const w of list) glows.push([from + i, ...w]);
  }
  glows.sort((a, b) => a[0] - b[0]);
  // lit rooms behind the glass; each window has its own brightness
  const lamp = new T.MeshBasicMaterial(), lights = new T.InstancedMesh(new T.PlaneGeometry(1, 1), lamp, glows.length), tint = new T.Color();
  glows.forEach(([n, x, y, z, w, h, ry], i) => {
    o.position.set(x - Math.sin(ry) * .14, floorY(n) + y, z - Math.cos(ry) * .14); o.rotation.y = ry; o.scale.set(w, h, 1); o.updateMatrix(); lights.setMatrixAt(i, o.matrix);
    lights.setColorAt(i, rnd() < .62 ? tint.set(['#ffd59a', '#ffe2b5', '#ffc27a'][Math.floor(rnd(0, 3))]).multiplyScalar(rnd(.6, 1)) : tint.set('#1c2733'));
  });
  base.add(lights);
  const lightsUpTo = glows.reduce((a, g, i) => (a[g[0]] = i + 1, a), [0]);
  scene.add(base, roof);

  // levels: hide one storey, or show only the storeys below n
  function show(hide = 0, below = FLOORS + 1) {
    for (const im of storeys) {
      const f = im.userData.from; im.count = Math.max(0, Math.min(im.instanceMatrix.count, below - f)); im.visible = im.count > 0;
      for (let i = 0; i < im.instanceMatrix.count; i++) { const n = f + i; o.position.set(0, floorY(n), 0); o.rotation.y = 0; o.scale.setScalar(n === hide ? 0 : 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
    }
    lights.count = lightsUpTo[Math.min(FLOORS, (hide || below) - 1)];
    roof.visible = below > FLOORS;
  }
  show();

  // what the pointer hits: the tower volume, answered as a level number
  const hit = new Kit(); hit.slab('plain', '#fff', outline(EDGE), BASE, FLOORS * FLOOR_H);
  const pick = new T.Mesh(hit.geos()[0][1]), band = new Kit(); band.slab('plain', '#fff', outline(EDGE).map(([x, z]) => [x * 1.012, z * 1.02]), -.3, FLOOR_H - .1);
  const halo = new T.Mesh(band.geos()[0][1], new T.MeshBasicMaterial({ color: '#ffc46b', transparent: true, opacity: 0, depthWrite: false })); halo.renderOrder = 3; halo.visible = false; scene.add(halo);
  pick.updateMatrixWorld();
  return { base, roof, show, pick, halo, lamp };
}
