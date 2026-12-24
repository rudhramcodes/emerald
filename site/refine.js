// When the view rests, the same frame is drawn many times with the light coming from a new part of the sky each time, and averaged.
// That gives soft shadows, shade in the corners and clean edges without extra work while things move.
import * as T from './vendor/three.js';

// The hovered floor's glow is laid over the finished picture, so hovering never throws that picture away.
export function refiner(gl, scene, camera, light, glow, samples) {
  gl.setClearColor(0, 0);
  const opt = { type: T.HalfFloatType, generateMipmaps: false }, moving = new T.WebGLRenderTarget(1, 1, { ...opt, samples: 4 }), frame = new T.WebGLRenderTarget(1, 1, opt), sum = new T.WebGLRenderTarget(1, 1, { ...opt, depthBuffer: false });
  const quad = (tex, body, extra) => { const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: tex }, over: { value: frame.texture }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D map,over;uniform float k;void main(){gl_FragColor=vec4(texture2D(map,u).rgb*k,1.);${body}}`, ...extra })); m.frustumCulled = false; s.add(m); return { s, k: m.material.uniforms.k }; };
  const add = quad(frame.texture, '', { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false });
  const finish = `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;`;
  const plain = quad(moving.texture, finish), show = quad(sum.texture, 'vec4 g=texture2D(over,u);gl_FragColor.rgb=gl_FragColor.rgb*(1.-g.a)+g.rgb;' + finish);
  add.k.value = 1 / samples;
  const size = new T.Vector2(), halton = (i, b) => { let r = 0, f = 1; for (i++; i; i = Math.floor(i / b)) r += (f /= b) * (i % b); return r; };
  let n = 0, wait = 0, raf = 0, dirty = false;
  // The view while things move. It takes the same road to the screen as the finished picture, so glass and lights look the same in both.
  function live() {
    gl.getDrawingBufferSize(size); for (const t of [moving, frame, sum]) t.setSize(size.x, size.y);
    gl.setRenderTarget(moving); gl.render(scene, camera); gl.setRenderTarget(null); gl.render(plain.s, camera);
  }
  function paint() {                     // false while there is no finished picture yet
    if (n < 8) return false;
    gl.autoClear = false; gl.setRenderTarget(frame); gl.clear(true, false, false); if (glow.visible) gl.render(glow, camera);   // the frame's depth stays, so trees still cover the glow
    gl.setRenderTarget(null); gl.autoClear = true; show.k.value = samples / n; gl.render(show.s, camera); return true;
  }
  function step() {
    raf = 0; if (gl.getContext().isContextLost()) return;
    if (!n) { gl.setRenderTarget(sum); gl.clear(); }
    if (n >= 8) { light.sample(n - 8); dirty = true; }   // the first few keep the moving light, so nothing jumps
    camera.updateProjectionMatrix(); const e = camera.projectionMatrix.elements; e[8] += (halton(n, 2) * 2 - 1) / size.x; e[9] += (halton(n, 3) * 2 - 1) / size.y;
    const on = glow.visible; glow.visible = false; gl.setRenderTarget(frame); gl.render(scene, camera); glow.visible = on; camera.updateProjectionMatrix();
    gl.autoClear = false; gl.setRenderTarget(sum); gl.render(add.s, camera); gl.setRenderTarget(null); gl.autoClear = true; n++;
    paint();
    if (n < samples) raf = requestAnimationFrame(step);
  }
  return {
    paint, live,
    async warm() { gl.setRenderTarget(moving); const ready = gl.compileAsync(scene, camera); gl.setRenderTarget(null); await ready; },
    get done() { return n >= samples; },
    stop() { clearTimeout(wait); cancelAnimationFrame(raf); n = raf = 0; if (dirty) { dirty = false; light.sample(-1); } },
    later() { wait = setTimeout(step, 120); },
  };
}
