// Unified Pose Solver for Finished cartoon-starter Characters (P3CS v4 Extended)
// Combines foot-locked walk/run/dash/back/turn/jump/flip/backflip/sit/kneel + 45 5-finger gestures
// + 13 SOC strikes/casts + 8 SOC hit reactions + 11 power cast poses + automatic 0.1s eye-lead lookAt!

import { V, mix, clamp, ease } from './toon.js';
import { BODY } from './character.js';
import { FEELINGS, blendFeel } from './face.js';
import { HAND_POSES, GESTURES, applyGesture } from './gestures.js';
import { STRIKES, REACTIONS, applyStrike, applyReaction } from './strikes.js';
import { POWERS, applyPowerPose } from './powers.js';

const sgn = [1, -1];
const STEP = 0.45, PACE = 2.05;
const STEP_RUN = 0.72, PACE_RUN = 3.55;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const FACING = { camera: 0, right: Math.PI / 2, left: -Math.PI / 2, away: Math.PI };
export const walkSeconds = d => (Math.max(2, Math.round(d / STEP)) + 1) / PACE;
export const runSeconds = d => (Math.max(2, Math.round(d / STEP_RUN)) + 1) / PACE_RUN;
const along = (u, N) => (u <= 0 ? 0 : u < 1 ? u ** 3 - u ** 4 / 2 : u <= N ? u - 0.5 : u < N + 1 ? N - ((N + 1 - u) ** 3 - (N + 1 - u) ** 4 / 2) : N);

const spot = (x, z, yaw, i) => ({
  x: x + sgn[i] * BODY.hipX * 1.12 * Math.cos(yaw),
  z: z - sgn[i] * BODY.hipX * 1.12 * Math.sin(yaw),
});

