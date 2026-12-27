// The cartoon look: two-tone shading, ink outlines, and the basic shapes everything is built from.
import * as THREE from 'three';
export { THREE };

export const INK = '#1d1530';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---- two-tone shading: one light tone, one shadow tone, with a crisp edge between them ----
const makeRamp = edge => {
  const N = 256, d = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { const v = 255 * ease((i / (N - 1) - edge) / 0.012); d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};
const ramp = makeRamp(0.555), faceRamp = makeRamp(0.45);
export const toon = (color, more = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...more });
// Skin keeps more of its own colour in the shadow, and the head gets a gentler shadow so the face is always easy to read.
export const skinTone = (color, head = false) => { const c = new THREE.Color(color), w = new THREE.Color(0.34, 0.25, 0.25); return new THREE.MeshToonMaterial({ color: c.clone().multiply(new THREE.Color(1 - w.r, 1 - w.g, 1 - w.b)), emissive: c.clone().multiply(w), gradientMap: head ? faceRamp : ramp }); };
export const flat = (color, more = {}) => new THREE.MeshBasicMaterial({ color, ...more });

// ---- ink outlines: a slightly bigger, inside-out copy of the shape, drawn in ink ----
export const screen = { res: { value: new THREE.Vector2(1080, 1920) } };
export const inkMaterial = (width = 3, color = INK) => new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { uRes: screen.res, uW: { value: width }, uInk: { value: new THREE.Color(color) } },
  vertexShader: `uniform vec2 uRes; uniform float uW;
    void main(){
      mat4 m = modelViewMatrix;
      #ifdef USE_INSTANCING
        m = modelViewMatrix * instanceMatrix;
      #endif
      vec4 mv = m * vec4(position, 1.0); vec3 n = normalize(mat3(m) * normal); vec4 p = projectionMatrix * mv;
      float px = uW * min(uRes.x, uRes.y) / 1080.0 * clamp(5.5 / max(0.1, -mv.z), 0.4, 1.35);
      p.xy += n.xy * px * 2.0 / uRes * p.w; p.z += 0.0004 * p.w; gl_Position = p;
    }`,
  fragmentShader: `uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.0);
    #include <colorspace_fragment>
  }`,
});
export function ink(mesh, width = 3, color = INK) {
  const o = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, inkMaterial(width, color), mesh.count) : new THREE.Mesh(mesh.geometry, inkMaterial(width, color));
  if (mesh.isInstancedMesh) o.instanceMatrix = mesh.instanceMatrix;
  o.frustumCulled = false; o.userData.ink = true; mesh.add(o); return mesh;
}
export function solid(geometry, material, { width = 3, shadow = true } = {}) {
  const m = new THREE.Mesh(geometry, typeof material === 'string' ? toon(material) : material);
  m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; if (width) ink(m, width); return m;
}

// ---- shapes ----
// A closed skin around a grid of points. fn(angle, v) gives a point; angle 0 is the front (+z), v goes from bottom to top.
export function skin(nu, nv, fn) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const p = fn(i / nu * Math.PI * 2, j / nv); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu; idx.push(a, b, b + nu, a, b + nu, a + nu); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // the ends close to a single point, so point their normals straight out
  const n = g.attributes.normal, P = g.attributes.position, mid = V(), tmp = V();
  for (const j of [0, nv]) {
    mid.set(0, 0, 0); for (let i = 0; i < nu; i++) mid.add(tmp.fromBufferAttribute(P, j * nu + i)); mid.divideScalar(nu);
    let tight = true; for (let i = 0; i < nu; i++) if (tmp.fromBufferAttribute(P, j * nu + i).distanceTo(mid) > 1e-4) { tight = false; break; }
    if (tight) for (let i = 0; i < nu; i++) n.setXYZ(j * nu + i, 0, j ? 1 : -1, 0);
  }
  return g;
}
const spow = (x, e) => Math.sign(x) * Math.abs(x) ** e;
// A soft block: round = 2 is a ball, bigger numbers get boxier.
export const blob = (rx, ry, rz, round = 2, nu = 32, nv = 20) => skin(nu, nv, (a, v) => {
  const f = (v - 0.5) * Math.PI, x = Math.sin(a) * Math.cos(f), y = Math.sin(f), z = Math.cos(a) * Math.cos(f);
  const r = (Math.abs(x) ** round + Math.abs(y) ** round + Math.abs(z) ** round) ** (-1 / round); return V(x * r * rx, y * r * ry, z * r * rz);
});

