// 33 Full 5-Finger Articulated Gestures for the Finished cartoon-starter Character Base
// Every gesture drives real individual finger curls { curl: [index, middle, ring, little], thumb, spread },
// 2-bone IK arm targets (L/R), torso lean/twist/roll, head pitch/yaw/roll, and face feeling.

import { V, mix, clamp, ease } from './toon.js';

// ---- Reusable 5-Finger Hand Pose Library ----
export const HAND_POSES = {
  relax:   { curl: [0.28, 0.34, 0.42, 0.48], thumb: 0.25, spread: 0.08 },
  open:    { curl: [0.04, 0.04, 0.06, 0.08], thumb: 0.05, spread: 0.28 },
  wide:    { curl: [0.02, 0.02, 0.02, 0.03], thumb: 0.00, spread: 0.42 },
  fist:    { curl: [0.96, 0.98, 0.98, 0.98], thumb: 0.88, spread: 0.02 },
  point:   { curl: [0.02, 0.94, 0.96, 0.96], thumb: 0.78, spread: 0.06 },
  peace:   { curl: [0.03, 0.03, 0.95, 0.96], thumb: 0.82, spread: 0.32 },
  thumbUp: { curl: [0.95, 0.96, 0.96, 0.96], thumb: 0.02, spread: 0.04 },
  pinch:   { curl: [0.62, 0.12, 0.16, 0.22], thumb: 0.72, spread: 0.16 },
  claw:    { curl: [0.55, 0.58, 0.62, 0.65], thumb: 0.45, spread: 0.32 },
  blade:   { curl: [0.04, 0.04, 0.04, 0.05], thumb: 0.55, spread: 0.03 },
  rockOn:  { curl: [0.03, 0.95, 0.95, 0.04], thumb: 0.18, spread: 0.22 },
  beckon:  { curl: [0.42, 0.44, 0.48, 0.52], thumb: 0.35, spread: 0.12 },
  salute:  { curl: [0.04, 0.04, 0.04, 0.05], thumb: 0.65, spread: 0.02 },
};

export function lerpHandPose(a, b, k) {
  return {
    curl: [
      mix(a.curl[0], b.curl[0], k),
      mix(a.curl[1], b.curl[1], k),
      mix(a.curl[2], b.curl[2], k),
      mix(a.curl[3], b.curl[3], k),
    ],
    thumb: mix(a.thumb, b.thumb, k),
    spread: mix(a.spread, b.spread, k),
  };
}

// Helper to build an arm target relative to shoulder (x>0 is outward for right arm i=0, mirrored for left arm i=1)
const arm = (to, aim, palm, pose = 'relax', pole = [0.6, -0.4, -0.45], aimW = 0.85) => ({
  to, aim, palm, pose, pole, aimW,
});

