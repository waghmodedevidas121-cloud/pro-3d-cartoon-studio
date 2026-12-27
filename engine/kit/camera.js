// Multi-Cut Cinematic Camera Director with Non-Linear Easing Curves, PCHIP Continuous Camera,
// Trauma² Shake, Dutch Roll, and Dolly Zoom
import { THREE, V, clamp, mix, ease } from './toon.js';

function smoothNoise(x) {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  const h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  return mix(h(i), h(i + 1), u);
}

export function applyCurve(x, curve = 'smooth') {
  const u = clamp(x);
  if (curve === 'expoOut') return u >= 1 ? 1 : 1 - Math.pow(2, -8 * u);
  if (curve === 'whip') { const w = clamp((u - 0.18) / 0.50); return w < 0.5 ? 8 * w * w * w * w : 1 - Math.pow(-2 * w + 2, 4) / 2; }
  if (curve === 'cubicOut') return 1 - Math.pow(1 - u, 3);
  if (curve === 'cubicInOut') return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  if (curve === 'spring') {
    const c = 1 - Math.exp(-6.5 * u) * Math.cos(u * Math.PI * 2.5);
    return clamp(c, 0, 1.06);
  }
  return ease(u);
}

export function makeDirector(cuts = [], shakes = [], aspect = 16 / 9, pchipCam = null) {
  const cam = new THREE.PerspectiveCamera(28, aspect, 0.1, 220);
  const list = [...cuts].sort((a, b) => a.at - b.at);

  function apply(t) {
    let pos, look, fov, rollBase = 0;

    if (pchipCam && typeof pchipCam.eval === 'function') {
      const st = pchipCam.eval(t);
      if (Array.isArray(st)) {
        pos = V(st[0], st[1], st[2]);
        look = V(st[3], st[4], st[5]);
        fov = pchipCam.fovDeg || 33;
        rollBase = 0;
      } else {
        pos = V(st.pos[0], st.pos[1], st.pos[2]);
        look = V(st.target[0], st.target[1], st.target[2]);
        fov = st.fov || pchipCam.fovDeg || 33;
        rollBase = st.roll || 0;
      }
    } else {
      let cur = list[0] || { at: 0, for: 10, pos: [0, 1.3, 4.6], look: [0, 0.9, 0], fov: 28 };
      for (const c of list) {
        if (t >= c.at) cur = c;
      }
      const rawU = clamp((t - cur.at) / Math.max(0.01, cur.for || 2.0));
      const u = applyCurve(rawU, cur.curve || 'smooth');
      const pEnd = cur.posTo || cur.toPos;
      const lEnd = cur.lookTo || cur.toLook;
      const p0 = V(...cur.pos), p1 = pEnd ? V(...pEnd) : p0;
      const l0 = V(...cur.look), l1 = lEnd ? V(...lEnd) : l0;
      pos = p0.clone().lerp(p1, u);
      look = l0.clone().lerp(l1, u);

      fov = mix(cur.fov || 28, cur.fovTo || cur.fov || 28, u);
      if (cur.dollyZoom) {
        const d0 = p0.distanceTo(l0), d1 = pos.distanceTo(look);
        const halfH = Math.tan(THREE.MathUtils.degToRad((cur.fov || 28) * 0.5)) * d0;
        fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfH / Math.max(0.4, d1)));
      }
      rollBase = mix(cur.roll || 0, cur.rollTo ?? cur.roll ?? 0, u);
    }

    let trauma = 0;
    for (const s of shakes) {
      const dt = t - s.at;
      const dur = s.for || 1.2;
      if (dt >= 0 && dt < dur) {
        const base = s.amount ?? (s.amp ? Math.min(1.0, s.amp * 10.0) : 0.5);
        const decay = s.decay ?? (base / Math.max(0.08, dur));
        trauma = Math.min(1, trauma + Math.max(0, base - dt * decay));
      }
    }
    const sh = trauma * trauma;
    const rollDeg = rollBase + sh * 3.8 * smoothNoise(t * 28 + 11);

    cam.fov = clamp(fov, 16, 75);
    cam.position.set(
      pos.x + sh * 0.14 * smoothNoise(t * 32),
      pos.y + sh * 0.12 * smoothNoise(t * 32 + 5),
      pos.z
    );
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    if (Math.abs(rollDeg) > 0.001) {
      cam.rotateZ(THREE.MathUtils.degToRad(rollDeg));
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    return cam;
  }

  apply(0);
  return { cam, apply };
}
