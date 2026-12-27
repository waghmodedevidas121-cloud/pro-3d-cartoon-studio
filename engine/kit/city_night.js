// Neon Rainy Night City Street — Powered by SunOfCode's exact SOC-Environment.zip shaders:
// 1. RS() 256x256 RGBA value-noise atlas (seed 7, LCG 16807)
// 2. floor.glsl — 4-octave worn wet asphalt + shared-ip focus-pool vignette + half-res blurry Fresnel mirror reflection
// 3. wall.glsl  — 3-octave building grime + shared-ip focus-pool + vertical AO + glowing HDR neon strip & halo
// 4. cone.frag/vert.glsl — Fresnel-faded additive volumetric streetlamp cones with scrolling noise shimmer
// 5. motes.vert/frag.glsl — Additive twinkling focus-pool night atmosphere motes + calibrated cool-violet night lighting & fog

import { THREE, V, toon, flat, solid, blob, tube, mix, clamp } from './toon.js';

const rnd = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// ---- 1. Exact SOC-Environment RS() 256x256 RGBA procedural value-noise atlas (seed 7) ----
function makeSOCNoiseAtlas(r = 256) {
  let t = 7;
  const e = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const lerp = (a, b, k) => a + (b - a) * k;
  const sat = (x) => Math.max(0, Math.min(1, x));
  const octave = (l) => {
    const c = Float32Array.from({ length: l * l }, e);
    return (h, u) => {
      h *= l; u *= l;
      const d = Math.floor(h), f = Math.floor(u);
      let p = h - d, x = u - f;
      p = p * p * (3 - 2 * p);
      x = x * x * (3 - 2 * x);
      const m = (g, _) => c[(_ % l) * l + (g % l)];
      return lerp(lerp(m(d, f), m(d + 1, f), p), lerp(m(d, f + 1), m(d + 1, f + 1), p), x);
    };
  };
  const n = [0, 1].map(() => [octave(5), octave(11), octave(23), octave(47)]);
  const s = [0.46, 0.28, 0.17, 0.09];
  const a = new Uint8Array(r * r * 4);
  for (let l = 0; l < r; l++) {
    for (let c = 0; c < r; c++) {
      const h = (l * r + c) * 4;
      const u = n.map(f => f.reduce((p, x, m) => p + x(c / r, l / r) * s[m], 0));
      let d = 0;
      n[0].forEach((f, p) => { d += (1 - Math.abs(2 * f(c / r, l / r) - 1)) * s[p]; });
      a[h]     = Math.round(sat((u[0] - 0.2) / 0.6) * 255);
      a[h + 1] = Math.round(sat((u[1] - 0.2) / 0.6) * 255);
      a[h + 2] = Math.round(sat(d) * 255);
      a[h + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(a, r, r, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// ---- 2. SOC-Environment floor.glsl + shared-ip.glsl injected into MeshToonMaterial ----
function makeSOCFloorMaterial(baseHex, sharedU) {
  const mat = toon(baseHex);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedU);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vW;
        uniform sampler2D uNoise;
        uniform sampler2D uRefl;
        uniform float uReflK;
        uniform vec2 uRes;
        uniform vec3 uFocus;`
      )
      .replace(
        '#include <dithering_fragment>',
        `{
          vec3 c = gl_FragColor.rgb;
          // shared-ip.glsl focus spotlight pool
          float around = length(vW.xz - uFocus.xz * 0.75);
          float pool = smoothstep(10.5, 2.2, around);
          pool = pool * 0.86 + 0.14 * smoothstep(6.2, 5.5, around);

          // floor.glsl 4-octave rotated noise stains & fine wet-asphalt grain
          vec2 p = vW.xz;
          vec2 pr = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
          float n1 = texture2D(uNoise, p * 0.053).r;
          float n2 = texture2D(uNoise, pr * 0.21 + 0.3).g;
          float n3 = texture2D(uNoise, p * 1.13).r * 0.5 + texture2D(uNoise, pr * 1.71 + 0.4).r * 0.5;
          float n4 = texture2D(uNoise, pr * 7.3).b;
          float far = smoothstep(16.0, 5.0, length(vViewPosition));
          c *= 0.80 + 0.20 * smoothstep(0.3, 0.7, n1) + 0.20 * (n2 - 0.5) + (0.10 * (n3 - 0.5) + 0.09 * (n4 - 0.5)) * far;

          // Focus-pool cool-indigo outer vignette vs warm center stage
          c *= mix(vec3(0.26, 0.25, 0.44), vec3(1.04, 0.95, 0.88), pool);

          // Curb AO darkening along road edges (|z| near 3.4)
          float curbDist = abs(abs(p.y) - 3.4);
          c *= mix(0.55, 1.0, smoothstep(0.0, 0.65, curbDist));

          // Wet blurry Schlick Fresnel reflection from mirror render target (floor.glsl)
          if (uReflK > 0.0) {
            vec2 q = gl_FragCoord.xy / uRes;
            q.y = 1.0 - q.y;
            q += (vec2(n3, n2) - 0.5) * 0.012;
            vec2 o = 1.5 / uRes;
            vec3 r = (
              texture2D(uRefl, q).rgb * 2.0 +
              texture2D(uRefl, q + o * vec2(3.0, 5.0)).rgb +
              texture2D(uRefl, q - o * vec2(3.0, 5.0)).rgb
            ) * 0.25;
            vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            float ndv = max(0.0, dot(normalize(vViewPosition), up));
            float F = 0.12 + 0.72 * pow(1.0 - ndv, 2.6);
            float gloss = 0.45 + 0.55 * smoothstep(0.28, 0.62, n1 * 0.6 + n2 * 0.4);
            c = mix(c, min(r * 1.15, vec3(2.4)), clamp(F * gloss * uReflK, 0.0, 0.68));
          }
          gl_FragColor.rgb = c;
        }
        #include <dithering_fragment>`
      );
  };
  return mat;
}

// ---- 3. SOC-Environment wall.glsl + shared-ip.glsl injected into Building MeshToonMaterial ----
function makeSOCWallMaterial(baseHex, wallH, neonRGB, sharedU) {
  const mat = toon(baseHex);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedU, {
      uWallH: { value: wallH },
      uNeonCol: { value: new THREE.Color(neonRGB[0], neonRGB[1], neonRGB[2]) },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vW;
        uniform sampler2D uNoise;
        uniform vec3 uFocus;
        uniform float uWallH;
        uniform vec3 uNeonCol;`
      )
      .replace(
        '#include <dithering_fragment>',
        `{
          vec3 c = gl_FragColor.rgb;
          float around = length(vW.xz - uFocus.xz * 0.75);
          float h = clamp(vW.y / max(uWallH, 1.0), 0.0, 1.0);
          vec2 p = vec2(vW.x + vW.z, vW.y);
          float n1 = texture2D(uNoise, p * vec2(0.06, 0.03)).r;
          float n2 = texture2D(uNoise, p * vec2(0.7, 0.16) + 0.2).g;
          float n3 = texture2D(uNoise, p * 2.0).r;
          // wall.glsl 3-octave facade grime & plaster variation
          c *= 0.82 + 0.26 * (n1 - 0.1) + 0.20 * (n2 - 0.5) + 0.12 * (n3 - 0.5);
          // Focus-pool cool-indigo outer falloff + vertical base/roof AO darkening
          float near = smoothstep(18.0, 4.5, around);
          c *= mix(vec3(0.28, 0.26, 0.48), vec3(0.92, 0.84, 0.90), near * (0.55 + 0.45 * smoothstep(0.0, 0.35, h) * smoothstep(1.25, 0.5, h)));
          c *= mix(0.48, 1.0, smoothstep(0.0, 0.22, h)) * mix(0.55, 1.0, smoothstep(1.0, 0.86, h));
          // Glowing architectural neon band + exponential HDR halo (wall.glsl)
          float bandH = 0.34;
          float strip = smoothstep(0.012, 0.005, abs(h - bandH));
          c += strip * uNeonCol * 1.45;
          c += uNeonCol * 0.32 * exp(-abs(h - bandH) * 10.0);
          gl_FragColor.rgb = c;
        }
        #include <dithering_fragment>`
      );
  };
  return mat;
}

// ---- 4. Exact SOC-Environment cone.vert.glsl + cone.frag.glsl Fresnel-faded additive light cone ----
function makeSOCConeMaterial(colorRGB, sharedU) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uT: sharedU.uT,
      uNoise: sharedU.uNoise,
      uCol: { value: new THREE.Color(colorRGB[0], colorRGB[1], colorRGB[2]) },
    },
    vertexShader: `
      varying vec2 v;
      varying vec3 n, e;
      varying float vD;
      void main() {
        v = uv;
        vec4 m = modelViewMatrix * vec4(position, 1.0);
        n = normalize(mat3(modelViewMatrix) * normal);
        e = normalize(-m.xyz);
        vD = -m.z;
        gl_Position = projectionMatrix * m;
      }
    `,
    fragmentShader: `
      varying vec2 v;
      varying vec3 n, e;
      varying float vD;
      uniform float uT;
      uniform sampler2D uNoise;
      uniform vec3 uCol;
      void main() {
        // Exact SOC Fresnel edge-fade (zero hard polygon silhouette!) + vertical taper + smoky noise drift
        float f = pow(abs(dot(normalize(n), normalize(e))), 1.7);
        float k = pow(v.y, 1.35) * 0.26 + 0.015;
        float d = 0.72 + 0.56 * texture2D(uNoise, vec2(v.x * 2.0 + uT * 0.04, v.y * 0.6 + uT * 0.06)).r;
        float nearFade = smoothstep(0.4, 2.2, vD);
        float botFade = smoothstep(0.0, 0.18, v.y);
        gl_FragColor = vec4(uCol * f * k * d * nearFade * botFade, 1.0);
      }
    `,
  });
}

