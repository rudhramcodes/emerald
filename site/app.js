import * as T from './vendor/three.js';
import { PHONE } from './kit.js';
import { FLOORS, FLOOR_H, BASE, ROOF, EDGE, outline, floorY, buildModel } from './model.js';
import { buildLight } from './light.js';
import { refiner } from './refine.js';
import { ROOMS, buildFlat } from './flat.js';
import { INSIDE, inside } from './rooms.js';

// Fill these before launch (WhatsApp: country code + number, digits only). Buttons appear by themselves.
const CONTACT = { phone: '', whatsapp: '' };

// ---------- content ----------
// Metres. from/at = camera and what it looks at, f = vertical field of view, wide = metres that must fit across a phone,
// turn = how far you may walk round it, soft = size of the area with sharp shadows.
// Spots: dot = numbered point, eye/look = where you stand and face inside. photo and video are the project's own.
const Y = ROOF, P = 18.92;
const SCENES = {
  tower: { label: 'Tower', where: 'Residences', from: [80, 7, 108], at: [-2, 34, 0], f: 39, wide: 50, level: 1, soft: 62, spots: [] },
  roof: {
    label: 'Rooftop', where: 'Rooftop garden', from: [-27, 86, -18], at: [1, 61, -1], f: 42, wide: 30, soft: 22, spots: [
      { id: 'lawn', name: 'Pergola lawn', dot: [-10.4, Y + 1, -1.4], eye: [-5, Y + 1.7, .3], look: [-11, Y + .9, -2] },
      { id: 'lounge', name: 'Shaded lounge', dot: [3.4, Y + 1, 0], eye: [-.4, Y + 1.7, 2], look: [4, Y + .9, -.4] },
      { id: 'yoga', name: 'Yoga deck', dot: [11.2, Y + 1, -2], eye: [7.6, Y + 1.7, 1.2], look: [12.4, Y + .8, -3] }]
  },
  garden: {
    label: 'Garden', where: 'Podium garden', from: [-44, 38, 26], at: [-19, 19, 1], f: 42, wide: 26, soft: 26, turn: .9, spots: [
      { id: 'dining', name: 'Garden tables', dot: [-22.5, P + 1, -4.2], eye: [-18.8, P + 1.7, .4], look: [-23.4, P + .7, -5] },
      { id: 'tables', name: 'Open-air dining', dot: [-16.7, P + 1, -2.4], eye: [-19.6, P + 1.7, 1.6], look: [-16, P + .9, -4] },
      { id: 'tennis', name: 'Table tennis', dot: [-9.6, P + 1, 10], eye: [-13, P + 1.7, 11.8], look: [-8.8, P + .8, 9.8] },
      { id: 'court', name: 'Netted play court', dot: [-21.4, P + 1, 8.7], eye: [-16.2, P + 1.7, 10.6], look: [-22, P + 1.4, 8] }]
  },
  kids: {
    label: 'Kids', where: "Kids' deck", from: [34, 30, 24], at: [16, 19, 2], f: 42, wide: 22, soft: 24, turn: .8, spots: [
      { id: 'playroom', name: 'Playroom', dot: [9.3, P + 1, -.6], eye: [12.6, P + 1.5, 1.4], look: [7.6, P + .9, -3], lamp: [[11, P + 2, .4], [7.4, P + 2, -2.8]] },
      { id: 'playground', name: 'Playground', dot: [18, P + 1, 5.6], eye: [14.6, P + 1.7, 9.4], look: [18.2, P + 1, 4.6] }]
  },
  arrival: {
    label: 'Arrival', where: 'Street level', from: [21, 4.6, 28.6], at: [-4, 6, 8], f: 60, wide: 17, soft: 34, turn: .5, spots: [
      { id: 'shops', name: 'Shopfronts', dot: [-13, 3.4, 13.6], eye: [-4, 1.7, 22], look: [-15, 3.6, 12] },
      { id: 'entrance', name: 'Entrance court', dot: [16, 3.4, 13.6], eye: [8, 1.7, 24], look: [17, 3.6, 12] },
      { id: 'lobby', name: 'Lobby', video: true }, { id: 'hall', name: 'Hall', video: true }, { id: 'gym', name: 'Gym', video: true }]
  }
};

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)');
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, easeOut = t => 1 - (1 - t) ** 3;
const stage = $('#stage'), canvas = $('#view'), viewer = $('#viewer'), RAD = Math.PI / 180;

