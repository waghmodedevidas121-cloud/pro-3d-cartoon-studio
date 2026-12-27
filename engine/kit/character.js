// The starter character. Pick a head shape, body preset, something on top, an outfit and colours; everything else is taken care of.
import { THREE, V, toon, skinTone, solid, skin, blob, bend, Tube, tube, joint, mix, clamp, ease } from './toon.js';
import { makeFace } from './face.js';

export const HEADS = {
  block: { p: 4.2, s: [0.292, 0.285, 0.272], face: { y: -0.015, gap: 0.112, size: 1 } },
  round: { p: 2, s: [0.335, 0.32, 0.315], face: { y: -0.02, gap: 0.108, size: 1 } },
  tall: { p: 2.5, s: [0.285, 0.365, 0.275], face: { y: -0.035, gap: 0.1, size: 0.97 } },
  wide: { p: 2.7, s: [0.385, 0.275, 0.305], face: { y: -0.015, gap: 0.135, size: 1.03 } },
  drop: { p: 2, s: [0.325, 0.3, 0.31], drop: true, face: { y: -0.06, gap: 0.108, size: 0.98 } },
};
export const TOPS = ['none', 'sprout', 'spikes', 'short', 'long', 'ponytail', 'cap', 'beanie', 'messy_quiff', 'bald_tufts', 'curly_puff'];
export const OUTFITS = ['hoodie', 'tee', 'overalls', 'vest', 'bare_warrior', 'office_shirt', 'suit', 'cardigan'];
export const BOTTOMS = ['pants', 'shorts', 'dhoti'];

// Frozen default chibi constants (used by moves.js / strikes.js / gestures.js)
const HIP = 0.553, SHOULDER = V(0.158, 0.395, 0), NECK = 0.47, UP = 0.185, FORE = 0.185, THIGH = 0.235, SHIN = 0.235, ANKLE = 0.075, sgn = [1, -1];
export const BODY = { HIP, NECK, ankle: ANKLE, hipX: 0.082 };

// Native body presets: 'chibi' (default 2.5-head cartoon-starter), 'adult_stout' (4.3-head Warrior), 'adult_slim' (4.4-head Villager)
export const BODY_PRESETS = {
  chibi: {
    hip: HIP, neck: NECK, shoulderX: SHOULDER.x, shoulderY: SHOULDER.y,
    up: UP, fore: FORE, thigh: THIGH, shin: SHIN, ankle: ANKLE, hipX: BODY.hipX,
    headScale: 1.0, handScale: 1.22, neckRx: 0.062, neckRz: 0.058,
    armR: [0.050, 0.034], legR: [0.064, 0.042], dhotiR: [0.095, 0.076],
    torsoK: [
      [-0.05, 0.135, 0.115, 0], [0.04, 0.16, 0.135, 0], [0.16, 0.162, 0.14, 0],
      [0.29, 0.158, 0.125, 0], [0.385, 0.14, 0.102, 0], [0.435, 0.095, 0.08, 0], [0.475, 0.062, 0.06, 0],
    ],
  },
  adult_stout: {
    hip: 0.72, neck: 0.64, shoulderX: 0.285, shoulderY: 0.545,
    up: 0.265, fore: 0.255, thigh: 0.315, shin: 0.315, ankle: 0.078, hipX: 0.125,
    headScale: 0.72, handScale: 1.16, neckRx: 0.092, neckRz: 0.086,
    armR: [0.068, 0.046], legR: [0.088, 0.056], dhotiR: [0.128, 0.098],
    torsoK: [
      [-0.06, 0.215, 0.185, 0.015], [0.08, 0.252, 0.228, 0.042], [0.24, 0.258, 0.222, 0.038],
      [0.40, 0.256, 0.202, 0.020], [0.53, 0.236, 0.168, 0.005], [0.60, 0.145, 0.118, 0.0], [0.65, 0.092, 0.086, 0.0],
    ],
  },
  adult_slim: {
    hip: 0.76, neck: 0.62, shoulderX: 0.210, shoulderY: 0.535,
    up: 0.260, fore: 0.250, thigh: 0.335, shin: 0.335, ankle: 0.075, hipX: 0.095,
    headScale: 0.68, handScale: 1.04, neckRx: 0.066, neckRz: 0.062,
    armR: [0.048, 0.034], legR: [0.066, 0.044], dhotiR: [0.102, 0.080],
    torsoK: [
      [-0.06, 0.145, 0.118, 0], [0.08, 0.158, 0.128, 0], [0.24, 0.162, 0.130, 0],
      [0.40, 0.176, 0.132, 0], [0.52, 0.168, 0.116, 0], [0.58, 0.105, 0.084, 0], [0.63, 0.066, 0.062, 0],
    ],
  },
  adult_lanky: {
    hip: 0.79, neck: 0.65, shoulderX: 0.198, shoulderY: 0.560,
    up: 0.270, fore: 0.260, thigh: 0.350, shin: 0.350, ankle: 0.075, hipX: 0.090,
    headScale: 0.66, handScale: 1.02, neckRx: 0.060, neckRz: 0.056,
    armR: [0.044, 0.032], legR: [0.060, 0.042], dhotiR: [0.096, 0.076],
    torsoK: [
      [-0.06, 0.135, 0.110, 0], [0.08, 0.146, 0.118, 0], [0.24, 0.150, 0.120, 0],
      [0.42, 0.162, 0.122, 0], [0.55, 0.156, 0.110, 0], [0.61, 0.096, 0.078, 0], [0.66, 0.060, 0.056, 0],
    ],
  },
};

export const LOOK = { head: 'block', body: 'chibi', top: 'sprout', outfit: 'hoodie', bottoms: 'shorts', glasses: false, blush: true,
  sash: false, earrings: false, bracers: false, barefoot: false, mustache: 'none', tilak: false,
  colors: { skin: '#8fdcc0', hair: '#5bb04c', hat: '#e8483f', shirt: '#f0584f', pants: '#34507f', shoes: '#f6f1e6', detail: '#fff7e8' } };

