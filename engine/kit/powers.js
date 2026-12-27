// All 11 Decoded SOC Powers (from SOC-Assets/data/powers.json) with Toon-Outlined 3D VFX & SFX Cues
// Fen (3): fenq (Tick Shot), fene (Skip Teleport), fenr (Still Minute World Freeze)
// Boone (3): booneq (Rock Throw), boonee (Bull Rush), booner (Pit Quake)
// Sable (5): sablefire (Fireball), sablepillar (Fire Pillar), sablebeam (Fire Beam), sableflare (Flare), sablepower (Hot Form)

import { THREE, V, toon, flat, solid, blob, clamp, mix, ease } from './toon.js';
import { HAND_POSES, lerpHandPose } from './gestures.js';

export const POWERS = {
  fenq:        { title: 'TICK SHOT',       len: 0.90, color: '#38e8ff', sfx: [{ at: 0.05, cue: 'charge' }, { at: 0.19, cue: 'shing' }] },
  fene:        { title: 'SKIP',            len: 0.95, color: '#4cf4ff', sfx: [{ at: 0.00, cue: 'vanish' }, { at: 0.24, cue: 'appear' }] },
  fenr:        { title: 'STILL MINUTE',    len: 2.60, color: '#38e8ff', sfx: [{ at: 0.00, cue: 'charge' }, { at: 0.34, cue: 'shockwave' }, { at: 0.40, cue: 'tick' }] },
  booneq:      { title: 'ROCK THROW',      len: 1.15, color: '#ffbe3b', sfx: [{ at: 0.20, cue: 'crack' },  { at: 0.58, cue: 'whoosh' }, { at: 0.92, cue: 'explosion' }] },
  boonee:      { title: 'BULL RUSH',       len: 1.05, color: '#ffbe3b', sfx: [{ at: 0.00, cue: 'dash' },   { at: 0.45, cue: 'slam' }] },
  booner:      { title: 'PIT QUAKE',       len: 1.85, color: '#ffbe3b', sfx: [{ at: 0.00, cue: 'powerup' },{ at: 0.62, cue: 'slam' }, { at: 0.66, cue: 'crack' }, { at: 0.70, cue: 'shockwave' }] },
  sablefire:   { title: 'SABLE FIRE',      len: 0.90, color: '#ff5d38', sfx: [{ at: 0.08, cue: 'ignite' }, { at: 0.22, cue: 'fireball' }] },
  sablepillar: { title: 'FIRE PILLAR',     len: 1.35, color: '#ff5d38', sfx: [{ at: 0.05, cue: 'ignite' }, { at: 0.42, cue: 'pillar' }, { at: 0.72, cue: 'explosion' }] },
  sablebeam:   { title: 'FIRE BEAM',       len: 2.10, color: '#58b8ff', sfx: [{ at: 0.00, cue: 'charge' }, { at: 0.65, cue: 'beam' }] },
  sableflare:  { title: 'FLARE',           len: 1.05, color: '#4ea8ff', sfx: [{ at: 0.00, cue: 'charge' }, { at: 0.40, cue: 'shockwave' }] },
  sablepower:  { title: 'SHE IS ANGRY NOW',len: 1.75, color: '#4ea8ff', sfx: [{ at: 0.00, cue: 'powerup' },{ at: 0.95, cue: 'ignite' }, { at: 0.96, cue: 'shockwave' }] },
};

export const POWER_NAMES = Object.keys(POWERS);

// Apply character casting pose for any of the 11 powers
export function applyPowerPose(p, powerId, localT) {
  const P = POWERS[powerId];
  if (!P || localT < 0 || localT > P.len) return false;
  const k = clamp(localT / P.len);
  const env = Math.sin(k * Math.PI) ** 0.35;
  const R = p.arms[0], L = p.arms[1];

  if (powerId === 'fenr' || powerId === 'sableflare' || powerId === 'sablepower') {
    const burst = clamp((localT - 0.34) / 0.16);
    p.hipY += -0.08 * (1 - burst) + 0.05 * burst;
    p.lean += 0.14 * (1 - burst) - 0.12 * burst;
    R.to.lerp(V(0.10 + 0.24 * burst, 0.06 + 0.16 * burst, 0.22 - 0.12 * burst), env);
    L.to.lerp(V(-0.10 - 0.24 * burst, 0.06 + 0.16 * burst, 0.22 - 0.12 * burst), env);
    R.pose = lerpHandPose(R.pose, burst > 0.4 ? HAND_POSES.wide : HAND_POSES.claw, env);
    L.pose = lerpHandPose(L.pose, burst > 0.4 ? HAND_POSES.wide : HAND_POSES.claw, env);
  } else if (powerId === 'booner') {
    const wind = clamp(localT / 0.56);
    const impact = clamp((localT - 0.56) / 0.10);
    p.hipY += 0.24 * ease(wind) * (1 - impact) - 0.18 * impact;
    p.lean += -0.22 * wind * (1 - impact) + 0.54 * impact;
    R.to.lerp(V(0.10, 0.36 * (1 - impact) - 0.34 * impact, 0.12 + 0.16 * impact), env);
    L.to.lerp(V(-0.10, 0.36 * (1 - impact) - 0.34 * impact, 0.12 + 0.16 * impact), env);
    R.pose = lerpHandPose(R.pose, HAND_POSES.fist, env);
    L.pose = lerpHandPose(L.pose, HAND_POSES.fist, env);
  } else if (powerId === 'sablebeam') {
    const fire = clamp((localT - 0.62) / 0.12);
    p.lean += -0.10 * fire;
    R.to.lerp(V(0.06, 0.08, 0.12 + 0.26 * fire), env);
    L.to.lerp(V(-0.06, 0.08, 0.12 + 0.26 * fire), env);
    R.pose = lerpHandPose(R.pose, HAND_POSES.wide, env);
    L.pose = lerpHandPose(L.pose, HAND_POSES.wide, env);
  } else {
    // Throw / Cast pose (fenq, fene, booneq, boonee, sablefire, sablepillar)
    const release = clamp((localT - 0.22) / 0.14);
    p.twist += -0.35 * (1 - release) + 0.48 * release;
    p.lean += 0.14 * release;
    R.to.lerp(V(0.16 * (1 - release), 0.10, -0.06 * (1 - release) + 0.36 * release), env);
    R.pose = lerpHandPose(R.pose, HAND_POSES.open, env);
    L.to.lerp(V(-0.12, 0.04, 0.16), env);
  }
  return true;
}