export function planActor(actor) {
  const beats = [...(actor.beats || [])].sort((a, b) => a.at - b.at);
  const segs = [];
  const [x0, z0] = actor.start || [0, 0];
  let x = x0, z = z0;
  let yaw = typeof actor.facing === 'number' ? actor.facing : (FACING[actor.facing] ?? 0);
  const yaw0 = yaw;

  const aim = (to) => {
    if (typeof to === 'number') return to;
    if (Array.isArray(to)) return Math.atan2(to[0] - x, to[1] - z);
    return FACING[to] ?? yaw;
  };

  const addTurn = (t0, toYaw, d = 0.42) => {
    const y1 = yaw + wrap(toYaw - yaw);
    if (Math.abs(y1 - yaw) < 0.04) return t0;
    segs.push({ kind: 'turn', t0, t1: t0 + d, x, z, y0: yaw, y1 });
    yaw = y1;
    return t0 + d;
  };

  const gestures = [], strikes = [], reactions = [], powers = [], postures = [], looks = [];
  const moods = [{ at: -1, feel: actor.feel || 'calm' }];
  if (actor.lookAt) looks.push({ t0: -1, t1: 1e9, target: actor.lookAt });

  const feelAt = (t) => (t > 0.15 ? t - 0.15 : t);
  for (const b of beats) {
    if (b.feel) moods.push({ at: feelAt(b.at), feel: b.feel });
    if (b.lookAt) {
      looks.push({ t0: b.at, t1: b.at + (b.for || 1.6), target: b.lookAt });
    }
    if (b.do === 'walk' || b.do === 'run') {
      const isRun = b.do === 'run';
      let t = b.at;
      const [tx, tz] = b.to;
      const D = Math.hypot(tx - x, tz - z);
      const dir = Math.atan2(tx - x, tz - z);
      t = addTurn(t, dir, isRun ? 0.16 : 0.25);
      const stepLen = isRun ? STEP_RUN : STEP;
      const N = Math.max(2, Math.round(D / stepLen));
      const defD = isRun ? runSeconds(D) : walkSeconds(D);
      const d = Math.max(isRun ? 0.35 : 0.5, b.for ? b.for - (t - b.at) : defD);
      segs.push({ kind: isRun ? 'run' : 'walk', t0: t, t1: t + d, x0: x, z0: z, x1: tx, z1: tz, yaw, N });
      x = tx; z = tz;
      if (b.thenFace != null) addTurn(t + d, aim(b.thenFace), 0.28);
    } else if (b.do === 'dash' || b.do === 'back') {
      const isBack = b.do === 'back';
      const d = b.for || 0.40;
      let tx, tz;
      if (Array.isArray(b.to)) {
        [tx, tz] = b.to;
      } else {
        const dist = (b.dist ?? (isBack ? 0.75 : 0.95)) * (isBack ? -1 : 1);
        tx = x + Math.sin(yaw) * dist;
        tz = z + Math.cos(yaw) * dist;
      }
      segs.push({ kind: b.do, t0: b.at, t1: b.at + d, x0: x, z0: z, x1: tx, z1: tz, yaw });
      x = tx; z = tz;
    } else if (b.do === 'jump' || b.do === 'flip' || b.do === 'backflip') {
      const d = b.for || (b.do === 'jump' ? 0.72 : 1.11);
      const [tx, tz] = Array.isArray(b.to) ? b.to : [x, z];
      segs.push({
        kind: b.do, t0: b.at, t1: b.at + d,
        x0: x, z0: z, x1: tx, z1: tz, yaw,
        height: b.height ?? (b.do === 'jump' ? 0.48 : 0.82),
      });
      x = tx; z = tz;
    } else if (b.do === 'sit' || b.do === 'kneel') {
      postures.push({ kind: b.do, t0: b.at, t1: b.at + (b.for || 2.0), beat: b });
    } else if (b.do === 'turn') {
      addTurn(b.at, aim(b.to), b.for || 0.4);
    } else if (b.do === 'teleport') {
      const [tx, tz] = b.to;
      segs.push({ kind: 'teleport', t0: b.at, t1: b.at + (b.vanish || 0.15), x0: x, z0: z, x1: tx, z1: tz, y0: yaw, y1: b.facing != null ? aim(b.facing) : yaw });
      x = tx; z = tz;
      if (b.facing != null) yaw = aim(b.facing);
    } else if (GESTURES[b.do]) {
      gestures.push({ name: b.do, t0: b.at, t1: b.at + (b.for || 1.6), beat: b });
      if (!b.feel && GESTURES[b.do].feel) moods.push({ at: feelAt(b.at), feel: GESTURES[b.do].feel });
    } else if (STRIKES[b.do]) {
      strikes.push({ name: b.do, t0: b.at, t1: b.at + (b.for || STRIKES[b.do].len), beat: b });
      if (!b.feel) moods.push({ at: feelAt(b.at), feel: 'angry' });
    } else if (REACTIONS[b.do]) {
      reactions.push({ name: b.do, t0: b.at, t1: b.at + (b.for || REACTIONS[b.do].len), beat: b });
      if (!b.feel && (b.do === 'hurt' || b.do === 'launch' || b.do === 'fall')) moods.push({ at: feelAt(b.at), feel: 'surprised' });
    } else if (POWERS[b.do]) {
      powers.push({ name: b.do, t0: b.at, t1: b.at + (b.for || POWERS[b.do].len), beat: b });
      if (!b.feel) moods.push({ at: feelAt(b.at), feel: 'angry' });
    }
  }

  moods.sort((a, b) => a.at - b.at);
  return { segs, gestures, strikes, reactions, powers, postures, looks, moods, start: [x0, z0], yaw0 };
}

