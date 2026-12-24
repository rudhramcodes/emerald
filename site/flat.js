// Sample 3 BHK flat. The plan is data: when the real floor plan arrives, change PLAN, ROOMS and furnish().
// x runs from the centre of the tower to its side, z from the back to the balcony. The other flat is the mirror image.
import * as T from './vendor/three.js';
import { Kit, PHONE } from './kit.js';
import { EDGE, wallZ } from './model.js';
import { F } from './furniture.js';

const H = 2.84;
// walls: x1, z1, x2, z2, then openings [from, to] along the wall; a third value makes it an open passage without a door
export const PLAN = [
  [0, -4.2, 0, 'front'], [0, -4.2, 1.6, -4.2], [1.6, -7, 1.6, -4.2, [-6.1, -5.1]],
  [3.4, -7, 3.4, -4.2], [3.4, -4.2, 6.9, -4.2, [3.9, 5.7, 1]], [6.9, -7, 6.9, 'front', [-2.4, -1, 1]],
  [6.9, -2.4, 9.8, -2.4, [8.6, 9.5]], [9.8, -7, 9.8, -2.4], [9.8, -3.9, 14, -3.9, [10.2, 11.1]], [11.6, -3.9, 11.6, -1, [-2.2, -1.4]],
  [6.9, -1, 14, -1, [9.7, 10.6]], [9.1, -1, 9.1, 2, [.2, 1]], [6.9, 2, 9.1, 2],
].map(([a, b, c, d, ...gaps]) => ({ a: [a, b], b: [c, d === 'front' ? wallZ(c) : d], gaps }));

// one point per room: dot = where the number sits, eye = where you stand, look = what you face first
export const ROOMS = [
  { id: 'living', name: 'Living room', dot: [3.4, 1.2], eye: [5.9, .1], look: [1.2, 2.2], lamp: [[3.4, 1], [2.6, -2.6]], note: 'Opens to the front windows' },
  { id: 'dining', name: 'Dining', dot: [3, -2.6], eye: [5.6, -1.1], look: [2.2, -3], lamp: [[3, -2.6], [3.4, 1]], note: 'Next to the kitchen' },
  { id: 'kitchen', name: 'Kitchen', dot: [5.1, -5.8], eye: [4.4, -4.6], look: [5.6, -7], lamp: [[5.1, -5.6], [3, -2.6]], note: 'Window over the sink' },
  { id: 'bed1', name: 'Main bedroom', dot: [11.6, 1.8], eye: [11.3, -.5], look: [11.9, 3.6], lamp: [[11.4, 1.6], [8, 3.2]], note: 'Own bathroom and balcony' },
  { id: 'bed2', name: 'Second bedroom', dot: [8.4, -4.9], eye: [9.3, -6.4], look: [7.7, -3.4], lamp: [[8.4, -4.7]], note: 'Study desk by the window' },
  { id: 'bed3', name: 'Third bedroom', dot: [12, -5.5], eye: [10.4, -4.4], look: [13.2, -6], lamp: [[12, -5.4]], note: 'Quiet corner at the back' },
  { id: 'bath', name: 'Bathroom', dot: [8, .5], eye: [8.85, 1.8], look: [7.3, 0], lamp: [[8, .5]], note: 'Attached to the main bedroom' },
  { id: 'balcony', name: 'Balcony', dot: [11, 6.6], eye: [10.1, 6.6], look: [13.8, 7.2], lamp: [[11, 6.4]], note: 'Curves around the corner' },
];

const area = (x0, x1, z0, inset = .16) => { const p = [[x0, z0]], n = 14; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push([x, wallZ(x) - inset]); } p.push([x1, z0]); return p; };
const rect = (a, b, c, d) => [[a, b], [a, d], [c, d], [c, b]];

