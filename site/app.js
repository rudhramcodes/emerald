'use strict';
// Fill these before launch (WhatsApp: country code + number, digits only). Buttons appear by themselves.
const CONTACT = { phone: '', whatsapp: '' };

// ---------- content ----------
// x, y are fractions of the scene image. fov is the photo's approximate horizontal field of view.
const SCENES = {
  tower: { label: 'Tower', where: 'Residences', ratio: 16 / 9, cam: { x: .5, y: .5, z: 1 }, narrow: { x: .46, y: .5, z: 1 }, spots: [] },
  roof: {
    label: 'Rooftop', where: 'Rooftop garden', ratio: 4 / 3, cam: { x: .55, y: .41, z: 1.7 }, narrow: { x: .55, y: .41, z: 1.25 }, spots: [
      { id: 'lawn', name: 'Pergola lawn', x: .452, y: .459 },
      { id: 'lounge', name: 'Shaded lounge', x: .588, y: .411 },
      { id: 'yoga', name: 'Yoga deck', x: .66, y: .347 }]
  },
  garden: {
    label: 'Garden', where: 'Podium garden', ratio: 2, cam: { x: .46, y: .5, z: 1.06 }, narrow: { x: .42, y: .5, z: 1 }, spots: [
      { id: 'dining', name: 'Garden tables', x: .357, y: .655 },
      { id: 'tables', name: 'Open-air dining', x: .30, y: .47 },
      { id: 'tennis', name: 'Table tennis', x: .461, y: .26 },
      { id: 'court', name: 'Netted play court', x: .65, y: .70, fov: 62 }]
  },
  kids: {
    label: 'Kids', where: "Kids' deck", ratio: 2, cam: { x: .5, y: .5, z: 1.04 }, narrow: { x: .5, y: .5, z: 1 }, spots: [
      { id: 'playroom', name: 'Playroom', x: .53, y: .30 },
      { id: 'playground', name: 'Playground', x: .485, y: .60, fov: 70 }]
  },
  arrival: {
    label: 'Arrival', where: 'Street level', ratio: 3261 / 1834, cam: { x: .5, y: .5, z: 1 }, narrow: { x: .52, y: .5, z: 1 }, spots: [
      { id: 'shops', name: 'Shopfronts', x: .36, y: .745, fov: 64 },
      { id: 'entrance', name: 'Entrance court', x: .712, y: .76 },
      { id: 'lobby', name: 'Lobby', video: true },
      { id: 'hall', name: 'Hall', video: true },
      { id: 'gym', name: 'Gym', video: true }]
  }
};
// Where one scene sits inside another, so a flight goes to the real place: [zoom to on the way out, start from on the way in].
const VIA = {
  'tower>roof': [{ x: .475, y: .2, z: 2.6 }, { x: .54, y: .45, z: 1 }],
  'tower>garden': [{ x: .5, y: .7, z: 2.6 }, { x: .46, y: .5, z: 1.5 }],
  'tower>kids': [{ x: .43, y: .72, z: 2.8 }, { x: .5, y: .5, z: 1.5 }],
  'tower>arrival': [{ x: .46, y: .8183, z: 2.804 }, { x: .5, y: .5, z: 1 }],   // same framing in both images: no visible cut
  'roof>garden': [{ x: .368, y: .587, z: 4.6 }, { x: .4, y: .6, z: 1.6 }],
  'roof>kids': [{ x: .676, y: .624, z: 5.4 }, { x: .5, y: .5, z: 1.5 }]
};
const viaFor = (a, b) => VIA[a + '>' + b] || (VIA[b + '>' + a] || [{ x: .5, y: .5, z: 1.5 }, { x: .5, y: .5, z: 1.5 }]).slice().reverse();

// Slab edges traced on EMERALD.jpg (source pixels): [x, y of slab 0, spacing between slabs].
const SLAB = [[1003, 3245, 157.5], [1050, 3190, 162.5], [1100, 3155, 164], [1240, 3122, 166.5], [1305, 3107, 167], [1410, 3080, 169], [1485, 3052, 170],
  [1582, 3007, 175], [1620, 2982, 177], [1720, 2902, 182], [1760, 2872, 178], [1812, 2815, 185], [1855, 2760, 195], [1900, 2710, 202], [1975, 2686, 206], [2020, 2702, 206], [2040, 2745, 204]];