export function groundActor(P, t) {
  let x = P.start[0], z = P.start[1], yaw = P.yaw0, live = null, hidden = false;
  for (const s of P.segs) {
    if (t < s.t0) break;
    if (s.kind === 'walk' || s.kind === 'run' || s.kind === 'dash' || s.kind === 'back' || s.kind === 'jump' || s.kind === 'flip' || s.kind === 'backflip') {
      x = s.x1; z = s.z1; yaw = s.yaw;
    } else if (s.kind === 'turn') {
      yaw = s.y1;
    } else if (s.kind === 'teleport') {
      if (t < s.t1) { hidden = true; }
      else { x = s.x1; z = s.z1; yaw = s.y1; }
    }
    live = t < s.t1 ? s : null;
  }
  const still = i => ({ ...spot(x, z, yaw, i), y: 0, yaw: yaw + sgn[i] * 0.14, pitch: 0 });
  const g = { x, z, yaw, walk: 0, run: 0, phase: 0, air: 0, airKind: null, airK: 0, dashK: 0, dashDir: 0, hidden, feet: [still(0), still(1)] };
  if (!live || live.kind === 'teleport') return g;

  const s = live, k = clamp((t - s.t0) / Math.max(0.01, s.t1 - s.t0));
  if (s.kind === 'turn') {
    const e = ease(k);
    g.yaw = mix(s.y0, s.y1, e);
    for (const i of [0, 1]) {
      const lead = (s.y1 > s.y0) === (i === 0) ? 0 : 1;
      const w = ease(clamp((k - lead * 0.24) / 0.76));
      const a = spot(s.x, s.z, mix(s.y0, s.y1, w), i);
      g.feet[i] = { x: a.x, z: a.z, y: 0.045 * Math.sin(w * Math.PI), yaw: mix(s.y0, s.y1, w) + sgn[i] * 0.14, pitch: 0.15 * Math.sin(w * Math.PI) };
    }
    return g;
  }

  if (s.kind === 'dash' || s.kind === 'back') {
    const e = 1 - (1 - k) ** 3;
    g.x = mix(s.x0, s.x1, e);
    g.z = mix(s.z0, s.z1, e);
    g.yaw = s.yaw;
    g.dashK = Math.sin(k * Math.PI);
    g.dashDir = s.kind === 'dash' ? 1 : -1;
    const hop = 0.09 * Math.sin(k * Math.PI);
    for (const i of [0, 1]) {
      const sp = spot(g.x, g.z, s.yaw, i);
      g.feet[i] = { x: sp.x, z: sp.z, y: hop * (i === 0 ? 1 : 0.6), yaw: s.yaw + sgn[i] * 0.14, pitch: g.dashDir * 0.35 * g.dashK };
    }
    return g;
  }

  if (s.kind === 'jump' || s.kind === 'flip' || s.kind === 'backflip') {
    const airStart = 0.17, airEnd = 0.76;
    const airU = clamp((k - airStart) / (airEnd - airStart));
    const inAir = k > airStart && k < airEnd;
    const arc = inAir ? Math.sin(airU * Math.PI) : 0;
    const moveU = clamp((k - airStart) / (airEnd - airStart));
    g.x = mix(s.x0, s.x1, ease(moveU));
    g.z = mix(s.z0, s.z1, ease(moveU));
    g.yaw = s.yaw;
    g.air = arc * s.height;
    g.airKind = s.kind;
    g.airK = k;
    for (const i of [0, 1]) {
      const sp = spot(g.x, g.z, s.yaw, i);
      g.feet[i] = {
        x: sp.x, z: sp.z,
        y: g.air * (i === 0 ? 1.0 : 0.88),
        yaw: s.yaw + sgn[i] * 0.14,
        pitch: inAir ? -0.45 * arc : 0,
      };
    }
    return g;
  }

  const isRun = s.kind === 'run';
  const { N } = s, u = k * (N + 1);
  const at = q => [mix(s.x0, s.x1, q / N), mix(s.z0, s.z1, q / N)];
  [g.x, g.z] = at(along(u, N));
  g.yaw = s.yaw;
  const amp = Math.min(ease(clamp(u / 0.9)), ease(clamp((N + 1 - u) / 0.9)));
  g.walk = amp;
  g.run = isRun ? amp : 0;
  g.phase = u;
  const footLift = isRun ? 0.135 : 0.062;
  for (const i of [0, 1]) {
    const n = Math.min(N, Math.floor(u)), swing = n % 2 === i, w = clamp(u - n);
    let q, y = 0, pitch = 0;
    const A = amp;
    if (swing) {
      const from = Math.max(0, n - 1), to = Math.min(N, n + 1);
      q = mix(from, to, ease(w) * 0.6 + w * 0.4);
      y = footLift * Math.sin(Math.PI * w) ** 1.05;
      pitch = A * (w < 0.62 ? mix(isRun ? 0.85 : 0.62, -0.08, ease(w / 0.62)) : mix(-0.08, -0.34, ease((w - 0.62) / 0.38)));
      if (n === 0) pitch *= w;
    } else {
      q = n;
    }
    const [bx, bz] = at(q);
    const sp = spot(bx, bz, s.yaw, i);
    g.feet[i] = { x: sp.x, z: sp.z, y, yaw: s.yaw + sgn[i] * 0.14, pitch };
  }
  return g;
}

