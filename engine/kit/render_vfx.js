// Real SOC-Render-Lab HDR Post-FX + 5-Shape GPU Particle VFX + Floor Rings + Ground Scars
// 100% deterministic (seeded PRNG + fixed-step reset/advance) so stills == video frames 1:1.

import { THREE, clamp, mix } from './toon.js';
const T = THREE;
const TAU = Math.PI * 2;

export function makeNoise(r = 256) {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lat = l => {
    const c = Float32Array.from({ length: l * l }, rnd);
    return (h, u) => {
      h *= l; u *= l;
      const d = Math.floor(h), f = Math.floor(u), p = h - d, x = u - f;
      const px = p * p * (3 - 2 * p), xx = x * x * (3 - 2 * x);
      const m = (g, k) => c[((k % l) + l) % l * l + ((g % l) + l) % l];
      return mix(mix(m(d, f), m(d + 1, f), px), mix(m(d, f + 1), m(d + 1, f + 1), px), xx);
    };
  };
  const n = [0, 1].map(() => [lat(5), lat(11), lat(23), lat(47)]);
  const w = [0.46, 0.28, 0.17, 0.09];
  const a = new Uint8Array(r * r * 4);
  for (let y = 0; y < r; y++) for (let x = 0; x < r; x++) {
    const h = (y * r + x) * 4;
    const u = n.map(f => f.reduce((acc, fn, m) => acc + fn(x / r, y / r) * w[m], 0));
    let d = 0;
    n[0].forEach((fn, p) => { d += (1 - Math.abs(2 * fn(x / r, y / r) - 1)) * w[p]; });
    a[h] = clamp((u[0] - 0.2) / 0.6) * 255;
    a[h + 1] = clamp((u[1] - 0.2) / 0.6) * 255;
    a[h + 2] = clamp(d) * 255;
    a[h + 3] = 255;
  }
  const tex = new T.DataTexture(a, r, r, T.RGBAFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const XI = `uniform sampler2D uDepth; uniform vec2 uRes, uClip;
float farOf(float d){ return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); }
float behindMe(){ return farOf(texture2D(uDepth, gl_FragCoord.xy / uRes).r); }`;

const FS_VS = 'varying vec2 uv0; void main(){ uv0 = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const passMat = (frag, uniforms) => new T.ShaderMaterial({
  depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms,
  vertexShader: FS_VS, fragmentShader: 'varying vec2 uv0;\n' + frag,
});

const F_LINES = `uniform sampler2D A; ${XI} uniform float ppm, lineK; uniform vec3 inkC;
float at(vec2 o){ return farOf(texture2D(uDepth, uv0 + o / uRes).r); }
void main(){
  vec4 c = texture2D(A, uv0); float d = at(vec2(0.0));
  if (d > 90.0 || lineK <= 0.0) { gl_FragColor = c; return; }
  float w = max(1.0, uRes.y / 1080.0);
  float l = at(vec2(-w, 0.0)), r = at(vec2(w, 0.0)), b = at(vec2(0.0, -w)), t = at(vec2(0.0, w));
  float dd = max(abs(1.0 / l + 1.0 / r - 2.0 / d), abs(1.0 / b + 1.0 / t - 2.0 / d)) * d;
  float e = smoothstep(0.006, 0.018, dd) * 0.68 * smoothstep(40.0, 120.0, ppm / d) * smoothstep(20.0, 9.0, d) * lineK;
  gl_FragColor = vec4(mix(c.rgb, inkC, e), c.a);
}`;

const F_BRIGHT = `uniform sampler2D A; uniform vec2 px;
vec3 at(vec2 q){ return min(max(texture2D(A, q).rgb - 1.0, 0.0), 12.0); }
void main(){ gl_FragColor = vec4((at(uv0 + px * vec2(-1.0)) + at(uv0 + px * vec2(1.0, -1.0)) + at(uv0 + px * vec2(-1.0, 1.0)) + at(uv0 + px)) * 0.25, 1.0); }`;

const F_DOWN = `uniform sampler2D A; uniform vec2 px;
void main(){
  vec3 c = texture2D(A, uv0).rgb * 0.25;
  c += (texture2D(A, uv0 - px).rgb + texture2D(A, uv0 + vec2(px.x, -px.y)).rgb + texture2D(A, uv0 + vec2(-px.x, px.y)).rgb + texture2D(A, uv0 + px).rgb) * 0.125;
  c += (texture2D(A, uv0 + vec2(-2.0 * px.x, 0.0)).rgb + texture2D(A, uv0 + vec2(2.0 * px.x, 0.0)).rgb + texture2D(A, uv0 + vec2(0.0, -2.0 * px.y)).rgb + texture2D(A, uv0 + vec2(0.0, 2.0 * px.y)).rgb) * 0.0625;
  gl_FragColor = vec4(c, 1.0);
}`;