// ---------- 3D ----------
let now = SCENES.tower, floor = 0, side = 1, hover = 0, run = 0, busy = true, opened = null, room = null;   // side: 1 = flat A, -1 = flat B
let gl, light, better, model, flat, below = FLOORS + 1;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 900), v = new T.Vector3();
const orbit = (from, at) => { v.set(...from).sub(new T.Vector3(...at)); const d = v.length(); return { x: at[0], y: at[1], z: at[2], az: Math.atan2(v.x, v.z), el: Math.asin(v.y / d), d }; };
const small = () => innerWidth <= 820, short = () => innerHeight <= 560;
function home(s = now, n = floor, k = side) {   // where the camera rests for a view, on this screen
  const h = n ? { ...orbit([k * 5.4, 25, 15], [k * 6.8, 0, -.2]), f: 38, wide: 25 } : { ...orbit(s.from, s.at), f: s.f, wide: s.wide };
  if (n) h.y = floorY(n);
  h.d = Math.max(h.d, h.wide / 2 / Math.tan(h.f / 2 * RAD) / (innerWidth / innerHeight));
  h.level = s.level && !n ? 1 : 0; const H = Math.max(innerHeight, 560); if (h.level && (small() || short())) h.f = small() ? 2 * Math.atan(.35 * H / (H - 273)) / RAD : 50;   // the tower fits between the menus (178px) and the time slider (95px); a wider lens, as stepping back runs into the neighbours
  h.sy = h.level ? (small() ? -.03 - 41 / H : -.06) : n && small() ? .1 : 0;
  h.sx = n && !small() ? -.09 : 0; return h;    // move the flat clear of the panel
}
let cam = home(), goal = { ...cam };
const KEYS = Object.keys(cam);

