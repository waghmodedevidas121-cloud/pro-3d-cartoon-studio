// Dramatic Cartoon Expression Engine v3 (1024x1024 high-res UV face canvas)
// 20 Built-In Storytelling Expressions + Dynamic defineCustomFeeling() Generator:
// Supports white sclera + shrinking pupils, > < impact wince, spinning dizzy spirals,
// clenched gritting teeth snarl, blue panic sweat drop, red anger flush & forehead vein,
// 4-point golden starstruck pupils, crying tear streams, forehead gloom shadow,
// asymmetric suspicious/awkward brows, blank white-out shock eyes, and deadpan half-lids!
import { THREE, INK, clamp, mix, ease } from './toon.js';

const BASE = {
  eye: 1, brow: 0, tilt: 0, smile: 0.35, wide: 1, open: 0, lid: 0,
  sclera: 0, pupil: 1, wince: 0, dizzy: 0, grit: 0, sweat: 0, flush: 0, vein: 0,
  gloom: 0, star: 0, tears: 0, asym: 0, blank: 0, sleep: 0, lookBiasX: 0,
};
const F = (o) => ({ ...BASE, ...o });

export const FEELINGS = {
  // Core 11 Studio Expressions
  calm:          F({ eye: 1.0,  brow: 0.0,   tilt: 0.0,   smile: 0.42,  wide: 1.0,  open: 0.0,  lid: 0.0 }),
  happy:         F({ eye: 1.04, brow: 0.45,  tilt: 0.08,  smile: 1.05,  wide: 1.18, open: 0.22, lid: 0.0 }),
  excited:       F({ eye: 1.18, brow: 0.90,  tilt: 0.08,  smile: 1.10,  wide: 1.28, open: 0.65, lid: 0.0 }),
  surprised:     F({ eye: 1.32, brow: 1.45,  tilt: 0.22,  smile: -0.10, wide: 0.66, open: 0.88, lid: 0.0, sclera: 1.0, pupil: 0.56, sweat: 0.35 }),
  panic:         F({ eye: 1.44, brow: 1.75,  tilt: 0.78,  smile: -0.45, wide: 1.12, open: 1.15, lid: 0.0, sclera: 1.0, pupil: 0.38, sweat: 1.0, flush: 0.25 }),
  wince:         F({ eye: 1.0,  brow: -0.55, tilt: -0.85, smile: -0.35, wide: 1.28, open: 0.52, lid: 0.0, wince: 1.0, grit: 1.0, flush: 0.65 }),
  dizzy:         F({ eye: 1.24, brow: 0.75,  tilt: 0.55,  smile: -0.25, wide: 0.86, open: 0.68, lid: 0.0, dizzy: 1.0, flush: 0.45 }),
  sad:           F({ eye: 0.94, brow: 0.25,  tilt: 0.72,  smile: -0.82, wide: 0.88, open: 0.0,  lid: 0.08 }),
  angry:         F({ eye: 1.08, brow: -0.95, tilt: -1.35, smile: -0.78, wide: 1.22, open: 0.48, lid: 0.40, sclera: 0.95, pupil: 0.60, grit: 0.95, flush: 0.85, vein: 1.0 }),
  fierce:        F({ eye: 1.12, brow: -1.05, tilt: -1.45, smile: -0.85, wide: 1.32, open: 0.82, lid: 0.36, sclera: 1.0,  pupil: 0.52, grit: 0.55, flush: 0.75, vein: 0.85 }),
  smug:          F({ eye: 0.96, brow: 0.16,  tilt: -0.24, smile: 0.88,  wide: 1.08, open: 0.0,  lid: 0.44 }),

  // 9 New Storytelling & Comedy Custom Expressions (v3)
  deadpan:       F({ eye: 0.96, brow: -0.22, tilt: 0.0,   smile: -0.04, wide: 0.78, open: 0.0,  lid: 0.52, sclera: 0.85, pupil: 0.68 }),
  betrayed:      F({ eye: 1.28, brow: 0.85,  tilt: 0.42,  smile: -0.12, wide: 0.72, open: 0.0,  lid: 0.14, sclera: 1.0,  pupil: 0.34, gloom: 0.95, sweat: 0.55 }),
  suspicious:    F({ eye: 0.94, brow: -0.35, tilt: -0.35, smile: -0.22, wide: 0.82, open: 0.0,  lid: 0.48, sclera: 0.95, pupil: 0.66, asym: 1.0, lookBiasX: 0.65 }),
  evil_grin:     F({ eye: 1.06, brow: -0.80, tilt: -1.15, smile: 1.15,  wide: 1.34, open: 0.45, lid: 0.42, sclera: 1.0,  pupil: 0.50, grit: 0.85, gloom: 0.55 }),
  starstruck:    F({ eye: 1.30, brow: 1.10,  tilt: 0.12,  smile: 1.25,  wide: 1.26, open: 0.58, lid: 0.0,  star: 1.0,  flush: 0.32 }),
  crying:        F({ eye: 1.06, brow: 0.55,  tilt: 0.95,  smile: -0.92, wide: 1.04, open: 0.56, lid: 0.0,  sclera: 0.9,  pupil: 0.72, tears: 1.0 }),
  awkward_sweat: F({ eye: 1.04, brow: 0.48,  tilt: 0.40,  smile: 0.52,  wide: 1.16, open: 0.32, lid: 0.08, sclera: 0.95, pupil: 0.46, grit: 0.75, sweat: 1.0, asym: 0.65 }),
  shock_blank:   F({ eye: 1.46, brow: 1.85,  tilt: 0.35,  smile: -0.20, wide: 0.90, open: 1.08, lid: 0.0,  blank: 1.0, sweat: 0.75, gloom: 0.45 }),
  sleeping:      F({ eye: 0.95, brow: 0.15,  tilt: 0.25,  smile: 0.18,  wide: 0.48, open: 0.24, lid: 0.0,  sleep: 1.0 }),
};