const F_UP = `uniform sampler2D A, B; uniform vec2 px;
void main(){
  vec3 c = texture2D(A, uv0).rgb * 4.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    if (i != 0 || j != 0) c += texture2D(A, uv0 + vec2(float(i), float(j)) * px).rgb * ((i == 0 || j == 0) ? 2.0 : 1.0);
  gl_FragColor = vec4(texture2D(B, uv0).rgb + c / 16.0, 1.0);
}`;

const F_LAST = `uniform sampler2D A, G, M; uniform vec2 sz;
uniform float glow, still, flash, shade, chroma, fade, hasMask;
uniform vec3 flashC; uniform vec4 ring[3]; uniform float ringK[3];
vec3 toS(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec4 at(vec2 u){ vec4 q = texture2D(A, clamp(u, vec2(0.001), vec2(0.999))); float m = max(q.r, max(q.g, q.b)); if (m > 1.0) q.rgb = mix(q.rgb / m, vec3(1.0), 1.0 - exp(-(m - 1.0) * 0.34)); return q; }
void main(){
  vec2 uv = uv0, p = uv * sz;
  for (int i = 0; i < 3; i++) {
    if (ringK[i] <= 0.0001) continue;
    vec2 d = p - ring[i].xy; float l = length(d);
    float g = exp(-pow((l - ring[i].z) / max(ring[i].w, 1.0), 2.0));
    uv -= d / max(l, 1.0) * g * ringK[i] / sz;
  }
  vec4 q = at(uv); vec3 c = q.rgb;
  if (chroma > 0.0001) {
    vec2 o = (uv - 0.5) * chroma;
    c.r = at(uv + o).r; c.b = at(uv - o).b;
  }
  c = 1.0 - (1.0 - min(c, 1.0)) * exp(-texture2D(G, clamp(uv, vec2(0.001), vec2(0.999))).rgb * glow);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float mHero = hasMask > 0.5 ? texture2D(M, uv).r : 0.0;
  float stEff = still * (1.0 - mHero);
  if (stEff > 0.001) {
    c = mix(c, vec3(l) * vec3(0.56, 0.78, 1.08) + vec3(0.0, 0.008, 0.024), stEff * 0.92);
    l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  }
  c = max(mix(vec3(l), c, 1.12), 0.0);
  c += vec3(0.006, 0.004, 0.018) * (1.0 - smoothstep(0.0, 0.3, l));
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  vec2 v = uv0 - 0.5;
  c *= 1.0 - shade * smoothstep(0.28, 0.88, length(v) * 1.22);
  c = mix(c, flashC, clamp(flash, 0.0, 1.0));
  c *= 1.0 - clamp(fade, 0.0, 1.0);
  gl_FragColor = vec4(toS(clamp(c, 0.0, 1.0)), 1.0);
}`;

const F_EDGE = `uniform sampler2D A; uniform vec2 px; uniform float sharp;
float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
void main(){
  vec3 m = texture2D(A, uv0).rgb;
  vec3 a = texture2D(A, uv0 + vec2(-px.x, -px.y)).rgb, b = texture2D(A, uv0 + vec2(px.x, -px.y)).rgb;
  vec3 c = texture2D(A, uv0 + vec2(-px.x, px.y)).rgb, d = texture2D(A, uv0 + px).rgb;
  float lm = L(m), la = L(a), lb = L(b), lc = L(c), ld = L(d);
  float lo = min(lm, min(min(la, lb), min(lc, ld))), hi = max(lm, max(max(la, lb), max(lc, ld)));
  vec3 o = m;
  if (hi - lo > max(0.045, hi * 0.11)) {
    vec2 g = vec2(-((la + lb) - (lc + ld)), (la + lc) - (lb + ld));
    float k = max((la + lb + lc + ld) * 0.03125, 0.0078125);
    g = clamp(g / (min(abs(g.x), abs(g.y)) + k), -8.0, 8.0) * px;
    vec3 r1 = 0.5 * (texture2D(A, uv0 - g / 6.0).rgb + texture2D(A, uv0 + g / 6.0).rgb);
    vec3 r2 = r1 * 0.5 + 0.25 * (texture2D(A, uv0 - g * 0.5).rgb + texture2D(A, uv0 + g * 0.5).rgb);
    float l2 = L(r2); o = (l2 < lo || l2 > hi) ? r1 : r2;
  } else o = clamp(m + (m - (a + b + c + d) * 0.25) * sharp, 0.0, 1.0);
  gl_FragColor = vec4(o, 1.0);
}`;

