// kit/fsq_sets.js — 4 Independent 5-Shader SOC-Environment Sets for "1-Meter Frozen Square"
//   Set 1: backyard_sunset      (Golden-Hour Backyard + Cedar Fence + Garden Shed + Sunbeams)
//   Set 2: kitchen_morning      (TOI-Style Sunlit Kitchen + Patterned Tiles + Diagonal Window Shadows + 98°F Gauge + Day 4 Calendar)
//   Set 3: neighbor_porch       (Neighbor's Upper Teal Porch + Glowing Sconce + Fence Pickets + Dusk Sky)
//   Set 4: midnight_containment (Nocturnal Containment Yard + Twin Volumetric Searchlights + Hazard Barricades + Federal SUVs)
// Full 5-Shader Parity: RS() 256x256 value-noise atlas, floor.glsl focus-pool + half-res Fresnel mirror pass,
// wall.glsl contact AO, cone.frag.glsl Fresnel volumetric shafts, motes.glsl twinkling dust motes, 4096x4096 shadows.
import { THREE, toon, flat, solid } from './toon.js';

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
      a[h] = Math.round(sat((u[0] - 0.2) / 0.6) * 255);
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

function makeCanvasTex(w, h, fn, repeatX = 1, repeatY = 1) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

// Pillar 2: SOC Floor Material (focus pool + noise + Fresnel mirror reflection)
function makeSOCFloorMat(tex, sharedU, reflStrength = 0.22, edgeTint = [0.78, 0.80, 0.90]) {
  const mat = toon('#ffffff', { map: tex });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedU, {
      uEdgeTint: { value: new THREE.Vector3(...edgeTint) },
      uFloorRefl: { value: reflStrength },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vW;
        uniform sampler2D uNoise;
        uniform sampler2D uRefl;
        uniform float uReflK;
        uniform float uFloorRefl;
        uniform vec2 uRes;
        uniform vec3 uFocus;
        uniform vec3 uEdgeTint;`)
      .replace('#include <dithering_fragment>', `{
        vec3 c = gl_FragColor.rgb;
        float around = length(vW.xz - uFocus.xz * 0.65);
        float pool = smoothstep(8.5, 1.6, around);
        vec2 p = vW.xz;
        float n1 = texture2D(uNoise, p * 0.16).r;
        float n2 = texture2D(uNoise, p * 0.55 + 0.2).g;
        c *= 0.93 + 0.10 * (n1 - 0.5) + 0.05 * (n2 - 0.5);
        c *= mix(uEdgeTint, vec3(1.04, 1.01, 0.97), pool);
        if (uReflK > 0.0 && uFloorRefl > 0.01) {
          vec2 q = gl_FragCoord.xy / uRes;
          q.y = 1.0 - q.y;
          vec3 r = texture2D(uRefl, q).rgb;
          vec3 Vv = normalize(cameraPosition - vW);
          float f = mix(0.06, 0.35, pow(1.0 - max(Vv.y, 0.0), 3.0));
          c = mix(c, r, f * uReflK * uFloorRefl);
        }
        gl_FragColor.rgb = c;
      }
      #include <dithering_fragment>`);
  };
  return mat;
}

// Pillar 3: SOC Wall Material (vertical contact AO + subtle surface noise)
function makeSOCWallMat(colorOrTex, sharedU, isTex = false) {
  const mat = isTex ? toon('#ffffff', { map: colorOrTex }) : toon(colorOrTex);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedU);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform sampler2D uNoise;')
      .replace('#include <dithering_fragment>', `{
        float n = texture2D(uNoise, vW.xy * 0.22).r;
        float ao = mix(0.76, 1.0, smoothstep(0.0, 0.85, vW.y));
        gl_FragColor.rgb *= (0.94 + 0.09 * (n - 0.5)) * ao;
      }
      #include <dithering_fragment>`);
  };
  return mat;
}