// ---- 5. Exact SOC-Environment motes.vert.glsl + motes.frag.glsl floating twinkling night motes ----
function makeSOCMotes(R, sharedU) {
  const count = 260;
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3]     = (R() - 0.5) * 16;
    pos[i * 3 + 1] = 0.35 + R() * 4.8;
    pos[i * 3 + 2] = (R() - 0.5) * 10;
    seed[i] = R();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('s', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uT: sharedU.uT,
      uRes: sharedU.uRes,
      uFocus: sharedU.uFocus,
    },
    vertexShader: `
      attribute float s;
      uniform float uT;
      uniform vec2 uRes;
      uniform vec3 uFocus;
      varying float vD, k;
      void main() {
        vec3 p = position;
        float t = uT * (0.14 + 0.16 * s) + s * 40.0;
        p += vec3(sin(t * 1.3 + s * 9.0), sin(t * 0.9 + s * 23.0) * 0.5, cos(t * 1.1 + s * 5.0)) * 0.65;
        vec4 m = viewMatrix * vec4(p, 1.0);
        vD = -m.z;
        k = (0.28 + 0.72 * pow(0.5 + 0.5 * sin(uT * (1.2 + s * 1.5) + s * 60.0), 3.0))
          * smoothstep(9.0, 2.0, length(p.xz - uFocus.xz))
          * smoothstep(0.5, 1.6, vD);
        gl_PointSize = clamp((2.2 + 2.8 * s) * uRes.y / 720.0 * 4.5 / max(vD, 0.5), 1.4, 8.5);
        gl_Position = projectionMatrix * m;
      }
    `,
    fragmentShader: `
      varying float vD, k;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, r) * k;
        gl_FragColor = vec4(vec3(0.88, 0.85, 1.0) * a * 0.55, 1.0);
      }
    `,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