const rampGLSL = `vec3 ramp(float c, float h){ vec3 a, b, d, e;
  if (c < 0.5) { a = vec3(0.01, 0.03, 0.42); b = vec3(0.02, 0.2, 1.15); d = vec3(0.16, 0.72, 1.7); e = vec3(1.5, 2.1, 2.5); }
  else if (c < 1.5) { a = vec3(0.3, 0.02, 0.005); b = vec3(1.2, 0.22, 0.02); d = vec3(1.7, 0.72, 0.12); e = vec3(2.4, 1.8, 0.9); }
  else if (c < 2.5) { a = vec3(0.02, 0.1, 0.16); b = vec3(0.05, 0.62, 0.85); d = vec3(0.4, 1.35, 1.5); e = vec3(1.7, 2.3, 2.3); }
  else if (c < 3.5) { a = vec3(0.3, 0.13, 0.0); b = vec3(1.1, 0.55, 0.05); d = vec3(1.7, 1.15, 0.3); e = vec3(2.4, 2.1, 1.3); }
  else if (c < 4.5) { a = vec3(0.09, 0.08, 0.2); b = vec3(0.2, 0.19, 0.4); d = vec3(0.4, 0.39, 0.66); e = vec3(0.5, 0.49, 0.78); }
  else if (c < 5.5) { a = vec3(0.2, 0.22, 0.4); b = vec3(0.8, 0.86, 1.1); d = vec3(1.5, 1.55, 1.7); e = vec3(2.4); }
  else { a = vec3(0.32, 0.24, 0.15); b = vec3(0.56, 0.45, 0.30); d = vec3(0.78, 0.67, 0.50); e = vec3(0.94, 0.86, 0.72); }
  h = clamp(h, 0.0, 1.0) * 3.0;
  return h < 1.0 ? mix(a, b, h) : h < 2.0 ? mix(b, d, h - 1.0) : mix(d, e, h - 2.0);
}`;

const FX_VS = `attribute vec4 a, b, v; varying vec2 q; varying vec4 vb; varying float vD, vS;
void main(){
  vec4 c = viewMatrix * vec4(a.xyz, 1.0);
  vec2 dir = (viewMatrix * vec4(v.xyz, 0.0)).xy; float l = length(dir);
  vec2 up = l > 0.001 ? dir / l : vec2(0.0, 1.0), si = vec2(up.y, -up.x); vec2 p = position.xy;
  if (b.x > 0.5 && b.x < 1.5) { float r = b.w * 6.2832; p = mat2(cos(r), -sin(r), sin(r), cos(r)) * p; up = vec2(0.0, 1.0); si = vec2(1.0, 0.0); }
  float st = mix(1.0, max(1.0, v.w), step(0.001, l));
  c.xy += (si * p.x + up * p.y * st) * a.w;
  if (b.x < 0.5) c.xy += up * a.w * 0.35;
  q = position.xy; vb = b; vD = -c.z; vS = a.w;
  gl_Position = projectionMatrix * c;
}`;