// Register any custom expression at runtime from a clip!
export function defineCustomFeeling(name, spec) {
  FEELINGS[name] = F(spec || {});
  return FEELINGS[name];
}

export const blendFeel = (a, b, k) => Object.fromEntries(
  Object.keys(BASE).map(n => [n, mix(a[n] ?? BASE[n], b[n] ?? BASE[n], k)])
);

const R = 0.42, S = 1024;
export function makeFace(H, headPoint, look) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;

  const nu = 48, nv = 40, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = mix(-1.15, 1.15, i / nu), f = mix(-1.1, 1.0, j / nv), p = headPoint(H, a, f), n = p.clone().normalize();
    p.addScaledVector(n, 0.0025);
    pos.push(p.x, p.y, p.z);
    uv.push(p.x / (2 * R) + 0.5, p.y / (2 * R) + 0.5);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = b + nu + 1, d = a + nu + 1;
    idx.push(a, b, c, a, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 2;

  const X = x => (x + R) / (2 * R) * S, Y = y => (R - y) / (2 * R) * S, U = v => v / (2 * R) * S, FM = H.face;
  const skinHex = (look.colors && look.colors.skin) || '#8fdcc0';

  function draw({ feel, talk = 0, blink = 0, lookX = 0, lookY = 0 }) {
    g.clearRect(0, 0, S, S);
    g.lineCap = g.lineJoin = 'round';
    const z = FM.size, ex = FM.gap, ey = FM.y + 0.02 + lookY * 0.016;
    const lx = clamp(lookX + (feel.lookBiasX || 0) * 0.65, -1, 1);
    const lid = clamp(feel.lid || 0, 0, 0.65);
    const sclera = clamp(feel.sclera || 0, 0, 1);
    const pupilScale = clamp(feel.pupil ?? 1, 0.28, 1.1);
    const wince = clamp(feel.wince || 0, 0, 1);
    const dizzy = clamp(feel.dizzy || 0, 0, 1);
    const grit = clamp(feel.grit || 0, 0, 1);
    const sweat = clamp(feel.sweat || 0, 0, 1);
    const flush = clamp(feel.flush || 0, 0, 1);
    const vein = clamp(feel.vein || 0, 0, 1);
    const gloom = clamp(feel.gloom || 0, 0, 1);
    const star = clamp(feel.star || 0, 0, 1);
    const tears = clamp(feel.tears || 0, 0, 1);
    const asym = clamp(feel.asym || 0, 0, 1);
    const blank = clamp(feel.blank || 0, 0, 1);
    const sleep = clamp(feel.sleep || 0, 0, 1);

    // 0. Dramatic Upper-Forehead Gloom Shadow (betrayal / evil scheme / dread)
    if (gloom > 0.05) {
      const gg = g.createLinearGradient(0, Y(ey + 0.26), 0, Y(ey - 0.06));
      gg.addColorStop(0, `rgba(22, 24, 58, ${(0.68 * gloom).toFixed(3)})`);
      gg.addColorStop(0.65, `rgba(28, 32, 72, ${(0.28 * gloom).toFixed(3)})`);
      gg.addColorStop(1, 'rgba(28, 32, 72, 0.0)');
      g.fillStyle = gg;
      g.fillRect(0, 0, S, Y(ey - 0.06));
    }

    // 1. Steaming angry / impact forehead & cheek heat-flush
    if (flush > 0.05) {
      const grad = g.createRadialGradient(X(0), Y(ey + 0.07), U(0.02), X(0), Y(ey + 0.02), U(0.28));
      grad.addColorStop(0, `rgba(235, 52, 58, ${(0.44 * flush).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(235, 52, 58, 0.0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(X(0), Y(ey + 0.04), U(0.28), 0, Math.PI * 2); g.fill();
    }

    // 2. Cute rosy blush (suppressed on deadpan/betrayed/gloom)
    if ((look.blush !== false && gloom < 0.3 && lid < 0.49) || flush > 0.25) {
      const ba = look.blush !== false ? 0.55 + flush * 0.25 : flush * 0.45;
      for (const s of [-1, 1]) {
        g.fillStyle = `rgba(255,96,112,${ba.toFixed(2)})`;
        g.beginPath();
        g.ellipse(X(s * (ex + 0.056) + lx * 0.008), Y(FM.y - 0.058), U(0.040), U(0.024), 0, 0, 7);
        g.fill();
      }
    }

    // 3. Optional forehead tilak
    if (look.tilak) {
      const tx = X(lx * 0.006), ty = Y(ey + 0.115 * z);
      g.fillStyle = typeof look.tilak === 'string' ? look.tilak : '#ee3292';
      g.beginPath();
      g.moveTo(tx, ty - U(0.036 * z));
      g.quadraticCurveTo(tx + U(0.022 * z), ty + U(0.004 * z), tx, ty + U(0.026 * z));
      g.quadraticCurveTo(tx - U(0.022 * z), ty + U(0.004 * z), tx, ty - U(0.036 * z));
      g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = U(0.005); g.stroke();
    }

    // 4. Eyes (standard / white-sclera / > < wince / dizzy / starstruck / blank shock / sleeping)
    for (const s of [-1, 1]) {
      const cx = X(s * ex + lx * 0.022), cy = Y(ey);
      const w = U(0.038 * z * mix(1, feel.eye, 0.72));
      const h = U(0.058 * z * feel.eye) * (1 - blink);

      if (sleep > 0.45) {
        g.strokeStyle = INK; g.lineWidth = U(0.015);
        g.beginPath(); g.arc(cx, cy - U(0.010), w * 1.05, Math.PI * 0.16, Math.PI * 0.84); g.stroke();
      } else if (wince > 0.45) {
        const kw = w * 1.18, kh = w * 0.78;
        g.strokeStyle = INK; g.lineWidth = U(0.0175);
        g.beginPath();
        g.moveTo(cx + s * kw, cy - kh);
        g.lineTo(cx - s * kw * 0.65, cy);
        g.lineTo(cx + s * kw, cy + kh);
        g.stroke();
      } else if (dizzy > 0.45) {
        const rad = w * 1.25;
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK; g.lineWidth = U(0.011); g.stroke();
        g.beginPath();
        for (let i = 0; i <= 42; i++) {
          const a = (i / 42) * Math.PI * 4.4;
          const r = (i / 42) * rad * 0.85;
          const px = cx + Math.cos(a * s) * r, py = cy + Math.sin(a * s) * r;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.strokeStyle = INK; g.lineWidth = U(0.0095); g.stroke();
      } else if (blank > 0.45) {
        const sw = w * 1.28, sh = h * 1.14;
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(cx, cy, sw, sh, 0, 0, 7); g.fill();
        g.strokeStyle = INK; g.lineWidth = U(0.013); g.stroke();
      } else if (star > 0.45) {
        g.fillStyle = INK; g.beginPath(); g.ellipse(cx, cy, w * 1.16, h * 1.06, 0, 0, 7); g.fill();
        // Bright 4-point golden star pupil
        g.fillStyle = '#ffe04d';
        const sr = w * 0.92;
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? sr : sr * 0.34;
          const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath(); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx + w * 0.32, cy - h * 0.34, w * 0.24, 0, 7); g.fill();
      } else if (h < w * 0.32) {
        g.strokeStyle = INK; g.lineWidth = U(0.013);
        g.beginPath(); g.arc(cx, cy - U(0.018), w * 1.12, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
      } else if (sclera > 0.35) {
        const sw = w * 1.22, sh = h * 1.08;
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(cx, cy, sw, sh, 0, 0, 7); g.fill();
        g.save(); g.clip();

        const pw = sw * 0.56 * pupilScale, ph = sh * 0.54 * pupilScale;
        const px = cx + lx * sw * 0.32, py = cy - lookY * sh * 0.22;
        g.fillStyle = INK;
        g.beginPath(); g.ellipse(px, py, pw, ph, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(px + pw * 0.32, py - ph * 0.32, Math.max(U(0.006), pw * 0.34), 0, 7); g.fill();

        if (lid > 0.02) {
          const drop = sh * (0.28 + lid * 0.98);
          const tiltY = feel.tilt < -0.4 ? s * sh * 0.34 : 0;
          g.fillStyle = skinHex;
          g.beginPath();
          g.moveTo(cx - sw * 1.3, cy - sh * 1.3);
          g.lineTo(cx + sw * 1.3, cy - sh * 1.3);
          g.lineTo(cx + sw * 1.3, cy - sh + drop - tiltY);
          g.lineTo(cx - sw * 1.3, cy - sh + drop + tiltY);
          g.closePath(); g.fill();
          g.strokeStyle = INK; g.lineWidth = U(0.012);
          g.beginPath();
          g.moveTo(cx - sw * 1.25, cy - sh + drop + tiltY);
          g.lineTo(cx + sw * 1.25, cy - sh + drop - tiltY);
          g.stroke();
        }
        g.restore();
        g.strokeStyle = INK; g.lineWidth = U(0.0115);
        g.beginPath(); g.ellipse(cx, cy, sw, sh, 0, 0, 7); g.stroke();
      } else {
        g.fillStyle = INK; g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, 7); g.fill();
        g.save(); g.clip();
        g.fillStyle = 'rgba(128,116,205,0.58)'; g.beginPath(); g.ellipse(cx, cy + h * 0.70, w * 0.82, h * 0.44, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + w * 0.26 + lx * w * 0.2, cy - h * 0.40, w * 0.42, Math.min(w * 0.46, h * 0.46), 0, 0, 7); g.fill();
        g.beginPath(); g.arc(cx - w * 0.34, cy + h * 0.30, w * 0.18, 0, 7); g.fill();
        if (lid > 0.02) {
          const drop = h * (0.25 + lid * 0.95);
          const tiltY = feel.tilt < -0.4 ? s * h * 0.25 : 0;
          g.fillStyle = skinHex;
          g.beginPath();
          g.moveTo(cx - w * 1.25, cy - h * 1.2);
          g.lineTo(cx + w * 1.25, cy - h * 1.2);
          g.lineTo(cx + w * 1.25, cy - h + drop - tiltY);
          g.lineTo(cx - w * 1.25, cy - h + drop + tiltY);
          g.closePath(); g.fill();
          g.strokeStyle = INK; g.lineWidth = U(0.010);
          g.beginPath();
          g.moveTo(cx - w * 1.2, cy - h + drop + tiltY);
          g.lineTo(cx + w * 1.2, cy - h + drop - tiltY);
          g.stroke();
        }
        g.restore();
      }

      // 4b. Shimmering Crying Tear Streams
      if (tears > 0.25) {
        g.fillStyle = 'rgba(85, 205, 255, 0.88)';
        g.strokeStyle = INK; g.lineWidth = U(0.0055);
        const tx = cx + s * w * 0.42, ty = cy + h * 0.86;
        g.beginPath();
        g.roundRect(tx - U(0.013), ty, U(0.026), U(0.088 * tears), U(0.012));
        g.fill(); g.stroke();
      }

      // 5. Bold Expressive Eyebrows (with optional asymmetric skeptic raise!)
      const asymLift = asym > 0.1 ? (s > 0 ? 0.032 * asym : -0.014 * asym) : 0;
      const by = Y(ey + 0.095 * z + feel.brow * 0.028 + asymLift);
      const bw = U(0.048 * z);
      const tilt = feel.tilt * U(0.036);
      const arch = feel.brow > 0.5 || (asym > 0.4 && s > 0) ? U(0.028) : U(0.012);
      g.strokeStyle = INK;
      g.lineWidth = U(feel.tilt < -0.6 ? 0.024 : 0.0165);
      g.beginPath();
      g.moveTo(cx - s * bw, by - tilt);
      g.quadraticCurveTo(cx, by - arch - tilt * 0.25, cx + s * bw, by + tilt);
      g.stroke();
    }

    // 6. Mouth
    const open = clamp(Math.max(talk, feel.open * (talk > 0.02 ? 0.45 : 1)), 0, 1.3);
    const w = U(0.064 * z * feel.wide * mix(1, 0.88, talk));
    const my = Y(FM.y - 0.092), mx = X(lx * 0.015);
    const c = feel.smile * U(0.032), d = open * U(0.088);
    g.strokeStyle = INK; g.lineWidth = U(0.0125);

    if (grit > 0.45) {
      const gh = Math.max(U(0.042), d * 0.85);
      const gy = my - gh * 0.15;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.roundRect(mx - w, gy - gh * 0.45, w * 2, gh, U(0.020));
      g.fill(); g.stroke();
      g.lineWidth = U(0.0085);
      g.beginPath();
      g.moveTo(mx - w * 0.94, gy + gh * 0.05);
      g.lineTo(mx + w * 0.94, gy + gh * 0.05);
      for (const k of [-0.55, -0.18, 0.18, 0.55]) {
        g.moveTo(mx + w * k, gy - gh * 0.44);
        g.lineTo(mx + w * k, gy + gh * 0.54);
      }
      g.stroke();
    } else if (open < 0.05) {
      g.beginPath();
      g.moveTo(mx - w, my - c * 0.55);
      g.quadraticCurveTo(mx, my + c * 1.15, mx + w, my - c * 0.55);
      g.stroke();
    } else {
      const top = k => [mx + k * w, my - c * 0.55 * (2 * k * k - 1) * (1 - 0.4 * open) - (1 - k * k) * d * (feel.wide < 0.75 ? 0.45 : 0.08)];
      const path = () => {
        g.beginPath(); g.moveTo(...top(-1));
        for (let i = 1; i <= 16; i++) g.lineTo(...top(i / 8 - 1));
        const [, yr] = top(1);
        g.bezierCurveTo(mx + w * 0.94, yr + d * 1.05 + c * 0.45, mx + w * 0.52, my + d * 1.18 + c * 0.55, mx, my + d * 1.18 + c * 0.55);
        g.bezierCurveTo(mx - w * 0.52, my + d * 1.18 + c * 0.55, mx - w * 0.94, yr + d * 1.05 + c * 0.45, ...top(-1));
        g.closePath();
      };
      path(); g.fillStyle = '#7a1930'; g.fill();
      g.save(); path(); g.clip();
      if (open > 0.15) {
        g.fillStyle = '#ff6b7c';
        g.beginPath(); g.ellipse(mx, my + d * 1.22 + c * 0.5, w * 0.66, d * 0.62, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        const th = Math.min(U(0.022), d * 0.32);
        g.moveTo(...top(-1));
        for (let i = 1; i <= 16; i++) g.lineTo(...top(i / 8 - 1));
        for (let i = 16; i >= 0; i--) { const [x, y] = top(i / 8 - 1); g.lineTo(x, y + th); }
        g.closePath(); g.fill();
      }
      g.restore(); path(); g.stroke();
    }

    // 7. Optional mustache
    if (look.mustache && look.mustache !== 'none') {
      const mY = my - U(0.030 * z);
      const hairCol = (look.colors && look.colors.hair) || '#1c1816';
      g.fillStyle = hairCol; g.strokeStyle = INK; g.lineWidth = U(0.006);
      if (look.mustache === 'warrior') {
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(mx, mY - U(0.012 * z));
          g.quadraticCurveTo(mx + s * U(0.055 * z), mY - U(0.022 * z), mx + s * U(0.115 * z), mY + U(0.012 * z));
          g.quadraticCurveTo(mx + s * U(0.095 * z), mY + U(0.032 * z), mx + s * U(0.048 * z), mY + U(0.018 * z));
          g.quadraticCurveTo(mx + s * U(0.015 * z), mY + U(0.016 * z), mx, mY + U(0.008 * z));
          g.closePath(); g.fill(); g.stroke();
        }
      } else {
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(mx, mY - U(0.008 * z));
          g.quadraticCurveTo(mx + s * U(0.042 * z), mY - U(0.014 * z), mx + s * U(0.072 * z), mY + U(0.014 * z));
          g.quadraticCurveTo(mx + s * U(0.035 * z), mY + U(0.014 * z), mx, mY + U(0.006 * z));
          g.closePath(); g.fill(); g.stroke();
        }
      }
    }

    // 8. Glossy Blue Cartoon Panic Sweat Drop
    if (sweat > 0.25) {
      const sx = X(ex + 0.095), sy = Y(ey + 0.095);
      const sr = U(0.028 * z * sweat);
      g.fillStyle = '#55ccff'; g.strokeStyle = INK; g.lineWidth = U(0.0085);
      g.beginPath();
      g.moveTo(sx, sy - sr * 1.45);
      g.bezierCurveTo(sx + sr * 1.15, sy, sx + sr * 1.1, sy + sr * 1.25, sx, sy + sr * 1.25);
      g.bezierCurveTo(sx - sr * 1.1, sy + sr * 1.25, sx - sr * 1.15, sy, sx, sy - sr * 1.45);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(sx - sr * 0.28, sy + sr * 0.15, sr * 0.22, sr * 0.45, -0.25, 0, Math.PI * 2); g.fill();
    }

    // 9. Classic Red Cartoon Anger Vein Pop Mark
    if (vein > 0.35) {
      const vx = X(-ex - 0.055), vy = Y(ey + 0.145);
      const vs = U(0.026 * z * vein);
      g.strokeStyle = '#d92638'; g.lineWidth = U(0.0115);
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        g.beginPath();
        g.moveTo(vx + dx * vs * 0.28, vy + dy * vs * 1.15);
        g.quadraticCurveTo(vx + dx * vs * 0.28, vy + dy * vs * 0.28, vx + dx * vs * 1.15, vy + dy * vs * 0.28);
        g.stroke();
      }
    }

    tex.needsUpdate = true;
  }

  let last = '';
  return {
    mesh,
    draw(s) {
      const k = JSON.stringify([s.feel, (s.talk || 0).toFixed(2), (s.blink || 0).toFixed(2), (s.lookX || 0).toFixed(2), (s.lookY || 0).toFixed(2)]);
      if (k !== last) { last = k; draw(s); }
    },
  };
}