function makeNeonSign(text, bg, fg, vertical = true) {
  const cv = document.createElement('canvas');
  cv.width = vertical ? 128 : 256;
  cv.height = vertical ? 384 : 112;
  const g = cv.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, cv.width, cv.height);
  g.shadowColor = fg;
  g.shadowBlur = 18;
  g.strokeStyle = fg;
  g.lineWidth = 7;
  g.strokeRect(7, 7, cv.width - 14, cv.height - 14);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (vertical) {
    const chars = text.split('');
    const step = (cv.height - 44) / Math.max(1, chars.length);
    g.font = '900 44px "Arial Rounded MT Bold", Arial, sans-serif';
    chars.forEach((ch, i) => g.fillText(ch, cv.width / 2, 24 + step * (i + 0.5)));
  } else {
    g.font = '900 54px "Arial Rounded MT Bold", Arial, sans-serif';
    g.fillText(text, cv.width / 2, cv.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tex });
}

function makeNeonHaloMat(hex) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const g = cv.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, hex);
  grad.addColorStop(0.45, hex + '66');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}

function makeShopWindowTex(seed) {
  const R = rnd(seed);
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#78c8f5');
  grad.addColorStop(0.55, '#bce8ff');
  grad.addColorStop(1, '#ffd9a0');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  const palette = ['#f26a4b', '#f7b733', '#3fa4ef', '#5cc49e', '#d95b88', '#ff9248'];
  for (let row = 0; row < 2; row++) {
    const sy = 128 + row * 72;
    g.fillStyle = '#25314d';
    g.fillRect(10, sy, 492, 9);
    let x = 22;
    while (x < 475) {
      const w = 18 + R() * 28;
      const h = 24 + R() * 40;
      g.fillStyle = palette[Math.floor(R() * palette.length)];
      g.fillRect(x, sy - h, w, h);
      x += w + 8 + R() * 14;
    }
  }
  g.strokeStyle = '#181128';
  g.lineWidth = 12;
  g.strokeRect(4, 4, 504, 248);
  g.beginPath();
  g.moveTo(170, 0); g.lineTo(170, 256);
  g.moveTo(342, 0); g.lineTo(342, 256);
  g.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tex });
}