const FX_FS = `uniform sampler2D uNoise; varying vec2 q; varying vec4 vb; varying float vD, vS; ${XI} ${rampGLSL}
void main(){
  float age = fract(vb.y), col = floor(vb.y), k = vb.z, seed = vb.w;
  float soft = clamp((behindMe() - vD) / max(0.05, vS * (vb.x > 0.5 && vb.x < 1.5 ? 1.0 : 0.5)) + (vb.x > 0.5 && vb.x < 1.5 ? 0.06 : 0.25), 0.0, 1.0);
  if (soft <= 0.0) discard; vec4 o = vec4(0.0);
  if (vb.x < 0.5) {
    vec2 u = q * vec2(0.17, 0.13) + vec2(seed * 7.3, seed * 3.1 - age * 0.32);
    vec2 w = texture2D(uNoise, u * 0.7 + 0.31).rg - 0.5;
    float n = texture2D(uNoise, u + w * 0.16).r, n2 = texture2D(uNoise, u * 2.3 + w * 0.2 + vec2(0.0, -age * 0.3)).b;
    float r = length(vec2(q.x * (1.25 + 0.55 * q.y), q.y * 0.94));
    float d = 1.0 - r + (n - 0.5) * 1.25 + (n2 - 0.5) * 0.42 - age * age * 1.1 - 0.12;
    float s = smoothstep(0.0, 0.16, d), h = clamp(d * 1.05 * (1.12 - age * 0.75), 0.0, 1.0);
    float e = s * k * soft * smoothstep(1.0, 0.86, max(abs(q.x), abs(q.y)));
    o = vec4(ramp(col, h) * e * (0.75 + 0.9 * h), e * (0.32 + 0.35 * h));
  } else if (vb.x < 1.5) {
    float n = texture2D(uNoise, q * 0.16 + seed * 5.1 + age * 0.05).r, r = length(q), d = 1.0 - r + (n - 0.5) * 0.95 - age * 0.75;
    if (d < 0.0) discard;
    float lit = smoothstep(0.02, 0.1, dot(normalize(vec3(q + (n - 0.5) * 0.7, 0.55)), normalize(vec3(-0.35, 0.75, 0.5))) - 0.5);
    float s = smoothstep(0.0, 0.1, d) * k * soft;
    o = vec4(mix(ramp(col, 0.42), ramp(col, 0.9), lit) * s, s);
  } else if (vb.x < 2.5) {
    float s = smoothstep(1.0, 0.0, abs(q.x)) * smoothstep(1.0, 0.2, abs(q.y));
    s = pow(s, 1.6) * k * (1.0 - age * age);
    o = vec4(ramp(col, 0.65 + 0.35 * s) * s * 1.7, s * 0.4);
  } else if (vb.x < 3.5) {
    float r = length(q), s = pow(max(0.0, 1.0 - r), 2.4) * k * (1.0 - age);
    o = vec4(ramp(col, 0.42 + 0.4 * s) * s, 0.0);
  } else {
    float r = length(q), an = atan(q.y, q.x) + seed * 6.28;
    float sp = 0.42 + 0.58 * pow(abs(cos(an * 4.0 + sin(an * 3.0 + seed * 9.0))), 5.0) * (0.6 + 0.4 * sin(an * 5.0 + seed * 20.0));
    float g = mix(0.35, 1.05, sqrt(age)) * sp, d = g - r;
    float hole = smoothstep(0.0, 0.1, r - max(0.0, age * 1.3 - 0.35));
    float s = smoothstep(0.0, 0.05, d) * hole * (1.0 - age * age) * k;
    o = vec4(ramp(col, clamp(0.55 + d * 1.4, 0.0, 1.0)) * s * 1.25, s * 0.85);
  }
  if (o.a + o.r + o.g + o.b < 0.002) discard;
  gl_FragColor = o;
}`;

const FLOOR_VS = `varying vec2 q; varying float vD;
void main(){ q = vec2(position.x, -position.z); vec4 m = modelViewMatrix * vec4(position, 1.0); vD = -m.z; gl_Position = projectionMatrix * m; }`;

const RING_FS = `varying vec2 q; varying float vD; uniform float kind, k, col, prog, uT; uniform sampler2D uNoise; ${XI} ${rampGLSL}
void main(){
  if (behindMe() < vD - 0.12) discard;
  float l = length(q), a = atan(q.x, q.y); vec3 c = vec3(0.0); float al = 0.0;
  float n = texture2D(uNoise, vec2(a * 0.32, l * 0.5 - uT * 0.2)).r;
  if (kind < 0.5) {
    float w = 0.18 * (1.0 - prog * 0.55), e = l - (0.98 - w * 0.5) + (n - 0.5) * 0.09;
    float s = smoothstep(w, 0.0, abs(e)); s *= s;
    c = ramp(col, 0.4 + s * 0.6) * s * k; al = s * k * 0.48;
  } else if (kind < 1.5) {
    float edge = smoothstep(0.038, 0.0, abs(l - 0.94));
    float fill = step(l, 0.94) * smoothstep(prog + 0.02, prog - 0.02, l / 0.94);
    float stripes = 0.5 + 0.5 * step(0.5, fract(a * 1.9099 + uT * 0.65));
    c = ramp(col, 0.68) * (edge * 1.05 * stripes + fill * (0.24 + 0.22 * n)) * k;
    al = (edge * 0.55 + fill * 0.35) * k;
  } else {
    float ringA = smoothstep(0.02, 0.0, abs(l - 0.95)) + smoothstep(0.012, 0.0, abs(l - 0.7));
    float t60 = abs(fract(a * 9.5493 + 0.5) - 0.5) / 9.5493 * l, t12 = abs(fract(a * 1.90986 + 0.5) - 0.5) / 1.90986 * l;
    float tick = smoothstep(0.012, 0.004, t60) * step(0.86, l) * step(l, 0.95) + smoothstep(0.022, 0.012, t12) * step(0.76, l) * step(l, 0.95);
    float h1 = mod(a - prog * 6.2832 + 9.4248, 6.2832) - 3.1416, h2 = mod(a - prog * 0.5236 - 1.2 + 9.4248, 6.2832) - 3.1416;
    float hand = smoothstep(0.016, 0.008, abs(h1) * l) * step(l, 0.86) + smoothstep(0.024, 0.014, abs(h2) * l) * step(l, 0.52);
    float swept = step(l, 0.68) * 0.12, s = clamp(ringA + tick + hand, 0.0, 1.0);
    c = ramp(col, 0.72) * (s * 1.15 + swept) * k; al = s * k * 0.55;
  }
  if (al + c.g + c.r + c.b < 0.003) discard;
  gl_FragColor = vec4(c, al);
}`;

