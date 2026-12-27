// 11 Combat Strikes (7 native SOC strikes + 4 new strikes) + 5 Hit Reactions
// Kinetic chain: anticipation wind-up -> 2-frame explosive snap impact -> follow-through -> recovery.
// Emits exact SOC MP3 sound cues & camera trauma timestamps.

import { V, mix, clamp, ease } from './toon.js';
import { HAND_POSES, lerpHandPose } from './gestures.js';

// All 11 Strikes with exact hit fraction, duration, reach, SFX cue, and trauma strength
export const STRIKES = {
  // === 7 Native SOC Strikes ===
  jab:      { len: 0.48, hit: 0.17, reach: 0.82, sfx: 'punch1', whoosh: true,  trauma: 0.28, hand: 'L', kind: 'punch' },
  punch:    { len: 0.72, hit: 0.25, reach: 0.87, sfx: 'punch2', whoosh: true,  trauma: 0.48, hand: 'R', kind: 'punch' },
  hook:     { len: 0.72, hit: 0.26, reach: 0.74, sfx: 'punch2', whoosh: true,  trauma: 0.56, hand: 'R', kind: 'hook' },
  uppercut: { len: 0.85, hit: 0.30, reach: 0.68, sfx: 'punch2', whoosh: true,  trauma: 0.68, hand: 'R', kind: 'uppercut' },
  kick:     { len: 0.80, hit: 0.30, reach: 0.82, sfx: 'kick',   whoosh: true,  trauma: 0.58, hand: 'R', kind: 'kick' },
  spinkick: { len: 0.95, hit: 0.46, reach: 0.85, sfx: 'kick',   whoosh: true,  trauma: 0.78, hand: 'R', kind: 'spinkick' },
  slam:     { len: 0.90, hit: 0.36, reach: 1.05, sfx: 'slam',   whoosh: true,  trauma: 0.88, hand: 'B', kind: 'slam' },

  // === 4 New Strikes (completing the 11-Strike Combat System) ===
  cross:    { len: 0.58, hit: 0.20, reach: 0.90, sfx: 'punch2', whoosh: true,  trauma: 0.52, hand: 'R', kind: 'cross' },
  elbow:    { len: 0.56, hit: 0.20, reach: 0.55, sfx: 'punch2', whoosh: true,  trauma: 0.54, hand: 'R', kind: 'elbow' },
  knee:     { len: 0.64, hit: 0.24, reach: 0.58, sfx: 'kick',   whoosh: true,  trauma: 0.60, hand: 'R', kind: 'knee' },
  backfist: { len: 0.62, hit: 0.22, reach: 0.78, sfx: 'punch1', whoosh: true,  trauma: 0.46, hand: 'R', kind: 'backfist' },
  // === SOC Extended Action Casts ===
  throw:    { len: 0.85, hit: 0.34, reach: 1.00, sfx: 'whoosh', whoosh: true,  trauma: 0.35, hand: 'R', kind: 'throw' },
  still:    { len: 0.95, hit: 0.38, reach: 1.00, sfx: 'shing',  whoosh: false, trauma: 0.42, hand: 'B', kind: 'still' },
};

export const STRIKE_NAMES = Object.keys(STRIKES);

// Combat Reactions
export const REACTIONS = {
  flinch: { len: 0.46, sfx: null },
  hurt:   { len: 0.85, sfx: 'gasp' },
  launch: { len: 1.25, sfx: 'fall' },
  block:  { len: 0.52, sfx: 'block' },
  getup:    { len: 1.00, sfx: 'land' },
  // === SOC Extended Hit/KO Reactions ===
  fall:     { len: 0.97, sfx: 'fall' },
  down:     { len: 1.20, sfx: null },
  blockhit: { len: 0.50, sfx: 'block' },
};

// Kinetic snap curve: wind-up (0..hit-0.08) -> 2-frame snap (hit-0.08..hit) -> hold/follow -> recover
function snapProfile(localT, hit, len) {
  const windEnd = Math.max(0.05, hit - 0.08);
  const holdEnd = Math.min(len - 0.12, hit + 0.14);
  if (localT < windEnd) {
    return { phase: 'wind', u: ease(localT / windEnd), impact: 0 };
  }
  if (localT < hit) {
    // 2-frame explosive snap (no pillow easing!)
    const u = clamp((localT - windEnd) / Math.max(0.01, hit - windEnd));
    return { phase: 'snap', u: u * u, impact: u };
  }
  if (localT < holdEnd) {
    return { phase: 'hold', u: 1, impact: 1 };
  }
  const u = 1 - ease(clamp((localT - holdEnd) / Math.max(0.05, len - holdEnd)));
  return { phase: 'recover', u, impact: u };
}