// Pillar 4: Fresnel Volumetric Light Cone
function makeVolumetricCone(color, radius = 2.1, height = 7.5, opacity = 0.22) {
  const geo = new THREE.ConeGeometry(radius, height, 28, 1, true);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float fres = pow(abs(dot(normalize(vN), normalize(vV))), 1.45);
        float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        gl_FragColor = vec4(uColor, fres * fade * uOpacity);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// Pillar 5: Twinkling Atmospheric Dust Motes
function makeMotes(count, colorHex, bounds = [6, 3.2, 5]) {
  let seed = 1337;
  const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pos = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (R() - 0.5) * bounds[0];
    pos[i * 3 + 1] = 0.25 + R() * bounds[1];
    pos[i * 3 + 2] = (R() - 0.5) * bounds[2];
    phase[i] = R() * 6.28;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(colorHex) } },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vA;
      void main() {
        vec3 p = position;
        p.y += sin(uTime * 0.9 + aPhase) * 0.14;
        p.x += cos(uTime * 0.6 + aPhase) * 0.10;
        vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.2 + aPhase));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(24.0 / -mv.z, 2.5, 9.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d) * vA * 0.72;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.mat = mat;
  return pts;
}

// ---- SET 1: GOLDEN-HOUR SUBURBAN BACKYARD ----
function buildBackyardSunset(sharedU) {
  const g = new THREE.Group();
  const grassTex = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6da847'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % w, y = (i * 137) % h;
      c.fillStyle = i % 3 === 0 ? '#5b943a' : '#83bc52';
      c.fillRect(x, y, 6, 16);
    }
  }, 6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI * 0.5), makeSOCFloorMat(grassTex, sharedU, 0.08, [0.76, 0.72, 0.88]));
  floor.receiveShadow = true;
  g.add(floor);

  // Stone stepping path leading to the brass square
  for (let i = 0; i < 4; i++) {
    const st = solid(new THREE.BoxGeometry(0.75, 0.035, 0.48), toon('#b9aa92'), { width: 1.5, shadow: false });
    st.position.set(0.05 * (i % 2 ? 1 : -1), 0.018, 1.15 + i * 0.65);
    st.receiveShadow = true;
    g.add(st);
  }

  // Tall warm cedar wooden backyard fence
  const fenceMat = makeSOCWallMat('#9e6438', sharedU);
  const railMat = toon('#784824');
  for (let i = -8; i <= 8; i++) {
    const plank = solid(new THREE.BoxGeometry(0.46, 2.05, 0.08), fenceMat, { width: 1.8 });
    plank.position.set(i * 0.49, 1.025, -2.15);
    plank.receiveShadow = true;
    g.add(plank);
  }
  for (const ry of [0.55, 1.55]) {
    const rail = solid(new THREE.BoxGeometry(8.5, 0.12, 0.11), railMat, { width: 1.6 });
    rail.position.set(0, ry, -2.12);
    g.add(rail);
  }

  // Cozy wooden garden shed on left BG
  const shed = solid(new THREE.BoxGeometry(2.1, 2.1, 1.8), makeSOCWallMat('#b85d3c', sharedU), { width: 2.2 });
  shed.position.set(-3.3, 1.05, -3.4);
  const roof = solid(new THREE.ConeGeometry(1.75, 0.95, 4).rotateY(Math.PI * 0.25), toon('#4e3832'), { width: 2.0 });
  roof.position.set(-3.3, 2.55, -3.4);
  g.add(shed, roof);

  // Lush stylized backyard trees behind fence
  for (const [tx, tz, sc] of [[2.8, -3.5, 1.1], [-1.2, -4.4, 1.3], [4.6, -2.8, 0.95]]) {
    const trunk = solid(new THREE.CylinderGeometry(0.18 * sc, 0.24 * sc, 2.1 * sc, 10), toon('#6e462a'), { width: 1.8 });
    trunk.position.set(tx, 1.05 * sc, tz);
    const crown = solid(new THREE.SphereGeometry(1.15 * sc, 16, 12), toon('#4c9442'), { width: 2.2 });
    crown.position.set(tx, 2.45 * sc, tz);
    g.add(trunk, crown);
  }

  // Golden-hour volumetric sunbeam cones
  const beam1 = makeVolumetricCone('#ffbe66', 2.2, 7.2, 0.22);
  beam1.position.set(-1.6, 3.2, -0.8); beam1.rotation.z = -0.35;
  const beam2 = makeVolumetricCone('#ffd68a', 1.7, 6.4, 0.16);
  beam2.position.set(1.5, 3.1, -1.2); beam2.rotation.z = -0.35;
  const motes = makeMotes(48, '#ffe29c', [6.5, 3.0, 5.0]);
  g.add(beam1, beam2, motes);

  return { group: g, motes };
}