const FLOORS = 12;                       // residential levels visible above the podium
const TX = x => (.28163 + .35661 * x / 3261) * 1600, TY = y => y / 5142 * 900;
const slabPts = k => SLAB.map(([x, y, d]) => [TX(x), TY(y + k * d)]);
function curve(p) {                      // Catmull-Rom through the traced points
  let s = '';
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    s += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return s;
}
function floorPath(n) {                  // n = 1 is the lowest
  const low = slabPts(4 - n), top = slabPts(3 - n).reverse();
  return `M${low[0]}${curve(low)}L${top[0]}${curve(top)}Z`;
}
const floorCam = n => { const y = TY(2990 + (3.5 - n) * 176) / 900; return narrow() ? { x: .447, y: y + .07, z: 1.9 } : { x: innerHeight <= 560 ? .43 : .485, y, z: 2.9 }; };   // phones: floor sits above the card

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const narrow = () => innerWidth <= 820;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, easeIn = t => t * t * t, easeOut = t => 1 - (1 - t) ** 3;
const stage = $('#stage'), PW = 1600, SM = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 2) < 1900 ? '-m' : '', size = id => id === 'tower' ? '' : SM;   // the tower is always sharp: floors are seen close up

// ---------- scenes ----------
for (const [id, s] of Object.entries(SCENES)) {
  s.id = id; s.h = PW / s.ratio;
  s.el = el('div', { className: 'plate' });
  s.el.style.cssText = `width:${PW}px;height:${s.h}px`;
  $('#plates').append(s.el);
  s.spots.forEach((p, i) => {
    if (p.x == null) return;
    p.el = el('button', { className: 'spot', onclick: () => openSpot(p) }, el('i', { textContent: i + 1 }),
      el('span', { className: 'peek glass' }, el('img', { src: `img/${p.id}-s.webp`, alt: '', loading: 'lazy' }), el('span', { textContent: p.name })));
    link(p, p.el);
  });
}
function link(p, node) {                 // hotspot and dock card light up together
  const set = on => () => { p.el?.classList.toggle('on', on); p.card?.classList.toggle('on', on); };
  node.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(true)());
  node.addEventListener('pointerleave', set(false));
}
function load(s) {
  return s.ready ||= (async () => {
    const day = el('img', { src: `img/${s.id}${size(s.id)}.webp`, alt: '' });
    s.el.prepend(day);
    const ok = await day.decode().then(() => true, () => false);
    if (!ok) { s.ready = null; day.remove(); throw new Error('Could not load ' + s.id); }
    if (night) await loadNight(s);
  })();
}
let night = 0;
function loadNight(s) {                  // only once the slider is used: each image is large in memory
  if (s.dark) return s.dark.decode().catch(() => {});
  s.dark = el('img', { className: 'night', src: `img/${s.id}-night${size(s.id)}.webp`, alt: '' });
  s.dark.onerror = () => { s.dark.remove(); s.dark = null; };
  s.el.querySelector('img').after(s.dark);
  return s.dark.decode().catch(() => {});
}

// ---------- camera ----------
let now = SCENES.tower, cam = { x: .46, y: .5, z: 1.12 }, floor = 0, hover = 0, run = 0, busy = false;
const par = { x: 0, y: 0, tx: 0, ty: 0 };
const home = s => ({ ...(narrow() ? s.narrow : s.cam) });
function geo(s, c) {
  const W = innerWidth, H = innerHeight, k = Math.max(W / PW, H / s.h) * c.z, w = PW * k, h = s.h * k;
  return { k, w, h, x: clamp(W / 2 - c.x * w, W - w, 0), y: clamp(H / 2 - c.y * h, H - h, 0) };
}
function draw(s = now, c = cam) {
  const drift = s === now && !busy ? par : { x: 0, y: 0 };
  const g = geo(s, { ...c, x: c.x + drift.x, y: c.y + drift.y });
  s.el.style.transform = `translate3d(${g.x}px,${g.y}px,0) scale(${g.k})`;
  if (s !== now) return;
  for (const p of s.spots) if (p.el) {
    const x = g.x + p.x * g.w, y = g.y + p.y * g.h;
    p.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    p.el.classList.toggle('low', y < 300);
  }
  if (hover) {
    const right = g.x + TX(2210) / PW * g.w, y = g.y + TY(2900 + (3.5 - hover) * 185) / 900 * g.h, lead = clamp(innerWidth - right - 240, 8, 64);
    const card = $('#card');
    card.style.transform = `translate3d(${right + lead}px,${clamp(y - 50, 140, innerHeight - 220)}px,0)`;
    card.style.setProperty('--lead', lead + 'px');
  }
}
function tween(ms, step, id) {
  if (still.matches) { step(1); return Promise.resolve(true); }
  return new Promise(done => {
    const t0 = performance.now();
    (function f(t) {
      if (id !== run) return done(false);
      const p = clamp((t - t0) / ms, 0, 1); step(p);
      p < 1 ? requestAnimationFrame(f) : done(true);
    })(t0);
  });
}
const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: a.z * (b.z / a.z) ** t });
const show = (s, o) => { s.el.style.opacity = o; s.el.style.visibility = o > 0 ? 'visible' : 'hidden'; };
function setBusy(b) { busy = b; stage.classList.toggle('busy', b); document.body.classList.toggle('busy', b); }