const headPoint = (H, a, f) => {
  const x = Math.sin(a) * Math.cos(f), y = Math.sin(f), z = Math.cos(a) * Math.cos(f), r = (Math.abs(x) ** H.p + Math.abs(y) ** H.p + Math.abs(z) ** H.p) ** (-1 / H.p), q = V(x * r * H.s[0], y * r * H.s[1], z * r * H.s[2]);
  if (H.drop && y > 0) { const k = y ** 1.6; q.x *= 1 - 0.5 * k; q.z *= 1 - 0.5 * k; q.y *= 1 + 0.5 * k; } return q;
};
const shell = (H, edge, out, hang = () => 0, lift = 0, nu = 64, nv = 18) => skin(nu, nv, (a, v) => {
  const e = edge(a), f = mix(e, Math.PI / 2, ease(Math.max(0, v - 0.08) / 0.92) * 0.35 + Math.max(0, v - 0.08) / 0.92 * 0.65), q = headPoint(H, a, f), n = q.clone().normalize();
  q.addScaledVector(n, v < 0.04 ? 0.002 : out * Math.min(1, v / 0.1)); q.y -= hang(a) * (1 - clamp(v / 0.5)) ** 1.2; q.y += lift * ease(v / 0.55); return q;
});

export function makeCharacter(look, scene) {
  const P = BODY_PRESETS[look.body || 'chibi'] || BODY_PRESETS.chibi;
  const yScale = P.neck / NECK;
  const reachScale = (P.up + P.fore) / (UP + FORE);
  const c = { ...LOOK.colors, ...(look.colors || {}) }, H = HEADS[look.head || 'block'], mats = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, k === 'skin' ? skinTone(v) : toon(v)]));
  const root = new THREE.Group(), pelvis = new THREE.Group(), chest = new THREE.Group(), head = new THREE.Group(), skull = new THREE.Group();
  root.add(pelvis); pelvis.add(chest); chest.add(head); head.add(skull); scene.add(root);
  chest.position.y = 0; head.position.y = P.neck;
  skull.position.y = (H.s[1] - 0.035) * P.headScale;
  skull.scale.setScalar(P.headScale);
  const limbs = [];
  const limb = (m, o) => { const t = new Tube(m, o); scene.add(t.mesh); limbs.push(t); return t; };

  // ---- body (driven by P.torsoK so clothing mathematically hugs any bodyPreset!) ----
  const K = P.torsoK;
  const bodyAt = (a, y, grow = 0) => {
    let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++;
    const k = ease((y - K[i][0]) / (K[i + 1][0] - K[i][0]));
    const rx = mix(K[i][1], K[i + 1][1], k) + grow;
    const rz = mix(K[i][2], K[i + 1][2], k) + grow;
    const fwd = mix(K[i][3] || 0, K[i + 1][3] || 0, k);
    const p = 2.5, s = Math.sin(a), q = Math.cos(a), r = (Math.abs(s) ** p + Math.abs(q) ** p) ** (-1 / p);
    return V(s * r * rx, y, q * r * rz + fwd);
  };
  const loft = (lo, hi, grow = 0, nv = 18, nu = 40) => skin(nu, nv + 2, (a, v) => {
    const j = v * (nv + 2);
    if (j < 0.5) return V(0, lo(a), 0);
    if (j > nv + 1.5) return V(0, hi(a), 0);
    return bodyAt(a, mix(lo(a), hi(a), (j - 1) / nv), grow);
  });
  const overalls = look.outfit === 'overalls', hoodie = look.outfit === 'hoodie', vest = look.outfit === 'vest', bareWarrior = look.outfit === 'bare_warrior', officeShirt = look.outfit === 'office_shirt', suit = look.outfit === 'suit', cardigan = look.outfit === 'cardigan';
  const dhoti = look.bottoms === 'dhoti';
  const sleeveless = vest || bareWarrior;

  const torsoMat = bareWarrior ? mats.skin : mats.shirt;
  const torsoMesh = solid(loft(() => -0.005 * yScale, () => 0.45 * yScale), torsoMat);
  if (bareWarrior) torsoMesh.receiveShadow = false;
  chest.add(torsoMesh);

  pelvis.add(solid(loft(() => -0.075 * yScale, () => (dhoti ? 0.025 : 0.012) * yScale, dhoti ? 0.012 : 0.002, 8), mats.pants));
  chest.add(solid(skin(20, 4, (a, v) => V(Math.sin(a) * P.neckRx, mix(0.40 * yScale, 0.50 * yScale, v), Math.cos(a) * P.neckRz)), mats.skin, { width: 2 }));

  if (hoodie) {
    const ring = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, b = Math.cos(a); ring.push(bodyAt(a, (0.425 + (b < 0 ? 0.028 * -b : -0.02 * b)) * yScale, 0.014)); }
    chest.add(tube(ring, s => 0.036 + 0.022 * (0.5 - 0.5 * Math.cos(s * Math.PI * 2)), mats.shirt, { width: 2.6 }));
    for (const s of sgn) { const a = s * 0.36, pts = []; for (let i = 0; i < 8; i++) { const p = bodyAt(a, (0.375 - i * 0.0155) * yScale, 0.006); p.z += i < 2 ? 0.014 - i * 0.006 : 0; pts.push(p); } chest.add(tube(pts, 0.0075, mats.detail, { seg: 8, width: 1.6 })); }
    const pocket = skin(28, 8, (a, v) => { const w = 0.62 * (1 - 0.28 * ease(v)), u = Math.sin(a) * w, y = mix(0.045, 0.145, v) * yScale; return bodyAt(u, y, Math.cos(a) > 0 ? 0.013 * Math.min(1, Math.min(v, 1 - v) / 0.12) : 0); }); chest.add(solid(pocket, mats.shirt, { width: 1.8 }));
    const hem = []; for (let i = 0; i <= 30; i++) hem.push(bodyAt(i / 30 * Math.PI * 2, 0.012 * yScale, 0.004)); chest.add(tube(hem, 0.018, mats.shirt, { seg: 10, width: 2.2 }));
  } else if (vest) {
    // Sleeveless Indian vest: crisp V-neck collar + front placket buttons + lower hem trim via bodyAt()
    const collar = [];
    for (let i = 0; i <= 26; i++) {
      const a = i / 26 * Math.PI * 2;
      const frontDrop = Math.cos(a) > 0 ? 0.06 * yScale * Math.cos(a) ** 1.4 : 0;
      collar.push(bodyAt(a, 0.44 * yScale - frontDrop, 0.009));
    }
    chest.add(tube(collar, 0.011, mats.detail, { seg: 10, width: 1.8 }));
    for (const by of [0.29, 0.20, 0.11]) {
      const btn = solid(blob(0.011, 0.011, 0.007), mats.detail, { width: 1.4 });
      const bp = bodyAt(0, by * yScale, 0.009);
      btn.position.set(bp.x, bp.y, bp.z);
      chest.add(btn);
    }
    const hem = []; for (let i = 0; i <= 30; i++) hem.push(bodyAt(i / 30 * Math.PI * 2, 0.014 * yScale, 0.008));
    chest.add(tube(hem, 0.012, mats.shirt, { seg: 10, width: 1.8 }));
  } else if (bareWarrior) {
    // Subtle cartoon pec curves hugging bodyAt() for adult warrior chest definition
    const creaseMat = toon('#3a2518');
    for (const s of sgn) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const a = s * mix(0.14, 0.72, u);
        const y = (0.315 - 0.022 * Math.sin(u * Math.PI)) * yScale;
        pts.push(bodyAt(a, y, 0.003));
      }
      chest.add(tube(pts, 0.0045, creaseMat, { seg: 6, width: 0.6 }));
    }
  } else if (suit) {
    // Tailored executive suit jacket: crisp white shirt V-inset, sculpted dark lapels, suit buttons & pocket
    const whiteMat = mats.detail;
    const lapelMat = toon('#' + new THREE.Color(c.shirt).multiplyScalar(0.74).getHexString());
    // Crisp white V-collar triangle inset on upper chest
    const vInset = skin(20, 8, (a, v) => {
      const w = mix(0.06, 0.42, v);
      const ang = (a / Math.PI - 1) * w;
      const y = mix(0.24, 0.445, v) * yScale;
      return bodyAt(ang, y, 0.009);
    });
    chest.add(solid(vInset, whiteMat, { width: 1.6 }));
    // Sculpted V-lapels flanking the tie
    for (const s of sgn) {
      const lPts = [
        bodyAt(s * 0.42, 0.435 * yScale, 0.015),
        bodyAt(s * 0.34, 0.355 * yScale, 0.020),
        bodyAt(s * 0.14, 0.250 * yScale, 0.017),
        bodyAt(s * 0.04, 0.190 * yScale, 0.013),
      ];
      chest.add(tube(lPts, u => mix(0.028, 0.016, u), lapelMat, { seg: 10, width: 2.0 }));
    }
    // Crisp white shirt collar ring around neck
    const colRing = [];
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; colRing.push(bodyAt(a, (0.445 - 0.018 * Math.cos(a)) * yScale, 0.013)); }
    chest.add(tube(colRing, 0.015, whiteMat, { seg: 10, width: 1.8 }));
    // Suit buttons & lower jacket hem
    for (const by of [0.16, 0.08]) {
      const btn = solid(blob(0.012, 0.012, 0.008), lapelMat, { width: 1.4 });
      const bp = bodyAt(0.02, by * yScale, 0.011);
      btn.position.set(bp.x, bp.y, bp.z); chest.add(btn);
    }
    const hem = []; for (let i = 0; i <= 30; i++) hem.push(bodyAt(i / 30 * Math.PI * 2, -0.02 * yScale, 0.014));
    chest.add(tube(hem, 0.018, mats.shirt, { seg: 10, width: 2.2 }));
  } else if (officeShirt) {
    // Crisp button-down office shirt: pointed collar wings, front placket buttons, waist belt + silver buckle
    const colRing = [];
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; colRing.push(bodyAt(a, (0.442 - 0.022 * Math.cos(a)) * yScale, 0.011)); }
    chest.add(tube(colRing, 0.015, mats.shirt, { seg: 10, width: 1.9 }));
    for (const by of [0.31, 0.22, 0.13]) {
      const btn = solid(blob(0.009, 0.009, 0.006), mats.detail, { width: 1.2 });
      const bp = bodyAt(0, by * yScale, 0.008); btn.position.set(bp.x, bp.y, bp.z); chest.add(btn);
    }
    // Dark waist belt + metallic buckle
    const beltMat = toon('#2c2420');
    const beltRing = []; for (let i = 0; i <= 30; i++) beltRing.push(bodyAt(i / 30 * Math.PI * 2, 0.012 * yScale, 0.010));
    chest.add(tube(beltRing, 0.017, beltMat, { seg: 10, width: 1.8 }));
    const buckle = solid(blob(0.024, 0.017, 0.010), toon('#b8c2d0'), { width: 1.5 });
    const bkp = bodyAt(0, 0.012 * yScale, 0.020); buckle.position.set(bkp.x, bkp.y, bkp.z); chest.add(buckle);
  } else if (cardigan) {
    // Cozy knit sweater vest over cream collared shirt (detail color for inner shirt collar & sleeves!)
    const innerMat = mats.detail;
    const vInset = skin(20, 8, (a, v) => {
      const w = mix(0.05, 0.40, v);
      const ang = (a / Math.PI - 1) * w;
      const y = mix(0.28, 0.445, v) * yScale;
      return bodyAt(ang, y, 0.009);
    });
    chest.add(solid(vInset, innerMat, { width: 1.5 }));
    const colRing = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; colRing.push(bodyAt(a, (0.444 - 0.020 * Math.cos(a)) * yScale, 0.012)); }
    chest.add(tube(colRing, 0.015, innerMat, { seg: 10, width: 1.8 }));
    // Knit V-neck trim & rib hem
    const trimMat = toon('#' + new THREE.Color(c.shirt).multiplyScalar(0.78).getHexString());
    for (const s of sgn) {
      const vPts = [bodyAt(s * 0.40, 0.43 * yScale, 0.013), bodyAt(s * 0.22, 0.35 * yScale, 0.013), bodyAt(0, 0.275 * yScale, 0.013)];
      chest.add(tube(vPts, 0.012, trimMat, { seg: 8, width: 1.6 }));
    }
    for (const by of [0.22, 0.13, 0.05]) {
      const btn = solid(blob(0.010, 0.010, 0.006), toon('#3a2f24'), { width: 1.2 });
      const bp = bodyAt(0, by * yScale, 0.010); btn.position.set(bp.x, bp.y, bp.z); chest.add(btn);
    }
    const hem = []; for (let i = 0; i <= 30; i++) hem.push(bodyAt(i / 30 * Math.PI * 2, 0.010 * yScale, 0.012));
    chest.add(tube(hem, 0.019, trimMat, { seg: 10, width: 2.0 }));
  } else {
    const ring = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; ring.push(bodyAt(a, (0.44 - 0.018 * Math.cos(a)) * yScale, 0.008)); } chest.add(tube(ring, 0.0135, mats.shirt, { seg: 10, width: 2 }));
  }
  if (overalls) {
    chest.add(solid(loft(() => -0.02 * yScale, a => { const d = Math.abs(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - Math.PI / 2); return mix(0.15, Math.cos(a) > 0 ? 0.295 : 0.2, ease((d - 0.1) / 0.75)) * yScale; }, 0.02, 14, 96), mats.pants, { width: 2.4 }));
    for (const s of sgn) { const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20, ang = k * Math.PI, y = (0.27 + Math.sin(ang) * 0.165 - (k > 0.5 ? (k - 0.5) * 0.14 : 0)) * yScale, z = Math.cos(ang) * (0.142 - 0.02 * Math.sin(ang)); pts.push(V(s * (0.085 + 0.012 * Math.sin(ang)), y, z)); } chest.add(tube(pts, 0.015, mats.pants, { seg: 8, width: 2 })); const b = solid(blob(0.016, 0.016, 0.009), mats.detail, { width: 1.6 }); b.position.set(s * 0.085, 0.268 * yScale, 0.154); chest.add(b); }
  }
  if (look.sash) {
    const sashMat = toon(typeof look.sash === 'string' ? look.sash : '#bc1f2d');
    chest.add(solid(loft(() => -0.022 * yScale, () => 0.056 * yScale, 0.018, 10, 44), sashMat, { width: 2.2 }));
    const tailPts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const p = bodyAt(0.42 + u * 0.08, (0.015 - u * 0.16) * yScale, 0.024 + u * 0.012);
      tailPts.push(p);
    }
    pelvis.add(tube(tailPts, u => mix(0.024, 0.015, u), sashMat, { seg: 10, width: 1.8 }));
  }

  // ---- head, face, and what is on top ----
  const skullMesh = solid(skin(56, 36, (a, v) => headPoint(H, a, (v - 0.5) * Math.PI)), skinTone(c.skin, true), { width: 3.4 }); skullMesh.receiveShadow = false; skull.add(skullMesh);
  const face = makeFace(H, headPoint, look); skull.add(face.mesh);
  if (look.ears) {
    const earMat = skinTone(c.skin, true);
    for (const s of sgn) {
      const ear = solid(blob(0.044, 0.062, 0.032), earMat, { width: 2.2 });
      ear.position.set(s * (H.s[0] * 0.96), H.face.y - 0.018, -0.015);
      ear.rotation.z = -s * 0.14;
      skull.add(ear);
    }
  }
  if (look.nose) {
    const noseMat = skinTone(c.skin, true);
    const big = look.nose === 'big';
    const nose = solid(blob(big ? 0.052 : 0.030, big ? 0.038 : 0.028, big ? 0.048 : 0.032), noseMat, { width: 1.8 });
    nose.position.set(0, H.face.y - 0.025, H.s[2] + (big ? 0.016 : 0.006));
    skull.add(nose);
  }
  if (look.earrings) {
    const goldMat = toon(typeof look.earrings === 'string' ? look.earrings : '#f4dc3b');
    for (const s of sgn) {
      const earRing = [];
      const ex = s * (H.s[0] + 0.014), ey = H.face.y - 0.035;
      for (let i = 0; i <= 16; i++) {
        const a = i / 16 * Math.PI * 2;
        earRing.push(V(ex + Math.cos(a) * 0.006, ey + Math.sin(a) * 0.024, Math.cos(a) * 0.024));
      }
      skull.add(tube(earRing, 0.007, goldMat, { seg: 8, width: 1.4 }));
    }
  }
  const swing = []; let hairMesh = null, rest = null; const topY = headPoint(H, 0, Math.PI / 2).y;
  if (look.top === 'sprout') {
    const stem = new Tube(mats.hair, { rings: 10, seg: 10, width: 2.6 }); skull.add(stem.mesh); const leaves = [];
    for (const s of sgn) { const g = skin(20, 12, (a, v) => { const w = Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.8, x = Math.sin(a) * 0.05 * w, z = Math.cos(a) * 0.013 * w; return V(x, v * 0.155, z + 0.03 * Math.sin(v * Math.PI)); }), m = solid(g, mats.hair, { width: 2.6 }), p = new THREE.Group(); p.add(m); skull.add(p); leaves.push([p, s]); }
    swing.push((sx, sz, t) => { const tip = V(sx * 0.12, topY + 0.1, sz * 0.12), mid = V(sx * 0.03, topY + 0.05, sz * 0.03); stem.update(bend(V(0, topY - 0.02, 0), mid, tip, 10), s => mix(0.018, 0.012, s)); for (const [p, s] of leaves) { p.position.copy(tip); p.rotation.set(0.18 + sz * 1.6, 0, -s * (0.85 + 0.07 * Math.sin(t * 2.3 + s)) - sx * 1.9); } });
  } else if (look.top === 'bald_tufts') {
    // Shiny bald executive dome with thick side hair tufts wrapping temples & back!
    const tuftSpecs = [
      [-1.02, 0.02, -0.04, 0.065, 0.085, 0.075], [1.02, 0.02, -0.04, 0.065, 0.085, 0.075],
      [-0.96, 0.10, -0.14, 0.060, 0.078, 0.075], [0.96, 0.10, -0.14, 0.060, 0.078, 0.075],
      [-0.74, 0.06, -0.26, 0.072, 0.082, 0.072], [0.74, 0.06, -0.26, 0.072, 0.082, 0.072],
      [-0.38, 0.04, -0.32, 0.085, 0.082, 0.068], [0.38, 0.04, -0.32, 0.085, 0.082, 0.068],
      [0.00,  0.03, -0.33, 0.095, 0.082, 0.068],
    ];
    for (const [sx, sy, sz, rx, ry, rz] of tuftSpecs) {
      const m = solid(blob(rx, ry, rz), mats.hair, { width: 2.2 });
      m.position.set(sx * H.s[0], sy, sz);
      skull.add(m);
    }
  } else if (look.top === 'curly_puff') {
    // Warm fluffy curly hair clusters crowning top & sides (Sam's signature silhouette!)
    const puffSpecs = [
      [0.0, 0.31, 0.08, 0.125, 0.105, 0.115], [-0.14, 0.29, 0.06, 0.110, 0.098, 0.105], [0.14, 0.29, 0.06, 0.110, 0.098, 0.105],
      [-0.24, 0.21, 0.02, 0.095, 0.092, 0.095], [0.24, 0.21, 0.02, 0.095, 0.092, 0.095],
      [-0.28, 0.10, -0.02, 0.085, 0.090, 0.088], [0.28, 0.10, -0.02, 0.085, 0.090, 0.088],
      [0.0, 0.32, -0.09, 0.130, 0.105, 0.120], [-0.17, 0.26, -0.14, 0.112, 0.100, 0.110], [0.17, 0.26, -0.14, 0.112, 0.100, 0.110],
      [-0.25, 0.14, -0.18, 0.098, 0.098, 0.098], [0.25, 0.14, -0.18, 0.098, 0.098, 0.098],
      [0.0, 0.16, -0.26, 0.145, 0.135, 0.105], [-0.14, 0.06, -0.24, 0.105, 0.105, 0.095], [0.14, 0.06, -0.24, 0.105, 0.105, 0.095],
      [0.05, 0.27, 0.20, 0.088, 0.075, 0.080], [-0.09, 0.26, 0.19, 0.082, 0.072, 0.078],
    ];
    for (const [px, py, pz, rx, ry, rz] of puffSpecs) {
      const m = solid(blob(rx, ry, rz), mats.hair, { width: 2.4 });
      m.position.set(px, py, pz);
      skull.add(m);
    }
  } else if (look.top === 'messy_quiff') {
    // Dynamic swept-up messy hero quiff (Leo's signature silhouette!)
    const zig = (a, n, d) => d * Math.abs(((a / (Math.PI * 2) * n + 0.25) % 1 + 1) % 1 * 2 - 1), front = a => ease((Math.cos(a) - 0.15) / 0.6);
    const baseG = shell(H, a => mix(-0.56, 0.44, front(a)) + zig(a, 8, 0.14), 0.042);
    hairMesh = solid(baseG, mats.hair, { width: 2.8 }); skull.add(hairMesh);
    // Swept hero quiff locks along the crown & front
    const locks = [
      [V(-0.04, topY - 0.02, 0.12), V(0.06, topY + 0.13, 0.18), V(0.20, topY + 0.14, 0.14), 0.078],
      [V(0.06,  topY - 0.02, 0.06), V(0.16, topY + 0.12, 0.08), V(0.27, topY + 0.08, 0.02), 0.072],
      [V(-0.14, topY - 0.03, 0.08), V(-0.08, topY + 0.10, 0.15), V(0.05, topY + 0.12, 0.16), 0.068],
      [V(-0.16, topY - 0.04, -0.02), V(-0.24, topY + 0.05, -0.04), V(-0.29, topY + 0.02, -0.08), 0.058],
    ];
    for (const [b, m, e, r0] of locks) {
      skull.add(tube(bend(b, m, e, 10), s => r0 * (1 - s * 0.88) + 0.006, mats.hair, { seg: 10, width: 2.4 }));
    }
  } else if (look.top && look.top !== 'none') {
    const zig = (a, n, d) => d * Math.abs(((a / (Math.PI * 2) * n + 0.25) % 1 + 1) % 1 * 2 - 1), front = a => ease((Math.cos(a) - 0.15) / 0.6);
    const hat = look.top === 'cap' || look.top === 'beanie', edges = { spikes: a => mix(-0.5, 0.5, front(a)) + zig(a, 11, 0.16), short: a => mix(-0.62, 0.46, front(a)) + zig(a, 7, 0.14), long: a => mix(-0.5, 0.5, front(a)) + zig(a, 5, 0.1), ponytail: a => mix(-0.45, 0.55, front(a)) + zig(a, 5, 0.08), cap: a => mix(0.2, 0.52, front(a)), beanie: a => mix(0.14, 0.47, front(a)) };
    const hang = look.top === 'long' ? a => 0.34 * (1 - front(a)) ** 0.7 : () => 0; const g = shell(H, edges[look.top], hat ? 0.034 : 0.04, hang, hat ? 0.055 : 0); if (hat) { const under = solid(shell(H, a => mix(-0.48, 0.6, front(a)) + zig(a, 7, 0.1), 0.02), mats.hair, { width: 2.6 }); under.receiveShadow = false; skull.add(under); }
    hairMesh = solid(g, hat ? mats.hat : mats.hair, { width: 3 }); skull.add(hairMesh); if (!hat) rest = Float32Array.from(g.attributes.position.array);
    if (look.top === 'spikes') for (let i = 0; i < 9; i++) { const a = i < 8 ? i / 8 * Math.PI * 2 + 0.2 : 0, f = i < 8 ? 0.72 : 1.5, b = headPoint(H, a, f).multiplyScalar(0.93), n = headPoint(H, a, f).normalize(), t = new Tube(mats.hair, { rings: 9, seg: 10, width: 2.8 }); skull.add(t.mesh); swing.push((sx, sz, tt) => { const L = i < 8 ? 0.17 : 0.2, tip = b.clone().addScaledVector(n, L).add(V(sx * 0.9, 0.05 + 0.006 * Math.sin(tt * 3 + i), sz * 0.9)); t.update(bend(b, b.clone().addScaledVector(n, L * 0.5), tip, 9), s => 0.068 * (1 - s) + 0.004); }); }
    if (look.top === 'ponytail') { const b = headPoint(H, 2.45, 0.86).multiplyScalar(1.1), t = new Tube(mats.hair, { rings: 22, seg: 14, width: 3 }), band = solid(blob(0.066, 0.066, 0.05), mats.shirt, { width: 2.4 }); band.position.copy(b); skull.add(band, t.mesh); swing.push((sx, sz, tt) => { const w = H.s[0] * 1.1, m = V(w + 0.17 + sx * 0.6, b.y + 0.13, b.z - 0.09 + sz * 0.5), e = V(w + 0.11 + sx * 2.6 + 0.014 * Math.sin(tt * 2), b.y - 0.46, b.z - 0.02 + sz * 2.6); t.update(bend(b, m, e, 22, 0.95), s => 0.03 + 0.056 * Math.sin(Math.min(1, s * 1.15 + 0.12) * Math.PI) ** 0.8); }); }
    if (look.top === 'cap') { const g2 = skin(48, 24, (a, v) => { const r = v < 0.42 ? v / 0.42 : v > 0.58 ? (1 - v) / 0.42 : 1, u = Math.sin(a) * r, f = Math.cos(a) * r, ang = u * 0.98, q = headPoint(H, ang, 0.6).multiplyScalar(1.05), L = f > 0 ? f * 0.2 : f * 0.07; return V(q.x + Math.sin(ang) * L * 0.7, q.y + 0.012 - Math.max(0, L) * 0.36 - 0.05 * u * u + 0.015 * clamp((v - 0.5) / 0.08, -1, 1), q.z + Math.cos(ang) * L); }); skull.add(solid(g2, toon('#' + new THREE.Color(c.hat).multiplyScalar(0.52).getHexString()), { width: 2.8 })); const b = solid(blob(0.022, 0.016, 0.022), mats.detail, { width: 2 }); b.position.y = topY + 0.1; skull.add(b); }
    if (look.top === 'beanie') { const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, p = headPoint(H, a, edges.beanie(a) + 0.03); p.multiplyScalar(1.06); ring.push(p); } skull.add(tube(ring, 0.042, mats.hat, { width: 2.6 })); const b = solid(blob(0.07, 0.066, 0.07), mats.detail, { width: 2.8 }); skull.add(b); swing.push((sx, sz) => b.position.set(sx * 0.35, topY + 0.135, sz * 0.35)); }
  }
  if (look.glasses) { const F = H.face; for (const s of sgn) { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, x = s * F.gap + Math.sin(a) * 0.078, y = F.y + 0.012 + Math.cos(a) * 0.078; pts.push(V(x, y, surfaceZ(H, x, y) + 0.018)); } skull.add(tube(pts, 0.0085, toon('#2a2140'), { seg: 8, width: 1.2 })); const tmp = []; const a0 = Math.atan2(F.gap + 0.076, surfaceZ(H, F.gap + 0.076, F.y + 0.02) + 0.018); for (let i = 0; i < 14; i++) { const q = headPoint(H, s * mix(a0, 1.72, i / 13), (F.y + 0.02) / H.s[1]); q.multiplyScalar(1.05); q.y = F.y + 0.02; if (!i) q.set(s * (F.gap + 0.074), q.y, surfaceZ(H, F.gap + 0.074, q.y) + 0.018); tmp.push(q); } skull.add(tube(tmp, 0.0075, toon('#2a2140'), { seg: 8, width: 1.2 })); }
    const z = surfaceZ(H, 0, F.y + 0.02) + 0.02; skull.add(tube([V(-F.gap + 0.074, F.y + 0.02, z), V(-0.01, F.y + 0.034, z + 0.004), V(0.01, F.y + 0.034, z + 0.004), V(F.gap - 0.074, F.y + 0.02, z)], 0.0075, toon('#2a2140'), { seg: 8, width: 1.2 })); }

  // ---- arms, legs, hands, shoes ----
  const longSleeve = hoodie || suit, rolledSleeve = officeShirt || cardigan, shorts = (look.bottoms === 'shorts' || dhoti) && !overalls;
  const sleeveMat = cardigan ? mats.detail : mats.shirt;
  const bracerMat = look.bracers ? toon(typeof look.bracers === 'string' ? look.bracers : '#72787b') : null;
  const shoeMats = look.barefoot ? { ...mats, shoes: mats.skin, detail: mats.skin } : mats;
  const arms = sgn.map(() => ({
    arm: limb(mats.skin, { rings: 24 }),
    sleeve: sleeveless ? null : limb(sleeveMat, { rings: 22, flatEnd: true }),
    cuff: (longSleeve || rolledSleeve) ? limb(sleeveMat, { rings: 5, flatEnd: false, width: 2.2 }) : (bracerMat ? limb(bracerMat, { rings: 6, flatEnd: true, width: 2.0 }) : null),
    hand: makeHand(mats.skin, scene, P.handScale),
  }));
  const legs = sgn.map(() => ({ leg: limb(mats.skin, { rings: 26 }), cloth: limb(mats.pants, { rings: 24, flatEnd: true }), shoe: makeShoe(shoeMats, scene, !!look.barefoot, P.ankle) }));

  const tmp = V(), q = new THREE.Quaternion();
  const hipScale = P.hip / HIP;
  const footSpread = P.hipX / BODY.hipX;
  function update(p, t) {
    root.position.set(p.x, 0, p.z); root.rotation.y = p.yaw; pelvis.position.set(p.swayX, P.hip + p.hipY * hipScale, 0); pelvis.rotation.set(0, p.hipTwist, p.hipRoll);
    chest.rotation.set(p.lean, p.twist - p.hipTwist, p.roll - p.hipRoll); const br = 1 + 0.012 * p.breath; chest.scale.set(br, 1 + 0.006 * p.breath, br); head.rotation.set(p.headPitch, p.headYaw, p.headRoll, 'YXZ');
    root.updateMatrixWorld(true); const cq = chest.getWorldQuaternion(q);
    for (const i of [0, 1]) {
      const s = sgn[i], A = p.arms[i];
      const shLocal = V(P.shoulderX * s, P.shoulderY, 0);
      const a = chest.localToWorld(shLocal.clone());
      const target = chest.localToWorld(shLocal.clone().addScaledVector(A.to, reachScale));
      const pole = A.pole.clone().applyQuaternion(cq), J = joint(a, target, P.up, P.fore, pole), dir = J.end.clone().sub(J.elbow).normalize();
      const r = u => mix(P.armR[0], P.armR[1], ease(u)), into = J.end.clone().addScaledVector(dir, 0.022);
      arms[i].arm.update(bend(a, J.elbow, into, 24), r);
      if (arms[i].sleeve) {
        const e = longSleeve ? 0.86 : 0.36;
        arms[i].sleeve.update(bend(a, J.elbow, into, 22, 0.45, 0, e), u => ((longSleeve || rolledSleeve) ? mix(P.armR[0] + 0.016, P.armR[1] + 0.022, u) : mix(P.armR[0] + 0.016, P.armR[0] + 0.022, u)));
      }
      if (arms[i].cuff) {
        if (longSleeve) arms[i].cuff.update(bend(a, J.elbow, into, 5, 0.45, 0.83, 0.885), () => P.armR[1] + 0.024, 0.35);
        else if (rolledSleeve) arms[i].cuff.update(bend(a, J.elbow, into, 5, 0.45, 0.59, 0.655), () => P.armR[1] + 0.027, 0.35);
        else arms[i].cuff.update(bend(a, J.elbow, into, 6, 0.45, 0.74, 0.90), () => P.armR[1] + 0.011);
      }
      arms[i].hand.update(J.end, dir.clone().lerp(A.aim.clone().applyQuaternion(cq), A.aimW).normalize(), A.palm.clone().applyQuaternion(cq), A.pose, s);

      // Scale foot lateral stance cleanly to match adult hipX while keeping ground y=0 exact
      const F0 = p.feet[i];
      const dx = F0.x - p.x, dz = F0.z - p.z;
      const F = footSpread === 1 ? F0 : { ...F0, x: p.x + dx * footSpread, z: p.z + dz * footSpread };
      const L = legs[i], hip = pelvis.localToWorld(V(P.hipX * s, -0.005, 0));
      L.shoe.update(F);
      const ankle = L.shoe.ankle(tmp).clone(), kp = V(Math.sin(F.yaw) + 0.18 * s * Math.cos(F.yaw), 0.1, Math.cos(F.yaw) - 0.18 * s * Math.sin(F.yaw)), K = joint(hip, ankle, P.thigh, P.shin, kp);
      L.leg.update(bend(hip, K.elbow, ankle, 26), u => mix(P.legR[0], P.legR[1], ease(u)));
      const legLen = dhoti ? 0.64 : (shorts ? 0.46 : 0.94);
      L.cloth.update(bend(hip, K.elbow, ankle, 24, 0.45, 0, legLen), u => (dhoti ? mix(P.dhotiR[0], P.dhotiR[1], u) : shorts ? mix(P.legR[0] + 0.018, P.legR[0] + 0.028, u) : mix(P.legR[0] + 0.016, P.legR[1] + 0.021, u)));
    }
    for (const f of swing) f(p.swing.x, p.swing.z, t);
    if (rest) { const Ppos = hairMesh.geometry.attributes.position, top = H.s[1]; for (let k = 0; k < Ppos.count; k++) { const y = rest[k * 3 + 1], w = clamp((top - y) / (top * 2.4)) ** 1.5, wob = 0.004 * Math.sin(t * 2.6 + rest[k * 3] * 14); Ppos.setXYZ(k, rest[k * 3] + (p.swing.x * 0.8 + wob) * w, y, rest[k * 3 + 2] + p.swing.z * 0.8 * w); } Ppos.needsUpdate = true; }
    face.draw(p.face);
  }
  const headSphere = () => { root.updateMatrixWorld(true); return { center: skull.getWorldPosition(V()), radius: Math.max(...H.s) * P.headScale * 1.02, top: skull.localToWorld(V(0, topY + (look.top === 'sprout' ? 0.2 : look.top === 'none' ? 0.02 : 0.1), 0)) }; };
  const hands = () => arms.map(a => a.hand.at());
  const neckSocket = new THREE.Group(); neckSocket.position.set(0, 0.435 * yScale, 0); chest.add(neckSocket);
  const socket = (slot) => {
    if (slot === 'L') return arms[0].hand.gripSocket;
    if (slot === 'R') return arms[1].hand.gripSocket;
    if (slot === 'L_pinch') return arms[0].hand.pinchSocket;
    if (slot === 'R_pinch') return arms[1].hand.pinchSocket;
    if (slot === 'neck') return neckSocket;
    if (slot === 'head') return skull;
    return chest;
  };
  const attach = (slot, obj, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) => {
    obj.position.set(pos[0], pos[1], pos[2]);
    obj.rotation.set(rot[0], rot[1], rot[2]);
    if (typeof scale === 'number') obj.scale.setScalar(scale);
    else obj.scale.set(scale[0], scale[1], scale[2]);
    socket(slot).add(obj);
    return obj;
  };
  const setVisible = (v) => {
    root.visible = v;
    for (const l of limbs) l.mesh.visible = v;
    for (const a of arms) { a.hand.group.visible = v; a.hand.gripSocket.visible = v; a.hand.pinchSocket.visible = v; }
    for (const l of legs) l.shoe.group.visible = v;
  };
  const actorObjects = () => [
    root,
    ...limbs.map(l => l.mesh),
    ...arms.flatMap(a => [a.hand.group, a.hand.gripSocket, a.hand.pinchSocket]),
    ...legs.map(l => l.shoe.group),
  ];
  return { update, setVisible, actorObjects, headSphere, hands, socket, attach, reach: Math.max(...H.s) * P.headScale * (look.top === 'ponytail' ? 1.35 : 1.08), root, chest, head };
}
function surfaceZ(H, x, y) { const k = 1 - Math.min(0.98, Math.abs(x / H.s[0]) ** H.p + Math.abs(y / H.s[1]) ** H.p); return H.s[2] * k ** (1 / H.p); }