const SCAR_FS = `varying vec2 q; varying float vD; uniform float k, hot, col, soot, seed; uniform sampler2D uNoise; ${XI} ${rampGLSL}
float hs(float n){ return fract(sin(n * 78.233 + seed * 31.7) * 43758.5453); }
void main(){
  if (behindMe() < vD - 0.05) discard;
  float l = length(q), a = atan(q.y, q.x);
  float n = texture2D(uNoise, q * 0.21 + seed).r, m = texture2D(uNoise, q * 0.6 + seed * 1.7).g, crack = 0.0;
  for (int j = 0; j < 2; j++) {
    float c = j == 0 ? 7.0 : 13.0;
    float w = a + (texture2D(uNoise, vec2(l * 0.33 + seed, seed * 3.0 + float(j) * 0.37 + floor((a / 6.2832 + 0.5) * c) * 0.13)).r - 0.5) * (0.55 + 0.7 * l);
    float i = floor((w / 6.2832 + 0.5) * c);
    float d = abs(fract((w / 6.2832 + 0.5) * c) - 0.5) / c * 6.2832 * l;
    float from = j == 0 ? 0.0 : 0.3 * hs(i + 40.0) + 0.12;
    float len = (j == 0 ? 0.55 : 0.42) + 0.42 * hs(i + float(j) * 17.0);
    float t = (l - from) / (len - from);
    if (t > 0.0 && t < 1.0) crack = max(crack, smoothstep(0.03 * (1.0 - t) + 0.005, 0.006 * (1.0 - t), d));
  }
  float burn = soot * smoothstep(0.95, 0.15, l + (n - 0.5) * 0.7) * (0.55 + 0.45 * m);
  float al = max(crack * 0.88, burn * 0.68) * k;
  vec3 c = vec3(0.012, 0.009, 0.03) * al
         + ramp(col, 0.8) * crack * hot * smoothstep(0.92, 0.08, l) * k * 1.35
         + ramp(col, 0.45) * soot * hot * smoothstep(0.58, 0.72, m + 0.12 * (1.0 - l)) * smoothstep(0.75, 0.18, l) * 0.55;
  if (al + hot < 0.004) discard;
  gl_FragColor = vec4(c, al);
}`;

export const FX_KIND = { flame: 0, dust: 1, spark: 2, glow: 3, star: 4 };
export const FX_COL  = { blue: 0, fire: 1, time: 2, gold: 3, dust: 4, white: 5, sand: 6 };