// Build & update deterministic 3D toon VFX for all 11 powers
export function makePowerVFX(scene, powerEvents) {
  const pool = [];
  for (const ev of powerEvents || []) {
    const spec = POWERS[ev.power];
    if (!spec) continue;
    const g = new THREE.Group();
    g.visible = false;
    scene.add(g);

    const col = ev.color || spec.color;
    const ringGeo = new THREE.RingGeometry(0.72, 1.0, 40).rotateX(-Math.PI / 2);
    const ringMat = flat(col, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.03;
    g.add(ring);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.56, 36).rotateX(-Math.PI / 2),
      flat('#ffffff', { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring2.position.y = 0.035;
    g.add(ring2);

    // Core projectile / pillar / rock / beam / orbiting aura orbs
    const orb = solid(blob(0.16, 0.16, 0.16, 2, 16, 12), flat(col), { width: 2.2, shadow: false });
    orb.visible = false;
    g.add(orb);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 2.8, 20, 1, true),
      flat(col, { side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    pillar.position.y = 1.4;
    pillar.visible = false;
    g.add(pillar);

    const sparks = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), flat(i % 2 ? '#ffffff' : col));
      g.add(sp);
      sparks.push(sp);
    }

    pool.push({ ev, spec, g, ring, ringMat, ring2, orb, pillar, sparks });
  }

  function update(t, getActorPos) {
    for (const item of pool) {
      const { ev, spec, g, ring, ringMat, ring2, orb, pillar, sparks } = item;
      const dt = t - ev.at;
      const dur = ev.for || spec.len;
      if (dt < 0 || dt > dur) { g.visible = false; continue; }
      g.visible = true;
      const u = clamp(dt / dur);
      const src = ev.pos ? V(...ev.pos) : (getActorPos(ev.who) || V(0, 0, 0));
      const dst = ev.targetPos ? V(...ev.targetPos) : (ev.target ? getActorPos(ev.target) : src.clone().add(V(0, 0, 1.5)));
      g.position.set(src.x, 0, src.z);

      // Ring shockwave expansion
      const maxR = ev.radius || (ev.power === 'booner' ? 3.4 : 2.2);
      const rU = ev.power === 'booner' ? clamp((dt - 0.62) / 0.85) : clamp(u * 1.4);
      const s = 0.25 + maxR * ease(rU);
      ring.visible = rU > 0.01;
      ring.scale.set(s, 1, s);
      ringMat.opacity = clamp((1 - rU) * 1.15);
      ring2.visible = rU > 0.01;
      ring2.scale.set(s * 0.78, 1, s * 0.78);
      ring2.material.opacity = clamp((1 - rU) * 0.9);

      // Projectile / Beam / Pillar specials
      orb.visible = ['fenq', 'booneq', 'sablefire'].includes(ev.power);
      if (orb.visible) {
        const pu = clamp((dt - 0.20) / Math.max(0.25, dur - 0.25));
        orb.position.set(mix(0, dst.x - src.x, pu), 0.75 + 0.18 * Math.sin(pu * Math.PI), mix(0, dst.z - src.z, pu));
        orb.rotation.set(dt * 8, dt * 11, 0);
        orb.scale.setScalar(ev.power === 'booneq' ? 1.55 : 1.0);
      }

      pillar.visible = ['sablepillar', 'sablepower', 'fenr'].includes(ev.power);
      if (pillar.visible) {
        const px = ev.power === 'sablepillar' ? dst.x - src.x : 0;
        const pz = ev.power === 'sablepillar' ? dst.z - src.z : 0;
        pillar.position.set(px, 1.35, pz);
        const pw = ev.power === 'fenr' ? (0.4 + 1.8 * ease(clamp(u * 1.8))) : (0.5 + 0.6 * Math.sin(u * Math.PI));
        pillar.scale.set(pw, 0.3 + 0.9 * Math.sin(u * Math.PI), pw);
        pillar.material.opacity = clamp(0.65 * Math.sin(u * Math.PI));
      }

      // Deterministic orbiting / radial sparks
      for (let i = 0; i < sparks.length; i++) {
        const a = (i / sparks.length) * Math.PI * 2 + dt * 4.5;
        const rad = 0.35 + (rU > 0 ? rU * maxR * 0.72 : 0.45);
        const h = 0.25 + ((i * 0.37 + dt * 1.9) % 1.45);
        sparks[i].position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
        sparks[i].rotation.set(dt * 6 + i, dt * 8, i);
        const sc = clamp(Math.sin(u * Math.PI) * 1.3);
        sparks[i].scale.setScalar(sc);
      }
    }
  }

  return { update };
}