async function go(id, n = 0) {
  const to = SCENES[id];
  if (to === now && n === floor && !busy) return;
  const mine = ++run, from = now;
  setHover(0); closeLevels(); $('#floor').hidden = true;
  setBusy(true);
  mark(id, n);
  try { await load(to); if (night) await loadNight(to); } catch (e) { if (mine === run) { setBusy(false); mark(now.id, floor); $('#where').textContent = 'This view could not load. Try again.'; } return; }
  if (mine !== run) return;
  for (const s of Object.values(SCENES)) if (s !== from) show(s, 0);
  show(from, 1);
  const start = { ...cam };
  if (to === from) {
    const end = n ? floorCam(n) : home(to);
    if (!await tween(1000, p => { cam = mix(start, end, inOut(p)); draw(); }, mine)) return;
  } else {
    const [out, enter] = viaFor(from.id, id), end = home(to);
    from.el.style.zIndex = 1; to.el.style.zIndex = 0;
    const fade = .32;                    // both images overlap for the last part of the way out
    const ok = await tween(780, p => {
      cam = mix(start, out, easeIn(p) * .35 + inOut(p) * .65); draw(from, cam);
      const f = clamp((p - (1 - fade)) / fade, 0, 1);
      if (f > 0) { show(to, 1); draw(to, enter); show(from, 1 - f); }
    }, mine);
    if (!ok) return;
    show(from, 0); show(to, 1);
    now = to; floor = 0; mountSpots();
    if (!await tween(950, p => { cam = mix(enter, end, easeOut(p)); draw(); }, mine)) return;
    if (n) { const s2 = { ...cam }; if (!await tween(900, p => { cam = mix(s2, floorCam(n), inOut(p)); draw(); }, mine)) return; }
  }
  floor = n;
  setBusy(false); showFloor(); draw();
}