export class SocPost {
  constructor(canvas, width, height) {
    this.W = width; this.H = height;
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
    r.autoClear = false; r.setPixelRatio(1); r.setSize(width, height, false);
    r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;

    this.noise = makeNoise(256);
    this.uDepth = { value: null };
    this.uRes   = { value: new T.Vector2(width, height) };
    this.uClip  = { value: new T.Vector2(0.1, 200) };
    this.uNoise = { value: this.noise };
    this.uT     = { value: 0 };

    const HDR = { type: T.HalfFloatType, colorSpace: T.LinearSRGBColorSpace, generateMipmaps: false };
    const mk = (w, h, extra = {}) => new T.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), { ...HDR, depthBuffer: false, ...extra });
    this.a = mk(width, height, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
    this.a.depthTexture = new T.DepthTexture(width, height, T.UnsignedIntType);
    this.b = mk(width, height);
    this.f = mk(width, height);
    this.maskRT = new T.WebGLRenderTarget(width, height, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true, generateMipmaps: false });
    this.mBlack = new T.MeshBasicMaterial({ color: 0x000000 });
    this.mWhite = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: true, depthFunc: T.LessEqualDepth, depthWrite: false });
    this.g = []; this.g2 = [];
    let p = width, q = height;
    for (let k = 0; k < 6; k++) { p = Math.max(2, p >> 1); q = Math.max(2, q >> 1); this.g.push(mk(p, q)); }
    this.g2 = this.g.slice(0, 5).map(rt => mk(rt.width, rt.height));
    this.uDepth.value = this.a.depthTexture;

    this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tg = new T.BufferGeometry();
    tg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.tri = new T.Mesh(tg, null); this.tri.frustumCulled = false;
    this.stage = new T.Scene(); this.stage.add(this.tri);

    this.mLines  = passMat(F_LINES, { uDepth: this.uDepth, uRes: this.uRes, uClip: this.uClip, A: { value: null }, lineK: { value: 0.65 }, ppm: { value: 1000 }, inkC: { value: new T.Vector3(0.011, 0.006, 0.024) } });
    this.mBright = passMat(F_BRIGHT, { A: { value: null }, px: { value: new T.Vector2() } });
    this.mDown   = passMat(F_DOWN,   { A: { value: null }, px: { value: new T.Vector2() } });
    this.mUp     = passMat(F_UP,     { A: { value: null }, B: { value: null }, px: { value: new T.Vector2() } });
    this.mLast   = passMat(F_LAST, {
      A: { value: null }, G: { value: null }, M: { value: this.maskRT.texture }, sz: { value: new T.Vector2(width, height) },
      glow: { value: 0.62 }, still: { value: 0 }, hasMask: { value: 0 }, flash: { value: 0 }, shade: { value: 0.36 }, chroma: { value: 0 }, fade: { value: 0 },
      flashC: { value: new T.Vector3(1, 1, 1) },
      ring: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] },
      ringK: { value: new Float32Array(3) },
    });
    this.fx = this.mLast.uniforms;
    this.mEdge = passMat(F_EDGE, { A: { value: null }, px: { value: new T.Vector2(1 / width, 1 / height) }, sharp: { value: 0.24 } });
  }

  blit(mat, target) { this.tri.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.stage, this.flat); }

  setWaves(camera, waves) {
    const K = this.H / 1080, tmp = new T.Vector3();
    for (let i = 0; i < 3; i++) {
      const w = waves[i];
      if (!w || w.dt < 0 || w.dt > (w.life || 0.65)) { this.fx.ringK.value[i] = 0; continue; }
      tmp.copy(w.pos).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * this.W, sy = (tmp.y * 0.5 + 0.5) * this.H;
      const life = w.life || 0.65;
      this.fx.ring.value[i].set(sx, sy, w.dt * (w.speed || 1450) * K, (w.width || 64) * K);
      this.fx.ringK.value[i] = (w.k || 34) * K * Math.max(0, 1 - w.dt / life);
    }
  }

  draw(solidScene, lightScene, camera, t, beforeSolid = null, heroGroup = null) {
    const r = this.renderer, tanH = Math.tan(camera.fov * Math.PI / 360);
    this.uClip.value.set(camera.near, camera.far);
    this.uT.value = t;
    if (beforeSolid) beforeSolid(r, solidScene, camera);
    r.setClearColor(0x090c28, 1);
    r.setRenderTarget(this.a); r.clear(); r.render(solidScene, camera);

    this.mLines.uniforms.A.value = this.a.texture;
    this.mLines.uniforms.ppm.value = this.H / 2 / tanH;
    this.blit(this.mLines, this.b);

    r.setRenderTarget(this.b);
    r.render(lightScene, camera);

    let o = this.b;
    this.g.forEach((rt, idx) => {
      const m = idx ? this.mDown : this.mBright;
      m.uniforms.A.value = o.texture; m.uniforms.px.value.set(1 / o.width, 1 / o.height);
      this.blit(m, rt); o = rt;
    });
    for (let l = 4; l >= 0; l--) {
      this.mUp.uniforms.A.value = o.texture; this.mUp.uniforms.B.value = this.g[l].texture;
      this.mUp.uniforms.px.value.set(1 / o.width, 1 / o.height);
      this.blit(this.mUp, this.g2[l]); o = this.g2[l];
    }
    if (heroGroup && this.fx.still.value > 0.001) {
      this.fx.hasMask.value = 1;
      const prevOv = solidScene.overrideMaterial;
      const prevBg = solidScene.background;
      solidScene.background = null;
      r.setClearColor(0x000000, 1);
      r.setRenderTarget(this.maskRT);
      r.clear(true, true, false);
      // Depth + black pass for whole scene
      solidScene.overrideMaterial = this.mBlack;
      r.render(solidScene, camera);
      // White pass for ONLY heroGroup (depth-tested against whole scene!)
      const savedVis = [];
      const keepSet = heroGroup instanceof Set ? heroGroup : (Array.isArray(heroGroup) ? new Set(heroGroup) : new Set([heroGroup]));
      for (const ch of solidScene.children) {
        if (!keepSet.has(ch)) { savedVis.push([ch, ch.visible]); ch.visible = false; }
      }
      solidScene.overrideMaterial = this.mWhite;
      r.render(solidScene, camera);
      for (const [ch, v] of savedVis) ch.visible = v;
      solidScene.overrideMaterial = prevOv;
      solidScene.background = prevBg;
    } else {
      this.fx.hasMask.value = 0;
    }
    this.fx.A.value = this.b.texture; this.fx.G.value = o.texture;
    this.blit(this.mLast, this.f);
    this.mEdge.uniforms.A.value = this.f.texture;
    this.blit(this.mEdge, null);
  }
}