// ---- a hand with four fingers and a thumb. pose = { curl: [index, middle, ring, little], thumb, spread } ----
function makeHand(mat, scene, BIG = 1.22) {
  const g = new THREE.Group(); g.matrixAutoUpdate = false; scene.add(g);
  const palm = solid(skin(24, 14, (a, v) => { const f = (v - 0.5) * Math.PI, p = 2.8, x = Math.sin(a) * Math.cos(f), y = Math.sin(f), z = Math.cos(a) * Math.cos(f), r = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p), w = mix(0.72, 1, ease((y * r + 1) / 1.3)); return V(x * r * 0.046 * w, y * r * 0.056 + 0.046, z * r * 0.026); }), mat, { width: 2.6 }); g.add(palm);
  const fingers = [[-0.0335, 0.094, 0.066, 0.0145], [-0.0115, 0.1, 0.075, 0.015], [0.0115, 0.098, 0.069, 0.0145], [0.0325, 0.089, 0.054, 0.013]].map(f => { const t = new Tube(mat, { rings: 12, seg: 10, width: 2 }); g.add(t.mesh); return { t, f }; }), th = new Tube(mat, { rings: 10, seg: 10, width: 2.2 }); g.add(th.mesh);
  const gripSocket = new THREE.Group(); gripSocket.matrixAutoUpdate = false; scene.add(gripSocket);
  const pinchSocket = new THREE.Group(); pinchSocket.matrixAutoUpdate = false; scene.add(pinchSocket);
  const X = V(), Y = V(), Z = V(), Xn = V(), M = new THREE.Matrix4(), Ms = new THREE.Matrix4(), Ptmp = V(); let last = '';
  return { group: g, gripSocket, pinchSocket, at: () => V(0, 0.09, 0).applyMatrix4(g.matrix), update(at, aim, palmDir, pose, s) {
    const key = JSON.stringify(pose); if (key !== last) { last = key; fingers.forEach(({ t, f: [x, y, L, r] }, i) => { const c = pose.curl[i], a1 = c * 1.35, a2 = a1 + 0.12 + c * 1.75, sx = (i - 1.5) * pose.spread, b = V(x, y - 0.012, 0), k = b.clone().add(V(sx * L * 0.5, Math.cos(a1) * L * 0.55, Math.sin(a1) * L * 0.55)), e = k.clone().add(V(sx * L * 0.5 * (1 - c), Math.cos(a2) * L * 0.5, Math.sin(a2) * L * 0.5)); t.update(bend(b, k, e, 12, 0.7), () => r); });
      const c = pose.thumb, b = V(-0.03, 0.03, 0.006), k = V(mix(-0.066, -0.05, c), 0.062, mix(0.012, 0.03, c)), e = V(mix(-0.084, -0.012, c), mix(0.1, 0.083, c), mix(0.016, 0.046, c)); th.update(bend(b, k, e, 10, 0.7), u => mix(0.019, 0.0145, u)); }
    Y.copy(aim); Z.copy(palmDir).addScaledVector(Y, -palmDir.dot(Y)).normalize(); X.crossVectors(Y, Z);
    Xn.copy(X);
    M.makeBasis(X.clone().multiplyScalar(s * BIG), Y.clone().multiplyScalar(BIG), Z.clone().multiplyScalar(BIG)); M.setPosition(at); g.matrix.copy(M); g.matrixWorldNeedsUpdate = true;
    Ptmp.set(0, 0.056, 0.032).applyMatrix4(g.matrix);
    Ms.makeBasis(Xn, Y, Z); Ms.setPosition(Ptmp); gripSocket.matrix.copy(Ms); gripSocket.matrixWorldNeedsUpdate = true;
    Ptmp.set(-0.022, 0.148, 0.012).applyMatrix4(g.matrix);
    Ms.makeBasis(Xn, Y, Z); Ms.setPosition(Ptmp); pinchSocket.matrix.copy(Ms); pinchSocket.matrixWorldNeedsUpdate = true;
  } };
}