// ---- SET 2: TOI-STYLE SUNLIT KITCHEN (Patterned Tiles + Diagonal Window Sunlight Shadows) ----
function buildKitchenMorning(sharedU) {
  const g = new THREE.Group();
  // Patterned TOI-style ceramic kitchen floor tiles!
  const tileTex = makeCanvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f2ede0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c8c0ae'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#477cb8';
    c.beginPath(); c.moveTo(w / 2, 24); c.lineTo(w - 24, h / 2); c.lineTo(w / 2, h - 24); c.lineTo(24, h / 2); c.closePath(); c.fill();
    c.fillStyle = '#e89038';
    c.beginPath(); c.arc(w / 2, h / 2, 26, 0, Math.PI * 2); c.fill();
  }, 12, 12);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI * 0.5), makeSOCFloorMat(tileTex, sharedU, 0.26, [0.88, 0.85, 0.90]));
  floor.receiveShadow = true;
  g.add(floor);

  // Warm honey-yellow wallpaper with diagonal golden window sunlight slices!
  const wallTex = makeCanvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#f2be6b'; c.fillRect(0, 0, w, h);
    // Subtle cozy wallpaper dots
    c.fillStyle = '#e5aa50';
    for (let y = 24; y < h; y += 52) for (let x = 24; x < w; x += 52) {
      c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
    }
    // Lower crisp cream wainscot
    c.fillStyle = '#f5eee0'; c.fillRect(0, h * 0.68, w, h * 0.32);
    c.fillStyle = '#d49a48'; c.fillRect(0, h * 0.67, w, 12);
    // TOI signature diagonal golden window-pane sunlight shafts on wall!
    c.save();
    c.fillStyle = 'rgba(255, 248, 200, 0.42)';
    for (const ox of [140, 310, 560, 730]) {
      c.beginPath();
      c.moveTo(ox, 40); c.lineTo(ox + 130, 40); c.lineTo(ox + 260, 340); c.lineTo(ox + 130, 340);
      c.closePath(); c.fill();
    }
    c.restore();
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), makeSOCWallMat(wallTex, sharedU, true));
  backWall.position.set(0, 2.2, -1.85);
  backWall.receiveShadow = true;
  g.add(backWall);

  // Sleek oak kitchen counter + teal cabinets
  const counter = solid(new THREE.BoxGeometry(5.6, 0.92, 0.82), toon('#3b7a78'), { width: 2.0 });
  counter.position.set(0, 0.46, -1.42);
  const top = solid(new THREE.BoxGeometry(5.8, 0.08, 0.90), toon('#e8d9be'), { width: 1.8 });
  top.position.set(0, 0.95, -1.42);
  g.add(counter, top);

  // Oversized "98°F JULY" Wall Thermometer (left wall)
  const thermTex = makeCanvasTex(256, 384, (c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#332820'; c.lineWidth = 12; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#e02828'; c.font = '900 66px "Trebuchet MS", Arial, sans-serif';
    c.textAlign = 'center'; c.fillText('98°F', w / 2, 118);
    c.fillStyle = '#242c3c'; c.font = '900 44px "Trebuchet MS", Arial, sans-serif';
    c.fillText('JULY', w / 2, 186);
    c.fillStyle = '#e02828'; c.fillRect(108, 214, 40, 115);
    c.beginPath(); c.arc(128, 332, 34, 0, Math.PI * 2); c.fill();
  });
  const therm = solid(new THREE.BoxGeometry(0.56, 0.82, 0.05), toon('#ffffff', { map: thermTex }), { width: 1.6 });
  therm.position.set(-1.35, 1.88, -1.80);
  g.add(therm);

  // Oversized "DAY 4 — 3 DAYS LATER" Wall Calendar (right wall)
  const calTex = makeCanvasTex(320, 384, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d62828'; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#ffffff'; c.font = '900 42px "Trebuchet MS", Arial, sans-serif';
    c.textAlign = 'center'; c.fillText('JULY · THU', w / 2, 64);
    c.fillStyle = '#1d2434'; c.font = '900 128px "Trebuchet MS", Arial, sans-serif';
    c.fillText('DAY 4', w / 2, 248);
    c.fillStyle = '#248f48'; c.font = '900 32px "Trebuchet MS", Arial, sans-serif';
    c.fillText('3 DAYS LATER', w / 2, 336);
  });
  const cal = solid(new THREE.BoxGeometry(0.68, 0.82, 0.05), toon('#ffffff', { map: calTex }), { width: 1.6 });
  cal.position.set(1.28, 1.88, -1.80);
  g.add(cal);

  // Potted leafy plant on counter
  const pot = solid(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 12), toon('#c8643a'), { width: 1.6 });
  pot.position.set(-2.15, 1.11, -1.42);
  const bush = solid(new THREE.SphereGeometry(0.24, 12, 10), toon('#3f9646'), { width: 1.6 });
  bush.position.set(-2.15, 1.35, -1.42);
  g.add(pot, bush);

  // Warm sunbeam + floating motes
  const beam = makeVolumetricCone('#ffe39e', 1.8, 6.2, 0.18);
  beam.position.set(-1.1, 2.8, -0.6); beam.rotation.z = -0.45;
  const motes = makeMotes(36, '#fff2c4', [5.0, 2.8, 3.8]);
  g.add(beam, motes);

  return { group: g, motes };
}