export class SocFx {
  constructor(lightScene, post) {
    this.MAX = 1100;
    this.qu = { uDepth: post.uDepth, uRes: post.uRes, uClip: post.uClip, uNoise: post.uNoise, uT: post.uT };
    const base = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };

    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.buf = {};
    for (const k of ['a', 'b', 'v']) {
      const at = new T.InstancedBufferAttribute(new Float32Array(this.MAX * 4), 4);
      at.setUsage(T.DynamicDrawUsage); g.setAttribute(k, at); this.buf[k] = at;
    }
    g.instanceCount = 0; this.g = g;
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ ...base, uniforms: this.qu, vertexShader: FX_VS, fragmentShader: FX_FS }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
    lightScene.add(this.mesh);

    const ringGeo = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.rings = Array.from({ length: 8 }, () => {
      const u = { kind: { value: 0 }, k: { value: 0 }, col: { value: 0 }, prog: { value: 0 }, ...this.qu };
      const o = new T.Mesh(ringGeo, new T.ShaderMaterial({ ...base, side: T.DoubleSide, uniforms: u, vertexShader: FLOOR_VS, fragmentShader: RING_FS }));
      o.visible = false; o.frustumCulled = false; o.renderOrder = 2; lightScene.add(o);
      return { o, u };
    });
    this.scars = Array.from({ length: 4 }, () => {
      const u = { k: { value: 0 }, hot: { value: 0 }, col: { value: 0 }, soot: { value: 0 }, seed: { value: 0 }, ...this.qu };
      const o = new T.Mesh(ringGeo, new T.ShaderMaterial({ ...base, uniforms: u, vertexShader: FLOOR_VS, fragmentShader: SCAR_FS }));
      o.visible = false; o.frustumCulled = false; o.renderOrder = 1; lightScene.add(o);
      return { o, u };
    });
    this.count = 0;
  }

  begin() {
    this.count = 0;
    for (const r of this.rings) r.o.visible = false;
    for (const s of this.scars) s.o.visible = false;
    this._ringIdx = 0; this._scarIdx = 0;
  }

  // Pure-function-of-t particle emitter: push an alive particle directly from its birth time and age!
  push(kind, col, x, y, z, size, age, k, seed, vx = 0, vy = 1, vz = 0, stretch = 1) {
    if (this.count >= this.MAX || age < 0 || age >= 0.999) return;
    const i = this.count++ * 4;
    this.buf.a.array[i] = x; this.buf.a.array[i + 1] = y; this.buf.a.array[i + 2] = z; this.buf.a.array[i + 3] = size;
    this.buf.b.array[i] = kind; this.buf.b.array[i + 1] = col + clamp(age, 0.001, 0.995); this.buf.b.array[i + 2] = k; this.buf.b.array[i + 3] = seed;
    this.buf.v.array[i] = vx; this.buf.v.array[i + 1] = vy; this.buf.v.array[i + 2] = vz; this.buf.v.array[i + 3] = stretch;
  }

  ring({ kind = 0, col = 0, x = 0, y = 0.03, z = 0, radius = 1, prog = 0, k = 1, spin = 0 }) {
    if (this._ringIdx >= this.rings.length || k <= 0.001) return;
    const r = this.rings[this._ringIdx++];
    r.o.visible = true; r.o.position.set(x, y, z); r.o.scale.set(radius, 1, radius); r.o.rotation.y = spin;
    r.u.kind.value = kind; r.u.col.value = col; r.u.prog.value = clamp(prog); r.u.k.value = k;
  }

  scar({ col = 2, x = 0, y = 0.02, z = 0, radius = 1.6, k = 1, hot = 1, soot = 0.7, seed = 0.37 }) {
    if (this._scarIdx >= this.scars.length || k <= 0.001) return;
    const s = this.scars[this._scarIdx++];
    s.o.visible = true; s.o.position.set(x, y, z); s.o.scale.set(radius, 1, radius);
    s.u.col.value = col; s.u.k.value = k; s.u.hot.value = hot; s.u.soot.value = soot; s.u.seed.value = seed;
  }

  end() {
    this.g.instanceCount = this.count;
    this.buf.a.needsUpdate = this.buf.b.needsUpdate = this.buf.v.needsUpdate = true;
  }
}