export function applyStrike(p, strikeName, localT, handOverride = null) {
  const S = STRIKES[strikeName];
  if (!S || localT < 0 || localT > S.len) return false;
  const { phase, u, impact } = snapProfile(localT, S.hit, S.len);
  const env = phase === 'wind' ? u : (phase === 'recover' ? u : 1);
  const flipH = handOverride === 'L'; const R = flipH ? p.arms[0] : p.arms[1], L = flipH ? p.arms[1] : p.arms[0];
  const setFist = (A, k) => { A.pose = lerpHandPose(A.pose, HAND_POSES.fist, k); };

  if (S.kind === 'punch' || S.kind === 'cross') {
    const isLeft = (handOverride || S.hand) === 'L';
    // Direct character.js mapping: p.arms[0] = Left (+X, s=+1), p.arms[1] = Right (-X, s=-1)
    const A = isLeft ? p.arms[0] : p.arms[1];
    const G = isLeft ? p.arms[1] : p.arms[0];
    const s = isLeft ? 1 : -1;
    const wind = phase === 'wind' ? u : 0;
    const punch = phase === 'wind' ? 0 : impact;
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const lunge = -0.06 * wind + 0.16 * punch;
    p.x += sy * lunge; p.z += cy * lunge;
    const leadFoot = isLeft ? 0 : 1;
    const backFoot = isLeft ? 1 : 0;
    p.feet[leadFoot].x += sy * lunge * 0.92; p.feet[leadFoot].z += cy * lunge * 0.92;
    p.feet[backFoot].pitch += 0.28 * punch;
    // Deep coil on wind-up -> explosive shoulder drive straight into +Z on punch!
    p.hipTwist += s * (0.35 * wind - 0.42 * punch);
    p.twist += s * (0.52 * wind - 0.65 * punch);
    p.headYaw -= s * (0.40 * wind - 0.52 * punch);
    p.lean += -0.08 * wind + 0.15 * punch;
    p.hipY += -0.055 * wind - 0.03 * punch;
    const ext = S.kind === 'cross' ? 0.41 : 0.385;
    // Unmistakable back-cocked fist -> full straight-arm drive along +Z!
    A.to.lerp(V(s * (0.19 * wind + 0.02 * punch), -0.04 * wind + 0.085 * punch, -0.22 * wind + ext * punch), env);
    A.pole.lerp(V(s * 0.85, -0.20, -0.90 * wind - 0.15 * punch), env).normalize();
    A.aim.lerp(V(0, 0.04, 1), env).normalize();
    A.palm.lerp(V(0, -1, 0), env).normalize();
    setFist(A, env);
    // Guard hand pulls back cleanly by ribs/chin on punch so punching silhouette is 100% clear
    G.to.lerp(V(-s * 0.15, 0.03, 0.18 * wind + 0.06 * punch), env);
    G.pole.lerp(V(-s * 0.78, -0.55, -0.45), env).normalize();
    setFist(G, env);
  } else if (S.kind === 'hook') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.hipTwist += -0.45 * wind + 0.65 * hitU;
    p.twist += -0.58 * wind + 0.85 * hitU;
    p.lean += 0.14 * hitU;
    R.to.lerp(V(0.32 * wind - 0.18 * hitU, 0.05, 0.06 * wind + 0.30 * hitU), env);
    R.pole.lerp(V(0.95, 0.35, -0.1), env);
    R.aim.lerp(V(-0.85, 0, 0.5), env).normalize();
    setFist(R, env);
    L.to.lerp(V(-0.08, 0.06, 0.22), env);
    setFist(L, env);
  } else if (S.kind === 'uppercut') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const lunge = -0.08 * wind + 0.24 * hitU;
    p.x += sy * lunge; p.z += cy * lunge;
    p.feet[0].x += sy * lunge * 0.95; p.feet[0].z += cy * lunge * 0.95;
    p.feet[1].pitch += 0.38 * hitU; // back heel lifts explosively on drive-up!
    p.hipY += -0.18 * wind + 0.14 * hitU;
    p.lean += 0.30 * wind - 0.18 * hitU;
    p.hipTwist += -0.45 * wind + 0.62 * hitU;
    p.twist += -0.68 * wind + 0.85 * hitU;
    p.headPitch += 0.16 * wind - 0.18 * hitU;
    // Deep coiled low fist -> sky-high rising uppercut arc!
    const hs = flipH ? -1 : 1; R.to.lerp(V(hs * (0.18 * wind + 0.06 * hitU), -0.34 * wind + 0.50 * hitU, -0.06 * wind + 0.40 * hitU), env);
    R.pole.lerp(V(0.65, -0.85, -0.35), env);
    R.aim.lerp(V(0, 1, 0.15), env).normalize();
    R.palm.lerp(V(0, 0, -1), env).normalize();
    setFist(R, env);
    // Left arm pulls back for torque counter-balance
    L.to.lerp(V(-0.18, -0.04, 0.18 * wind - 0.14 * hitU), env);
    setFist(L, env);
  } else if (S.kind === 'elbow') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.twist += -0.50 * wind + 0.78 * hitU;
    p.lean += 0.18 * hitU;
    R.to.lerp(V(0.18 * wind - 0.20 * hitU, 0.08, 0.12 * wind + 0.16 * hitU), env);
    R.pole.lerp(V(0.2, 0.4, 0.9), env);
    setFist(R, env);
  } else if (S.kind === 'backfist') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.twist += 0.55 * wind - 0.75 * hitU;
    R.to.lerp(V(-0.18 * wind + 0.32 * hitU, 0.06, 0.14 * wind + 0.28 * hitU), env);
    R.aim.lerp(V(0.5, 0.05, 0.85), env).normalize();
    setFist(R, env);
  } else if (S.kind === 'kick' || S.kind === 'knee') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.lean += -0.22 * hitU;
    p.hipTwist += 0.45 * hitU;
    p.hipY += -0.04 * wind + 0.03 * hitU;
    const f = p.feet[0]; // right foot strikes forward
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const fwd = S.kind === 'knee' ? 0.34 : 0.54;
    const up = S.kind === 'knee' ? 0.38 : 0.44;
    f.x += sy * fwd * hitU;
    f.z += cy * fwd * hitU;
    f.y += 0.18 * wind + up * hitU;
    f.pitch += -0.55 * hitU;
    R.to.lerp(V(0.22, -0.08, -0.08), env);
    L.to.lerp(V(-0.18, 0.10, 0.22), env);
    setFist(R, env); setFist(L, env);
  } else if (S.kind === 'spinkick') {
    const k = clamp(localT / S.len);
    p.yaw += k * Math.PI * 2;
    const hitU = phase === 'wind' ? 0 : impact;
    const air = Math.sin(clamp((k - 0.12) / 0.62) * Math.PI);
    p.hipY += 0.22 * air;
    p.lean += -0.26 * hitU;
    const f = p.feet[0];
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const lunge = 0.24 * hitU;
    p.x += sy * lunge; p.z += cy * lunge;
    f.x += sy * 0.62 * hitU;
    f.z += cy * 0.62 * hitU;
    f.y += 0.20 * air + 0.44 * hitU;
    p.feet[1].y += 0.16 * air;
    R.to.lerp(V(0.28, 0.04, 0.10), env);
    L.to.lerp(V(-0.28, 0.04, 0.10), env);
    setFist(R, env); setFist(L, env);
  } else if (S.kind === 'slam') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.hipY += 0.22 * wind - 0.18 * hitU;
    p.lean += -0.22 * wind + 0.52 * hitU;
    R.to.lerp(V(0.10, 0.36 * wind - 0.36 * hitU, 0.14 * wind + 0.26 * hitU), env);
    L.to.lerp(V(-0.10, 0.36 * wind - 0.36 * hitU, 0.14 * wind + 0.26 * hitU), env);
    setFist(R, env); setFist(L, env);
  } else if (S.kind === 'throw') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.twist += -0.62 * wind + 0.74 * hitU;
    p.lean += -0.18 * wind + 0.32 * hitU;
    R.to.lerp(V(-0.22 * wind + 0.08 * hitU, 0.34 * wind + 0.06 * hitU, -0.26 * wind + 0.44 * hitU), env);
    R.aim.lerp(V(0, 0.1, 1), env).normalize();
    R.pose = lerpHandPose(R.pose, phase === 'wind' ? HAND_POSES.fist : HAND_POSES.open, env);
    L.to.lerp(V(0.20, 0.04, 0.22 * wind - 0.12 * hitU), env);
  } else if (S.kind === 'still') {
    const wind = phase === 'wind' ? u : 0;
    const hitU = phase === 'wind' ? 0 : impact;
    p.hipY += -0.08 * wind + 0.04 * hitU;
    p.lean += -0.12 * hitU;
    p.headPitch -= 0.10 * hitU;
    R.to.lerp(V(-0.08 * wind - 0.34 * hitU, 0.12 * wind + 0.18 * hitU, 0.24 * wind + 0.18 * hitU), env);
    L.to.lerp(V(0.08 * wind + 0.34 * hitU, 0.12 * wind + 0.18 * hitU, 0.24 * wind + 0.18 * hitU), env);
    R.pose = lerpHandPose(R.pose, HAND_POSES.wide, env);
    L.pose = lerpHandPose(L.pose, HAND_POSES.wide, env);
  }
  return true;
}