// ---- a real 3D shoe (or barefoot chappal preserving exact ankle height) ----
function makeShoe(mats, scene, barefoot = false, ankleH = ANKLE) {
  const g = new THREE.Group(); scene.add(g); const Z0 = -0.075, Z1 = 0.155, w = k => 0.05 * (0.86 + 0.28 * ease((k - 0.25) / 0.5)) * Math.min(1, (1 - (Math.abs(k - 0.5) * 2) ** 5) ** 0.5), h = k => mix(0.098, 0.056, ease((k - 0.3) / 0.45)) * (1 - 0.55 * Math.max(0, (k - 0.78) / 0.22) ** 2);
  const form = (grow, y0, top) => skin(22, 20, (a, v) => { const k = 0.5 - 0.5 * Math.cos(Math.PI * v), W = (w(k) + grow * Math.min(1, w(k) / 0.03)), up = Math.cos(a), x = Math.sin(a); return V(spowr(x, 0.8) * W, up > 0 ? y0 + (top ? top : h(k) - y0) * spowr(up, 0.75) : y0 - (top ? 0.016 : 0.004) * spowr(-up, 0.5), mix(Z0 - grow, Z1 + grow, k)); });
  const body = form(0, 0.026, 0), flip = geo => { const i = geo.index; for (let n = 0; n < i.count; n += 3) { const b = i.getX(n + 1); i.setX(n + 1, i.getX(n + 2)); i.setX(n + 2, b); } geo.computeVertexNormals(); return geo; };
  g.add(solid(flip(body), mats.shoes, { width: 2.8 }));
  if (!barefoot) {
    g.add(solid(flip(form(0.006, 0.017, 0.013)), toon('#ffffff'), { width: 2.4 }));
    for (const i of [0, 1]) { const z = 0.052 + i * 0.026, y = h((z - Z0) / (Z1 - Z0)) + 0.0015, pts = []; for (let n = 0; n < 7; n++) { const u = n / 6 * 2 - 1; pts.push(V(u * 0.03, y - 0.011 * u * u, z)); } g.add(tube(pts, 0.0055, mats.detail, { seg: 8, width: 1.4 })); }
  } else {
    g.add(solid(flip(form(0.005, 0.014, 0.010)), toon('#5a3921'), { width: 2.0 }));
  }
  return { group: g, update(F) { g.rotation.set(F.pitch, F.yaw, 0, 'YXZ'); const piv = F.pitch > 0 ? 0.11 : -0.055, p = V(0, 0, piv).applyEuler(g.rotation), f = V(0, 0, piv).applyEuler(new THREE.Euler(0, F.yaw, 0)); g.position.set(F.x + f.x - p.x, F.y + f.y - p.y, F.z + f.z - p.z); g.updateMatrixWorld(true); }, ankle: v => g.localToWorld(v.set(0, ankleH + 0.012, -0.012)) };
}
const spowr = (x, e) => Math.sign(x) * Math.abs(x) ** e;