function fit() {                         // the canvas lives on the page, or inside the room window
  const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
  gl.setPixelRatio(Math.min(devicePixelRatio, PHONE ? 1.5 : 2)); gl.setSize(w, h, false); camera.aspect = w / h;
}
function draw() {
  if (!gl) return;
  better.stop();
  if (room) {
    camera.clearViewOffset(); camera.fov = room.f; camera.position.set(...room.eye); camera.rotation.set(room.pitch, room.yaw, 0, 'YXZ');
    const deg = Math.round(((-room.yaw / RAD) % 360 + 360) % 360); $('.dial b').textContent = deg + '°'; viewer.style.setProperty('--yaw', deg + 'deg');
  } else {
    const { x, y, z, az, el, d } = cam, c = Math.cos(el), W = innerWidth, H = innerHeight;
    camera.fov = cam.f; camera.position.set(x + d * c * Math.sin(az), y + d * Math.sin(el), z + d * c * Math.cos(az)); 
    // seen from below, look level and slide the picture up instead: walls stay upright, as an architect's photo would show them
    const k = cam.level * clamp((.6 - Math.abs(el)) / .25, 0, 1), up = Math.tan(-el * k) / 2 / Math.tan(cam.f / 2 * RAD);
    camera.lookAt(x, camera.position.y - Math.tan(el * (1 - k)) * d * c, z); camera.setViewOffset(W, H, cam.sx * W, (cam.sy - up) * H, W, H);
  }
  camera.updateProjectionMatrix(); better.live(); better.later();
  if (!room) overlay();
}
const screen = (...p) => { v.set(...p).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z < 1]; };
const rim = outline(EDGE);
function overlay() {                     // numbered points and the floor card follow the model
  if (!busy) for (const p of spots()) if (p.el) {
    const [x, y, front] = screen(...place(p).dot);
    p.el.style.transform = `translate3d(${x}px,${y}px,0)`; p.el.style.visibility = front ? '' : 'hidden'; p.el.classList.toggle('low', y < 300);
    p.el.style.setProperty('--nudge', clamp(x, 112, innerWidth - 112) - x + 'px');
  }
  if (hover) {
    const y = floorY(hover) + 1.5, right = Math.max(...rim.map(([x, z]) => screen(x, y, z)[0])), lead = clamp(innerWidth - right - 240, 8, 64), top = screen(12, y, 4)[1], card = $('#card');
    card.style.transform = `translate3d(${Math.min(right + lead, innerWidth - 232)}px,${clamp(top - 50, 140, innerHeight - 220)}px,0)`; card.style.setProperty('--lead', lead + 'px');
  }
}
// drag and zoom set a goal; the view glides to it and then stops drawing
let gliding = false, last = 0;
function glide() { if (!gliding) { gliding = true; last = performance.now(); requestAnimationFrame(glideStep); } }
function glideStep(t) {
  gliding = false; if (busy && !room) return;
  const a = room || cam, b = room ? room.goal : goal, e = still.matches ? 1 : 1 - Math.exp(-Math.max(1, t - last) / 90); last = t;
  let rest = 0; for (const k in b) { const d = b[k] - a[k]; a[k] += d * e; rest = Math.max(rest, Math.abs(d)); }
  draw(); if (rest > 5e-4) { gliding = true; requestAnimationFrame(glideStep); }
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
function setBusy(b) { busy = b; document.body.classList.toggle('busy', b); }
const peel = n => { if (n !== below) { below = n; model.show(0, n); gl.shadowMap.needsUpdate = true; } };   // storeys from n upwards are lifted off
function settle() {                      // lights and shadows for the current view
  const y = floorY(floor), at = floor ? [side * 6.6, y, 0] : now.at;
  light.room(floor ? ['living', 'dining', 'bed1', 'bed2'].map(id => { const [x, z] = ROOMS.find(r => r.id === id).dot; return [x * side, y + 2.3, z]; }) : now.spots.filter(p => p.dot).map(({ dot: [x, h, z] }) => [x, h + 1.6, z + (now.id === 'arrival' ? 3 : 0)]), floor ? 1.5 : 0);
  light.frame(new T.Vector3(...at), floor ? 19 : now.soft);
}

async function go(id, n = 0, k = side) {
  const to = SCENES[id];
  if (!gl || room || (to === now && n === floor && k === side && !busy)) return;
  const mine = ++run, start = { ...cam }, top = below, bottom = n ? n + 1 : FLOORS + 1, near = to === now && n && floor;
  setHover(0); closeLevels(); $('#floor').hidden = true; setBusy(true);
  now = to; floor = n; side = k; mark(id, n); mountSpots();
  if (n) { flat.group.visible = true; flat.group.position.y = floorY(n); }
  const end = home(); end.az = start.az + ((end.az - start.az + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;   // the short way round
  let lit = false;
  const ok = await tween(near ? 800 : 1500, p => {
    const e = inOut(p); for (const q of KEYS) cam[q] = lerp(start[q], end[q], e);
    peel(Math.round(lerp(top, bottom, clamp(p * 1.5, 0, 1)))); if (p > .5 && !lit) { lit = true; settle(); }
    draw();
  }, mine);
  if (!ok) return;
  goal = { ...cam }; flat.group.visible = !!n; setBusy(false);
  if (n) thumbs();
  showFloor(); draw();
}

// ---------- spots ----------
const HOMES = ROOMS.map(r => ({ ...r, flat: true }));
const spots = () => floor ? HOMES : now.spots;
function place(p) {                      // a room of the flat, on the open floor, in the chosen flat
  if (!p.flat) return p;
  const y = floorY(floor), at = ([x, z], h) => [x * side, y + h, z];
  return { dot: at(p.dot, .9), eye: at(p.eye, 1.58), look: at(p.look, 1.25), lamp: p.lamp.map(l => at(l, 1.7)) };
}
for (const list of [...Object.values(SCENES).map(s => s.spots), HOMES]) list.forEach((p, i) => {
  p.img = p.flat ? '' : `img/${p.id}-s.webp`;
  const pic = () => el('img', { alt: '', ...(p.img && { src: p.img, loading: 'lazy' }) });
  p.pics = [pic(), pic()];
  if (p.dot) p.el = el('button', { className: 'spot', onclick: () => openSpot(p) }, el('i', { textContent: i + 1 }), el('span', { className: 'peek glass' }, p.pics[0], el('span', { textContent: p.name })));
  p.card = el('button', { className: 'glass', onclick: () => openSpot(p) }, p.pics[1], p.name);
  for (const node of [p.el, p.card]) if (node) {   // point and card light up together
    const set = on => { p.el?.classList.toggle('on', on); p.card.classList.toggle('on', on); };
    node.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(true)); node.addEventListener('pointerleave', () => set(false));
  }
});
function mountSpots() {
  $('#spots').replaceChildren(...spots().filter(p => p.el).map(p => p.el));
  $('#dock').replaceChildren(...spots().map(p => p.card)); $('#dock').scrollLeft = 0;
}
function thumbs() {                      // small pictures of the flat's rooms, taken from the model once
  if (HOMES[0].img) return;
  const c = el('canvas', { width: 408, height: 244 }), g = c.getContext('2d'), a = camera.aspect;
  camera.aspect = 408 / 244;
  for (const p of HOMES) { enter(p); draw(); g.drawImage(canvas, 0, 0, 408, 244); p.img = c.toDataURL('image/jpeg', .8); for (const i of p.pics) i.src = p.img; }
  camera.aspect = a; leave();
}

// ---------- standing inside a room ----------
function enter(p) {
  const s = INSIDE[p.id], q = s ? { ...s } : place(p);
  const [dx, dy, dz] = q.look.map((n, i) => n - q.eye[i]), yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz)), f = small() ? 68 : p.flat ? 62 : 56;
  room = { eye: q.eye, yaw, pitch, f, goal: { yaw, pitch, f } };
  light.open = s || q.lamp || p.flat && p.id !== 'balcony' ? .35 : 1;
  if (s) { const g = inside(p.id); scene.add(g); g.visible = true; model.base.visible = model.roof.visible = false; light.room(s.lamp, 11); light.frame(new T.Vector3(), 18); }
  else if (p.flat) { flat.ceiling.visible = p.id !== 'balcony'; model.roof.visible = true; peel(FLOORS + 1); }
  if (!s) q.lamp ? light.room(q.lamp, 2.4) : light.set(light.dark);
}
function leave() {
  room = null; light.open = 1; model.base.visible = true; model.roof.visible = !floor; flat.ceiling.visible = false; peel(floor ? floor + 1 : FLOORS + 1);
  for (const o of scene.children) if (INSIDE[o.name]) o.visible = false;
  settle(); draw();
}
function openSpot(p) {
  if (busy || room) return;
  const back = $('#still'), g = back.getContext('2d'); back.width = 480; back.height = Math.round(480 * innerHeight / innerWidth); draw(); g.drawImage(canvas, 0, 0, back.width, back.height);
  opened = p; enter(p);
  $('#vTitle').textContent = p.name; $('.cap .eyebrow').textContent = p.flat ? `Level ${floor}, flat ${side > 0 ? 'A' : 'B'}. Sample layout, not the final plan` : now.where;
  $('#mode').hidden = !!p.flat; $('#real').textContent = p.video ? 'Video' : 'Render';
  viewer.showModal(); $('.frame').prepend(canvas); fit(); mode(false); canvas.focus({ preventScroll: true });
}
function mode(real) {                    // the model, or the project's own render or video
  const video = $('.frame video'), photo = $('.photo'), clip = real && opened.video, pic = real && !opened.video;
  $('#model').setAttribute('aria-pressed', !real); $('#real').setAttribute('aria-pressed', real);
  canvas.hidden = $('.dial').hidden = real; video.hidden = !clip; photo.hidden = !pic; $('.frame').classList.toggle('vid', !!clip);
  if (clip) { video.poster = `img/${opened.id}.webp`; video.src = `video/${opened.id}.mp4`; if (!still.matches) video.play().catch(() => {}); } else if (video.src) { video.pause(); video.removeAttribute('src'); video.load(); }
  if (pic) { const i = $('.photo img'); i.src = `img/${opened.id}.webp`; i.alt = opened.name; photo.scrollLeft = (photo.scrollWidth - photo.clientWidth) / 2; }
  if (!real) { fit(); draw(); }
}
$('#model').onclick = () => mode(false); $('#real').onclick = () => mode(true);
viewer.addEventListener('close', () => { mode(false); opened = null; stage.prepend(canvas); canvas.hidden = false; fit(); leave(); });