// ---- ALL 33 NAMED GESTURES (4 Categories) ----
// Categories:
//   Social & Dialogue (1-10): wave, point_forward, point_up, point_side, thumbs_up, peace_sign, open_welcome, stop_hand, beckon, bow
//   Emotion & Reaction (11-20): shrug, facepalm, shock_hands, laugh_lean, fist_pump, double_cheer, heart_chest, shy_fidget, angry_fists, sad_slump
//   Thinking & Storytelling (21-27): think_chin, arms_crossed, hands_on_hips, explain_palms, count_pinch, salute, look_far
//   Combat & Taunt (28-33): guard_up, taunt_beckon, point_challenge, crack_knuckles, power_stance, victory_rock
export const GESTURES = {
  // === Office & Slapstick Native Gestures (exact wrist aim/palm + 5-finger poses) ===
  hold_mug: {
    apply(p, t, w) {
      const R = p.arms[1], L = p.arms[0];
      const slip = clamp((t - 0.52) / 0.38);
      const bobble = slip > 0 ? Math.sin((t - 0.52) * 28.0) * 0.022 * slip : 0;
      R.to.lerp(V(-0.04 + bobble, -0.14 - slip * 0.04, 0.28), w);
      R.pole.lerp(V(-0.55, -0.45, -0.35), w).normalize();
      R.aim.lerp(V(0, -slip * 0.18, 1).normalize(), w).normalize();
      R.palm.lerp(V(1, 0, 0), w).normalize();
      R.aimW = mix(R.aimW, 1.0, w);
      const mugGrip = slip < 0.65
        ? { curl: [0.84, 0.88, 0.86, 0.74], thumb: 0.44, spread: 0.04 }
        : { curl: [0.32, 0.32, 0.28, 0.24], thumb: 0.05, spread: 0.35 };
      R.pose = lerpHandPose(R.pose, mugGrip, w);
      L.to.lerp(V(0.10 - slip * 0.06, -0.38 + slip * 0.16, 0.08 + slip * 0.18), w);
      L.pole.lerp(V(0.55, -0.45, -0.35), w).normalize();
      L.aim.lerp(V(0, -0.85 + slip * 0.45, 0.35 + slip * 0.45).normalize(), w).normalize();
      L.palm.lerp(V(-1, 0, 0), w).normalize();
      L.aimW = mix(L.aimW, 0.85, w);
      p.lean += slip * 0.08 * w;
      p.headPitch += (0.04 + slip * 0.22) * w;
      p.headYaw += (-0.12 - slip * 0.12) * w;
    },
  },
  catch_lunge: {
    apply(p, t, w) {
      const R = p.arms[1], L = p.arms[0];
      const u = ease(clamp(t / 0.28));
      R.to.lerp(V(-0.06, mix(-0.18, -0.34, u), 0.32), w);
      R.pole.lerp(V(-0.62, -0.30, -0.35), w).normalize();
      R.aim.lerp(V(0.05, -0.68, 0.72).normalize(), w).normalize();
      R.palm.lerp(V(0.88, 0.45, 0.10).normalize(), w).normalize();
      R.aimW = mix(R.aimW, 0.92, w);
      R.pose = lerpHandPose(R.pose, HAND_POSES.wide, w);
      L.to.lerp(V(0.04, mix(-0.22, -0.32, u), 0.30), w);
      L.pole.lerp(V(0.62, -0.30, -0.35), w).normalize();
      L.aim.lerp(V(-0.05, -0.68, 0.72).normalize(), w).normalize();
      L.palm.lerp(V(-0.88, 0.45, 0.10).normalize(), w).normalize();
      L.aimW = mix(L.aimW, 0.92, w);
      L.pose = lerpHandPose(L.pose, HAND_POSES.wide, w);
      p.hipY -= 0.14 * u * w;
      p.lean += (0.14 + 0.18 * u) * w;
      p.headPitch += (0.30 + 0.22 * u) * w;
      p.headYaw -= 0.22 * w;
    },
  },
  clutch_head: {
    apply(p, t, w) {
      // Right hand rises naturally to clutch top of bald head with palm facing down onto crown!
      const R = p.arms[1], L = p.arms[0];
      const u = ease(clamp(t / 0.22));
      R.to.lerp(V(-0.02, mix(-0.20, 0.30, u), 0.12), w);
      R.pole.lerp(V(-0.88, 0.12, -0.18), w).normalize();
      R.aim.lerp(V(0.85, 0.38, -0.10).normalize(), w).normalize();
      R.palm.lerp(V(-0.35, -0.92, 0.12).normalize(), w).normalize();
      R.aimW = mix(R.aimW, 0.94, w);
      R.pose = lerpHandPose(R.pose, HAND_POSES.open, w);
      // Left hand grips stress ball cleanly at waist-front with natural forward-inward wrist
      L.to.lerp(V(0.14, -0.16, 0.24), w);
      L.pole.lerp(V(0.60, -0.45, -0.30), w).normalize();
      L.aim.lerp(V(-0.15, -0.25, 0.95).normalize(), w).normalize();
      L.palm.lerp(V(-0.92, 0.25, 0.15).normalize(), w).normalize();
      L.aimW = mix(L.aimW, 0.90, w);
      L.pose = lerpHandPose(L.pose, HAND_POSES.fist, w);
    },
  },

  // === 1-10: Social & Dialogue ===
  // ---- Snap.mp4 Cinematic Micro-Actions (aim_pistol, bullet_catch, finger_snap) ----
  aim_pistol: {
    apply(p, t, w) {
      // Right arm (p.arms[1], s=-1) extends straight forward aiming 3D pistol; kicks up sharply at t=1.48s!
      const R = p.arms[1], L = p.arms[0];
      const kick = (t > 1.46 && t < 1.72) ? Math.sin(((t - 1.46) / 0.26) * Math.PI) : 0;
      R.to.lerp(V(-0.08, 0.09 + kick * 0.11, 0.36 - kick * 0.06), w);
      R.pole.lerp(V(-0.65, -0.75, -0.25), w).normalize();
      R.aim.lerp(V(0, 0.06 + kick * 0.45, 1), w).normalize();
      R.palm.lerp(V(1, 0, 0), w).normalize();
      R.aimW = mix(R.aimW, 0.95, w);
      const gunGrip = { curl: [0.46, 0.96, 0.96, 0.96], thumb: 0.72, spread: 0.04 };
      R.pose = lerpHandPose(R.pose, gunGrip, w);
      L.to.lerp(V(0.16, -0.24, 0.04), w);
      p.twist += (0.24 - kick * 0.12) * w;
      p.headYaw -= 0.20 * w;
      p.lean -= kick * 0.08 * w;
    },
  },
  lower_pistol: {
    apply(p, t, w) {
      // Stunned gunman slowly lowers his pistol arm down to his side while staring at empty crosswalk!
      const R = p.arms[1], L = p.arms[0];
      const u = clamp(t / 1.45);
      const easeU = u * u * (3 - 2 * u);
      R.to.lerp(V(-0.10 - easeU * 0.08, mix(0.06, -0.26, easeU), mix(0.32, 0.08, easeU)), w);
      R.pole.lerp(V(-0.65, -0.75, -0.25), w).normalize();
      R.aim.lerp(V(0, mix(0.05, -0.92, easeU), mix(1.0, 0.25, easeU)), w).normalize();
      R.palm.lerp(V(1, 0, 0), w).normalize();
      R.aimW = mix(R.aimW, 0.92, w);
      const gunGrip = { curl: [0.46, 0.96, 0.96, 0.96], thumb: 0.72, spread: 0.04 };
      R.pose = lerpHandPose(R.pose, gunGrip, w);
      L.to.lerp(V(0.18, -0.24, 0.04), w);
      p.headYaw += Math.sin(t * 2.4) * 0.14 * w;
    },
  },
  bullet_catch: {
    apply(p, t, w) {
      // Hero effortlessly raises right hand forward in crisp 2-finger bullet pinch + smug blink!
      const R = p.arms[1];
      R.to.lerp(V(-0.16, 0.14, 0.30), w);
      R.pole.lerp(V(-0.78, -0.62, -0.15), w).normalize();
      R.aim.lerp(V(-0.12, 0.72, 0.68), w).normalize();
      R.palm.lerp(V(0.85, 0.10, 0.45), w).normalize();
      R.aimW = mix(R.aimW, 0.94, w);
      const pinchV = { curl: [0.03, 0.03, 0.95, 0.96], thumb: 0.82, spread: 0.14 };
      R.pose = lerpHandPose(R.pose, pinchV, w);
      p.twist += 0.14 * w;
      p.headRoll += 0.06 * w;
      // Confident smug smile build + crisp deliberate blink at realT ~2.15s
      if (t > 1.35 && p.face && p.face.feel) {
        const sm = clamp((t - 1.35) / 0.35);
        p.face.feel.smile = mix(p.face.feel.smile, 0.92, sm);
        p.face.feel.brow = mix(p.face.feel.brow, 0.30, sm);
      }
      if (t > 1.78 && t < 2.04) {
        p.face.blink = Math.max(p.face.blink || 0, Math.sin(((t - 1.78) / 0.26) * Math.PI));
      }
    },
  },
  finger_snap: {
    apply(p, t, w, beat = {}) {
      // RULES.md Rule 2 compliant 5-finger snap:
      // Index cleanly UP (curl <= 0.14), thumb popped OUT/UP (thumb <= -0.15),
      // middle/ring/pinky tucked flat (>= 0.90), with 3-phase wrist kinematics (dip -> 1-frame flick -> settle).
      const R = p.arms[1];
      const snapAt = beat.snapAt ?? 0.40;
      const dt = t - snapAt;
      // 1-frame explosive snap transition (<= 0.042s at 24fps)
      const snapped = dt >= 0 ? Math.min(1, dt / 0.042) : 0;
      // Phase 1: pre-snap anticipation dip (-0.12s .. 0s)
      const preDip = (dt >= -0.12 && dt < 0) ? Math.sin(((dt + 0.12) / 0.12) * Math.PI) : 0;
      // Phase 2 & 3: explosive wrist flick at snapAt -> smooth follow-through settle
      const flickPeak = dt >= 0 ? Math.exp(-dt * 12.0) * snapped : 0;
      const settleY = snapped * 0.022;
      const wristY = 0.15 - preDip * 0.032 + flickPeak * 0.038 + settleY;
      const wristZ = 0.30 - preDip * 0.020 + flickPeak * 0.024;
      // Pre-snap: thumb & middle finger pressed tip-to-tip
      const prePose  = { curl: [0.20, 0.56, 0.74, 0.82], thumb: 0.68, spread: 0.14 };
      // Post-snap: index UP (0.08 <= 0.14), thumb OUT/UP (-0.22 <= -0.15), middle/ring/pinky tucked (>= 0.90)
      const snapPose = { curl: [0.08, 0.96, 0.94, 0.96], thumb: -0.22, spread: 0.24 };
      R.to.lerp(V(-0.12, wristY, wristZ), w);
      R.pole.lerp(V(-0.72, -0.68, -0.10), w).normalize();
      R.aim.lerp(V(0.06, 0.96 + flickPeak * 0.12, 0.18 - preDip * 0.12 + flickPeak * 0.16), w).normalize();
      // Palm faces 3/4 toward camera so thumb + index + tucked fingers are unmistakable
      R.palm.lerp(V(0.86, 0.05, 0.50), w).normalize();
      R.aimW = mix(R.aimW, 0.96, w);
      R.pose = lerpHandPose(R.pose, snapped > 0 ? lerpHandPose(prePose, snapPose, snapped) : prePose, w);
    },
  },
  wave: {
    category: 'social', feel: 'happy',
    head: [-0.04, 0.05, 0.08], chest: [0.02, 0.08, -0.04],
    R: (t) => arm([0.22 + 0.08 * Math.sin(t * 11), 0.28, 0.12], [0.22 * Math.sin(t * 11), 1, 0.15], [0, 0, 1], 'open', [0.7, -0.5, -0.3]),
  },
  point_forward: {
    category: 'social', feel: 'excited',
    head: [0.0, 0.0, 0.0], chest: [0.06, -0.14, 0.0],
    R: () => arm([0.04, 0.04, 0.35], [0, 0.05, 1], [-1, 0, 0], 'point', [0.65, -0.35, -0.2]),
  },
  point_up: {
    category: 'social', feel: 'excited',
    head: [-0.14, 0.04, 0.05], chest: [-0.04, 0.06, -0.04],
    R: () => arm([0.12, 0.34, 0.12], [0, 1, 0.1], [0, 0, 1], 'point', [0.7, -0.4, -0.3]),
  },
  point_side: {
    category: 'social', feel: 'calm',
    head: [0.0, -0.32, 0.0], chest: [0.03, -0.22, 0.0],
    R: () => arm([0.34, 0.04, 0.10], [1, 0.05, 0.1], [0, 0, 1], 'point', [0.4, -0.7, -0.3]),
  },
  thumbs_up: {
    category: 'social', feel: 'happy',
    head: [-0.04, 0.06, 0.09], chest: [0.02, 0.08, -0.03],
    R: () => arm([0.14, 0.06, 0.28], [0, 0.2, 1], [-1, 0, 0], 'thumbUp', [0.65, -0.45, -0.3]),
  },
  peace_sign: {
    category: 'social', feel: 'happy',
    head: [-0.05, 0.10, 0.14], chest: [0.02, 0.10, -0.05],
    R: () => arm([0.18, 0.22, 0.20], [0.1, 1, 0.15], [0, 0, 1], 'peace', [0.7, -0.4, -0.3]),
    L: () => arm([0.12, -0.18, 0.04], [-0.4, -0.6, 0.3], [0, 0, 1], 'fist', [0.8, -0.2, -0.4]),
  },
  open_welcome: {
    category: 'social', feel: 'happy',
    head: [-0.05, 0.0, 0.0], chest: [-0.04, 0.0, 0.0],
    R: () => arm([0.28, 0.02, 0.24], [0.5, 0.3, 0.8], [0, 1, 0.3], 'open', [0.7, -0.5, -0.3]),
    L: () => arm([0.28, 0.02, 0.24], [0.5, 0.3, 0.8], [0, 1, 0.3], 'open', [0.7, -0.5, -0.3]),
  },
  stop_hand: {
    category: 'social', feel: 'angry',
    head: [0.02, -0.06, 0.0], chest: [-0.06, -0.16, 0.0],
    R: () => arm([0.04, 0.06, 0.34], [0, 1, 0.1], [0, 0, 1], 'wide', [0.6, -0.5, -0.2]),
  },
  beckon: {
    category: 'social', feel: 'happy',
    head: [0.04, 0.05, 0.06], chest: [0.04, 0.08, 0.0],
    R: (t) => {
      const k = 0.5 + 0.5 * Math.sin(t * 9);
      return arm([0.08, 0.06, 0.28 - 0.06 * k], [0, 0.8, 0.4], [0, 0, -1], k > 0.5 ? 'beckon' : 'open', [0.6, -0.5, -0.3]);
    },
  },
  bow: {
    category: 'social', feel: 'calm',
    head: [0.32, 0.0, 0.0], chest: [0.46, 0.0, 0.0],
    R: () => arm([0.06, -0.26, 0.08], [0, -1, 0.15], [-1, 0, 0], 'blade', [0.6, -0.3, -0.5]),
    L: () => arm([0.06, -0.26, 0.08], [0, -1, 0.15], [-1, 0, 0], 'blade', [0.6, -0.3, -0.5]),
  },

  // === 11-20: Emotion & Reaction ===
  shrug: {
    category: 'emotion', feel: 'surprised',
    head: [0.02, 0.0, 0.16], chest: [-0.03, 0.0, 0.04],
    R: () => arm([0.26, 0.02, 0.14], [0.7, 0.3, 0.4], [0, 1, 0.2], 'open', [0.6, -0.8, -0.2]),
    L: () => arm([0.26, 0.02, 0.14], [0.7, 0.3, 0.4], [0, 1, 0.2], 'open', [0.6, -0.8, -0.2]),
  },
  facepalm: {
    category: 'emotion', feel: 'sad',
    head: [0.18, 0.0, -0.06], chest: [0.10, 0.0, 0.0],
    R: () => arm([-0.10, 0.18, 0.22], [0, 1, -0.15], [0, 0, -1], 'open', [0.75, -0.3, 0.2]),
  },
  shock_hands: {
    category: 'emotion', feel: 'surprised',
    head: [-0.10, 0.0, 0.0], chest: [-0.14, 0.0, 0.0],
    R: () => arm([0.04, 0.16, 0.24], [0, 1, 0.1], [-1, 0, 0.3], 'wide', [0.8, -0.3, -0.1]),
    L: () => arm([0.04, 0.16, 0.24], [0, 1, 0.1], [-1, 0, 0.3], 'wide', [0.8, -0.3, -0.1]),
  },
  laugh_lean: {
    category: 'emotion', feel: 'excited',
    head: [-0.22, 0.0, 0.08], chest: [-0.18, 0.0, 0.0],
    R: (t) => arm([-0.06, -0.14 + 0.03 * Math.sin(t * 14), 0.16], [-0.8, -0.2, 0.3], [0, 0, -1], 'open', [0.8, -0.3, -0.3]),
    L: (t) => arm([-0.06, -0.14 + 0.03 * Math.sin(t * 14 + 1), 0.16], [-0.8, -0.2, 0.3], [0, 0, -1], 'open', [0.8, -0.3, -0.3]),
  },
  fist_pump: {
    category: 'emotion', feel: 'excited',
    head: [-0.08, 0.06, 0.05], chest: [-0.06, 0.12, -0.05],
    R: (t) => arm([0.16, 0.24 + 0.06 * Math.sin(t * 10), 0.14], [0, 1, 0.1], [0, 0, -1], 'fist', [0.8, -0.3, -0.2]),
  },
  double_cheer: {
    category: 'emotion', feel: 'excited',
    head: [-0.14, 0.0, 0.0], chest: [-0.10, 0.0, 0.0],
    R: (t) => arm([0.22, 0.32 + 0.04 * Math.sin(t * 10), 0.08], [0.2, 1, 0.1], [0, 0, 1], 'open', [0.7, -0.4, -0.2]),
    L: (t) => arm([0.22, 0.32 + 0.04 * Math.sin(t * 10 + 0.7), 0.08], [0.2, 1, 0.1], [0, 0, 1], 'open', [0.7, -0.4, -0.2]),
  },
  heart_chest: {
    category: 'emotion', feel: 'happy',
    head: [0.06, 0.0, 0.08], chest: [0.04, 0.0, 0.0],
    R: () => arm([-0.12, -0.02, 0.18], [-0.8, 0.2, -0.2], [0, 0, -1], 'open', [0.8, -0.4, -0.2]),
  },
  shy_fidget: {
    category: 'emotion', feel: 'calm',
    head: [0.16, -0.10, 0.12], chest: [0.08, 0.0, 0.0],
    R: () => arm([-0.10, -0.18, 0.18], [-0.7, -0.3, 0.2], [0, 1, 0], 'point', [0.7, -0.5, -0.2]),
    L: () => arm([-0.10, -0.18, 0.18], [-0.7, -0.3, 0.2], [0, 1, 0], 'point', [0.7, -0.5, -0.2]),
  },
  angry_fists: {
    category: 'emotion', feel: 'angry',
    head: [0.12, 0.0, 0.0], chest: [0.12, 0.0, 0.0],
    R: (t) => arm([0.16, -0.18, 0.10 + 0.015 * Math.sin(t * 28)], [0, -0.8, 0.4], [-1, 0, 0], 'fist', [0.8, -0.2, -0.5]),
    L: (t) => arm([0.16, -0.18, 0.10 + 0.015 * Math.sin(t * 28 + 1)], [0, -0.8, 0.4], [-1, 0, 0], 'fist', [0.8, -0.2, -0.5]),
  },
  sad_slump: {
    category: 'emotion', feel: 'sad',
    head: [0.28, 0.0, 0.08], chest: [0.22, 0.0, 0.0],
    R: () => arm([0.04, -0.30, 0.06], [0, -1, 0.1], [-1, 0, 0], 'relax', [0.5, -0.3, -0.5]),
    L: () => arm([0.04, -0.30, 0.06], [0, -1, 0.1], [-1, 0, 0], 'relax', [0.5, -0.3, -0.5]),
  },

  // === 21-27: Thinking & Storytelling ===
  think_chin: {
    category: 'thinking', feel: 'calm',
    head: [0.06, -0.10, 0.10], chest: [0.04, 0.06, 0.0],
    R: () => arm([-0.11, 0.08, 0.20], [-0.4, 0.9, -0.2], [-1, 0, 0], 'pinch', [0.7, -0.4, 0.1]),
    L: () => arm([-0.08, -0.12, 0.18], [-0.9, 0, 0.2], [0, 1, 0], 'open', [0.7, -0.5, -0.2]),
  },
  arms_crossed: {
    category: 'thinking', feel: 'calm',
    head: [-0.04, 0.0, 0.04], chest: [-0.04, 0.0, 0.0],
    R: () => arm([-0.18, -0.10, 0.17], [-1, 0.1, 0], [0, 0, -1], 'blade', [0.85, -0.4, -0.1]),
    L: () => arm([-0.18, -0.14, 0.19], [-1, -0.1, 0], [0, 0, -1], 'blade', [0.85, -0.4, -0.1]),
  },
  hands_on_hips: {
    category: 'thinking', feel: 'happy',
    head: [-0.06, 0.0, 0.0], chest: [-0.08, 0.0, 0.0],
    R: () => arm([0.02, -0.26, 0.04], [-0.8, -0.5, 0.1], [0, -1, 0], 'fist', [1.0, 0.1, -0.3]),
    L: () => arm([0.02, -0.26, 0.04], [-0.8, -0.5, 0.1], [0, -1, 0], 'fist', [1.0, 0.1, -0.3]),
  },
  explain_palms: {
    category: 'thinking', feel: 'calm',
    head: [0.02, 0.04, 0.04], chest: [0.05, 0.0, 0.0],
    R: (t) => arm([0.16, -0.06 + 0.03 * Math.sin(t * 6), 0.24], [0.2, 0.2, 1], [0, 1, 0.2], 'open', [0.7, -0.5, -0.2]),
    L: (t) => arm([0.16, -0.06 + 0.03 * Math.cos(t * 6), 0.24], [0.2, 0.2, 1], [0, 1, 0.2], 'open', [0.7, -0.5, -0.2]),
  },
  count_pinch: {
    category: 'thinking', feel: 'calm',
    head: [0.0, 0.06, 0.06], chest: [0.04, 0.08, 0.0],
    R: () => arm([0.10, 0.08, 0.26], [0, 0.8, 0.5], [-1, 0, 0], 'pinch', [0.7, -0.4, -0.2]),
  },
  salute: {
    category: 'thinking', feel: 'calm',
    head: [-0.04, 0.0, 0.0], chest: [-0.05, 0.0, 0.0],
    R: () => arm([0.04, 0.26, 0.16], [-0.8, 0.5, -0.1], [0, -1, 0], 'salute', [0.95, 0.2, -0.1]),
  },
  look_far: {
    category: 'thinking', feel: 'calm',
    head: [-0.08, 0.08, 0.0], chest: [0.08, 0.06, 0.0],
    R: () => arm([0.02, 0.25, 0.22], [-0.9, 0.1, 0.1], [0, -1, 0], 'blade', [0.9, 0.1, 0.1]),
  },

  // === 28-33: Combat & Taunt ===
  cross_arms: {
    category: 'attitude', feel: 'smug',
    head: [-0.04, 0.0, 0.04], chest: [-0.04, 0.0, 0.0],
    R: () => arm([-0.24, -0.06, 0.19], [-0.96, 0.08, 0.18], [0, -0.4, -0.9], 'fist', [0.94, -0.35, 0.12]),
    L: () => arm([-0.24, -0.12, 0.21], [-0.96, 0.12, 0.12], [0, -0.4, -0.9], 'fist', [0.94, -0.35, 0.12]),
  },
  guard_up: {
    category: 'combat', feel: 'angry',
    head: [0.08, -0.14, 0.0], chest: [0.10, -0.26, 0.0],
    R: () => arm([0.04, 0.08, 0.26], [0, 0.8, 0.4], [-1, 0, 0], 'fist', [0.7, -0.6, -0.2]),
    L: () => arm([0.08, 0.04, 0.30], [0, 0.7, 0.5], [-1, 0, 0], 'fist', [0.7, -0.6, -0.2]),
  },
  taunt_beckon: {
    category: 'combat', feel: 'excited',
    head: [-0.04, -0.16, 0.08], chest: [-0.04, -0.22, 0.0],
    R: (t) => {
      const k = 0.5 + 0.5 * Math.sin(t * 10);
      return arm([0.06, 0.10, 0.30 - 0.07 * k], [0, 0.7, 0.5], [0, 0, -1], k > 0.5 ? 'beckon' : 'open', [0.7, -0.5, -0.2]);
    },
    L: () => arm([0.10, -0.16, 0.08], [0, -0.7, 0.4], [-1, 0, 0], 'fist', [0.7, -0.3, -0.4]),
  },
  point_challenge: {
    category: 'combat', feel: 'angry',
    head: [0.06, -0.20, 0.0], chest: [0.08, -0.30, 0.0],
    R: () => arm([0.02, 0.06, 0.36], [0, 0.05, 1], [-1, 0, 0], 'point', [0.6, -0.4, -0.2]),
    L: () => arm([0.12, -0.16, 0.04], [0, -0.8, 0.2], [-1, 0, 0], 'fist', [0.8, -0.2, -0.5]),
  },
  crack_knuckles: {
    category: 'combat', feel: 'angry',
    head: [0.08, 0.0, 0.12], chest: [0.08, 0.0, 0.0],
    R: () => arm([-0.14, -0.06, 0.24], [-1, 0, 0.1], [0, 0, -1], 'fist', [0.85, -0.3, -0.1]),
    L: () => arm([-0.14, -0.06, 0.24], [-1, 0, 0.1], [0, 0, -1], 'open', [0.85, -0.3, -0.1]),
  },
  power_stance: {
    category: 'combat', feel: 'angry',
    head: [-0.08, 0.0, 0.0], chest: [0.16, 0.0, 0.0],
    R: (t) => arm([0.24, -0.08, 0.12 + 0.015 * Math.sin(t * 24)], [0.4, -0.6, 0.5], [-1, 0, 0], 'claw', [0.9, -0.2, -0.4]),
    L: (t) => arm([0.24, -0.08, 0.12 + 0.015 * Math.sin(t * 24 + 1)], [0.4, -0.6, 0.5], [-1, 0, 0], 'claw', [0.9, -0.2, -0.4]),
  },
  victory_rock: {
    category: 'combat', feel: 'excited',
    head: [-0.10, 0.06, 0.10], chest: [-0.08, 0.10, -0.04],
    R: () => arm([0.20, 0.30, 0.16], [0.15, 1, 0.1], [0, 0, 1], 'rockOn', [0.75, -0.4, -0.2]),
    L: () => arm([0.14, -0.16, 0.06], [0, -0.7, 0.3], [-1, 0, 0], 'fist', [0.8, -0.2, -0.4]),
  },
  carry_box: {
    category: 'action', feel: 'awkward_sweat',
    head: [0.06, 0.0, 0.0], chest: [-0.08, 0.0, 0.0],
    R: (t) => arm([0.22, -0.06 + 0.015 * Math.sin(t * 8), 0.34], [0, 0.1, 1], [-1, 0, 0], 'open', [0.6, -0.6, -0.2]),
    L: (t) => arm([0.22, -0.06 + 0.015 * Math.sin(t * 8), 0.34], [0, 0.1, 1], [-1, 0, 0], 'open', [0.6, -0.6, -0.2]),
  },
  phone_call: {
    category: 'action', feel: 'panic',
    head: [0.04, -0.10, -0.10], chest: [0.05, 0.08, 0.0],
    R: (t) => arm([0.16, 0.24 + 0.01 * Math.sin(t * 10), 0.14], [0, 0.85, 0.2], [-1, 0, 0], 'pinch', [0.8, -0.3, -0.3]),
    L: (t) => arm([0.24, 0.04 + 0.05 * Math.sin(t * 9), 0.26], [0.2, 0.3, 0.9], [0, 1, 0], 'open', [0.6, -0.4, -0.4]),
  },
  double_take: {
    category: 'comedy', feel: 'shock_blank',
    head: [-0.08, 0.34, 0.12], chest: [-0.14, 0.18, 0.06],
    R: () => arm([0.26, 0.14, 0.20], [0.2, 0.8, 0.5], [0, 0, 1], 'wide', [0.85, -0.2, -0.3]),
    L: () => arm([0.26, 0.14, 0.20], [0.2, 0.8, 0.5], [0, 0, 1], 'wide', [0.85, -0.2, -0.3]),
  },
};

