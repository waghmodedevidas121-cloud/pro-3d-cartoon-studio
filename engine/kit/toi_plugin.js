// kit/toi_plugin.js — TOI / TECH-UNLOCKED / AgentCut Directing & Acting Plugin for Pro 3D Cartoon Studio (P3CS)
// Pure Three.js modular plugin (Zero Blender, Zero External Dependencies):
//   1. lockHandProp(actor, slot, obj, preset) — zero-float wrist/palm socket lock
//   2. whipCut(opts)                          — fast hold -> whip-pan -> settle camera cut
//   3. makePovPhoneInsert(opts)               — 1st-person POV giant sleeved hands holding & tapping a phone
//   4. splitLineBeats(start, end, ratios)     — splits 1 VO line into 2-4 TOI-paced sub-cuts (1.0-1.5s)
//   5. SIX_ANGLE_CYCLE                        — canonical 6-angle rotation reference (never repeat 2 in a row)
//   6. makeSocCrowd(opts)                     — animated background crowd helper
import { THREE, toon, flat, solid } from './toon.js';

export const SIX_ANGLE_CYCLE = [
  'LOW_WIDE',        // Establishing scale & geography (fov 36-40, y 0.8-1.0)
  'TIGHT_REACTION',  // Deadpan -> shock CU (fov 28-32, >=12% headroom)
  'MACRO_POV_INSERT',// Every 8-10s: prop/phone/hand insert (fov 24-28)
  'WHIP_PAN',        // Every 4-5 shots: hold-whip-land energy jump (curve: 'whip')
  'DIRTY_OTS',       // Over-the-shoulder two-shot tension
  'HIGH_REVEAL',     // Overhead / high-3/4 time-freeze or stakes reveal
];

const PROP_PRESETS = {
  paper:      { pos: [0.005, 0.035, 0.018], rot: [0.08, 0.12, -0.04], scale: 1.0 },
  phone:      { pos: [0.004, 0.042, 0.020], rot: [0.04, 0.14,  0.00], scale: 1.0 },
  cone:       { pos: [0.000, 0.010, 0.015], rot: [0.08, 0.00, -0.06], scale: 1.0 },
  cup:        { pos: [0.000, 0.022, 0.025], rot: [0.00, 0.00,  0.00], scale: 1.0 },
  clipboard:  { pos: [0.008, 0.040, 0.022], rot: [0.10, 0.18,  0.00], scale: 1.0 },
  binoculars: { pos: [0.000, 0.030, 0.045], rot: [0.00, 0.00,  0.00], scale: 1.0 },
};

export function lockHandProp(actor, slot, obj, preset = 'paper', overrides = {}) {
  const base = PROP_PRESETS[preset] || PROP_PRESETS.paper;
  const pos = overrides.pos || base.pos;
  const rot = overrides.rot || base.rot;
  const scale = overrides.scale ?? base.scale;
  if (!actor || !actor.ch) return obj;
  return actor.ch.attach(slot, obj, { pos, rot, scale });
}

export function whipCut({ at, for: dur = 1.35, pos, posTo, look, lookTo, fov = 34, fovTo = 30, roll = 0, rollTo = 0 }) {
  return {
    at: Number(at.toFixed(3)),
    for: Number(dur.toFixed(3)),
    curve: 'whip',
    pos,
    posTo,
    look,
    lookTo,
    fov,
    fovTo,
    roll,
    rollTo,
  };
}

export function splitLineBeats(start, end, ratios = [0, 0.5]) {
  const dur = Math.max(0.2, end - start);
  const pts = [...ratios, 1.0];
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = start + dur * pts[i];
    const t1 = start + dur * pts[i + 1];
    out.push({ at: Number(t0.toFixed(3)), for: Number((t1 - t0).toFixed(3)) });
  }
  return out;
}