export function poseActor(P, t, { talk = 0 } = {}) {
  const g = groundActor(P, t);
  const w = g.walk, r = g.run, ph = g.phase * Math.PI;
  const breath = Math.sin(t * 2.4);

  const makeRestArm = (i) => {
    const s = sgn[i];
    const sw = Math.sin(ph + i * Math.PI) * (r > 0.01 ? 0.28 : 0.14) * w;
    const runLift = r * (0.20 + Math.max(0, sw) * 0.45);
    return {
      to: V(s * (0.05 + 0.05 * r), -0.45 + Math.abs(sw) * 0.08 + runLift, sw + 0.12 * r),
      pole: V(s * (0.22 + 0.25 * r), -0.45, -0.85),
      aim: V(0, -1 + 0.9 * r, sw * 2 + 0.7 * r).normalize(),
      palm: V(-s, 0, 0),
      aimW: 0.55 + 0.25 * r,
      pose: r > 0.2
        ? { ...HAND_POSES.fist, curl: [...HAND_POSES.fist.curl] }
        : { ...HAND_POSES.relax, curl: [...HAND_POSES.relax.curl] },
    };
  };

  const blinkCycle = (t + 0.7) % 3.6;
  const blink = blinkCycle < 0.16 ? Math.sin((blinkCycle / 0.16) * Math.PI) : 0;

  let curMood = P.moods[0];
  let prevMood = curMood;
  for (const m of P.moods) {
    if (m.at <= t) { prevMood = curMood; curMood = m; }
  }
  const mk = curMood.at > -0.5 ? ease(clamp((t - curMood.at) / 0.22)) : 1;
  const feel = blendFeel(FEELINGS[prevMood.feel] || FEELINGS.calm, FEELINGS[curMood.feel] || FEELINGS.calm, mk);

  let airHipY = g.air;
  let airLean = 0;
  if (g.airKind) {
    const k = g.airK;
    if (k < 0.17) {
      const c = Math.sin((k / 0.17) * Math.PI);
      airHipY -= 0.15 * c;
      airLean += 0.26 * c;
    } else if (k > 0.76) {
      const sq = Math.sin(((k - 0.76) / 0.24) * Math.PI);
      airHipY -= 0.14 * sq;
      airLean += 0.22 * sq;
    } else if (g.airKind === 'flip' || g.airKind === 'backflip') {
      const u = (k - 0.17) / (0.76 - 0.17);
      airLean += (g.airKind === 'flip' ? 1 : -1) * ease(u) * Math.PI * 2;
    }
  }

  const p = {
    x: g.x, z: g.z, yaw: g.yaw, hidden: g.hidden,
    swayX: Math.sin(ph) * (0.025 + 0.02 * r) * w,
    hipY: -0.02 * Math.abs(Math.sin(ph)) * w + 0.045 * Math.sin(ph * 2) * r + 0.004 * breath + airHipY - 0.06 * g.dashK,
    hipTwist: Math.sin(ph) * (0.12 + 0.10 * r) * w,
    hipRoll: Math.sin(ph) * (0.05 + 0.04 * r) * w,
    lean: (0.05 + 0.20 * r) * w + 0.26 * g.dashDir * g.dashK + airLean,
    twist: -Math.sin(ph) * (0.14 + 0.14 * r) * w,
    roll: 0,
    breath,
    headPitch: -0.08 * r,
    headYaw: 0,
    headRoll: 0.02 * Math.sin(t * 1.4),
    arms: [makeRestArm(0), makeRestArm(1)],
    feet: g.feet,
    swing: { x: Math.sin(ph) * 0.03 * w, z: -0.02 * w - 0.06 * r },
    face: { feel, talk, blink, lookX: 0, lookY: 0 },
  };

  for (const PO of P.postures) {
    if (t < PO.t0 || t > PO.t1) continue;
    const inW = ease(clamp((t - PO.t0) / 0.24));
    const outW = ease(clamp((PO.t1 - t) / 0.24));
    const k = Math.min(inW, outW);
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    if (PO.kind === 'sit') {
      p.hipY -= 0.34 * k;
      p.lean += 0.06 * k;
      for (const i of [0, 1]) {
        p.feet[i].x += sy * 0.24 * k;
        p.feet[i].z += cy * 0.24 * k;
      }
      p.arms[0].to.lerp(V(0.14, -0.26, 0.20), k);
      p.arms[1].to.lerp(V(-0.14, -0.26, 0.20), k);
    } else if (PO.kind === 'kneel') {
      p.hipY -= 0.30 * k;
      p.lean += 0.20 * k;
      p.feet[0].x += sy * 0.18 * k; p.feet[0].z += cy * 0.18 * k;
      p.feet[1].x -= sy * 0.22 * k; p.feet[1].z -= cy * 0.22 * k;
      p.feet[1].pitch += 0.45 * k;
    }
  }

  for (const G of P.gestures) {
    if (t < G.t0 || t > G.t1) continue;
    const inW = clamp((t - G.t0) / 0.22);
    const outW = clamp((G.t1 - t) / 0.22);
    applyGesture(p, G.name, t - G.t0, Math.min(inW, outW), G.beat);
  }

  for (const S of P.strikes) {
    if (t >= S.t0 && t <= S.t1) {
      applyStrike(p, S.name, t - S.t0, S.beat?.hand || null);
    }
  }

  for (const R of P.reactions) {
    if (t >= R.t0 && t <= R.t1) {
      applyReaction(p, R.name, t - R.t0);
    }
  }

  for (const PW of P.powers) {
    if (t >= PW.t0 && t <= PW.t1) {
      applyPowerPose(p, PW.name, t - PW.t0);
    }
  }

  for (const LK of P.looks) {
    if (t < LK.t0 - 0.10 || t > LK.t1) continue;
    const eyeW = ease(clamp((t - (LK.t0 - 0.10)) / 0.14)) * ease(clamp((LK.t1 - t) / 0.18));
    const headW = ease(clamp((t - LK.t0) / 0.22)) * ease(clamp((LK.t1 - t) / 0.20));
    const [tx, ty, tz] = LK.target;
    const headY = 1.46 + p.hipY;
    const dx = tx - p.x, dy = ty - headY, dz = tz - p.z;
    const distXZ = Math.max(0.12, Math.hypot(dx, dz));
    const relYaw = clamp(wrap(Math.atan2(dx, dz) - p.yaw), -0.95, 0.95);
    const relPitch = clamp(-Math.atan2(dy, distXZ), -0.58, 0.58);
    p.face.lookX = mix(p.face.lookX, clamp(relYaw / 0.85, -1, 1), eyeW);
    p.face.lookY = mix(p.face.lookY, clamp(-relPitch / 0.55, -1, 1), eyeW);
    p.headYaw = mix(p.headYaw, relYaw * 0.72, headW);
    p.headPitch = mix(p.headPitch, relPitch * 0.72, headW);
  }

  return p;
}
