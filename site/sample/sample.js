// The real render, pushed into 3D by a depth grid. From the start position it looks the same as the render, cropped 3%.
import * as THREE from 'three';
const $ = s => document.querySelector(s), canvas = $('#view'), clamp = THREE.MathUtils.clamp;
const GW = 513, GH = 289, ASPECT = 16 / 9, TAN = Math.tan(20 * Math.PI / 180), NEAR = 1.03;
const PIVOT = new THREE.Vector3(-.17, -.1, -3.05);   // middle of the tower
const small = matchMedia('(max-width: 820px), (pointer: coarse)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// shortcut: one picture has no back side, so the turn stops here; a full circle needs the studio's 3D scene
const MAX = { az: .14, up: .07, down: .03 };

const mat = (a, b, front) => new THREE.ShaderMaterial({
  uniforms: { a: { value: a }, b: { value: b }, k: { value: 0 }, front: { value: front } }, transparent: true,
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D a, b; uniform float k; uniform bool front; varying vec2 u; void main(){ vec4 c = mix(texture2D(a, u), texture2D(b, u), k); if (u.y > 1. && front) discard; if (c.a < .01) discard; gl_FragColor = c; }',
});

// every grid point sits on its own ray from the camera, at the distance the depth grid gives
// `pad` adds wide steps past the picture, where the texture mirrors, so turning never shows its end
function shell(w, h, pad, far) {
  const cols = w + pad * 2, rows = h + pad * 2, p = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2), ix = [];
  const step = (i, n) => { const c = clamp(i - pad, 0, n - 1); return [(c + (i - pad - c) * 6) / (n - 1), c]; };
  for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
    const [u, gx] = step(x, w), [t, gy] = step(y, h), v = 1 - t, z = far(gx, gy);
    p.set([(u * 2 - 1) * TAN * ASPECT * z, (v * 2 - 1) * TAN * z, -z], i * 3); uv.set([u, v], i * 2);
    if (x < cols - 1 && y < rows - 1) ix.push(i, i + cols, i + 1, i + 1, i + cols, i + cols + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  return g;
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const tex = n => new THREE.TextureLoader().loadAsync(n).then(t => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; });
  const m = small ? '-m' : '', s = small ? 2 : 1;
  const [d, fd, fn, bd, bn] = await Promise.all([
    fetch('depth.bin').then(r => { if (!r.ok) throw Error('depth ' + r.status); return r.arrayBuffer(); }).then(b => new Uint16Array(b)),
    tex(`front-day${m}.webp`), tex(`front-night${m}.webp`), tex('back-day.webp'), tex('back-night.webp')]);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .05, 100);
  const back = mat(bd, bn), front = mat(fd, fn, true);
  const sky = new THREE.Mesh(shell(9, 9, 1, () => 14), back);
  scene.add(sky, new THREE.Mesh(shell((GW - 1) / s + 1, (GH - 1) / s + 1, 12, (x, y) => 1 / (d[(y * GW + x) * s] / 65535 * .62 + .08)), front));
  sky.renderOrder = -1;

  const goal = { az: 0, el: 0, zoom: 1 }, cam = { az: calm ? 0 : -.14, el: calm ? 0 : .07, zoom: calm ? 1 : 1.25 };
  let raf = 0, last = 0;
  const off = new THREE.Vector3(), turn = new THREE.Euler(0, 0, 0, 'YXZ');
  function draw(t) {
    raf = 0; const dt = Math.min((t - last) / 1000 || .016, .05); last = t; let moving = false;
    for (const k in cam) { cam[k] = calm ? goal[k] : THREE.MathUtils.damp(cam[k], goal[k], 5, dt); if (Math.abs(cam[k] - goal[k]) > 1e-4) moving = true; else cam[k] = goal[k]; }
    turn.set(-cam.el, cam.az, 0); off.copy(PIVOT).negate().applyEuler(turn);
    camera.position.copy(PIVOT).add(off); camera.rotation.copy(turn);
    const a = innerWidth / innerHeight;
    // crop a little, so turning never shows the end of the picture
    camera.fov = 2 * Math.atan(TAN * Math.min(1, ASPECT / a) / NEAR / cam.zoom) * 180 / Math.PI; camera.aspect = a; camera.updateProjectionMatrix();
    // the tower stands left of the picture's middle: keep it centred on narrow screens
    const shift = clamp((1.5 - a) / 1.5, 0, 1) * -.085 * ASPECT / a * cam.zoom * NEAR;
    camera.setViewOffset(innerWidth, innerHeight, shift * innerWidth, 0, innerWidth, innerHeight);
    renderer.render(scene, camera); if (moving) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  const move = (x, y) => { goal.az = clamp(goal.az + x, -MAX.az, MAX.az); goal.el = clamp(goal.el + y, -MAX.down, MAX.up); wake(); };
  const zoom = k => { goal.zoom = clamp(goal.zoom * k, 1, 2.6); wake(); };
  const fit = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); wake(); };
  addEventListener('resize', fit);

  const on = new Map(); let gap = 0;
  const span = () => { const [p, q] = [...on.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); on.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (on.size === 2) gap = span(); });
  canvas.addEventListener('pointermove', e => {
    const p = on.get(e.pointerId); if (!p) return;
    if (on.size === 1) move((p.x - e.clientX) * .0011, (e.clientY - p.y) * .0009);
    p.x = e.clientX; p.y = e.clientY;
    if (on.size === 2) { const s = span(); if (gap) zoom(s / gap); gap = s; }
  });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => on.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015)); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, .025], ArrowDown: [0, -.025] }[e.key];
    if (k) { e.preventDefault(); move(...k); } else if (e.key === '+' || e.key === '=') zoom(1.2); else if (e.key === '-') zoom(1 / 1.2);
  });
  $('input').addEventListener('input', e => { back.uniforms.k.value = front.uniforms.k.value = e.target.value / 100; wake(); });
  fit(); $('#msg').remove();
  window.ready = true; window.stats = renderer.info.render;
  window.pose = (az, el, z = 1) => { Object.assign(goal, { az, el, zoom: z }); Object.assign(cam, goal); wake(); };   // used by the screenshots
}
start().catch(e => { console.error(e); $('#msg').textContent = 'The 3D view could not load on this device.'; });