// ---------- drag, pinch, wheel, keys ----------
const touch = new Map(), ray = new T.Raycaster(), ptr = new T.Vector2();
let grab = null, spread = 0;
const level = e => {                     // which storey is under the pointer
  if (now.id !== 'tower' || floor || busy || room) return 0;
  const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ptr, camera);
  const h = ray.intersectObject(model.pick, false)[0]; return h ? clamp(Math.floor((h.point.y - BASE) / FLOOR_H) + 1, 1, FLOORS) : 0;
};
function turn(dx, dy) {                  // radians
  if (room) { room.goal.yaw += dx; room.goal.pitch = clamp(room.goal.pitch + dy, -1.1, 1.1); }
  else {
    const h = home(), lim = floor ? 9 : now.turn || 99; goal.az = clamp(goal.az - dx, h.az - lim, h.az + lim);
    // round the tower the camera rises, so it passes over the neighbours
    goal.el = clamp(goal.el + dy, Math.max(floor ? .5 : now.id === 'tower' ? Math.min(.16, h.el + Math.max(Math.abs(goal.az - h.az), (goal.d / h.d - 1) * 2) * .9) : -1, Math.asin(clamp((1.7 - goal.y) / goal.d, -1, 1))), 1.45);
  }
  glide();
}
function zoom(k) {
  if (room) room.goal.f = clamp(room.goal.f * k, 34, 82);
  else { const d = home().d; goal.d = clamp(goal.d * k, d * .4, d * 1.35); turn(0, 0); }
  glide();
}
canvas.addEventListener('pointerdown', e => {
  if (e.button || (busy && !room)) return;
  touch.set(e.pointerId, e); canvas.setPointerCapture(e.pointerId); spread = 0;
  grab = touch.size === 1 ? { x: e.clientX, y: e.clientY, moved: false } : grab && { ...grab, moved: true };
});
canvas.addEventListener('pointermove', e => {
  if (!grab || !touch.has(e.pointerId)) { if (e.pointerType === 'mouse') setHover(level(e)); return; }
  const was = touch.get(e.pointerId); touch.set(e.pointerId, e);
  if (touch.size > 1) { const [a, b] = [...touch.values()], s = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (spread) zoom(spread / s); spread = s; return; }
  if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return;
  if (!grab.moved) { grab.moved = true; setHover(0); canvas.classList.add('drag'); }
  const k = room ? room.f * RAD / canvas.clientHeight : .005; turn((e.clientX - was.clientX) * k, (e.clientY - was.clientY) * k);
});
const drop = e => { touch.delete(e.pointerId); if (touch.size) return; const tap = grab && !grab.moved && e.type === 'pointerup'; grab = null; canvas.classList.remove('drag'); const n = tap && level(e); if (n) go('tower', n); };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
canvas.addEventListener('pointerleave', () => setHover(0));
canvas.addEventListener('wheel', e => { e.preventDefault(); if (!busy || room) { setHover(0); zoom(Math.exp(clamp(e.deltaY, -60, 60) * (e.ctrlKey ? .01 : .0022))); } }, { passive: false });
canvas.addEventListener('keydown', e => {
  if (busy && !room) return;
  const d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key], z = { '+': .88, '=': .88, '-': 1.14 }[e.key];
  if (d) turn(room ? d[0] : -d[0], d[1]); else if (z) zoom(z); else return;
  e.preventDefault();
});
addEventListener('resize', () => { if (!gl) return; fit(); if (!busy && !room) { const h = home(); Object.assign(cam, { d: h.d, f: h.f, sx: h.sx, sy: h.sy }); goal = { ...cam }; } draw(); });