// ---- SET 3: NEIGHBOR'S UPPER TEAL PORCH & FENCE LINE ----
function buildNeighborPorch(sharedU) {
  const g = new THREE.Group();
  const deckTex = makeCanvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#6c503c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4a3526'; c.lineWidth = 5;
    for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, 6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI * 0.5), makeSOCFloorMat(deckTex, sharedU, 0.14, [0.65, 0.72, 0.88]));
  floor.receiveShadow = true;
  g.add(floor);

  // Teal clapboard neighbor house wall behind
  const sidingTex = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#2e6f78'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#255a62';
    for (let y = 0; y < h; y += 42) c.fillRect(0, y, w, 7);
  }, 3, 2);
  const houseWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.6), makeSOCWallMat(sidingTex, sharedU, true));
  houseWall.position.set(0, 2.3, -1.75);
  g.add(houseWall);

  // Warm glowing neighbor window + shutters
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.35), flat('#ffd578'));
  winGlow.position.set(-1.35, 1.95, -1.72);
  const frame = solid(new THREE.BoxGeometry(1.58, 1.48, 0.08), toon('#f0ece2'), { width: 1.6 });
  frame.position.set(-1.35, 1.95, -1.75);
  g.add(frame, winGlow);

  // Warm glowing porch sconce lamp
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), flat('#ffe38f'));
  lamp.position.set(1.25, 2.12, -1.60);
  g.add(lamp);

  // Foreground wooden fence pickets that Mrs. Gable leans over!
  for (let i = -6; i <= 6; i++) {
    const picket = solid(new THREE.BoxGeometry(0.32, 1.05, 0.08), toon('#a66c3e'), { width: 1.8 });
    picket.position.set(i * 0.36, 0.525, 0.58);
    g.add(picket);
  }
  const topRail = solid(new THREE.BoxGeometry(4.8, 0.09, 0.12), toon('#7d4d27'), { width: 1.6 });
  topRail.position.set(0, 1.04, 0.58);
  g.add(topRail);

  // Porch warm cone + twilight motes
  const cone = makeVolumetricCone('#ffcf75', 1.45, 4.4, 0.24);
  cone.position.set(1.25, 1.35, -1.30);
  const motes = makeMotes(32, '#ffd88a', [4.8, 2.6, 3.6]);
  g.add(cone, motes);

  return { group: g, motes };
}

