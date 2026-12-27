// kit/office_stage.js — Full 5-Shader SOC-Environment 20th-Floor Modern Glass-Walled Office
// Powered by all 5 mandatory SOC-Environment pillars:
//   1. RS() 256x256 RGBA deterministic value-noise atlas (seed 7, LCG 16807)
//   2. floor.glsl — 4-octave ceramic sheen + focus-pool vignette + half-res blurry Fresnel mirror reflection pass
//   3. wall.glsl  — 3-octave architectural plaster grain + vertical floor/ceiling contact AO
//   4. cone.frag.glsl — Fresnel-faded additive volumetric sunlight beams through panoramic windows
//   5. motes.glsl — Additive twinkling focus-pool dust motes + texel-snapped 4096x4096 shadows
// Plus 4 Hero Props (Mug + Exact Handle Grip, Yellow Stress Ball, Swivel Chair, 600-lb Vending Machine)
import { THREE, toon, flat, solid } from './toon.js';

// ---- Pillar 1: Exact SOC-Environment RS() 256x256 RGBA Value-Noise Atlas (Seed 7) ----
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

// ---- Pillar 2: SOC-Environment floor.glsl (Tiled Ceramic + Focus-Pool + Fresnel Mirror Pass) ----
function makeOfficeFloorMaterial(tileTex, sharedU) {
  const mat = toon('#ffffff', { map: tileTex });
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
          // Focus-pool subtle sunlit vignette (bright warm center, cool crisp office edges)
          float around = length(vW.xz - uFocus.xz * 0.65);
          float pool = smoothstep(8.2, 1.8, around);
          vec2 p = vW.xz;
          vec2 pr = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
          float n1 = texture2D(uNoise, p * 0.14).r;
          float n2 = texture2D(uNoise, pr * 0.42 + 0.3).g;
          float n3 = texture2D(uNoise, p * 1.45).r;
          c *= 0.94 + 0.08 * (n1 - 0.5) + 0.05 * (n2 - 0.5);
          c *= mix(vec3(0.84, 0.88, 0.96), vec3(1.03, 1.01, 0.98), pool);

          // Wall perimeter contact AO (grounded office walls)
          float wallDist = min(4.55 - abs(p.x), 3.60 - abs(p.y));
          c *= mix(0.76, 1.0, smoothstep(0.0, 0.75, wallDist));

          // Polished ceramic tile Schlick Fresnel reflection from half-res mirror pass!
          if (uReflK > 0.0) {
            vec2 q = gl_FragCoord.xy / uRes;
            q.y = 1.0 - q.y;
            q += (vec2(n3, n2) - 0.5) * 0.005;
            vec2 o = 1.3 / uRes;
            vec3 r = (
              texture2D(uRefl, q).rgb * 2.0 +
              texture2D(uRefl, q + o * vec2(2.5, 4.0)).rgb +
              texture2D(uRefl, q - o * vec2(2.5, 4.0)).rgb
            ) * 0.25;
            vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            float ndv = max(0.0, dot(normalize(vViewPosition), up));
            float F = 0.08 + 0.42 * pow(1.0 - ndv, 2.4);
            float gloss = 0.65 + 0.35 * smoothstep(0.3, 0.7, n1);
            c = mix(c, min(r * 1.05, vec3(1.8)), clamp(F * gloss * uReflK, 0.0, 0.34));
          }
          gl_FragColor.rgb = c;
        }
        #include <dithering_fragment>`
      );
  };
  return mat;
}

// ---- Pillar 3: SOC-Environment wall.glsl (Plaster Grain + Vertical Base & Ceiling Contact AO) ----
function makeOfficeWallMaterial(baseHex, wallH, sharedU) {
  const mat = toon(baseHex);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedU, { uWallH: { value: wallH } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vW;
        uniform sampler2D uNoise;
        uniform float uWallH;`
      )
      .replace(
        '#include <dithering_fragment>',
        `{
          vec3 c = gl_FragColor.rgb;
          float h = clamp(vW.y / max(uWallH, 1.0), 0.0, 1.0);
          vec2 p = vec2(vW.x + vW.z, vW.y);
          float n1 = texture2D(uNoise, p * vec2(0.18, 0.14)).r;
          float n2 = texture2D(uNoise, p * vec2(0.75, 0.65) + 0.2).g;
          c *= 0.94 + 0.09 * (n1 - 0.5) + 0.05 * (n2 - 0.5);
          // Vertical base & ceiling contact AO
          float baseAO = mix(0.74, 1.0, smoothstep(0.0, 0.22, h));
          float topAO  = mix(0.84, 1.0, smoothstep(1.0, 0.82, h));
          c *= baseAO * topAO;
          gl_FragColor.rgb = c;
        }
        #include <dithering_fragment>`
      );
  };
  return mat;
}