// Points along a limb with one soft bend (shoulder, elbow, hand). s0..s1 takes only a part of it, for sleeves.
export function bend(a, b, c, n, soft = 0.45, s0 = 0, s1 = 1) {
  const la = a.distanceTo(b), lb = b.distanceTo(c), d = Math.min(la, lb) * soft;
  const p1 = b.clone().lerp(a, d / Math.max(la, 1e-5)), p2 = b.clone().lerp(c, d / Math.max(lb, 1e-5)), lq = (p1.distanceTo(p2) + 2 * d) / 2, L = la - d + lq + lb - d, out = [];
  for (let i = 0; i < n; i++) {
    const s = mix(s0, s1, i / (n - 1)) * L;
    if (s <= la - d) out.push(a.clone().lerp(p1, s / Math.max(la - d, 1e-5)));
    else if (s <= la - d + lq) { const k = (s - la + d) / lq, q = (1 - k) ** 2, w = 2 * k * (1 - k), e = k * k; out.push(V(p1.x * q + b.x * w + p2.x * e, p1.y * q + b.y * w + p2.y * e, p1.z * q + b.z * w + p2.z * e)); }
    else out.push(p2.clone().lerp(c, (s - la + d - lq) / Math.max(lb - d, 1e-5)));
  }
  return out;
}

// A bendy tube with closed ends. Call update(points, radius) every frame; radius(s) goes from 0 (start) to 1 (end).
const CAP = 5;
export class Tube {
  constructor(material, { rings = 20, seg = 14, width = 3, flatEnd = false, shadow = true } = {}) {
    this.rings = rings; this.seg = seg; this.flatEnd = flatEnd; const rows = rings + CAP * 2, idx = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rows * seg * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(rows * seg * 3), 3));
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, b, b + seg, a, b + seg, a + seg); }
    g.setIndex(idx); this.geometry = g; this.mesh = solid(g, material, { width, shadow });
  }
  update(pts, radius, squash = 1) {
    const { rings, seg } = this, P = this.geometry.attributes.position, N = this.geometry.attributes.normal, n = V(), t = V(), side = V(), up = V();
    let row = 0; const put = (c, r, tan, lean) => {
      for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), dx = side.x * ca + up.x * sa, dy = side.y * ca + up.y * sa, dz = side.z * ca + up.z * sa, k = row * seg + i, q = Math.sqrt(Math.max(0, 1 - lean * lean));
        P.setXYZ(k, c.x + dx * r, c.y + dy * r, c.z + dz * r); N.setXYZ(k, dx * q + tan.x * lean, dy * q + tan.y * lean, dz * q + tan.z * lean); } row++; };
    t.subVectors(pts[1], pts[0]).normalize(); n.set(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0); side.crossVectors(n, t).normalize(); up.crossVectors(t, side);
    const r0 = radius(0), r1 = radius(1), c = V();
    for (let k = 0; k < CAP; k++) { const a = (1 - k / CAP) * Math.PI / 2; put(c.copy(pts[0]).addScaledVector(t, -Math.sin(a) * r0 * squash), r0 * Math.cos(a), t, -Math.sin(a)); }
    for (let j = 0; j < rings; j++) {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(rings - 1, j + 1)]; t.subVectors(b, a).normalize();
      side.addScaledVector(t, -side.dot(t)).normalize(); up.crossVectors(t, side); put(pts[j], radius(j / (rings - 1)), t, 0);
    }
    for (let k = 1; k <= CAP; k++) { const a = k / CAP * Math.PI / 2; if (this.flatEnd) put(c.copy(pts[rings - 1]).addScaledVector(t, -0.012 * Math.sin(a)), r1 * (1 - k / CAP), t, 1); else put(c.copy(pts[rings - 1]).addScaledVector(t, Math.sin(a) * r1 * squash), r1 * Math.cos(a), t, Math.sin(a)); }
    P.needsUpdate = N.needsUpdate = true;
  }
}
export const tube = (points, radius, material, opts = {}) => { const t = new Tube(material, { rings: points.length, ...opts }); t.update(points, typeof radius === 'function' ? radius : () => radius); return t.mesh; };

// Two-bone bend: where the elbow or knee goes so the limb reaches its target.
export function joint(a, c, la, lb, pole) {
  const d = c.clone().sub(a); let L = d.length(); const max = (la + lb) * 0.999; if (L > max) { c = a.clone().addScaledVector(d, max / L); L = max; } L = Math.max(L, Math.abs(la - lb) + 1e-3); d.normalize();
  const x = (la * la - lb * lb + L * L) / (2 * L), h = Math.sqrt(Math.max(0, la * la - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return { elbow: a.clone().addScaledVector(d, x).addScaledVector(p, h), end: c };
}
export const FONT = '"Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", Arial, sans-serif';