// ---------- interface state ----------
const current = (b, on) => on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
let pointed = null;                      // tab under the mouse: the pill visits it, then goes home to the current one
function placePill() {
  const lit = $('#lit'), all = lit.getBoundingClientRect(), tabs = [...$('#tabs').querySelectorAll('button')];
  const tab = lit.children[tabs.indexOf(pointed || tabs.find(b => b.hasAttribute('aria-current')))].getBoundingClientRect();
  lit.style.clipPath = `inset(var(--press) calc(${all.right - tab.right}px + var(--press)) var(--press) calc(${tab.left - all.left}px + var(--press)) round 99px)`;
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
function setHover(n) {
  if (n === hover) return;
  hover = n; model.halo.visible = !!n; model.halo.material.opacity = .36 - .24 * light.dark; if (n) model.halo.position.y = floorY(n);
  $('#card').classList.toggle('on', !!n); canvas.classList.toggle('hot', !!n);
  if (n) $('#card strong').textContent = 'Level ' + n;
  if (better.paint()) overlay(); else draw();
}
function showFloor() {
  $('#floor').hidden = !floor;
  if (!floor) return;
  $('#floor h2').textContent = 'Level ' + floor;
  $('#up').disabled = floor === FLOORS; $('#down').disabled = floor === 1;
  $('#flatA').setAttribute('aria-pressed', side > 0); $('#flatB').setAttribute('aria-pressed', side < 0);
}
for (const [id, s] of Object.entries(SCENES)) s.id = id;
$('#tabs').append(...Object.values(SCENES).map(s => { const b = el('button', { textContent: s.label, onclick: () => go(s.id) }); b.dataset.id = s.id; return b; }),
  el('div', { id: 'lit', ariaHidden: 'true' }, ...Object.values(SCENES).map(s => el('span', { textContent: s.label }))));
$('#tabs').addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest('button'); if (b && b !== pointed) { pointed = b; placePill(); } });
$('#tabs').addEventListener('pointerleave', () => { if (pointed) { pointed = null; placePill(); } });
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
$('#up').onclick = () => go('tower', floor + 1); $('#down').onclick = () => go('tower', floor - 1);
$('#flatA').onclick = () => go('tower', floor, 1); $('#flatB').onclick = () => go('tower', floor, -1);
$('#back').onclick = () => go('tower');
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog[open]')) return;
  if (!$('#levelList').hidden) { closeLevels(); $('#levelBtn').focus(); } else if (floor) go('tower');
});