// ---- Pillar 4: SOC-Environment cone.frag.glsl (Fresnel-Faded Additive Volumetric Window Sunbeams) ----
function makeSunbeamMaterial(sharedU) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uNoise: sharedU.uNoise,
      uT: sharedU.uT,
      uCol: { value: new THREE.Color('#fff1cc') },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uNoise;
      uniform float uT;
      uniform vec3 uCol;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float fres = pow(abs(dot(normalize(vN), normalize(vV))), 1.75);
        float vFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float shim = 0.78 + 0.22 * texture2D(uNoise, vec2(vUv.x * 2.0, vUv.y * 1.4 - uT * 0.05)).r;
        float a = fres * vFade * shim * 0.10;
        gl_FragColor = vec4(uCol * a, a);
      }
    `,
  });
}

// ---- Pillar 5: SOC-Environment motes.glsl (Twinkling Focus-Pool Sunlit Dust Motes) ----
function makeOfficeMotes(sharedU, count = 42) {
  let seed = 1337;
  const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pos = new Float32Array(count * 3);
  const ph = new Float32Array(count);
  const sz = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3 + 0] = (R() - 0.5) * 6.8;
    pos[i * 3 + 1] = 0.45 + R() * 2.45;
    pos[i * 3 + 2] = (R() - 0.5) * 4.4 - 0.5;
    ph[i] = R() * 6.283;
    sz[i] = 6.0 + R() * 8.0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  geo.setAttribute('aSz', new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: sharedU.uT },
    vertexShader: `
      attribute float aPh;
      attribute float aSz;
      uniform float uT;
      varying float vTw;
      void main() {
        vec3 p = position;
        p.x += sin(uT * 0.45 + aPh) * 0.14;
        p.y += cos(uT * 0.35 + aPh * 1.3) * 0.10;
        vTw = 0.45 + 0.55 * sin(uT * 1.8 + aPh * 2.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSz * (5.0 / max(1.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = exp(-d * d * 3.8) * vTw * 0.42;
        if (a < 0.01) discard;
        gl_FragColor = vec4(1.0, 0.96, 0.84, a);
      }
    `,
  });
  return new THREE.Points(geo, mat);
}

// ---- Procedural Textures ----
function makeTiledFloorTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 1024;
  const g = cv.getContext('2d');
  g.fillStyle = '#dde5ef';
  g.fillRect(0, 0, 1024, 1024);
  const step = 128;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      g.fillStyle = (r + c) % 2 === 0 ? '#e4ebf3' : '#d5dfeb';
      g.fillRect(c * step + 3, r * step + 3, step - 6, step - 6);
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.beginPath();
      g.moveTo(c * step + 6, r * step + 6);
      g.lineTo(c * step + step * 0.65, r * step + 6);
      g.lineTo(c * step + 6, r * step + step * 0.65);
      g.closePath();
      g.fill();
    }
  }
  g.strokeStyle = '#b4c2d4';
  g.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i * step); g.lineTo(1024, i * step); g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.8);
  return tex;
}

function makePosterTexture(title, sub, accent = '#ff6b35') {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 640;
  const g = cv.getContext('2d');
  g.fillStyle = '#fffaf0';
  g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#1d1530';
  g.lineWidth = 18;
  g.strokeRect(18, 18, 476, 604);
  g.fillStyle = accent;
  g.beginPath(); g.arc(256, 220, 125, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1d1530'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#ffffff';
  g.fillRect(212, 175, 84, 92);
  g.strokeRect(212, 175, 84, 92);
  g.beginPath(); g.arc(298, 220, 26, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.fillStyle = '#1d1530';
  g.font = '900 56px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center';
  g.fillText(title, 256, 430);
  g.fillStyle = '#3a4b68';
  g.font = '700 32px "Trebuchet MS", Arial, sans-serif';
  g.fillText(sub, 256, 490);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStressBallTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffe028';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(220,165,0,0.22)';
  for (let i = 0; i < 90; i++) g.fillRect((i * 73) % 512, (i * 41) % 256, 4, 4);
  g.fillStyle = '#1d1530';
  g.beginPath(); g.ellipse(222, 108, 13, 20, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(290, 108, 13, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(226, 101, 4.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(294, 101, 4.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1d1530'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.arc(256, 130, 52, 0.16 * Math.PI, 0.84 * Math.PI); g.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVendingHeaderTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#ff3d4e'); grad.addColorStop(0.5, '#ff6d2e'); grad.addColorStop(1, '#ff3d4e');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#fff5d6'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = '#ffffff'; g.font = '900 66px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('SNACKS 24/7', 256, 66);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMonitorTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 288;
  const g = cv.getContext('2d');
  g.fillStyle = '#182438'; g.fillRect(0, 0, 512, 288);
  g.fillStyle = '#293d5c'; g.fillRect(16, 16, 480, 36);
  const cols = ['#38e8ff', '#5be38c', '#ffd147', '#ff6d4d', '#ff477e'];
  for (let i = 0; i < 5; i++) {
    const h = 45 + i * 32;
    g.fillStyle = cols[i]; g.fillRect(54 + i * 82, 250 - h, 52, h);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// EXACT HANDLED MUG SOCKET CONSTANTS (from pro-3d-cartoon-studio Bible!)
// =========================================================================
export const MUG_GRIP_R = {
  pos: [-0.060, 0.068, 0.014],
  rot: [0.0, 0.0, -Math.PI * 0.5],
  handPose: { curl: [0.84, 0.88, 0.86, 0.74], thumb: 0.44, spread: 0.04 },
};
export const MUG_GRIP_L = {
  pos: [0.004, 0.136, 0.004],
  rot: [0, Math.PI, -Math.PI * 0.5],
  handPose: { curl: [0.84, 0.88, 0.86, 0.74], thumb: 0.44, spread: 0.04 },
};

// =========================================================================
// HERO PROPS 1–4 + NECKTIE
// =========================================================================
export function makeCoffeeMug() {
  const g = new THREE.Group();
  g.name = 'HeroCoffeeMug';
  const body = solid(new THREE.CylinderGeometry(0.054, 0.048, 0.116, 24), toon('#fcfaf5'), { width: 2.2 });
  body.position.y = 0.058;
  g.add(body);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0552, 0.0528, 0.026, 24, 1, true), toon('#e63946'));
  stripe.position.y = 0.064;
  g.add(stripe);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20).rotateX(-Math.PI / 2), toon('#3a1f14'));
  coffee.position.y = 0.117;
  g.add(coffee);
  const handle = solid(new THREE.TorusGeometry(0.034, 0.009, 10, 20, Math.PI * 1.15), toon('#fcfaf5'), { width: 2.0 });
  handle.position.set(0.050, 0.060, 0);
  handle.rotation.z = -Math.PI * 0.57;
  g.add(handle);
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 18, 14),
    new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  aura.position.y = 0.058;
  g.add(aura);
  g.userData.setGlow = (intensity = 0) => {
    aura.material.opacity = Math.max(0, Math.min(0.65, intensity));
    aura.scale.setScalar(1.0 + intensity * 0.35);
  };
  return g;
}

export function makeStressBall() {
  const g = new THREE.Group();
  g.name = 'HeroStressBall';
  const ball = solid(new THREE.SphereGeometry(0.048, 24, 18), toon('#ffffff', { map: makeStressBallTexture() }), { width: 2.2 });
  ball.rotation.y = -Math.PI / 2;
  g.add(ball);
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#ffd629', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  g.add(aura);
  g.userData.setGlow = (intensity = 0) => {
    aura.material.opacity = Math.max(0, Math.min(0.75, intensity));
    aura.scale.setScalar(1.0 + intensity * 0.45);
  };
  return g;
}

export function makeSwivelChair() {
  const g = new THREE.Group();
  g.name = 'HeroSwivelChair';
  const darkMetal = toon('#272e3e');
  const chrome = toon('#c8d4e3');
  const cushion = toon('#29688a');
  const cushionTrim = toon('#1d4b66');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = solid(new THREE.BoxGeometry(0.042, 0.034, 0.30), darkMetal, { width: 1.8 });
    leg.position.set(Math.sin(a) * 0.145, 0.075, Math.cos(a) * 0.145);
    leg.rotation.y = a;
    g.add(leg);
    const wheel = solid(new THREE.CylinderGeometry(0.028, 0.028, 0.026, 12).rotateZ(Math.PI / 2), darkMetal, { width: 1.4 });
    wheel.position.set(Math.sin(a) * 0.275, 0.028, Math.cos(a) * 0.275);
    wheel.rotation.y = a;
    g.add(wheel);
  }
  const post = solid(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 14), chrome, { width: 1.8 });
  post.position.y = 0.26;
  g.add(post);
  const seatPan = solid(new THREE.BoxGeometry(0.48, 0.045, 0.46), darkMetal, { width: 2.0 });
  seatPan.position.set(0, 0.445, 0);
  g.add(seatPan);
  const seatCushion = solid(new THREE.BoxGeometry(0.46, 0.068, 0.44), cushion, { width: 2.2 });
  seatCushion.position.set(0, 0.49, 0.01);
  g.add(seatCushion);
  const spine = solid(new THREE.BoxGeometry(0.07, 0.34, 0.035), darkMetal, { width: 1.8 });
  spine.position.set(0, 0.62, -0.22);
  spine.rotation.x = -0.14;
  g.add(spine);
  const backPad = solid(new THREE.BoxGeometry(0.44, 0.44, 0.072), cushion, { width: 2.4 });
  backPad.position.set(0, 0.80, -0.22);
  backPad.rotation.x = -0.08;
  g.add(backPad);
  const backStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.078), cushionTrim);
  backStripe.position.set(0, 0.82, -0.22);
  backStripe.rotation.x = -0.08;
  g.add(backStripe);
  for (const sx of [-1, 1]) {
    const postArm = solid(new THREE.BoxGeometry(0.032, 0.19, 0.036), darkMetal, { width: 1.6 });
    postArm.position.set(sx * 0.255, 0.56, -0.02);
    g.add(postArm);
    const padArm = solid(new THREE.BoxGeometry(0.062, 0.032, 0.30), darkMetal, { width: 2.0 });
    padArm.position.set(sx * 0.255, 0.665, 0.01);
    g.add(padArm);
  }
  return g;
}

export function makeVendingMachine() {
  const g = new THREE.Group();
  g.name = 'HeroVendingMachine';
  const bodyMat = toon('#2c3952');
  const redTrim = toon('#d93848');
  const darkRecess = toon('#141c2c');
  const chrome = toon('#e4edf7');
  const cabinet = solid(new THREE.BoxGeometry(0.96, 1.84, 0.68), bodyMat, { width: 2.8 });
  cabinet.position.set(0, 0.96, -0.02);
  g.add(cabinet);
  for (const sx of [-0.40, 0.40]) {
    for (const sz of [-0.26, 0.24]) {
      const foot = solid(new THREE.CylinderGeometry(0.036, 0.042, 0.045, 10), darkRecess, { width: 1.4 });
      foot.position.set(sx, 0.022, sz);
      g.add(foot);
    }
  }
  for (const sx of [-0.486, 0.486]) {
    const sideBand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.72, 0.56), redTrim);
    sideBand.position.set(sx, 0.96, -0.02);
    g.add(sideBand);
  }
  const header = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.20), new THREE.MeshBasicMaterial({ map: makeVendingHeaderTexture() }));
  header.position.set(0, 1.74, 0.326);
  g.add(header);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.06), flat('#e3f4ff'));
  interior.position.set(-0.11, 1.04, 0.325);
  g.add(interior);
  const winFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.06), darkRecess);
  winFrameTop.position.set(-0.11, 1.58, 0.35);
  const winFrameBot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.06), darkRecess);
  winFrameBot.position.set(-0.11, 0.50, 0.35);
  g.add(winFrameTop, winFrameBot);
  const snackColors = ['#ff4252', '#ffca28', '#29b6f6', '#66bb6a', '#ab47bc', '#ff7043'];
  for (let row = 0; row < 4; row++) {
    const sy = 1.42 - row * 0.265;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.020, 0.07), darkRecess);
    shelf.position.set(-0.11, sy - 0.088, 0.355);
    g.add(shelf);
    for (let col = 0; col < 4; col++) {
      const sx = -0.33 + col * 0.145;
      const c = snackColors[(row * 4 + col) % snackColors.length];
      if (row === 3) {
        const can = solid(new THREE.CylinderGeometry(0.036, 0.036, 0.115, 12), toon(c), { width: 1.5, shadow: false });
        can.position.set(sx, sy - 0.020, 0.356);
        g.add(can);
      } else {
        const bag = solid(new THREE.BoxGeometry(0.104, 0.148, 0.044), toon(c), { width: 1.6, shadow: false });
        bag.position.set(sx, sy - 0.004, 0.354);
        bag.rotation.z = ((row + col) % 2 === 0 ? 1 : -1) * 0.05;
        g.add(bag);
        const lbl = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.036, 0.048), flat('#ffffff'));
        lbl.position.set(sx, sy + 0.015, 0.355);
        lbl.rotation.z = bag.rotation.z;
        g.add(lbl);
      }
    }
  }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.06), new THREE.MeshBasicMaterial({ color: '#c4f0ff', transparent: true, opacity: 0.14, depthWrite: false }));
  glass.position.set(-0.11, 1.04, 0.386);
  g.add(glass);
  const panel = solid(new THREE.BoxGeometry(0.18, 0.62, 0.035), darkRecess, { width: 1.6 });
  panel.position.set(0.33, 1.24, 0.335);
  g.add(panel);
  const ledScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.055), flat('#38ff9c'));
  ledScreen.position.set(0.33, 1.46, 0.356);
  g.add(ledScreen);
  for (let kr = 0; kr < 4; kr++) {
    for (let kc = 0; kc < 3; kc++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.015), chrome);
      btn.position.set(0.29 + kc * 0.04, 1.34 - kr * 0.045, 0.356);
      g.add(btn);
    }
  }
  const bin = solid(new THREE.BoxGeometry(0.64, 0.26, 0.045), darkRecess, { width: 2.0 });
  bin.position.set(-0.11, 0.28, 0.335);
  g.add(bin);
  const handleGroup = new THREE.Group();
  handleGroup.name = 'VendingPullHandle';
  handleGroup.position.set(0.35, 0.68, 0.35);
  const hTop = solid(new THREE.BoxGeometry(0.042, 0.042, 0.10), chrome, { width: 2.0 });
  hTop.position.set(0, 0.16, 0.02);
  const hBot = solid(new THREE.BoxGeometry(0.042, 0.042, 0.10), chrome, { width: 2.0 });
  hBot.position.set(0, -0.16, 0.02);
  const hBar = solid(new THREE.CylinderGeometry(0.026, 0.026, 0.36, 14), chrome, { width: 2.4 });
  hBar.position.set(0, 0, 0.068);
  handleGroup.add(hTop, hBot, hBar);
  g.add(handleGroup);
  g.userData.handleWorldTarget = handleGroup;
  return g;
}

export function makeNecktie(color = '#d93848') {
  const g = new THREE.Group();
  const mat = toon(color);
  const knot = solid(new THREE.BoxGeometry(0.046, 0.038, 0.028), mat, { width: 1.6, shadow: false });
  g.add(knot);
  const blade = solid(new THREE.BoxGeometry(0.042, 0.19, 0.018), mat, { width: 1.8, shadow: false });
  blade.position.set(0, -0.11, 0.004);
  g.add(blade);
  const tip = solid(new THREE.ConeGeometry(0.030, 0.050, 4), mat, { width: 1.6, shadow: false });
  tip.rotation.x = Math.PI; tip.rotation.y = Math.PI / 4;
  tip.position.set(0, -0.228, 0.004);
  g.add(tip);
  return g;
}

// =========================================================================
// MAIN 5-SHADER SOC-ENVIRONMENT PLACE BUILDER: mood: 'office_20f'
// =========================================================================
export function makeOffice20FPlace(place, scene) {
  // Texel-snapped 4096x4096 calibrated warm daytime office lighting + sky gradient dome
  const sun = new THREE.DirectionalLight(new THREE.Color(0.96, 0.91, 0.80), Math.PI * 0.92);
  sun.position.set(-2.4, 5.4, 4.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 0.5, far: 24 });
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.0002;
  scene.add(sun, sun.target, new THREE.AmbientLight(new THREE.Color(0.38, 0.42, 0.54), Math.PI * 0.96));

  const rim = new THREE.DirectionalLight('#fff2d6', 1.35);
  rim.position.set(3.2, 4.4, -4.8);
  scene.add(rim);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { a: { value: new THREE.Color('#3fa4ef') }, b: { value: new THREE.Color('#c9efff') } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a,b; varying float h; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.02, 0.55, h)), 1.0); \n#include <colorspace_fragment>\n }',
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);

  // Shared 5-shader uniforms
  const noiseTex = makeSOCNoiseAtlas(256);
  const sharedU = {
    uNoise: { value: noiseTex },
    uRefl:  { value: null },
    uReflK: { value: 0.0 },
    uRes:   { value: new THREE.Vector2(1280, 720) },
    uFocus: { value: new THREE.Vector3(0, 0, 0) },
    uT:     { value: 0.0 },
  };

  const root = new THREE.Group();
  root.name = 'OfficeStage20F_5Shader';
  scene.add(root);

  const notInMirror = [];

  // Pillar 2: Polished Tiled Office Floor with Half-Res Fresnel Mirror Reflection
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 7.6).rotateX(-Math.PI / 2),
    makeOfficeFloorMaterial(makeTiledFloorTexture(), sharedU)
  );
  floor.receiveShadow = true;
  root.add(floor);
  notInMirror.push(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2).rotateX(-Math.PI / 2), toon('#4a7c9b'));
  rug.position.set(1.65, 0.005, -1.25);
  rug.receiveShadow = true;
  root.add(rug);
  notInMirror.push(rug);

  const rugBorder = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 2.02).rotateX(-Math.PI / 2), toon('#5c92b3'));
  rugBorder.position.set(1.65, 0.008, -1.25);
  rugBorder.receiveShadow = true;
  root.add(rugBorder);
  notInMirror.push(rugBorder);

  // Pillar 3: Office Walls with 3-Octave Grain & Vertical Floor/Ceiling Contact AO
  const mullionMat = toon('#242b3b');
  const wallMat = makeOfficeWallMaterial('#f2efe8', 3.2, sharedU);
  const trimMat = toon('#323b4f');
  const oakMat = toon('#c78f56');

  const kneeWall = solid(new THREE.BoxGeometry(9.4, 0.42, 0.18), wallMat, { width: 2.2 });
  kneeWall.position.set(0, 0.21, -3.65);
  root.add(kneeWall);
  const topBeam = solid(new THREE.BoxGeometry(9.4, 0.24, 0.22), mullionMat, { width: 2.2 });
  topBeam.position.set(0, 3.05, -3.65);
  root.add(topBeam);
  for (const mx of [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5]) {
    const pil = solid(new THREE.BoxGeometry(0.11, 2.85, 0.14), mullionMat, { width: 1.8 });
    pil.position.set(mx, 1.62, -3.65);
    root.add(pil);
  }
  const transom = solid(new THREE.BoxGeometry(9.4, 0.07, 0.10), mullionMat, { width: 1.6 });
  transom.position.set(0, 2.25, -3.65);
  root.add(transom);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.65), new THREE.MeshBasicMaterial({ color: '#d6f2ff', transparent: true, opacity: 0.10, depthWrite: false }));
  winGlass.position.set(0, 1.65, -3.62);
  root.add(winGlass);

  // 3D City Skyline outside 20th-floor window
  const skyline = new THREE.Group();
  const bldgColors = ['#7c9ec2', '#95b2d1', '#6e8fb5', '#a9c3de', '#829fc4', '#b4cce3'];
  const towers = [
    [-11.5, -18, 2.6, 14, 2.6], [-8.0, -15, 2.4, 18, 2.4], [-4.8, -19, 3.0, 12, 2.8],
    [-1.8, -16, 2.5, 21, 2.5], [1.6, -20, 3.2, 16, 3.0], [5.0, -15, 2.6, 19, 2.5],
    [8.4, -18, 2.8, 15, 2.6], [11.8, -16, 2.6, 17, 2.4],
  ];
  towers.forEach(([bx, bz, bw, bh, bd], idx) => {
    const bldg = solid(new THREE.BoxGeometry(bw, bh, bd), toon(bldgColors[idx % bldgColors.length]), { width: 1.5, shadow: false });
    bldg.position.set(bx, bh * 0.5 - 6.5, bz);
    skyline.add(bldg);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.78, bh * 0.65), flat('#dceeff'));
    band.position.set(bx, bh * 0.52 - 6.5, bz + bd * 0.5 + 0.02);
    skyline.add(band);
  });
  for (const [cx, cy, cz, cs] of [[-7.5, 4.2, -22, 1.4], [0.5, 5.2, -25, 1.8], [7.8, 3.8, -21, 1.5]]) {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(cs, 14, 10), flat('#ffffff'));
    cloud.scale.set(2.1, 0.72, 0.85);
    cloud.position.set(cx, cy, cz);
    skyline.add(cloud);
  }
  root.add(skyline);

  const leftWall = solid(new THREE.BoxGeometry(0.18, 3.2, 7.6), wallMat, { width: 2.2, shadow: false });
  leftWall.position.set(-4.65, 1.6, 0.1);
  root.add(leftWall);
  const rightWall = solid(new THREE.BoxGeometry(0.18, 3.2, 7.6), wallMat, { width: 2.2, shadow: false });
  rightWall.position.set(4.65, 1.6, 0.1);
  root.add(rightWall);
  for (let i = 0; i < 9; i++) {
    const slat = solid(new THREE.BoxGeometry(0.04, 2.75, 0.10), oakMat, { width: 1.2, shadow: false });
    slat.position.set(-4.52, 1.52, -2.6 + i * 0.24);
    root.add(slat);
  }
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.10), new THREE.MeshBasicMaterial({ map: makePosterTexture('STAY CALM', 'ZERO BOUNCE') }));
  poster.position.set(4.52, 1.72, -1.1);
  poster.rotation.y = -Math.PI / 2;
  root.add(poster);

  // Breakable Drop-Ceiling Grid
  const ceilingGroup = new THREE.Group();
  const ceilSlab = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 7.6).rotateX(Math.PI / 2), toon('#eef2f7'));
  ceilSlab.position.y = 3.16;
  ceilingGroup.add(ceilSlab);
  for (const lx of [-2.2, 0.0, 2.2]) {
    for (const lz of [-1.8, 0.4]) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.65).rotateX(Math.PI / 2), flat('#ffffff'));
      panel.position.set(lx, 3.145, lz);
      ceilingGroup.add(panel);
    }
  }
  const ceilingHole = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14).rotateX(Math.PI / 2), flat('#151926'));
  ceilingHole.position.set(-0.55, 3.14, 0.25);
  ceilingHole.visible = false;
  ceilingGroup.add(ceilingHole);
  root.add(ceilingGroup);

  // Boss Executive Desk + Hero Cubicle + Plant + Water Cooler
  const desk = new THREE.Group();
  desk.position.set(1.75, 0, -1.55);
  const deskTop = solid(new THREE.BoxGeometry(1.75, 0.075, 0.86), oakMat, { width: 2.2 });
  deskTop.position.y = 0.74;
  desk.add(deskTop);
  for (const sx of [-0.76, 0.76]) {
    const leg = solid(new THREE.BoxGeometry(0.07, 0.72, 0.72), trimMat, { width: 2.0 });
    leg.position.set(sx, 0.36, 0);
    desk.add(leg);
  }
  const monStand = solid(new THREE.BoxGeometry(0.18, 0.14, 0.12), trimMat, { width: 1.5 });
  monStand.position.set(0.25, 0.84, -0.18);
  desk.add(monStand);
  const monFrame = solid(new THREE.BoxGeometry(0.68, 0.40, 0.045), trimMat, { width: 2.0 });
  monFrame.position.set(0.25, 1.08, -0.18);
  monFrame.rotation.y = -0.18;
  desk.add(monFrame);
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ map: makeMonitorTexture() }));
  monScreen.position.set(0.25, 1.08, -0.154);
  monScreen.rotation.y = -0.18;
  desk.add(monScreen);
  const nameplate = solid(new THREE.BoxGeometry(0.26, 0.075, 0.06), toon('#f0be3c'), { width: 1.5 });
  nameplate.position.set(-0.42, 0.81, 0.28);
  desk.add(nameplate);
  root.add(desk);

  const cubDesk = new THREE.Group();
  cubDesk.position.set(-2.35, 0, -1.55);
  const cubTop = solid(new THREE.BoxGeometry(1.45, 0.065, 0.76), toon('#e9edf2'), { width: 2.0 });
  cubTop.position.y = 0.74;
  cubDesk.add(cubTop);
  for (const sx of [-0.64, 0.64]) {
    const leg = solid(new THREE.BoxGeometry(0.06, 0.72, 0.64), trimMat, { width: 1.8 });
    leg.position.set(sx, 0.36, 0);
    cubDesk.add(leg);
  }
  const divider = solid(new THREE.BoxGeometry(1.48, 0.56, 0.06), toon('#3b83a8'), { width: 2.0 });
  divider.position.set(0, 1.02, -0.38);
  cubDesk.add(divider);
  root.add(cubDesk);

  const plant = new THREE.Group();
  plant.position.set(-3.55, 0, -2.75);
  const pot = solid(new THREE.CylinderGeometry(0.20, 0.15, 0.38, 14), toon('#d9794c'), { width: 2.0 });
  pot.position.y = 0.19;
  plant.add(pot);
  const leafMat = toon('#3fa35b');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = solid(new THREE.SphereGeometry(0.16, 10, 8), leafMat, { width: 1.6 });
    leaf.scale.set(1.4, 0.5, 0.85);
    leaf.position.set(Math.cos(a) * 0.16, 0.56 + (i % 2) * 0.16, Math.sin(a) * 0.16);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.35;
    plant.add(leaf);
  }
  root.add(plant);

  const cooler = new THREE.Group();
  cooler.position.set(-1.10, 0, -2.95);
  const cBase = solid(new THREE.BoxGeometry(0.36, 0.92, 0.36), toon('#f2f5f9'), { width: 2.0 });
  cBase.position.y = 0.46;
  cooler.add(cBase);
  const jug = solid(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16), toon('#6fd2ff', { transparent: true, opacity: 0.78 }), { width: 1.8 });
  jug.position.y = 1.13;
  cooler.add(jug);
  root.add(cooler);

  // Pillar 4: Fresnel-Faded Additive Volumetric Window Sunbeams
  const beamMat = makeSunbeamMaterial(sharedU);
  for (const bx of [-1.8, 0.0, 1.8]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 4.4, 24, 1, true), beamMat);
    cone.position.set(bx, 1.55, -1.75);
    cone.rotation.x = 0.42;
    root.add(cone);
    notInMirror.push(cone);
  }

  // Pillar 5: Twinkling Focus-Pool Office Dust Motes
  const motes = makeOfficeMotes(sharedU, 44);
  root.add(motes);
  notInMirror.push(motes);

  // Half-Res Blurry Fresnel Mirror Reflection Pass (exact SOC-Environment formula)
  let mirrorRT = null;
  let mirrorW = 0, mirrorH = 0;
  const mirrorCam = new THREE.PerspectiveCamera();
  mirrorCam.matrixAutoUpdate = false;

  function beforeRender(renderer, cam, focusPos, W, H) {
    sharedU.uRes.value.set(W, H);
    if (focusPos) sharedU.uFocus.value.copy(focusPos);

    // Texel-snap 4096x4096 shadow camera around focusPos
    const texel = 13.0 / 4096;
    const fx = Math.round((focusPos ? focusPos.x : 0) / texel) * texel;
    const fz = Math.round((focusPos ? focusPos.z : 0) / texel) * texel;
    sun.target.position.set(fx, 0, fz);
    sun.position.set(fx - 2.4, 5.4, fz + 4.6);

    const mw = Math.max(256, Math.round(W * 0.5));
    const mh = Math.max(144, Math.round(H * 0.5));
    if (!mirrorRT || mirrorW !== mw || mirrorH !== mh) {
      if (mirrorRT) mirrorRT.dispose();
      mirrorRT = new THREE.WebGLRenderTarget(mw, mh, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
      mirrorW = mw; mirrorH = mh;
    }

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
    root,
    ceilingGroup,
    ceilingHole,
    skyline,
    update: (t) => { sharedU.uT.value = t; },
    beforeRender,
  };
}

// Backwards-compatible alias
export function buildOfficeStage(scene) {
  return makeOffice20FPlace({ mood: 'office_20f' }, scene);
}
