// Building blocks for the 3D model. Units are metres, y is up, +z faces the road.
import * as T from './vendor/three.js';

export const PHONE = matchMedia('(max-width: 820px), (max-height: 480px), (pointer: coarse)').matches;
let seed = 7;                            // fixed seed: the same building on every visit
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };

// Small drawn textures. They are near white and multiply the colour of each part.
function paint(size, metres, fn) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); fn(g, size);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.setScalar(1 / metres);
  return t;
}
const speck = (g, s, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd(0, a)})`; const r = rnd(1, 2.4); g.fillRect(rnd(0, s), rnd(0, s), r, r); } };
const maps = {
  wood: paint(512, 1.2, (g, s) => { for (let i = 0; i < 8; i++) { const w = s / 8; g.fillStyle = `rgba(60,25,5,${rnd(0, .24)})`; g.fillRect(0, i * w, s, w); for (let k = 0; k < 12; k++) { g.fillStyle = `rgba(50,20,0,${rnd(.02, .12)})`; g.fillRect(rnd(-s, s), i * w + rnd(0, w), rnd(60, s), 1.5); } g.fillStyle = 'rgba(30,10,0,.42)'; g.fillRect(0, i * w, s, 2); g.fillRect(rnd(0, s), i * w, 2, w); } }),
  tile: paint(256, 1.6, (g, s) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(70,60,50,${rnd(0, .07)})`; g.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } speck(g, s, 300, .03); g.fillStyle = 'rgba(60,50,40,.3)'; for (const k of [0, s / 2]) { g.fillRect(k, 0, 1.5, s); g.fillRect(0, k, s, 1.5); } }),
  pave: paint(256, 2.4, (g, s) => { const a = s / 8; for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { g.fillStyle = `rgba(20,20,25,${[.05, .3, .5, .16][(x + y * 3 + 40) % 4]})`; g.beginPath(); const px = x * a, py = y * a, d = x % 2 ? a : -a; g.moveTo(px, py); g.lineTo(px + a, py + d); g.lineTo(px + a, py + d + a * .94); g.lineTo(px, py + a * .94); g.fill(); } }),
  grain: paint(256, 1.4, (g, s) => speck(g, s, 9000, .02)),
  oak: paint(512, 1.6, (g, s) => { for (let i = 0; i < 900; i++) { const y = rnd(0, s), x = rnd(-s * .6, s), l = rnd(120, s), b = rnd(-5, 5); g.strokeStyle = `rgba(${rnd() < .3 ? '255,240,215' : '55,24,6'},${rnd(.02, .09)})`; g.lineWidth = rnd(.5, 2.6); for (const o of [0, s]) { g.beginPath(); g.moveTo(x - o, y); g.bezierCurveTo(x + l * .3 - o, y + b, x + l * .7 - o, y - b, x + l - o, y); g.stroke(); } } }),
  stone: paint(256, 1.6, (g, s) => { for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .5)})`; g.fillRect(x * 64 + (y % 3) * 21, y * 16 + 1, 62, 14); } }),
  marble: paint(1024, 4, (g, s) => {      // soft clouds, then thin veins that wander and fade
    for (let i = 0; i < 40; i++) { const x = rnd(0, s), y = rnd(0, s), r = rnd(60, 220), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(120,110,100,${rnd(.02, .07)})`); q.addColorStop(1, 'rgba(120,110,100,0)'); g.fillStyle = q; g.fillRect(0, 0, s, s); }
    for (let i = 0; i < 16; i++) { let x = rnd(0, s), y = rnd(0, s), a = rnd(.5, 1.1), n = rnd(80, 240) | 0; const o = rnd(.06, .2), w = rnd(.6, 2.6); for (let j = 0; j < n; j++) { const f = Math.sin(j / n * Math.PI), u = x, v = y; a += rnd(-.22, .22) + (.8 - a) * .06; x += Math.cos(a) * 5; y += Math.sin(a) * 5; g.strokeStyle = `rgba(112,98,84,${o * f})`; g.lineWidth = w * f + .3; g.beginPath(); g.moveTo(u, v); g.lineTo(x, y); g.stroke(); } }
  }),
};
Object.assign(maps, {
  road: paint(512, 7, (g, s) => { for (let i = 0; i < 26; i++) { const x = rnd(0, s), y = rnd(0, s), r = rnd(50, 150), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() > .5 ? '255,250,240' : '0,0,0'},${rnd(.05, .16)})`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(0, 0, s, s); } speck(g, s, 26000, .3); }),
  // a city wall: four floors by four bays of windows, no two alike
  block: paint(1024, 13.2, (g, s) => { const a = s / 4; speck(g, s, 9000, .05); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = x * a, py = y * a, w = a * [.62, .4, .62, .5][x], l = px + (a - w) / 2, t = py + a * .2, h = a * [.5, .5, .5, .5][x], q = g.createLinearGradient(0, t, 0, t + h); g.fillStyle = 'rgba(40,34,28,.16)'; g.fillRect(px, py + a * .94, a, 6); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(l - 6, t - 8, w + 12, h + 14); q.addColorStop(0, `hsl(212,${rnd(18, 34)}%,${rnd(20, 34)}%)`); q.addColorStop(1, `hsl(208,${rnd(18, 34)}%,${rnd(36, 56)}%)`); g.fillStyle = q; g.fillRect(l, t, w, h);
    if (rnd() < .5) { g.fillStyle = `rgba(236,226,206,${rnd(.25, .65)})`; g.fillRect(l, t, w * rnd(.2, .5), h); } g.fillStyle = '#e9e6df'; for (let i = 0; i <= 2; i++) g.fillRect(l + i * w / 2 - 2.5, t, 5, h); g.fillRect(l - 8, t + h, w + 16, 8);
    if (x === 2) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(l - 14, t + h + 8, w + 28, 14); g.fillStyle = '#e4e0d8'; g.fillRect(l - 14, t + h * .62, w + 28, h * .38 + 8); g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 16; i++) g.fillRect(l - 10 + i * (w + 20) / 16, t + h * .68, 5, h * .3); } if (rnd() < .35) { g.fillStyle = '#d5d2ca'; g.fillRect(l + w + 10, t + h * .5, 26, 20); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(l + w + 13, t + h * .5 + 4, 14, 12); } } }),
});
// two textures cut from the project's own renders (tools/textures.py)
const load = new T.TextureLoader(), photo = (url, metres) => load.loadAsync(new URL('tex/' + url, import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (metres) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(1 / metres); } return t; }, () => null);   // missing picture: plain colour
const [GRASS, SHOPS] = await Promise.all([photo('grass.webp', 2.2), photo('shops.webp')]);
const std = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o }), rough = (map, bumpScale, o) => std({ map, bumpMap: map, bumpScale, ...o });
export const M = {
  plain: std(), grain: std({ map: maps.grain }), wood: rough(maps.wood, 1.2, { roughness: .6 }), oak: std({ map: maps.oak, roughness: .5 }), satin: std({ roughness: .38 }), tile: rough(maps.tile, .6, { roughness: .38 }), marble: std({ map: maps.marble, roughness: .22 }),
  pave: rough(maps.pave, .6, { roughness: .7 }), stone: rough(maps.stone, 2.5, {}), road: rough(maps.road, 1, { roughness: .9 }), grass: rough(GRASS, 3, { roughness: .95 }), block: std({ map: maps.block, roughness: .6 }), metal: std({ metalness: .75, roughness: .32 }),
  glass: std({ transparent: true, opacity: .5, roughness: .04, metalness: .85, envMapIntensity: 1.25, depthWrite: false }),
  glow: new T.MeshBasicMaterial({ vertexColors: true }),            // lamps: brightness follows the time of day
  shop: new T.MeshBasicMaterial({ map: SHOPS, vertexColors: true }),
  leaf: std({ side: T.DoubleSide, roughness: .9 }),
};
// no lamp glints on a clear pane seen from inside; and lawns mix three sizes of the same picture, so no tiles show from above
M.glass.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(opacity<.3)reflectedLight.directSpecular*=0.;'); };
M.grass.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
  #ifdef USE_MAP
    float far=smoothstep(12.,80.,length(vViewPosition));mat2 r=mat2(.8,.6,-.6,.8);
    diffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,mix(texture2D(map,r*vMapUv*.27,3.).rgb,texture2D(map,r*r*vMapUv*.041,4.5).rgb,.5),.35+.6*far);
  #endif`); };
const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);