// ---- SET 4: MIDNIGHT FEDERAL CONTAINMENT YARD ----
function buildMidnightContainment(sharedU) {
  const g = new THREE.Group();
  const nightGrassTex = makeCanvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1e2c38'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      c.fillStyle = i % 2 ? '#182430' : '#263948';
      c.fillRect((i * 59) % w, (i * 97) % h, 8, 12);
    }
  }, 8, 8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI * 0.5), makeSOCFloorMat(nightGrassTex, sharedU, 0.34, [0.42, 0.48, 0.68]));
  floor.receiveShadow = true;
  g.add(floor);

  // Yellow-Black "CONTAINMENT ZONE" Hazard Barricades framing left & right
  const barTex = makeCanvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#ffd026'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#161820';
    for (let x = -128; x < w + 128; x += 64) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 28, 0); c.lineTo(x - 16, h); c.lineTo(x - 44, h); c.closePath(); c.fill();
    }
    c.fillStyle = '#161820'; c.fillRect(70, 26, w - 140, 76);
    c.fillStyle = '#ffd026'; c.font = '900 38px "Trebuchet MS", Arial, sans-serif';
    c.textAlign = 'center'; c.fillText('CONTAINMENT ZONE', w / 2, 78);
  });
  for (const [bx, bz, ry] of [[-1.75, -1.05, 0.38], [1.85, -1.00, -0.35], [-1.95, 1.05, -0.42]]) {
    const bar = solid(new THREE.BoxGeometry(1.55, 0.34, 0.08), toon('#ffffff', { map: barTex }), { width: 1.8 });
    bar.position.set(bx, 0.72, bz); bar.rotation.y = ry;
    g.add(bar);
    for (const lx of [-0.62, 0.62]) {
      const leg = solid(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 8), toon('#3a4254'), { width: 1.2 });
      leg.position.set(bx + Math.cos(ry) * lx, 0.44, bz - Math.sin(ry) * lx);
      g.add(leg);
    }
  }

  // Dark Federal SUV silhouettes in deep background with glowing amber/blue roof beacons
  for (const [vx, vz, ry] of [[-2.9, -3.5, 0.32], [2.9, -3.4, -0.35]]) {
    const suv = new THREE.Group();
    const hull = solid(new THREE.BoxGeometry(2.2, 0.82, 1.05), toon('#161b28'), { width: 2.0 });
    hull.position.y = 0.56;
    const cabin = solid(new THREE.BoxGeometry(1.25, 0.55, 0.94), toon('#1e2638'), { width: 1.8 });
    cabin.position.set(-0.08, 1.20, 0);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.18), flat('#38c8ff'));
    beacon.position.set(-0.08, 1.52, 0);
    suv.add(hull, cabin, beacon);
    suv.position.set(vx, 0, vz);
    suv.rotation.y = ry;
    g.add(suv);
  }

  // Twin dramatic volumetric floodlight cones cutting down on the brass square!
  const beamL = makeVolumetricCone('#9be8ff', 1.85, 7.6, 0.28);
  beamL.position.set(-1.35, 3.3, -0.45); beamL.rotation.z = -0.32;
  const beamR = makeVolumetricCone('#bfefff', 1.85, 7.6, 0.28);
  beamR.position.set(1.35, 3.3, -0.45); beamR.rotation.z = 0.32;
  const motes = makeMotes(64, '#a8ecff', [6.8, 3.4, 5.4]);
  g.add(beamL, beamR, motes);

  return { group: g, motes };
}

// ---- MASTER 4-SET CONTROLLER ----
const SET_LIGHTING = {
  backyard_sunset: {
    top: '#4a4388', low: '#ff9d5c', fog: '#d98c68',
    keyColor: '#ffd096', keyInt: 3.1, keyPos: [-3.2, 5.2, 4.0],
    rimColor: '#98c4ff', rimInt: 1.55, rimPos: [2.8, 3.2, -4.2],
    ambColor: '#6f628e', ambInt: 1.15,
  },
  kitchen_morning: {
    top: '#7cbce8', low: '#ffe4ad', fog: '#f2d9b3',
    keyColor: '#fff0c8', keyInt: 2.95, keyPos: [-3.4, 5.6, 3.8],
    rimColor: '#a8d8ff', rimInt: 1.35, rimPos: [2.6, 3.0, -3.2],
    ambColor: '#998878', ambInt: 1.25,
  },
  neighbor_porch: {
    top: '#1e2752', low: '#596394', fog: '#2d355e',
    keyColor: '#ffc878', keyInt: 2.85, keyPos: [2.4, 4.4, 3.6],
    rimColor: '#76b4ff', rimInt: 1.65, rimPos: [-3.0, 3.2, -3.5],
    ambColor: '#4e5884', ambInt: 1.10,
  },
  midnight_containment: {
    top: '#090d1e', low: '#1a2848', fog: '#101930',
    keyColor: '#cceeff', keyInt: 3.25, keyPos: [0.2, 6.2, 3.4],
    rimColor: '#38d8ff', rimInt: 2.15, rimPos: [-2.8, 3.4, -3.8],
    ambColor: '#2e3e66', ambInt: 0.92,
  },
};