export function makePovPhoneInsert({
  title = 'DAY 4',
  bigText = '100%',
  subText = 'STILL FULL',
  accent = '#22e878',
  sleeveColor = '#3f7d58',
  cuffColor = '#f5ebd0',
  skinColor = '#f2c5a2',
} = {}) {
  const grp = new THREE.Group();
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 560;
  const g = cv.getContext('2d');
  g.fillStyle = '#0e1726'; g.fillRect(0, 0, 320, 560);
  g.strokeStyle = accent; g.lineWidth = 12; g.strokeRect(12, 12, 296, 536);
  g.fillStyle = '#dce8ff'; g.font = '900 40px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center'; g.fillText(title, 160, 86);
  g.fillStyle = accent;
  g.beginPath(); g.arc(160, 255, 96, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0a1812'; g.font = '900 68px "Trebuchet MS", Arial, sans-serif';
  g.fillText(bigText, 160, 278);
  g.fillStyle = '#ffffff'; g.fillRect(46, 410, 228, 76);
  g.fillStyle = '#141c2c'; g.font = '900 32px "Trebuchet MS", Arial, sans-serif';
  g.fillText(subText, 160, 458);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const phoneBody = solid(new THREE.BoxGeometry(0.28, 0.50, 0.036), toon('#1d2434'), { width: 2.2 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.248, 0.452), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.z = 0.020;
  grp.add(phoneBody, screen);

  const leftArm = new THREE.Group();
  const lSleeve = solid(new THREE.CylinderGeometry(0.082, 0.095, 0.52, 14).rotateZ(Math.PI * 0.36), toon(sleeveColor), { width: 2.2 });
  lSleeve.position.set(-0.42, -0.18, -0.02);
  const lCuff = solid(new THREE.CylinderGeometry(0.088, 0.088, 0.08, 14).rotateZ(Math.PI * 0.36), toon(cuffColor), { width: 2.0 });
  lCuff.position.set(-0.22, -0.09, -0.01);
  const lPalm = solid(new THREE.SphereGeometry(0.088, 16, 12), toon(skinColor), { width: 2.2 });
  lPalm.scale.set(1.15, 0.92, 0.65);
  lPalm.position.set(-0.15, -0.03, 0.02);
  const lThumb = solid(new THREE.CapsuleGeometry(0.026, 0.075, 6, 10).rotateZ(-0.55), toon(skinColor), { width: 2.0 });
  lThumb.position.set(-0.09, 0.05, 0.042);
  leftArm.add(lSleeve, lCuff, lPalm, lThumb);
  grp.add(leftArm);

  const rightTap = new THREE.Group();
  const rSleeve = solid(new THREE.CylinderGeometry(0.080, 0.095, 0.52, 14).rotateZ(-Math.PI * 0.34), toon(sleeveColor), { width: 2.2 });
  rSleeve.position.set(0.46, -0.26, 0.14);
  const rCuff = solid(new THREE.CylinderGeometry(0.086, 0.086, 0.08, 14).rotateZ(-Math.PI * 0.34), toon(cuffColor), { width: 2.0 });
  rCuff.position.set(0.26, -0.15, 0.12);
  const rPalm = solid(new THREE.SphereGeometry(0.082, 16, 12), toon(skinColor), { width: 2.2 });
  rPalm.position.set(0.18, -0.08, 0.11);
  const rFinger = solid(new THREE.CapsuleGeometry(0.022, 0.11, 6, 10).rotateZ(0.85), toon(skinColor), { width: 2.0 });
  rFinger.position.set(0.07, -0.02, 0.095);
  rightTap.add(rSleeve, rCuff, rPalm, rFinger);
  grp.add(rightTap);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.025, 0.055, 24),
    flat(accent, { transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  ring.position.set(0.0, -0.02, 0.024);
  grp.add(ring);

  grp.userData.update = (localT, tapAt = 0.45) => {
    const dt = localT - tapAt;
    const press = Math.exp(-Math.pow(dt / 0.14, 2));
    rightTap.position.set(-0.04 * press, 0.02 * press, -0.068 * press);
    const rProg = Math.max(0, Math.min(1, (localT - tapAt) / 0.45));
    ring.scale.setScalar(0.5 + rProg * 2.2);
    ring.material.opacity = dt >= 0 && rProg < 1 ? (1 - rProg) * 0.85 : 0;
  };
  return grp;
}

export function makeSocCrowd({
  count = 14,
  width = 8.0,
  z = -3.4,
  y = 0.0,
  palette = ['#24304a', '#3a2c4a', '#2c423a', '#4a2d36', '#2a3848'],
} = {}) {
  const g = new THREE.Group();
  const people = [];
  for (let i = 0; i < count; i++) {
    const p = new THREE.Group();
    const col = palette[i % palette.length];
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 0.56, 6, 10),
      new THREE.MeshBasicMaterial({ color: col })
    );
    body.position.y = 0.52;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#d8b498' })
    );
    head.position.y = 1.06;
    p.add(body, head);
    const u = count > 1 ? i / (count - 1) : 0.5;
    const bx = (u - 0.5) * width + Math.sin(i * 3.7) * 0.18;
    const bz = z - (i % 3) * 0.42;
    p.position.set(bx, y, bz);
    p.scale.setScalar(0.92 + (i % 4) * 0.05);
    g.add(p);
    people.push({ mesh: p, baseY: y, phase: i * 0.85, speed: 5.5 + (i % 3) * 1.4 });
  }
  g.userData.update = (t, hype = 1.0) => {
    for (const item of people) {
      item.mesh.position.y = item.baseY + Math.abs(Math.sin(t * item.speed + item.phase)) * 0.11 * hype;
      item.mesh.rotation.z = Math.sin(t * item.speed * 0.5 + item.phase) * 0.06 * hype;
    }
  };
  return g;
}