export class Kit {                       // collects parts and merges them into one mesh per material
  parts = {}; m = new T.Matrix4();
  put(mat, c, geo) {
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
    geo.applyMatrix4(this.m);
    const p = geo.attributes.position, n = geo.attributes.normal, was = geo.attributes.color, k = p.count, col = new Float32Array(k * 3), uv = new Float32Array(k * 2), q = new T.Color(c);
    for (let i = 0; i < k; i++) {        // texture coordinates in metres, projected from the side each face looks at
      const l = was ? was.getX(i) : 1; col.set([q.r * l, q.g * l, q.b * l], i * 3);
      const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
      uv.set(y >= x && y >= z ? [p.getX(i), p.getZ(i)] : x > z ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)], i * 2);
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); if (mat !== 'leaf' && mat !== 'shop') geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    (this.parts[mat] ??= []).push(geo);
  }
  at(x, y, z, ry, fn) { const old = this.m; this.m = old.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z)); fn(this); this.m = old; }
  box(mat, c, x, y, z, w, h, d, ry = 0) { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); this.put(mat, c, g.translate(x, y + h / 2, z)); }      // y is the underside
  soft(mat, c, x, y, z, w, h, d, r = .06, ry = 0) { const g = new T.RoundedBoxGeometry(w, h, d, PHONE ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)); if (ry) g.rotateY(ry); this.put(mat, c, g.translate(x, y + h / 2, z)); }
  cyl(mat, c, x, y, z, r, h, top = r, n = 18) { this.put(mat, c, new T.CylinderGeometry(top, r, h, n).translate(x, y + h / 2, z)); }
  ball(mat, c, x, y, z, r, sy = 1, n = 14) { this.put(mat, c, new T.SphereGeometry(r, n, n / 2 + 2).scale(1, sy, 1).translate(x, y, z)); }
  ring(mat, c, x, y, z, r, tube, flat = true) { const g = new T.TorusGeometry(r, tube, 6, 28); if (flat) g.rotateX(Math.PI / 2); this.put(mat, c, g.translate(x, y, z)); }
  bar(mat, c, a, b, w, h = w) {          // straight beam from a to b
    const p = V(...a), q = V(...b), g = new T.BoxGeometry(w, h, p.distanceTo(q));
    this.put(mat, c, g.applyMatrix4(new T.Matrix4().lookAt(q, p, Math.abs(q.y - p.y) > .999 * p.distanceTo(q) ? V(1, 0, 0) : UP)).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2));
  }
  wall(mat, c, [x1, z1], [x2, z2], y, h, t) { this.box(mat, c, (x1 + x2) / 2, y, (z1 + z2) / 2, Math.hypot(x2 - x1, z2 - z1), h, t, -Math.atan2(z2 - z1, x2 - x1)); }
  plant(kind, x, y, z, s, c = GREEN[kind][0], sy = s) { this.put('leaf', c, G[kind].clone().scale(s, sy, s).translate(x, y, z)); }
  slab(mat, c, pts, y, h) { const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))); this.put(mat, c, new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0)); }
  geos() { return Object.entries(this.parts).map(([k, list]) => { const g = T.mergeGeometries(list); list.forEach(x => x.dispose()); return [k, g]; }); }
  build(group = new T.Group()) {
    for (const [k, g] of this.geos()) { const o = new T.Mesh(g, M[k]); o.castShadow = !['glass', 'glow', 'shop'].includes(k); o.receiveShadow = k !== 'glow' && k !== 'shop'; if (k === 'glass') o.renderOrder = 2; group.add(o); }
    return group;
  }
}