export function makeFrozenSquareSets(place = {}, scene) {
  const noiseTex = makeSOCNoiseAtlas(256);
  const reflRT = new THREE.WebGLRenderTarget(480, 270, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const sharedU = {
    uNoise: { value: noiseTex },
    uRefl: { value: reflRT.texture },
    uReflK: { value: 1.0 },
    uRes: { value: new THREE.Vector2(1280, 720) },
    uFocus: { value: new THREE.Vector3(0, 0, 0) },
  };

  // Cinematic 3-point lighting rig (Golden/Moody Key + Crisp Back Rim + Grounded Ambient)
  const key = new THREE.DirectionalLight('#ffd096', 3.1);
  key.position.set(-3.2, 5.2, 4.0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 26 });
  key.shadow.normalBias = 0.015;
  key.shadow.bias = -0.0002;

  const rim = new THREE.DirectionalLight('#98c4ff', 1.55);
  rim.position.set(2.8, 3.2, -4.2);

  const amb = new THREE.AmbientLight('#6f628e', 1.15);
  scene.add(key, key.target, rim, amb);

  // Dynamic Sky Gradient Dome
  const skyU = { a: { value: new THREE.Color('#4a4388') }, b: { value: new THREE.Color('#ff9d5c') } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(110, 28, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyU,
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a,b; varying float h; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.04, 0.52, h)), 1.0); \n#include <colorspace_fragment>\n }',
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);

  const sets = {
    backyard_sunset: buildBackyardSunset(sharedU),
    kitchen_morning: buildKitchenMorning(sharedU),
    neighbor_porch: buildNeighborPorch(sharedU),
    midnight_containment: buildMidnightContainment(sharedU),
  };
  Object.values(sets).forEach((s) => { s.group.visible = false; scene.add(s.group); });

  let currentId = null;
  function setActive(id) {
    const target = sets[id] ? id : 'backyard_sunset';
    if (currentId === target) return;
    currentId = target;
    for (const [k, s] of Object.entries(sets)) s.group.visible = (k === target);
    const L = SET_LIGHTING[target];
    skyU.a.value.set(L.top);
    skyU.b.value.set(L.low);
    scene.fog = new THREE.Fog(L.fog, 14, 52);
    key.color.set(L.keyColor); key.intensity = L.keyInt; key.position.set(...L.keyPos);
    rim.color.set(L.rimColor); rim.intensity = L.rimInt; rim.position.set(...L.rimPos);
    amb.color.set(L.ambColor); amb.intensity = L.ambInt;
  }

  setActive(place.activeSet || 'backyard_sunset');
  const schedule = place.setSchedule || null;

  const mirCam = new THREE.PerspectiveCamera();
  return {
    setActive,
    update(t) {
      if (schedule) {
        let pick = schedule[0].set;
        for (const row of schedule) if (t >= row.at) pick = row.set;
        setActive(pick);
      }
      const cur = sets[currentId];
      if (cur && cur.motes) cur.motes.userData.mat.uniforms.uTime.value = t;
    },
    beforeRender(renderer, cam, focusPos, W, H) {
      sharedU.uRes.value.set(W, H);
      if (focusPos) sharedU.uFocus.value.copy(focusPos);
      // Half-res Fresnel mirror pass (SOC-Environment Pillar 2)
      const prev = renderer.getRenderTarget();
      sharedU.uReflK.value = 0.0;
      mirCam.copy(cam);
      mirCam.position.y = -cam.position.y;
      mirCam.up.set(0, -1, 0);
      const tgt = new THREE.Vector3();
      cam.getWorldDirection(tgt);
      tgt.y = -tgt.y;
      mirCam.lookAt(mirCam.position.clone().add(tgt));
      mirCam.updateMatrixWorld();
      renderer.setRenderTarget(reflRT);
      renderer.clear();
      renderer.render(scene, mirCam);
      renderer.setRenderTarget(prev);
      sharedU.uReflK.value = 1.0;
    },
  };
}