// ---------- interface state ----------
const current = (b, on) => on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
function placePill() {
  const lit = $('#lit'), all = lit.getBoundingClientRect();
  const tab = lit.children[[...$('#tabs').querySelectorAll('button')].findIndex(b => b.hasAttribute('aria-current'))].getBoundingClientRect();
  lit.style.clipPath = `inset(0 ${all.right - tab.right}px 0 ${tab.left - all.left}px round 99px)`;
}
function mark(id, n) {
  const s = SCENES[id];
  $('#where').textContent = n ? `Residences, level ${n}` : s.where;
  for (const b of $('#tabs').querySelectorAll('button')) {
    current(b, b.dataset.id === id);
    if (b.dataset.id === id) $('#tabs').scrollTo({ left: b.offsetLeft - 40, behavior: still.matches ? 'auto' : 'smooth' });
  }
  placePill();
  for (const b of $('#levelList').querySelectorAll('button')) current(b, b.dataset.key === (n ? 'tower' + n : id));
  $('#levelBtn b').textContent = n ? 'Level ' + n : s.label;
}
function mountSpots() {
  $('#spots').replaceChildren(...now.spots.filter(p => p.el).map(p => p.el));
  $('#dock').replaceChildren(...now.spots.map(p => {
    p.card = el('button', { className: 'glass', onclick: () => openSpot(p) }, el('img', { src: `img/${p.id}-s.webp`, alt: '' }), p.name);
    link(p, p.card);
    return p.card;
  }));
}
function setHover(n) {
  if (n === hover) return;
  hover = n; paint();
  $('#card').classList.toggle('on', !!n);
  if (n) { $('#card strong').textContent = 'Level ' + n; $('#card .note').textContent = 'Click to go closer'; draw(); }
}
const paths = [];
const paint = () => paths.forEach((p, i) => p.classList.toggle('on', i + 1 === (hover || floor)));
function showFloor() {
  stage.classList.toggle('focus', !!floor); paint();
  $('#floor').hidden = !floor;
  if (!floor) return;
  $('#floor h2').textContent = 'Level ' + floor;
  $('#up').disabled = floor === FLOORS; $('#down').disabled = floor === 1;
}
{
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1600 900'); svg.setAttribute('aria-hidden', 'true');
  for (let n = 1; n <= FLOORS; n++) {
    const p = document.createElementNS(svg.namespaceURI, 'path');
    p.setAttribute('d', floorPath(n)); p.dataset.n = n;
    p.addEventListener('pointerenter', e => { if (!floor && !busy && e.pointerType === 'mouse') setHover(n); });
    p.addEventListener('pointerleave', () => setHover(0));
    svg.append(p); paths.push(p);
  }
  SCENES.tower.el.append(svg);
}
$('#tabs').append(...Object.values(SCENES).map(s => { const b = el('button', { textContent: s.label, onclick: () => go(s.id) }); b.dataset.id = s.id; return b; }),
  el('div', { id: 'lit', ariaHidden: 'true' }, ...Object.values(SCENES).map(s => el('span', { textContent: s.label }))));
new ResizeObserver(() => {               // font arrived or phone layout: jump, do not slide
  if (!$('#tabs [aria-current]')) return;
  $('#lit').style.transition = 'none'; placePill(); $('#lit').offsetWidth; $('#lit').style.transition = '';
}).observe($('#lit'));
{
  const item = (key, name, note, fn) => { const b = el('button', { onclick: fn }, name, el('small', { textContent: note })); b.dataset.key = key; return el('li', {}, b); };
  $('#levelList').append(item('roof', 'Rooftop', 'Garden', () => go('roof')));
  for (let n = FLOORS; n; n--) $('#levelList').append(item('tower' + n, 'Level ' + n, 'Residences', () => go('tower', n)));
  $('#levelList').append(item('garden', 'Podium', 'Garden', () => go('garden')), item('kids', 'Podium', "Kids' deck", () => go('kids')), item('arrival', 'Street', 'Arrival', () => go('arrival')));
}
function closeLevels() { $('#levelList').hidden = true; $('#levelBtn').setAttribute('aria-expanded', 'false'); }
$('#levelBtn').onclick = () => { const open = $('#levelList').hidden; $('#levelList').hidden = !open; $('#levelBtn').setAttribute('aria-expanded', open); if (open) $('#levelList [aria-current]')?.scrollIntoView({ block: 'nearest' }); };
addEventListener('pointerdown', e => { if (!e.target.closest('#levels')) closeLevels(); });
$('#up').onclick = () => go('tower', floor + 1);
$('#down').onclick = () => go('tower', floor - 1);
$('#back').onclick = () => go('tower');
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog[open]')) return;
  if (!$('#levelList').hidden) { closeLevels(); $('#levelBtn').focus(); } else if (floor) go('tower');
});

// ---------- time of day ----------
$('#time input').oninput = e => {
  const v = +e.target.value, m = 17 * 60 + 15 + Math.round(v * 2.25), text = `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} PM`;
  night = v; if (v && !now.dark) loadNight(now);
  document.documentElement.style.setProperty('--night', v / 100);
  e.target.style.setProperty('--p', v + '%'); e.target.setAttribute('aria-valuetext', text);
  $('#time output').textContent = text;
};