function furnish(k) {
  const q = Math.PI / 2;
  // floors
  k.slab('marble', '#efe6d8', area(0, 6.9, -4.2), 0, .03); k.slab('marble', '#efe6d8', rect(1.6, -7, 3.4, -4.2), 0, .03); k.slab('tile', '#d9d2c6', rect(3.4, -7, 6.9, -4.2), 0, .03);
  k.slab('marble', '#efe6d8', rect(6.9, -2.4, 11.6, -1), 0, .03); k.slab('marble', '#efe6d8', rect(9.8, -3.9, 11.6, -2.4), 0, .03);
  k.slab('wood', '#b58a61', area(9.1, 14, -1), 0, .03); k.slab('wood', '#b58a61', area(6.9, 9.1, 2), 0, .03); k.slab('wood', '#b58a61', rect(6.9, -7, 9.8, -2.4), 0, .03); k.slab('wood', '#b58a61', rect(9.8, -7, 14, -3.9), 0, .03);
  k.slab('tile', '#b9b2a6', rect(6.9, -1, 9.1, 2), 0, .03); k.slab('tile', '#c4cdc8', rect(11.6, -3.9, 14, -1), 0, .03);
  const out = EDGE.filter(([x]) => x > 8.4 && x < 13.9).map(([x, z]) => [x * .985, z - .22]); k.slab('wood', '#a87a55', [...out.toReversed(), ...Array.from({ length: 12 }, (_, i) => [8.4 + i * .5, wallZ(8.4 + i * .5) + .2])], 0, .03);
  // living
  k.at(3.3, 0, 1, 0, () => F.rug(k, 3.6, 2.7)); k.at(3.3, 0, 2.55, Math.PI, () => F.sofa(k, 2.7)); k.at(.32, 0, .8, q, () => F.tv(k, 2.6)); k.at(5.1, 0, 1.3, -q, () => F.armchair(k)); k.at(5.1, 0, .2, -q - .3, () => F.armchair(k));
  k.at(3.1, 0, 1, 0, () => { F.round(k, .5, .36, 'marble', '#e9e2d6'); k.cyl('plain', '#7f9a8b', .1, .36, 0, .05, .16, .035, 12); k.box('plain', '#a4523a', -.2, .36, .1, .24, .03, .17, .4); });
  k.at(6.35, 0, 3.5, 0, () => F.pot(k, 1.5)); k.at(.5, 0, 2.55, 0, () => F.pot(k, 1.2)); k.at(5.9, 0, 2.7, 0, () => F.lamp(k, 0, 1.55)); k.at(6.8, 0, .9, -q, () => F.art(k, 1.7, .95, 1.25, ['#7f9a8b', '#d6b98a', '#a4523a', '#46615a']));
  for (const x of [.78, 4.82]) k.at(x, 0, wallZ(x) - .34, 0, () => F.curtain(k, .55));
  // dining
  k.at(3, 0, -2.6, 0, () => { F.table(k, 2, .95, .75, 'oak', '#8a5f3f'); for (const x of [-.6, 0, .6]) { k.at(x, 0, -.68, 0, () => F.chair(k)); k.at(x, 0, .68, Math.PI, () => F.chair(k)); } for (const x of [-.6, 0, .6]) for (const z of [-.28, .28]) k.cyl('plain', '#f6f2ea', x, .75, z, .13, .012, .14, 20); k.cyl('plain', '#d8d2c6', 0, .75, 0, .05, .16, .07, 12); k.plant('bush', 0, .86, 0, .35); for (const x of [-.5, .5]) k.at(x, 0, 0, 0, () => F.pendant(k, 1.72)); });
  k.at(.32, 0, -2.5, q, () => { k.soft('oak', '#8a5f3f', 0, .1, 0, 1.8, .75, .42, .02); k.at(-.5, 0, 0, 0, () => F.lamp(k, .85)); k.at(0, 0, -.2, 0, () => F.art(k, 1, .8, 1.35, ['#d6b98a', '#46615a', '#a4523a'])); });
  // foyer
  k.at(3.12, 0, -5.6, -q, () => { k.box('oak', '#8a5f3f', 0, .75, 0, 1.1, .05, .34); k.box('metal', '#dfe6e8', 0, 1.1, -.12, .8, 1.1, .02); k.at(-.3, 0, 0, 0, () => F.lamp(k, .8, .34)); }); k.at(2.5, 0, -6.62, 0, () => F.pot(k, 1.1));
  // kitchen
  k.at(5.15, 0, -6.58, 0, () => { F.counter(k, 3.3, '#7f9a8b'); k.box('metal', '#aeb4b5', -.65, .9, .02, .6, .012, .42); k.bar('metal', '#c2a067', [-.65, .9, -.22], [-.65, 1.2, -.22], .025); k.bar('metal', '#c2a067', [-.65, 1.2, -.22], [-.65, 1.17, 0], .025); k.box('plain', '#181a1b', .7, .9, .02, .64, .015, .46); for (const x of [.55, .85]) for (const z of [-.1, .14]) k.ring('metal', '#6c7072', x, .92, z, .07, .008); });
  k.at(6.56, 0, -5.4, -q, () => { F.counter(k, 1.6, '#7f9a8b'); k.box('satin', '#e7e1d5', 0, 1.5, -.12, 1.6, .8, .34); }); k.at(6.5, 0, -4.62, -q, () => { k.soft('metal', '#a9afb0', 0, 0, 0, .72, 1.86, .66, .03); k.box('plain', '#6c7072', 0, .7, .332, .7, .01, .005); });
  k.at(3.72, 0, -5.9, q, () => { k.box('satin', '#e7e1d5', 0, 0, 0, 1.7, 2.3, .5); for (const x of [-.42, .42]) k.box('metal', '#b28c55', x * .15, 1, .26, .015, .4, .02); });
  k.box('satin', '#e7e1d5', 6.2, 1.5, -6.75, 1.1, .8, .34);
  // main bedroom
  k.at(12.9, 0, 2.7, -q, () => { F.bed(k, 1.9); for (const x of [-1.32, 1.32]) k.at(x, 0, -.8, 0, () => F.side(k)); }); k.at(12, 0, 2.7, 0, () => F.rug(k, 2.6, 3.2, '#d8cdbb')); k.at(8, 0, 2.38, 0, () => F.wardrobe(k, 2)); k.at(7.24, 0, 3.6, q, () => F.wardrobe(k, 1.6));
  k.at(9.4, 0, 3.6, q, () => { k.soft('oak', '#8a5f3f', 0, .3, 0, 1.3, .3, .36, .02); k.box('metal', '#dfe6e8', 0, .8, -.1, .9, 1.2, .02); k.at(.5, 0, 0, 0, () => F.lamp(k, .6, .34)); }); k.at(13.1, 0, .3, -q - .5, () => F.armchair(k, '#b98b6b'));
  for (const x of [8.95, 11.05, 13.3]) k.at(x, 0, wallZ(x) - .36, -.2, () => F.curtain(k, .5));
  // second bedroom
  k.at(8.05, 0, -4.2, q, () => { F.bed(k, 1.5, '#b98b6b', '#cdbda6'); k.at(-1.05, 0, -.8, 0, () => F.side(k)); }); k.at(9.42, 0, -3.6 - .9, -q, () => F.wardrobe(k, 1.6)); k.at(7.85, 0, -6.6, 0, () => { F.table(k, 1.5, .55, .74); k.at(.45, 0, 0, 0, () => F.lamp(k, .74, .36)); k.box('metal', '#2b2f31', -.1, .76, 0, .34, .02, .24); k.box('metal', '#2b2f31', -.1, .77, -.12, .34, .22, .015); }); k.at(7.8, 0, -6, Math.PI, () => F.chair(k, '#b98b6b')); k.at(8.2, 0, -4.2, 0, () => F.rug(k, 2, 2.2, '#d9cfbd'));
  // third bedroom
  k.at(12.72, 0, -5.45, -q, () => { F.bed(k, 1.4, '#6f8fa0', '#b9a58c'); k.at(1, 0, -.8, 0, () => F.side(k)); }); k.at(10.2, 0, -6.1, q, () => F.wardrobe(k, 1.5)); k.at(12.2, 0, -5.4, 0, () => F.rug(k, 2.2, 1.9, '#cbd2cf')); k.at(12.9, 0, -4.02, Math.PI, () => F.art(k, 1, .7, 1.4, ['#6f8fa0', '#d6b98a', '#7f9a8b']));
  // bathrooms
  const bath = (w, d, s = -1) => { k.at(s * (w / 2 - .3), 0, -.1, -s * q, () => F.basin(k)); k.at(.05, 0, -d / 2 + .34, 0, () => F.wc(k)); k.box('tile', '#cfc8bb', w / 2 - .5, .03, d / 2 - .5, .95, .02, .95); k.box('glass', '#d6e8ec', w / 2 - 1, .05, d / 2 - .5, .015, 2, .95); k.bar('metal', '#c2a067', [w / 2 - .1, 1, d / 2 - .5], [w / 2 - .1, 2.2, d / 2 - .5], .025); k.bar('metal', '#c2a067', [w / 2 - .1, 2.2, d / 2 - .5], [w / 2 - .45, 2.2, d / 2 - .5], .025); k.cyl('metal', '#c2a067', w / 2 - .45, 2.15, d / 2 - .5, .13, .02, .13, 20); };
  k.at(8, 0, .5, Math.PI, () => bath(2.05, 2.85, 1)); k.at(12.8, 0, -2.45, Math.PI, () => bath(2.2, 2.7));
  // balcony
  k.at(12.3, 0, 6.65, Math.PI + .1, () => F.armchair(k, '#d8cdbb')); k.at(11.4, 0, 6.75, 0, () => F.round(k, .24, .5)); k.at(9.3, 0, 6.35, 0, () => F.pot(k, 1)); k.at(13.6, 0, 5.75, 0, () => F.pot(k, 1.1));
}