export function applyReaction(p, name, localT) {
  const RSpec = REACTIONS[name];
  if (!RSpec || localT < 0 || localT > RSpec.len) return false;
  const k = clamp(localT / RSpec.len);
  const bell = Math.sin(k * Math.PI);
  const R = p.arms[0], L = p.arms[1];

  if (name === 'flinch') {
    p.lean -= 0.22 * bell;
    p.headPitch -= 0.24 * bell;
    p.hipY -= 0.04 * bell;
    R.to.lerp(V(0.16, 0.06, 0.18), bell);
    L.to.lerp(V(-0.16, 0.06, 0.18), bell);
  } else if (name === 'hurt') {
    // Explosive instant snap recoil (fast rise in first 15%, slow hang in slow-mo!)
    const snap = Math.min(1, k / 0.14);
    const hang = k < 0.14 ? snap * snap : Math.sin(clamp((k - 0.14) / 0.86) * Math.PI * 0.5 + Math.PI * 0.5);
    const w = k < 0.14 ? snap : hang;
    const air = Math.sin(Math.min(1, k / 0.75) * Math.PI);
    p.lean -= 0.48 * w;
    p.headPitch -= 0.58 * w;
    p.hipY += 0.16 * air;
    p.feet[0].y += 0.14 * air;
    p.feet[1].y += 0.08 * air;
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const push = 0.42 * ease(Math.min(1, k * 2.4));
    p.x -= sy * push;
    p.z -= cy * push;
    p.feet[0].x -= sy * push * 0.85; p.feet[0].z -= cy * push * 0.85;
    p.feet[1].x -= sy * push * 0.70; p.feet[1].z -= cy * push * 0.70;
    R.to.lerp(V(0.32, 0.22, 0.02), w);
    L.to.lerp(V(-0.32, 0.22, 0.02), w);
    R.pose = lerpHandPose(R.pose, HAND_POSES.wide, w);
    L.pose = lerpHandPose(L.pose, HAND_POSES.wide, w);
  } else if (name === 'launch') {
    const air = Math.sin(Math.min(1, k / 0.72) * Math.PI);
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const push = ease(Math.min(1, k / 0.72)) * 0.85;
    p.x -= sy * push;
    p.z -= cy * push;
    p.hipY += 0.42 * air - 0.16 * (1 - air) * (k > 0.5 ? 1 : 0);
    p.lean -= 0.55 * air;
    p.feet[0].y += 0.36 * air;
    p.feet[1].y += 0.28 * air;
    R.to.lerp(V(0.30, 0.22, 0.04), air);
    L.to.lerp(V(-0.30, 0.22, 0.04), air);
    R.pose = lerpHandPose(R.pose, HAND_POSES.wide, air);
    L.pose = lerpHandPose(L.pose, HAND_POSES.wide, air);
  } else if (name === 'block') {
    const hold = Math.sin(clamp(k) * Math.PI) ** 0.45;
    p.lean += 0.10 * hold;
    p.hipY -= 0.06 * hold;
    R.to.lerp(V(-0.04, 0.10, 0.24), hold);
    L.to.lerp(V(0.04, 0.10, 0.26), hold);
    R.pose = lerpHandPose(R.pose, HAND_POSES.fist, hold);
    L.pose = lerpHandPose(L.pose, HAND_POSES.fist, hold);
  } else if (name === 'getup') {
    const r = 1 - ease(k);
    p.hipY -= 0.26 * r;
    p.lean += 0.32 * r;
  } else if (name === 'fall') {
    const drop = ease(clamp(k / 0.65));
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    p.x -= sy * 0.55 * drop; p.z -= cy * 0.55 * drop;
    p.hipY -= 0.62 * drop;
    p.lean -= 1.28 * drop;
    p.feet[0].y += 0.22 * Math.sin(drop * Math.PI);
    R.to.lerp(V(0.28, 0.24, 0.10), drop);
    L.to.lerp(V(-0.28, 0.24, 0.10), drop);
  } else if (name === 'down') {
    p.hipY -= 0.66;
    p.lean -= 1.38;
    R.to.lerp(V(0.30, -0.10, 0.08), 1);
    L.to.lerp(V(-0.30, -0.10, 0.08), 1);
  } else if (name === 'blockhit') {
    const rec = Math.sin(clamp(k) * Math.PI);
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    p.x -= sy * 0.26 * ease(k); p.z -= cy * 0.26 * ease(k);
    p.lean -= 0.16 * rec; p.hipY -= 0.08 * rec;
    R.to.lerp(V(-0.04, 0.12, 0.24), 0.9);
    L.to.lerp(V(0.04, 0.12, 0.26), 0.9);
    R.pose = lerpHandPose(R.pose, HAND_POSES.fist, 0.9);
    L.pose = lerpHandPose(L.pose, HAND_POSES.fist, 0.9);
  }
  return true;
}