// ---------- drag to move, pointer drift ----------
let grab = null;
stage.addEventListener('pointerdown', e => { if (e.button || busy || e.target.closest('.spot')) return; grab = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, n: +e.target.dataset?.n || 0 }; });
addEventListener('pointermove', e => {
  if (grab) {
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (!grab.moved && Math.hypot(dx, dy) < 6) return;
    if (busy) { grab = null; return; }
    grab.moved = true; stage.classList.add('drag');
    const g = geo(now, cam), W = innerWidth, H = innerHeight;
    cam.x = clamp(grab.cx - dx / g.w, W / 2 / g.w, 1 - W / 2 / g.w); cam.y = clamp(grab.cy - dy / g.h, H / 2 / g.h, 1 - H / 2 / g.h);
    draw();
  } else if (e.pointerType === 'mouse' && !still.matches) {
    par.tx = (e.clientX / innerWidth - .5) * .012 / cam.z; par.ty = (e.clientY / innerHeight - .5) * .012 / cam.z;
    if (!drifting) { drifting = true; requestAnimationFrame(driftStep); }
  }
});
const drop = e => { if (grab && !grab.moved && grab.n && !busy && e.type === 'pointerup') go('tower', grab.n); grab = null; stage.classList.remove('drag'); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
let drifting = false;
function driftStep() {
  par.x += (par.tx - par.x) * .07; par.y += (par.ty - par.y) * .07;
  if (!busy) draw();
  if (Math.abs(par.tx - par.x) + Math.abs(par.ty - par.y) > 1e-5) requestAnimationFrame(driftStep); else drifting = false;
}
addEventListener('resize', () => { if (!busy) { cam = floor ? floorCam(floor) : home(now); draw(); } });

// ---------- room viewer: turns a virtual camera inside the photo, so perspective shifts correctly ----------
const viewer = $('#viewer'), canvas = $('#viewer canvas'), RAD = Math.PI / 180;
const view = { yaw: 0, pitch: 0, ty: 0, tp: 0, fov: 0, tf: 0, on: false };
const gl = canvas.getContext('webgl', { antialias: false });
let U, tex;
if (gl) {
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 q;uniform sampler2D t;uniform vec2 h,a,f;
    void main(){vec3 d=vec3(q*h,1.);float c=cos(a.y),s=sin(a.y);d=vec3(d.x,c*d.y+s*d.z,c*d.z-s*d.y);c=cos(a.x);s=sin(a.x);d=vec3(c*d.x+s*d.z,d.y,c*d.z-s*d.x);
    gl_FragColor=texture2D(t,vec2(.5,.5)+vec2(.5,-.5)*d.xy/d.z/f);}`));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  U = n => gl.getUniformLocation(pr, n);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  U = { h: U('h'), a: U('a'), f: U('f') };
}
let shot = null;                         // { fx, fy } half-extents of the open photo
function halves(fov) { const a = canvas.clientWidth / canvas.clientHeight, x = Math.tan(fov / 2); return [x, x / a]; }
function inside(yaw, pitch, fov) {       // are all four corners of the view still on the photo?
  const [hx, hy] = halves(fov);
  return [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([sx, sy]) => {
    let x = sx * hx, y = sy * hy, z = 1, c = Math.cos(pitch), s = Math.sin(pitch); [y, z] = [c * y + s * z, c * z - s * y];
    c = Math.cos(yaw); s = Math.sin(yaw); [x, z] = [c * x + s * z, c * z - s * x];
    return z > .1 && Math.abs(x / z) <= shot.fx && Math.abs(y / z) <= shot.fy;
  });
}
function aim(yaw, pitch) {
  yaw = clamp(yaw, -1, 1); pitch = clamp(pitch, -.6, .6);
  for (let i = 0; i < 300 && !inside(yaw, pitch, view.tf); i++) { pitch *= .95; yaw *= .985; }
  view.ty = yaw; view.tp = pitch; spin();
}
let spinning = false;
function spin() { if (!spinning) { spinning = true; requestAnimationFrame(spinStep); } }
function spinStep() {
  if (!shot) { spinning = false; return; }
  const e = still.matches ? 1 : .13;
  view.yaw += (view.ty - view.yaw) * e; view.pitch += (view.tp - view.pitch) * e; view.fov += (view.tf - view.fov) * (still.matches ? 1 : .07);
  const r = Math.min(devicePixelRatio, 2), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  gl.uniform2f(U.h, ...halves(view.fov)); gl.uniform2f(U.a, view.yaw, view.pitch); gl.uniform2f(U.f, shot.fx, shot.fy);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  viewer.style.setProperty('--yaw', view.yaw / RAD + 'deg');
  $('.dial b').textContent = Math.round(90 + view.yaw / RAD) + '°';
  if (Math.abs(view.ty - view.yaw) + Math.abs(view.tp - view.pitch) + Math.abs(view.tf - view.fov) > 1e-4) requestAnimationFrame(spinStep); else spinning = false;
}
let opened = null;
async function openSpot(p) {
  if (busy) return;
  opened = p; shot = null;
  const video = $('#viewer video'), flat = $('.frame>img');
  $('#vTitle').textContent = p.name; $('.cap .eyebrow').textContent = now.where;
  $('.frame').classList.toggle('vid', !!p.video);
  video.hidden = !p.video; canvas.hidden = $('.dial').hidden = true; flat.hidden = !!p.video;
  viewer.showModal();
  if (p.video) { video.poster = `img/${p.id}.webp`; video.src = `video/${p.id}.mp4`; if (!still.matches) video.play().catch(() => {}); return; }
  flat.src = `img/${p.id}-s.webp`; flat.alt = p.name;
  const im = new Image(); im.src = `img/${p.id}.webp`;
  try { await im.decode(); } catch { return; }
  if (opened !== p) return;
  flat.src = im.src;                     // plain photo stays as the fallback when WebGL is missing or the page is opened from disk
  if (!gl) return;
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); } catch { return; }
  canvas.hidden = $('.dial').hidden = false; flat.hidden = true;
  const fx = Math.tan((p.fov || 84) / 2 * RAD);
  shot = { fx, fy: fx * im.naturalHeight / im.naturalWidth };
  const a = canvas.clientWidth / canvas.clientHeight, wide = Math.min(fx, shot.fy * a) * .97;
  view.yaw = view.pitch = view.ty = view.tp = 0; view.fov = 2 * Math.atan(wide); view.tf = 2 * Math.atan(wide * .54);
  spin();
}
function closed() { opened = shot = null; const v = $('#viewer video'); v.pause(); v.removeAttribute('src'); v.load(); }
viewer.addEventListener('close', closed);
let turn = null;
canvas.addEventListener('pointerdown', e => { if (!shot) return; canvas.setPointerCapture(e.pointerId); turn = { x: e.clientX, y: e.clientY, yaw: view.ty, pitch: view.tp }; });
canvas.addEventListener('pointermove', e => { if (!turn || !shot) return; const k = view.tf / canvas.clientWidth * 1.15; aim(turn.yaw - (e.clientX - turn.x) * k, turn.pitch + (e.clientY - turn.y) * k); });
canvas.addEventListener('lostpointercapture', () => { turn = null; });
canvas.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 3], ArrowDown: [0, -3] }[e.key];
  if (d && shot) { e.preventDefault(); aim(view.ty + d[0] * RAD, view.tp + d[1] * RAD); }
});
addEventListener('resize', () => shot && aim(view.ty, view.tp));

// ---------- dialogs ----------
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('pointerdown', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
}
for (const b of document.querySelectorAll('[data-enquire]')) b.onclick = () => {
  const topic = opened ? opened.name : floor ? 'Level ' + floor : now.where, links = [];
  if (CONTACT.whatsapp) links.push(el('a', { className: 'pill', textContent: 'Message on WhatsApp', target: '_blank', rel: 'noopener', href: `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Hello, I would like to book a viewing at Emerald (${topic}).`)}` }));
  if (CONTACT.phone) links.push(el('a', { className: 'pill', textContent: 'Call the sales team', href: 'tel:' + CONTACT.phone }));
  $('#enquire p').textContent = links.length ? `You were looking at: ${topic}.` : 'The sales contact will be added here before launch.';
  $('#enquire .row').replaceChildren(...links);
  $('#enquire').showModal();
};

// ---------- start ----------
mark('tower', 0);
const intro = ++run;                     // a click before the first image arrives wins over the intro
load(SCENES.tower).then(async () => {
  if (intro === run) { draw(); show(now, 1); setBusy(true); }
  const a = { ...cam };
  if (intro === run && await tween(1600, p => { cam = mix(a, home(now), easeOut(p)); draw(); }, intro)) { setBusy(false); draw(); }
  for (const id in SCENES) for (const n of ['', '-night']) await fetch(`img/${id}${n}${size(id)}.webp`).then(r => r.blob()).catch(() => {});   // into the browser cache, not decoded
}).catch(() => { $('#where').textContent = 'Could not load. Please refresh.'; });