function walls(k) {
  for (const { a, b, gaps } of PLAN) {
    const alongX = a[1] === b[1], s = alongX ? a[0] : a[1], e = alongX ? b[0] : b[1], at = v => alongX ? [v, a[1]] : [a[0], v]; let p = s;
    for (const [g0, g1, open] of [...gaps, [e, e]]) {
      k.wall('grain', '#f3ede2', at(p - (p === s ? .05 : 0)), at(g0 + (g0 === e ? .05 : 0)), 0, H, .12); if (g0 === e) break;
      const top = open ? 2.4 : 2.1; k.wall('grain', '#f3ede2', at(g0), at(g1), top, H - top, .12); p = g1;
      if (open) continue;
      for (const v of [g0, g1]) { const [x, z] = at(v); k.box('oak', '#7a5236', x, 0, z, alongX ? .05 : .15, 2.1, alongX ? .15 : .05); }
      const [x, z] = at(g0), L = g1 - g0; k.at(x, 0, z, alongX ? 1.35 : -.2, () => { k.box('oak', '#8a5f3f', L / 2, .02, 0, L, 2.06, .045); k.ball('metal', '#c2a067', L - .08, 1, .05, .03); k.ball('metal', '#c2a067', L - .08, 1, -.05, .03); });
    }
  }
}