// Deterministic hash for pure-function-of-t particle placement
export const hash01 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

// ---- Reusable Custom GLSL Fresnel Plasma Beam (Core + Outer Sheath) ----
const BEAM_VS = `varying vec2 vUv; varying vec3 vN, vV;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const BEAM_FS = `uniform float uT, uAlpha, uCore; uniform sampler2D uNoise; varying vec2 vUv; varying vec3 vN, vV;
void main(){
  if (uAlpha <= 0.002) discard;
  float fres = pow(abs(dot(normalize(vN), normalize(vV))), uCore > 0.5 ? 1.15 : 2.3);
  float n1 = texture2D(uNoise, vec2(vUv.x * 2.2, vUv.y * 1.4 - uT * 4.2)).r;
  float n2 = texture2D(uNoise, vec2(vUv.x * 4.5 + 0.3, vUv.y * 2.6 - uT * 6.8)).g;
  float edge = smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
  float pulse = 0.78 + 0.22 * sin(vUv.y * 24.0 - uT * 28.0);
  float e = fres * edge * (uCore > 0.5 ? (0.85 + 0.35 * n1) : (0.55 + 0.65 * n1 * n2)) * pulse * uAlpha;
  vec3 col = uCore > 0.5 ? mix(vec3(0.25, 1.25, 1.85), vec3(2.5, 2.7, 3.0), fres) : mix(vec3(0.08, 0.55, 1.65), vec3(0.65, 1.85, 2.4), fres * n1);
  if (e < 0.01) discard;
  gl_FragColor = vec4(col * e * (uCore > 0.5 ? 2.15 : 1.35), e * (uCore > 0.5 ? 0.92 : 0.55));
}`;
export function makeFresnelBeam(lightScene, post, radius = 0.135, isCore = true) {
  const geo = new T.CylinderGeometry(radius, radius * 1.25, 1, 24, 1, true); geo.translate(0, 0.5, 0);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: post.uT, uAlpha: { value: 0 }, uCore: { value: isCore ? 1 : 0 }, uNoise: post.uNoise }, vertexShader: BEAM_VS, fragmentShader: BEAM_FS });
  const m = new T.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; lightScene.add(m);
  return { m, u: mat.uniforms };
}

// ---- Reusable Custom GLSL 3D Sonic Air-Punch Wave Cone & Pressure Ring ----
const AIR_DOME_FS = `uniform float uT, uAlpha, uTint; uniform sampler2D uNoise; varying vec2 vUv; varying vec3 vN, vV;
void main(){
  if (uAlpha <= 0.002) discard;
  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.55);
  float n1 = texture2D(uNoise, vec2(vUv.x * 4.0, vUv.y * 2.4 - uT * 5.5)).r;
  float n2 = texture2D(uNoise, vec2(vUv.x * 8.0 + 0.3, vUv.y * 4.0 - uT * 9.0)).g;
  float lip = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
  float streaks = 0.55 + 0.65 * smoothstep(0.28, 0.82, n1 * 0.65 + n2 * 0.45);
  float e = (fres * 1.35 + 0.22 * lip) * lip * streaks * uAlpha;
  vec3 cAir = mix(vec3(0.42, 0.85, 1.45), vec3(2.2, 2.5, 2.8), fres * 0.85 + lip * 0.35);
  vec3 cGold = mix(vec3(1.25, 0.72, 0.20), vec3(2.6, 2.35, 1.65), fres * 0.85);
  if (e < 0.01) discard;
  gl_FragColor = vec4(mix(cAir, cGold, uTint) * e * 1.35, e * 0.68);
}`;
export function makeSonicDome(lightScene, post, tint = 0) {
  const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22; pts.push(new T.Vector2(mix(0.08, 1.0, Math.pow(u, 0.62)), mix(0.625, -0.625, u))); }
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: post.uT, uAlpha: { value: 0 }, uTint: { value: tint }, uNoise: post.uNoise }, vertexShader: BEAM_VS, fragmentShader: AIR_DOME_FS });
  const m = new T.Mesh(new T.LatheGeometry(pts, 40), mat); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; lightScene.add(m);
  return { m, u: mat.uniforms };
}
export function makeSonicRing(lightScene, post, tint = 0) {
  const geo = new T.TorusGeometry(1.0, 0.11, 16, 48); geo.rotateX(Math.PI / 2);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: post.uT, uAlpha: { value: 0 }, uTint: { value: tint }, uNoise: post.uNoise }, vertexShader: BEAM_VS, fragmentShader: AIR_DOME_FS });
  const m = new T.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; lightScene.add(m);
  return { m, u: mat.uniforms };
}