// ---------- plants: one geometry each, drawn many times ----------
// Leaves are pictures on small cards. The sheet has a leafy twig, a frond, and a plain corner for spiky plants.
const SHEET = (() => {
  const c = document.createElement('canvas'), H = 512; c.width = H * 2; c.height = H; const g = c.getContext('2d');
  g.fillStyle = 'rgba(170,170,85,.012)'; g.fillRect(0, 0, H * 2, H);   // keeps leaf edges green when the picture is shrunk
  const leaf = (x, y, a, l, w, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `hsl(${rnd(66, 104)},${rnd(18, 42)}%,${k}%)`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -w, l, 0); g.quadraticCurveTo(l * .4, w, 0, 0); g.fill(); g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, w, l, 0); g.fill(); g.restore(); };
  g.strokeStyle = '#8b7a5c'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd(-.3, .3); g.lineWidth = 4; g.beginPath(); g.moveTo(H / 2, H / 2); g.quadraticCurveTo(H / 2 + Math.cos(a + .3) * 90, H / 2 + Math.sin(a + .3) * 90, H / 2 + Math.cos(a) * 200, H / 2 + Math.sin(a) * 200); g.stroke(); }
  for (let i = 0; i < 150; i++) { const a = rnd(0, 6.283), r = 214 * Math.sqrt(rnd(.01, 1)) * (.8 + .2 * Math.sin(a * 5)); leaf(H / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, a + rnd(-1.1, 1.1), rnd(34, 56), rnd(12, 19), 40 + 50 * i / 150 + rnd(-10, 10)); }
  for (let i = 0; i < 44; i++) for (const s of [-1, 1]) { const t = i / 44; leaf(H + 8 + t * 480, H * .3, s * (1.15 - t * .75), 34 + 112 * Math.sin(Math.PI * Math.min(1, t * .8 + .18)), 8, rnd(58, 88)); }
  g.fillStyle = '#a9b088'; g.fillRect(H + 4, H * .3 - 3, 490, 5); g.fillStyle = '#d6dbb4'; g.fillRect(H, H * .75, H, H * .25);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
})();
Object.assign(M.leaf, { map: SHEET, alphaTest: .42, roughness: .8, onBeforeCompile: s => {   // far leaves stay full instead of thinning out; both faces are lit as one soft volume
  s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'vec2 tx=vMapUv*vec2(1024.,512.);diffuseColor.a*=1.+.16*max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;');
} });
const shape = (p, n, c, u) => { const g = new T.BufferGeometry(); for (const [k, v, z] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(v, z)); return g; };
const dir = () => { const d = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); return d.lengthSq() > .05 ? d.normalize() : UP.clone(); };
function leaves(list) {                  // list of [centre, normal, size, light, facing]: one card with a twig on it each
  const p = [], n = [], c = [], u = [], a = V(), b = V();
  for (const [o, d, s, l = 1, f = dir()] of list) {
    a.crossVectors(f, dir()).normalize(); b.crossVectors(f, a).normalize(); const k = l * rnd(.8, 1.1);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(o.x + (a.x * x + b.x * y) * s, o.y + (a.y * x + b.y * y) * s, o.z + (a.z * x + b.z * y) * s); n.push(d.x, d.y, d.z); c.push(k, k, k); u.push((x + 1) / 4, (y + 1) / 2); }
  }
  return shape(p, n, c, u);
}
const crown = (n, lobes, s) => { const mid = lobes.reduce((t, l) => t + l[1], 0) / lobes.length; return leaves(Array.from({ length: Math.round(n) }, (_, i) => { const l = lobes[i % lobes.length], d = dir(), r = rnd(.35, 1), o = V(l[0], l[1], l[2]).addScaledVector(d, l[3] * r); return [o, V(o.x + d.x, (o.y - mid) * .8 + d.y + .5, o.z + d.z).normalize(), rnd(s * .75, s), .5 + .5 * r * (.72 + .28 * d.y)]; })); };
const N = PHONE ? .6 : 1;
const lobes = (n, w, y0, y1, r) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + rnd(-.4, .4), t = i / n, q = w * Math.sqrt(1 - t * .8); return [Math.cos(a) * q, y0 + (y1 - y0) * t, Math.sin(a) * q, r * rnd(.8, 1.2)]; });
const G = {
  tree: crown(210 * N, lobes(11, 1.35, 3, 5.4, .95), .72),
  far: crown(60 * N, lobes(6, 1.2, 3, 5.2, 1.1), 1.15),
  bush: crown(13, [[0, .3, 0, .34]], .34),
  vine: leaves(Array.from({ length: 8 }, (_, i) => { const y = (i + .5) / 8; return [V(rnd(-.16, .16), -y, rnd(0, .16)), V(rnd(-.4, .4), .45, 1).normalize(), rnd(.17, .27) * (1.1 - y * .4), 1 - y * .25, V(rnd(-.6, .6), rnd(-.5, .5), 1).normalize()]; })),
};
{                                        // spiky plant, fern and palm: arched strips
  const fan = (count, len, drop, wide, y0, frond) => {
    const p = [], n = [], c = [], uv = [], S = frond ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const a = i / count * 6.283 + rnd(-.2, .2), L = len * rnd(.8, 1.1), up = rnd(.5, 1.1), sx = Math.cos(a), sz = Math.sin(a), l = rnd(.7, 1);
      const w = q => frond ? wide : wide * Math.sin(Math.PI * Math.min(1, q * .85 + .15)), put = (t, s) => { p.push(sx * L * t - sz * s * w(t), y0 + L * (up * t - drop * t * t * (1 + up)) - (frond ? Math.abs(s) * wide * .25 : 0), sz * L * t + sx * s * w(t)); n.push(sx * .3, .95, sz * .3); const k = l * (.6 + .4 * t); c.push(k, k, k); uv.push(...frond ? [.5 + t * .485, .7 + s * .24] : [.75, .1]); };
      for (let k = 0; k < S; k++) { const t = k / S, q = (k + 1) / S; for (const [x, y] of [[t, 1], [t, -1], [q, 1], [q, 1], [t, -1], [q, -1]]) put(x, y); }
    }
    return shape(p, n, c, uv);
  };
  G.blade = fan(15, .8, .55, .045, 0); G.fern = fan(9, .75, .6, .17, 0, true); G.palm = fan(18, 2.7, .62, .55, 4.4, true);
}
const limb = (a, b, r, q) => { const p = V(...a), e = V(...b), g = new T.CylinderGeometry(q, r, p.distanceTo(e), 6), o = new T.Object3D(); o.position.copy(p).lerp(e, .5); o.quaternion.setFromUnitVectors(UP, e.sub(p).normalize()); o.updateMatrix(); return g.applyMatrix4(o.matrix); };
const trunk = palm => palm ? limb([0, 0, 0], [0, 4.4, 0], .17, .1) : T.mergeGeometries([limb([0, 0, 0], [.05, 2.5, 0], .15, .1), ...[0, 1, 2, 3, 4].map(i => limb([.05, 1.9 + i * .14, 0], [Math.cos(i * 2.5) * 1, 3.5 + i * .3, Math.sin(i * 2.5) * 1], .07, .025))]);
const GREEN = { tree: ['#5f8240', '#6e9147', '#52733c', '#7d964c'], bush: ['#5b7f35', '#6b8f3a', '#476b30'], vine: ['#4f7a31', '#5f8d38', '#3f662a'], blade: ['#6d9440', '#4f7d36', '#86a84e', '#a8ad55'], palm: ['#5c8a3c', '#6c963f'] };
GREEN.far = GREEN.tree; GREEN.fern = ['#5d9038', '#75a244', '#4f8034'];
export class Garden {                    // add(kind, x, y, z, scale, colour, stretch), then plant()
  list = {};
  add(kind, x, y, z, s = 1, c, sy = s, ry = rnd(0, 6.28)) { (this.list[kind] ??= []).push([x, y, z, s, c || GREEN[kind][Math.floor(rnd(0, GREEN[kind].length))], sy, ry]); return this; }
  row(kind, [x1, z1], [x2, z2], y, step, s, c, sy) { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / step / (PHONE ? .75 : 1))); for (let i = 0; i <= n; i++) this.add(kind, x1 + (x2 - x1) * i / n + rnd(-.1, .1), y, z1 + (z2 - z1) * i / n + rnd(-.1, .1), s * rnd(.8, 1.2), c, sy && sy * rnd(.7, 1.3)); }
  plant(group) {
    const o = new T.Object3D(), col = new T.Color();
    const fill = (geo, mat, list, tint) => { const im = new T.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, s, c, sy, ry], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.set(s, sy, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(tint || c)); }); im.castShadow = im.receiveShadow = true; group.add(im); };
    for (const k in this.list) { fill(G[k], M.leaf, this.list[k]); if (['tree', 'far', 'palm'].includes(k)) fill(trunk(k === 'palm'), BARK, this.list[k], '#6b5844'); }
    return group;
  }
}
const BARK = new T.MeshStandardMaterial({ roughness: 1 });
export function label(text, width, colour, font = 'italic 600 118px Georgia, serif') {   // flat lettering
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = colour; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; g.fillText(text, 256, 80, 500);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(width, width * 160 / 512), new T.MeshBasicMaterial({ map, transparent: true }));
}