export function buildFlat() {            // both flats plus the lift and stairs, placed on a floor by moving the group
  const group = new T.Group(), k = new Kit(); walls(k); furnish(k);
  const one = k.build(); one.traverse(o => { if (PHONE && o.isMesh) o.receiveShadow = true; }); const two = one.clone(); two.scale.x = -1; group.add(one, two);
  const c = new Kit(), z = -10.6;        // middle: lobby, two lifts, stairs
  c.slab('marble', '#dfd3c0', rect(-1.6, -7, 1.6, -4.2), 0, .03); c.box('marble', '#dfd3c0', -.2, 0, z, 6, .03, 6.8);
  for (const x of [-2.4, -.7]) { c.box('metal', '#b9bcbb', x, 0, -13, 1.4, 2.2, .1); c.box('plain', '#4a4d4e', x, 0, -12.94, .02, 2.2, .01); c.box('oak', '#8a5f3f', x, 2.2, -13, 1.6, .16, .16); c.box('grain', '#efe8da', x, 0, -13.55, 1.6, H, 1); }
  c.box('grain', '#efe8da', .4, 0, z - .9, .12, H, 5);
  for (let i = 0; i < 9; i++) { c.box('grain', '#cfc6b8', 1.05, i * .17, -12.9 + i * .3, 1.1, .17, .3); c.box('grain', '#cfc6b8', 2.3, 1.53 + i * .15, -10.5 - i * .3, 1.1, .17, .3); } c.box('grain', '#cfc6b8', 1.65, 1.45, -9.75, 2.4, .14, 1);
  c.at(0, 0, -4.45, Math.PI, () => { F.art(c, 1.5, 1, 1.1, ['#7f9a8b', '#d6b98a', '#a4523a', '#46615a']); }); c.at(-1.2, 0, -4.7, 0, () => F.pot(c, 1.1)); c.at(1.2, 0, -4.7, 0, () => F.pot(c, 1.1));
  c.build(group);
  // ceiling, shown only when you stand inside
  const lid = new Kit(); for (const s of [-1, 1]) { const pts = [[0, -7], ...area(0, 14, -7, 0).slice(1)]; lid.slab('grain', '#faf6ee', pts.map(([x, zz]) => [x * s, zz]), H - .1, .04); for (const r of ROOMS) if (r.id !== 'balcony') for (const dx of [-1, 1]) for (const dz of [-1, 1]) lid.cyl('glow', '#fff0d0', s * (r.dot[0] + dx * .8), H - .112, r.dot[1] + dz * .8, .06, .012, .06, 14); }
  const ceiling = lid.build(); ceiling.visible = false; group.add(ceiling);
  return { group, ceiling, one, two };
}

// self-check: every room lies inside the building and can be walked to from the front door
export function checkPlan() {
  const S = .1, key = (i, j) => i + ',' + j, solid = (x, z) => x < -.1 || x > 14 || z < -7 || z > wallZ(x) || PLAN.some(({ a, b, gaps }) => { const h = a[1] === b[1], v = h ? x : z, w = h ? z - a[1] : x - a[0]; return Math.abs(w) < .1 && v > (h ? a[0] : a[1]) - .1 && v < (h ? b[0] : b[1]) + .1 && !gaps.some(g => v > g[0] && v < g[1]); });
  const seen = new Set(), stack = [[25, -56]]; while (stack.length) { const [i, j] = stack.pop(), q = key(i, j); if (seen.has(q) || solid(i * S, j * S)) continue; seen.add(q); stack.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  return ROOMS.filter(r => r.id !== 'balcony').flatMap(r => [['dot', r.dot], ['eye', r.eye]].filter(([, [x, z]]) => !seen.has(key(Math.round(x / S), Math.round(z / S)))).map(([n]) => r.id + ' ' + n));
}