export const GESTURE_NAMES = Object.keys(GESTURES);

// Blend an active gesture smoothly onto a character pose p (w in 0..1)
export function applyGesture(p, gestureName, t, w, beat = {}) {
  const G = GESTURES[gestureName];
  if (!G || w <= 1e-4) return;
  const k = ease(clamp(w));
  if (typeof G.apply === 'function') { G.apply(p, t, k, beat); return; }
  if (G.chest) {
    p.lean = mix(p.lean, G.chest[0], k);
    p.twist = mix(p.twist, G.chest[1], k);
    p.roll = mix(p.roll, G.chest[2], k);
  }
  if (G.head) {
    p.headPitch = mix(p.headPitch, G.head[0], k);
    p.headYaw = mix(p.headYaw, G.head[1], k);
    p.headRoll = mix(p.headRoll, G.head[2], k);
  }
  const sides = [G.L, G.R]; // Unified with kit/character.js: index 0 = Left (s=+1), index 1 = Right (s=-1)
  for (const i of [0, 1]) {
    if (!sides[i]) continue;
    const spec = typeof sides[i] === 'function' ? sides[i](t) : sides[i];
    const s = i === 0 ? 1 : -1;
    const A = p.arms[i];
    const tgtTo = V(spec.to[0] * s, spec.to[1], spec.to[2]);
    const tgtAim = V(spec.aim[0] * s, spec.aim[1], spec.aim[2]).normalize();
    const tgtPalm = V(spec.palm[0] * s, spec.palm[1], spec.palm[2]).normalize();
    const tgtPole = V(spec.pole[0] * s, spec.pole[1], spec.pole[2]);
    A.to.lerp(tgtTo, k);
    A.aim.lerp(tgtAim, k).normalize();
    A.palm.lerp(tgtPalm, k).normalize();
    A.pole.lerp(tgtPole, k);
    A.aimW = mix(A.aimW, spec.aimW ?? 0.85, k);
    const hp = HAND_POSES[spec.pose] || HAND_POSES.relax;
    A.pose = lerpHandPose(A.pose, hp, k);
  }
}
