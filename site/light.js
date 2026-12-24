// Sky, sun and the time of day.
import * as T from './vendor/three.js';
import { M, PHONE } from './kit.js';

const KEYS = [                           // afternoon, sunset, night
  { t: 0, sun: '#ffeacb', si: 3.5, dir: [-.42, .6, .74], top: '#4a86c6', low: '#cfe2f0', hs: '#c4dcf8', hg: '#a99a82', hi: 1.5, env: .42, lamp: .16, glow: .75, pt: 0, cloud: .75, shop: .95 },
  { t: .5, sun: '#ff9a55', si: 2.9, dir: [-.86, .24, .56], top: '#41609f', low: '#f6b98a', hs: '#b9b7dc', hg: '#a98468', hi: 1.15, env: .42, lamp: .75, glow: 1.15, pt: .5, cloud: .6, shop: 1.05 },
  { t: 1, sun: '#9db4ea', si: .5, dir: [-.4, .75, .55], top: '#0b1430', low: '#2b3c60', hs: '#5b74a8', hg: '#3a383c', hi: 1.2, env: .6, lamp: 1.15, glow: 1.6, pt: 1, cloud: .12, shop: 1.15 },
];
export function buildLight(scene, renderer) {
  const sun = new T.DirectionalLight('#fff', 3), dome = new T.DirectionalLight('#fff', 0), hemi = new T.HemisphereLight('#fff', '#888', 1);
  for (const [l, size, soft] of [[sun, PHONE ? 1024 : 2048, 1.5], [dome, 1024, 2.5]]) { l.castShadow = true; l.shadow.mapSize.setScalar(size); l.shadow.bias = -.0004; l.shadow.normalBias = .06; l.shadow.radius = soft; scene.add(l, l.target); }
  dome.shadow.autoUpdate = false; dome.shadow.normalBias = .12; scene.add(hemi);
  const U = { top: { value: new T.Color() }, low: { value: new T.Color() }, sunC: { value: new T.Color() }, dir: { value: new T.Vector3() }, stars: { value: 0 }, cloud: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(500, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 top,low,sunC,dir;uniform float stars,cloud;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i.xyx),h((i+vec2(1,0)).xyx),f.x),mix(h((i+vec2(0,1)).xyx),h((i+1.).xyx),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
      void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(low,top,pow(y,.6));float s=max(dot(d,dir),0.);c+=sunC*(pow(s,6.)*.12+pow(s,900.)*2.);
      vec2 q=d.xz/(y+.16)*1.15;q+=.35*vec2(fbm(q*.8+3.),fbm(q*.8+9.));float k=fbm(q+vec2(2.4,1.1)),e=fbm(q+dir.xz*.22+vec2(2.4,1.1));
      float m=smoothstep(.47,.74,k)*smoothstep(.02,.2,y)*cloud,lit=clamp(.62+(k-e)*2.4,.25,1.);
      c=mix(c,mix(low*.72,sunC*1.02+low*.22,lit),m);
      vec3 g=d*190.,o=floor(g);c+=stars*smoothstep(.3,.05,length(g-o-.5))*smoothstep(.985,1.,h(o))*y;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  scene.fog = new T.Fog('#fff', 130, 460);
  const pts = Array.from({ length: 4 }, () => { const p = new T.PointLight('#ffe4c4', 0, 11, 1.6); scene.add(p); return p; });
  const a = new T.Color(), b = new T.Color(), mix = (c, x, y, f) => c.copy(a.set(x).lerp(b.set(y), f)), num = (x, y, f) => x + (y - x) * f;
  // what glass and metal reflect: the same sky over a street-coloured ground, taken again when the hour changes
  const pm = new T.PMREMGenerator(renderer), mirror = new T.Scene(), soil = new T.Mesh(new T.CircleGeometry(400, 24).rotateX(-Math.PI / 2).translate(0, -4, 0), new T.MeshBasicMaterial());
  mirror.add(sky.clone(), soil);
  let env = null, envAt = -1;
  const reflect = v => {
    if (Math.abs(v - envAt) < .06 && v !== 0 && v !== 1 || v === envAt) return;
    envAt = v; soil.material.color.copy(U.low.value).multiply(b.set('#8f8875')); const old = env; env = pm.fromScene(mirror, 0, .1, 900); scene.environment = M.glass.envMap = env.texture; old?.dispose();
  };
  const tint = new T.Color();            // the sky's own light
  let lampOn = 0, centre = new T.Vector3(0, 30, 0), reach = 62, base = 0;
  const aim = (l, d) => { l.target.position.copy(centre); l.position.copy(centre).addScaledVector(d, 150); const s = l.shadow.camera; s.left = s.bottom = -reach; s.right = s.top = reach; s.near = 20; s.far = 280; s.updateProjectionMatrix(); };
  const api = {
    pts, sun, lamp: null, dark: 0, open: 1,   // open: how much of the sky can get in (rooms with a ceiling: little)
    set(v) {
      const i = v < .5 ? 0 : 1, p = KEYS[i], q = KEYS[i + 1], f = (v - p.t) / .5;
      mix(sun.color, p.sun, q.sun, f); sun.intensity = num(p.si, q.si, f); mix(tint, p.hs, q.hs, f); mix(hemi.groundColor, p.hg, q.hg, f); hemi.intensity = num(p.hi, q.hi, f);
      mix(U.top.value, p.top, q.top, f); mix(U.low.value, p.low, q.low, f); U.sunC.value.copy(sun.color); U.stars.value = Math.max(0, v * 2 - 1); U.cloud.value = num(p.cloud, q.cloud, f); scene.fog.color.copy(U.low.value);
      U.dir.value.set(...p.dir.map((x, j) => num(x, q.dir[j], f))).normalize(); scene.environmentIntensity = num(p.env, q.env, f);
      const shut = api.open < 1; if (shut) { tint.lerp(b.set('#fff6ea'), .6); scene.environmentIntensity *= .4; } M.glass.opacity = shut ? .13 : .5;   // behind a ceiling: less sky, and clear panes
      if (base > 2) hemi.groundColor.lerp(b.set('#e9e4da'), .75);   // indoors the floor, not the soil, lights the ceiling
      api.dark = v; M.shop.color.setScalar(num(p.shop, q.shop, f)); M.glow.color.setScalar(base > 3 ? 1.15 : num(p.glow, q.glow, f)); api.lamp?.color.setScalar(num(p.lamp, q.lamp, f)); lampOn = num(p.pt, q.pt, f);
      for (const l of pts) l.intensity = l.userData.on ? base + 9 * lampOn : 0;
      reflect(v); api.frame(centre, reach);
    },
    frame(c, r) { centre = c; reach = r; api.sample(-1); },   // aim the shadow at what is on screen, so it stays sharp
    // One of many samples (see refine.js): the sky's light arrives from one direction at a time, with a shadow, and the sun wobbles by its own width. -1 = the plain view used while moving.
    sample(i) {
      const live = i >= 0, share = live ? api.open : 0; renderer.shadowMap.needsUpdate = true;
      hemi.color.copy(tint).multiplyScalar(live ? 1 - share : 1 - .3 * api.open); dome.color.copy(tint); dome.intensity = 2 * hemi.intensity * share; dome.shadow.needsUpdate = live;
      if (live) { let y = 0, k = 1, j = i + 1; while (j) { k /= 2; y += k * (j & 1); j >>= 1; } y = .04 + .96 * y; const r = Math.sqrt(1 - y * y), t = i * 2.39996; aim(dome, v1.set(r * Math.cos(t), y, r * Math.sin(t))); }
      sun.shadow.autoUpdate = !live || i % 4 === 0;
      if (sun.shadow.autoUpdate) { const t = i * 2.39996, w = live ? .012 * Math.sqrt((i % 32) / 32) : 0; aim(sun, v1.copy(U.dir.value).add(v2.set(Math.cos(t) * w, 0, Math.sin(t) * w)).normalize()); }
    },
    room(list, day = 3) { base = day; pts.forEach((l, i) => { l.userData.on = !!list[i]; if (list[i]) l.position.set(...list[i]); }); api.set(api.dark); },
  };
  const v1 = new T.Vector3(), v2 = new T.Vector3();
  api.set(0); return api;
}