export function makeCityNightPlace(place = {}, scene, rootContainer = scene) {
  const R = rnd(108);
  const live = [];

  // Shared SOC-Environment shader uniforms
  const noiseTex = makeSOCNoiseAtlas(256);
  const sharedU = {
    uNoise: { value: noiseTex },
    uRefl:  { value: null },
    uReflK: { value: 0.0 },
    uRes:   { value: new THREE.Vector2(1280, 720) },
    uFocus: { value: new THREE.Vector3(0, 0, 0) },
    uT:     { value: 0.0 },
  };

  // ---- Calibrated SOC Night Fog & Lighting (cool blue-violet shadows, warm key + neon street fills) ----
  scene.fog = new THREE.Fog('#16163a', 14, 56);

  const key = new THREE.DirectionalLight(new THREE.Color(0.92, 0.85, 0.80), Math.PI * 0.90);
  key.position.set(-3.2, 8.2, 5.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 30 });
  key.shadow.normalBias = 0.014;
  rootContainer.add(key, key.target);

  // Cool blue-violet night ambient so shadows stay deep violet-indigo instead of muddy grey
  rootContainer.add(new THREE.AmbientLight(new THREE.Color(0.28, 0.25, 0.52), Math.PI * 0.88));

  // Streetlamp warm & neon cyan/magenta bounce PointLights (SOC fires pattern)
  const warmL1 = new THREE.PointLight('#ffbe6b', 3.2, 11, 1.6);
  warmL1.position.set(-3.8, 3.6, -2.6);
  const warmL2 = new THREE.PointLight('#ffc87a', 3.2, 11, 1.6);
  warmL2.position.set(3.4, 3.6, -2.6);
  const neonRim = new THREE.PointLight('#7e68ff', 2.4, 14, 1.5);
  neonRim.position.set(0.0, 2.8, 3.6);
  rootContainer.add(warmL1, warmL2, neonRim);

  // ---- Purple-Magenta Night Sky Dome + Glowing Full Moon with Soft Halo ----
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#0c0e2c') },
        uMid: { value: new THREE.Color('#3b225e') },
        uLow: { value: new THREE.Color('#8e3f78') },
      },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 uTop, uMid, uLow; varying float h;
        void main() {
          float y = clamp(h, 0.0, 1.0);
          vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.24, y));
          c = mix(c, uTop, smoothstep(0.20, 0.68, y));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  sky.renderOrder = -20;
  rootContainer.add(sky);

  const moonMat = flat('#fff6e8');
  const moonHaloMat = makeNeonHaloMat('#ffddaa');
  for (const [mx, my, mz] of [[-26, 9.5, -18], [26, 9.0, -14], [-3.0, 9.5, -38], [-38, 7.2, 0.0]]) {
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 16), moonMat);
    moon.position.set(mx, my, mz);
    rootContainer.add(moon);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), moonHaloMat);
    halo.position.set(mx, my, mz);
    halo.lookAt(0, 1.5, 0);
    rootContainer.add(halo);
  }

  // ---- Wet Reflective SOC Asphalt Road (floor.glsl) + Raised Sidewalks + Crosswalk ----
  const roadMat = makeSOCFloorMaterial('#3c3a62', sharedU);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(76, 12).rotateX(-Math.PI / 2), roadMat);
  road.receiveShadow = true;
  rootContainer.add(road);

  const swMat = makeSOCFloorMaterial('#56527e', sharedU);
  const curbMat = toon('#2c2848');
  for (const sz of [-5.2, 5.2]) {
    const sw = solid(new THREE.BoxGeometry(76, 0.16, 3.6), swMat, { width: 1.6, shadow: false });
    sw.position.set(0, 0.04, sz);
    rootContainer.add(sw);
    // Distinct beveled curb edge along the gutter
    const curb = solid(new THREE.BoxGeometry(76, 0.18, 0.22), curbMat, { width: 1.4, shadow: false });
    curb.position.set(0, 0.05, sz - Math.sign(sz) * 1.82);
    rootContainer.add(curb);
  }

  // Crisp zebra crosswalk stripes with subtle wear
  const stripeMat = makeSOCFloorMaterial('#c8d2ec', sharedU);
  for (let i = -3; i <= 3; i++) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.44).rotateX(-Math.PI / 2), stripeMat);
    st.position.set(0.0, 0.006, i * 0.92);
    st.receiveShadow = true;
    rootContainer.add(st);
  }

  // ---- City Buildings (wall.glsl grime + vertical AO + HDR neon bands) + Awnings + Shopfronts ----
  const bldgColors = ['#3b315e', '#46386c', '#332c56', '#4d3a72'];
  const neonPalette = [
    [0.25, 0.92, 1.00],
    [1.00, 0.48, 0.28],
    [0.78, 0.42, 1.00],
    [1.00, 0.82, 0.28],
  ];
  const signSpecs = [
    { text: 'HOTEL',  bg: '#112242', fg: '#5ef2ff', vert: true },
    { text: 'ARCADE', bg: '#231144', fg: '#c48eff', vert: true },
    { text: 'BAR',    bg: '#3a1126', fg: '#ff8254', vert: true },
    { text: '24H',    bg: '#2a2010', fg: '#ffd95e', vert: false },
  ];
  const awningColors = ['#8c2742', '#264f78', '#5e2c7a', '#8c4e24'];

  for (const side of [-1, 1]) {
    const baseZ = side * 8.6;
    for (let i = -4; i <= 4; i++) {
      const bx = i * 6.4;
      const bh = 8.5 + R() * 8.5;
      const bw = 5.8;
      const bd = 4.6;
      const cIdx = Math.abs(i + (side > 0 ? 1 : 0));
      const bMat = makeSOCWallMaterial(bldgColors[cIdx % bldgColors.length], bh, neonPalette[cIdx % neonPalette.length], sharedU);
      const bldg = solid(new THREE.BoxGeometry(bw, bh, bd), bMat, { width: 2.0, shadow: false });
      bldg.position.set(bx, bh / 2, baseZ);
      rootContainer.add(bldg);

      // Roof cornice / parapet ledge for clean architectural silhouette
      const roof = solid(new THREE.BoxGeometry(bw + 0.25, 0.35, bd + 0.25), toon('#211c3a'), { width: 1.8, shadow: false });
      roof.position.set(bx, bh + 0.15, baseZ);
      rootContainer.add(roof);

      const frontZ = baseZ - side * (bd / 2 + 0.03);
      // Ground-floor glowing shopfront window
      const win = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.3), makeShopWindowTex(200 + i * 17 + side * 5));
      win.position.set(bx, 1.45, frontZ);
      if (side > 0) win.rotation.y = Math.PI;
      rootContainer.add(win);

      // Slanted shopfront awning above window
      const awning = solid(new THREE.BoxGeometry(5.1, 0.14, 0.85), toon(awningColors[cIdx % awningColors.length]), { width: 1.6, shadow: false });
      awning.position.set(bx, 2.75, baseZ - side * (bd / 2 + 0.38));
      awning.rotation.x = side < 0 ? 0.28 : -0.28;
      rootContainer.add(awning);

      // Upper-floor warm lit apartment windows with dark sill frames
      const winMat = flat('#ffe09a');
      for (let wy = 3.8; wy < bh - 1.2; wy += 1.55) {
        for (let wx = -1.8; wx <= 1.8; wx += 1.2) {
          if (R() > 0.45) {
            const uw = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.85), winMat);
            uw.position.set(bx + wx, wy, frontZ);
            if (side > 0) uw.rotation.y = Math.PI;
            rootContainer.add(uw);
          }
        }
      }

      // Neon signs + soft additive glow halo behind each sign
      if (Math.abs(i) <= 2) {
        const sp = signSpecs[(Math.abs(i) + (side > 0 ? 2 : 0)) % signSpecs.length];
        const sw = sp.vert ? 0.85 : 1.55;
        const sh = sp.vert ? 2.55 : 0.72;
        const sMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(sw, sh),
          makeNeonSign(sp.text, sp.bg, sp.fg, sp.vert)
        );
        const sz = baseZ - side * (bd / 2 + 0.22);
        sMesh.position.set(bx + 2.45, 4.65, sz);
        if (side > 0) sMesh.rotation.y = Math.PI;
        rootContainer.add(sMesh);

        const sHalo = new THREE.Mesh(new THREE.PlaneGeometry(sw * 2.6, sh * 1.9), makeNeonHaloMat(sp.fg));
        sHalo.position.set(bx + 2.45, 4.65, sz + side * 0.04);
        if (side > 0) sHalo.rotation.y = Math.PI;
        rootContainer.add(sHalo);
      }
    }
  }

  // ---- Distant City Skyline Silhouette at Both Street Ends ----
  for (const ex of [-34, 34]) {
    for (let k = -4; k <= 4; k++) {
      const h = 10 + R() * 14;
      const sk = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 3.2), flat('#1b163a'));
      sk.position.set(ex, h / 2, k * 4.0);
      rootContainer.add(sk);
    }
  }

  // ---- Streetlamps with SOC-Environment Fresnel-Faded Additive Cones (cone.frag.glsl) ----
  const poleMat = toon('#222038');
  const coneMat = makeSOCConeMaterial([1.0, 0.84, 0.54], sharedU);
  const bulbHaloMat = makeNeonHaloMat('#ffdfa0');
  const notInMirror = [road];
  for (const [lx, lz] of [[-4.2, -3.7], [3.6, -3.7], [-3.8, 3.7], [4.2, 3.7]]) {
    const pole = solid(new THREE.CylinderGeometry(0.07, 0.09, 4.8, 8), poleMat, { width: 1.8, shadow: false });
    pole.position.set(lx, 2.4, lz);
    rootContainer.add(pole);
    // Curved lamp arm
    const armZ = lz - Math.sign(lz) * 0.45;
    const arm = solid(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 6).rotateX(Math.PI / 2), poleMat, { width: 1.4, shadow: false });
    arm.position.set(lx, 4.78, (lz + armZ) * 0.5);
    rootContainer.add(arm);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), flat('#fff6d4'));
    bulb.position.set(lx, 4.76, armZ);
    rootContainer.add(bulb);

    const bHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), bulbHaloMat);
    bHalo.position.set(lx, 4.76, armZ);
    rootContainer.add(bHalo);
    live.push(() => {}); // static facing updated in beforeRender

    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.95, 4.75, 24, 1, true), coneMat);
    cone.position.set(lx, 2.38, armZ);
    rootContainer.add(cone);
    notInMirror.push(cone);
  }

  // ---- Red Parked Car on Curb (with glowing warm headlights + taillights) ----
  const car = new THREE.Group();
  car.add(solid(blob(1.45, 0.36, 0.72, 4, 18, 12), toon('#b8283c'), { width: 2.2, shadow: false }));
  const cabin = solid(blob(0.82, 0.34, 0.62, 4, 16, 10), toon('#962034'), { width: 2.0, shadow: false });
  cabin.position.set(-0.1, 0.46, 0);
  car.add(cabin);
  for (const wx of [-0.85, 0.85]) for (const wz of [-0.68, 0.68]) {
    const wh = solid(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12).rotateX(Math.PI / 2), toon('#1d1b2c'), { width: 1.6, shadow: false });
    wh.position.set(wx, -0.22, wz);
    car.add(wh);
  }
  for (const wz of [-0.42, 0.42]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), flat('#fff2b2'));
    hl.position.set(1.42, 0.04, wz);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), flat('#ff3b4e'));
    tl.position.set(-1.42, 0.06, wz);
    car.add(hl, tl);
  }
  car.position.set(-5.2, 0.46, -2.95);
  rootContainer.add(car);

  // ---- Exact SOC-Environment Twinkling Focus-Pool Motes + Rain Streaks + Puddle Splashes ----
  const motes = makeSOCMotes(R, sharedU);
  rootContainer.add(motes);
  notInMirror.push(motes);

  const rainGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.64, 4);
  const rainMat = new THREE.MeshBasicMaterial({ color: '#c8deff', transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false });
  const drops = [];
  for (let i = 0; i < 150; i++) {
    const d = new THREE.Mesh(rainGeo, rainMat);
    d.rotation.z = 0.09;
    rootContainer.add(d);
    notInMirror.push(d);
    drops.push({
      m: d,
      x: (R() - 0.5) * 18,
      z: (R() - 0.5) * 11,
      y0: R() * 8.0,
      sp: 9.5 + R() * 3.5,
    });
  }

  const splashGeo = new THREE.RingGeometry(0.045, 0.08, 16).rotateX(-Math.PI / 2);
  const splashes = [];
  for (let i = 0; i < 28; i++) {
    const smat = new THREE.MeshBasicMaterial({ color: '#d8e8ff', side: THREE.DoubleSide, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false });
    const sm = new THREE.Mesh(splashGeo, smat);
    sm.position.set((R() - 0.5) * 12, 0.012, (R() - 0.5) * 7);
    rootContainer.add(sm);
    notInMirror.push(sm);
    splashes.push({ m: sm, mat: smat, ph: R() * 1.0, sp: 1.4 + R() * 0.8 });
  }

  live.push((t) => {
    sharedU.uT.value = t;
    for (const d of drops) {
      const y = 8.0 - ((d.y0 + t * d.sp) % 8.0);
      d.m.position.set(d.x - (8.0 - y) * 0.09, y, d.z);
    }
    for (const sp of splashes) {
      const u = (t * sp.sp + sp.ph) % 1.0;
      const sc = 0.35 + u * 2.1;
      sp.m.scale.set(sc, 1, sc);
      sp.mat.opacity = (1 - u) * 0.45;
    }
  });

  // ---- Exact SOC-Environment Half-Res Mirror Reflection Pass (06-renderer-mirror.js) ----
  let mirrorRT = null;
  let mirrorW = 0, mirrorH = 0;
  const mirrorCam = new THREE.PerspectiveCamera();
  mirrorCam.matrixAutoUpdate = false;

  function beforeRender(renderer, cam, focusPos, W, H) {
    sharedU.uRes.value.set(W, H);
    if (focusPos) sharedU.uFocus.value.copy(focusPos);

    const mw = Math.max(256, Math.round(W * 0.5));
    const mh = Math.max(144, Math.round(H * 0.5));
    if (!mirrorRT || mirrorW !== mw || mirrorH !== mh) {
      if (mirrorRT) mirrorRT.dispose();
      mirrorRT = new THREE.WebGLRenderTarget(mw, mh, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
      });
      mirrorW = mw; mirrorH = mh;
    }

    // Flip camera matrix rows across Y = 0 plane (exact SOC mirror() formula)
    const a = mirrorCam.matrixWorld.copy(cam.matrixWorld).elements;
    a[1] *= -1; a[5] *= -1; a[9] *= -1; a[13] *= -1;
    a[4] *= -1; a[5] *= -1; a[6] *= -1;
    mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert();
    mirrorCam.projectionMatrix.copy(cam.projectionMatrix);
    mirrorCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    mirrorCam.near = cam.near;
    mirrorCam.far = cam.far;

    const prevVis = notInMirror.map(o => o.visible);
    for (const o of notInMirror) o.visible = false;
    sharedU.uRefl.value = null;
    sharedU.uReflK.value = 0.0;

    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(mirrorRT);
    renderer.clear();
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(prevRT);

    for (let i = 0; i < notInMirror.length; i++) notInMirror[i].visible = prevVis[i];
    sharedU.uRefl.value = mirrorRT.texture;
    sharedU.uReflK.value = 1.0;
  }

  return {
    update: (t) => { for (const f of live) f(t); },
    beforeRender,
  };
}