// ---------- time of day ----------
$('#time input').oninput = e => {
  const n = +e.target.value, m = 17 * 60 + 15 + Math.round(n * 2.25), text = `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} PM`;
  e.target.style.setProperty('--p', n + '%'); e.target.setAttribute('aria-valuetext', text); $('#time output').textContent = text;
  if (gl) { light.set(n / 100); draw(); }
};

// ---------- dialogs ----------
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('pointerdown', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
}
for (const b of document.querySelectorAll('[data-enquire]')) b.onclick = () => {
  const home = floor ? `Level ${floor}, flat ${side > 0 ? 'A' : 'B'}` : '', topic = opened ? opened.name + (home && `, ${home}`) : home || now.where, links = [];
  if (CONTACT.whatsapp) links.push(el('a', { className: 'pill', textContent: 'Message on WhatsApp', target: '_blank', rel: 'noopener', href: `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Hello, I would like to book a viewing at Emerald (${topic}).`)}` }));
  if (CONTACT.phone) links.push(el('a', { className: 'pill', textContent: 'Call the sales team', href: 'tel:' + CONTACT.phone }));
  $('#enquire p').textContent = links.length ? `You were looking at: ${topic}.` : 'The sales contact will be added here before launch.';
  $('#enquire .row').replaceChildren(...links);
  $('#enquire').showModal();
};

// ---------- start ----------
mark('tower', 0); mountSpots();
await new Promise(r => setTimeout(r, 30));   // let the page appear before the heavy work
try {
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
  light = buildLight(scene, r); model = buildModel(scene); flat = buildFlat(); scene.add(flat.group); light.lamp = model.lamp; light.set(0);
  gl = r; better = refiner(r, scene, camera, light, model.halo, PHONE ? 24 : 56); await better.warm();
} catch (e) { console.warn(e); gl = null; }
document.body.classList.remove('loading');
if (!gl) { document.body.classList.add('no3d'); $('#load').textContent = 'This device cannot show the 3D tour. You can still book a viewing.'; }
else {
  canvas.addEventListener('webglcontextrestored', () => { light.set(light.dark); draw(); });
  flat.group.visible = false; settle(); fit();
  const mine = ++run, end = home(), start = { ...end, az: end.az + .75, el: end.el + .3, d: end.d * 1.25 };
  if (await tween(2400, p => { const e = easeOut(p); for (const q of KEYS) cam[q] = lerp(start[q], end[q], e); draw(); }, mine)) { goal = { ...cam }; setBusy(false); draw(); }
}
window.ready = true; window.refined = () => better?.done;                     // read by the tests
