// 12-Second 3D 'What If' Master Clip — Executed 100% via Core Engine (cartoon.mjs + kit/film.js + kit/time.js)
// Concept: "What if you could FREEZE every attack coming at you?" (Warrior spear thrust freezes; falling clay pot isn't an attack -> BONK + SHATTER!)
//
// Engine & Bible Compliance:
//   - kit/time.js: native `still` world freeze (2.58s -> 12.0s, actor: 'villager') + 3-frame `hitstop` (9.85s, 0.12s)
//   - kit/moves.js + kit/strikes.js + kit/gestures.js: walk, punch (peak lunge freeze), finger_snap, laugh_lean, shock_hands, hurt
//   - kit/camera.js: makeDirector 7-cut ProCam choreography (incl. Rule 7 ECU on freeze + clean silhouette pillar placement!)
//   - Rule 6 ("Break Something"): Terracotta clay pot shatters into 8 flying shards on head/floor impact!
//   - Acting Bible: Feeling leads action by 0.15s, clean final comic dazed pose held to t = 12.00s!
//   - 31-Cue SOC MP3 Audio: auto-mixed by cartoon.mjs render (whoosh, click, shockwave, tick, step, skid, gasp, slam, crack, fail)!

const T_FREEZE = 2.58; // Exact STRIKES.punch hit peak (2.33 + 0.25 = 2.58s) -> Still Minute locks Warrior & Fort!
const T_BUMP   = 6.85; // Villager's smug laugh_lean bumps the sandstone pillar beside him!
const T_BONK   = 9.85; // Falling Clay Pot smashes crown of Villager's head -> 3f Hit-Stop + Shatter + REACTIONS.hurt!

function smoothstep(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export default {
  width: 1280,
  height: 720,
  fps: 24,
  seconds: 12.0,
  crowdAudio: false,
  place: { mood: 'fort' },

  actors: [
    {
      id: 'warrior',
      rig: 'warrior',
      spear: true,
      start: [-1.95, -0.55],
      facing: Math.PI * 0.5,
      feel: 'angry',
      beats: [
        { at: 0.05, do: 'walk', to: [-0.35, -0.55], for: 2.15 },
        { at: 2.33, do: 'punch', for: 0.90, feel: 'angry' },
        { at: 3.30, do: 'power_stance', for: 8.70, feel: 'angry' },
      ],
      postPose(p, aT, realT, ts, { V, mix, gripBasis }) {
        // Align spear along chest-local +Z forward thrust during STRIKES.punch (blade points straight at Villager!)
        const thrustK = smoothstep(2.33, 2.54, aT);
        const spearDir = V(mix(0.10, 0.04, thrustK), mix(0.96, 0.06, thrustK), mix(0.24, 0.99, thrustK));
        const g = gripBasis(spearDir, V(0, 1, 0));
        p.arms[1].aim.copy(g.aim);
        p.arms[1].palm.copy(g.palm);
        p.arms[1].aimW = 0.96;
        p.arms[1].pose = { curl: [0.86, 0.88, 0.90, 0.92], thumb: 0.75, spread: 0.02 };
        // Feeling leads action: fierce furrowed eyes 0.18s BEFORE the strike!
        p.face = {
          blink: 0, talk: 0, lookX: 0.12, lookY: 0.0,
          feel: { tilt: aT > 2.15 ? 0.96 : 0.65, open: aT > 2.25 ? 0.58 : 0.12 },
        };
      },
    },
    {
      id: 'villager',
      rig: 'villager',
      start: [1.05, -0.55],
      facing: -Math.PI * 0.5,
      feel: 'calm',
      beats: [
        { at: 2.00, do: 'finger_snap', for: 0.95, feel: 'calm' },
        { at: 3.25, do: 'walk', to: [1.85, -1.15], for: 2.05, thenFace: 'camera' },
        { at: 5.55, do: 'laugh_lean', for: 1.70, feel: 'happy' },
        { at: 9.25, do: 'shock_hands', for: 0.62, feel: 'surprised' },
        { at: 9.85, do: 'hurt', for: 1.10, feel: 'surprised' },
        { at: 10.95, do: 'facepalm', for: 1.25, feel: 'sad' }, // Hold funny dazed head-rub pose cleanly to 12.00s!
      ],
      postPose(p, aT, realT, ts, { mix, clamp }) {
        // Subtle physical side-lean bump into the sandstone pillar beside him (at x=2.45) at T_BUMP = 6.85s!
        if (realT >= 6.55 && realT <= 7.20) {
          const bumpBell = Math.sin(clamp((realT - 6.55) / 0.65) * Math.PI);
          p.x += 0.18 * bumpBell;
          p.roll = (p.roll || 0) - 0.14 * bumpBell;
        }
        // Keep Villager cleanly in open courtyard space (pillar sits to his RIGHT at x=2.45, z=-1.30 -> ZERO background tangle!)
        if (realT >= 5.20 && p.x > 2.05) {
          const dx = 2.05 - p.x;
          p.x = 2.05;
          p.feet[0].x += dx;
          p.feet[1].x += dx;
        }
        // Feeling leads action by 0.15s across all 6 beats!
        if (realT < 1.85) {
          p.face = { blink: (Math.abs(realT - 0.85) < 0.06) ? 1 : 0, talk: 0, lookX: 0, lookY: 0, feel: { focus: 0.30, shock: 0, lift: 0.10, tilt: 0.0, open: 0.0 } };
        } else if (realT < 3.15) {
          // Focused calm anticipation 0.15s BEFORE finger_snap!
          p.face = { blink: 0, talk: 0, lookX: -0.10, lookY: 0.0, feel: { focus: 0.95, shock: 0, lift: 0.0, tilt: 0.25, open: 0.0 } };
        } else if (realT < 9.10) {
          // Smug laughing expression
          const laughOpen = (realT >= 5.45 && realT <= 7.25) ? (0.48 + 0.22 * Math.abs(Math.sin((realT - 5.45) * 14))) : 0.18;
          p.face = { blink: (Math.abs(realT - 6.15) < 0.06) ? 1 : 0, talk: 0, lookX: -0.14, lookY: 0.05, feel: { focus: 0.20, shock: 0, lift: 0.45, tilt: -0.15, open: laughOpen } };
        } else if (realT < 10.90) {
          // Upward shock 0.15s BEFORE shock_hands -> bonk hurt!
          p.headPitch = -0.34 * smoothstep(9.10, 9.45, realT) * (1 - 0.65 * smoothstep(9.85, 10.15, realT));
          p.face = { blink: 0, talk: 0, lookX: 0, lookY: 0.85, feel: { focus: 0, shock: 1.0, lift: 0.95, tilt: -0.38, open: 0.82 } };
        } else {
          // Held dazed/groggy closing face to very last frame (12.00s)!
          p.face = { blink: 0.35, talk: 0, lookX: 0.10, lookY: -0.25, feel: { focus: 0.45, shock: 0.2, lift: 0.35, tilt: -0.45, open: 0.24 } };
        }
      },
    },
  ],

  // NATIVE kit/time.js TIME WARPS:
  // 1. Still Minute World Freeze at T_FREEZE = 2.58s (Warrior & Fort freeze 0.0x, Villager stays 1.0x!)
  // 2. 3-Frame Hit-Stop at T_BONK = 9.85s (0.12s impact freeze + warm flash!)
  timeWarps: [
    { kind: 'still',   at: T_FREEZE, for: 9.42, actor: 'villager' },
    { kind: 'hitstop', at: T_BONK,   for: 0.12, color: '#fff3d4' },
  ],

  // NATIVE 7-CUT PROCAM CHOREOGRAPHY (kit/camera.js -> makeDirector)
  // Includes Rule 7 ECU right on the freeze moment + clean silhouette separation (pillar beside Villager, not behind!)
  cuts: [
    // CUT 1 (0.00-1.85s): Wide 3/4 Establish — Warrior charges across courtyard
    { at: 0.00, for: 1.85, pos: [0.35, 1.42, 3.85], posTo: [0.15, 1.38, 3.45], look: [-0.25, 1.00, -0.55], lookTo: [0.15, 1.00, -0.55], fov: 32, fovTo: 30 },
    // CUT 2 (1.85-2.62s): Tight Two-Shot — Villager triggers finger_snap WHILE Warrior lunges with spear!
    { at: 1.85, for: 0.77, pos: [0.70, 1.32, 1.88], posTo: [0.55, 1.28, 1.62], look: [0.30, 1.08, -0.55], lookTo: [0.36, 1.10, -0.55], fov: 30, fovTo: 27 },
    // CUT 3 (2.62-3.45s): RULE 7 EXTREME CLOSE-UP (ECU) — Frozen spear tip inches from Villager's calm face!
    { at: 2.62, for: 0.83, pos: [0.52, 1.28, 1.28], posTo: [0.48, 1.28, 1.15], look: [0.38, 1.20, -0.55], lookTo: [0.44, 1.20, -0.55], fov: 24, fovTo: 22 },
    // CUT 4 (3.45-5.30s): ProCam Arc around Frozen Warrior mid-lunge as Villager strolls smugly away
    { at: 3.45, for: 1.85, pos: [-0.85, 1.30, 2.45], posTo: [1.55, 1.32, 2.55], look: [0.25, 1.02, -0.60], lookTo: [0.85, 1.02, -0.90], fov: 32, fovTo: 32 },
    // CUT 5 (5.30-7.25s): MCU — Villager laughs smugly (clean silhouette against brick wall; pillar beside him on screen-right!) & bumps pillar at 6.85s!
    { at: 5.30, for: 1.95, pos: [1.45, 1.30, 1.25], posTo: [1.55, 1.34, 1.05], look: [1.90, 1.22, -1.15], lookTo: [1.95, 1.28, -1.15], fov: 28, fovTo: 27 },
    // CUT 6 (7.25-9.20s): Tight Insert — Painted Terracotta Clay Pot wobbles off cantilevered ledge & drops!
    { at: 7.25, for: 1.95, pos: [1.15, 2.68, 0.55], posTo: [1.15, 2.38, 0.55], look: [1.96, 2.60, -1.15], lookTo: [1.88, 2.18, -1.15], fov: 28, fovTo: 30 },
    // CUT 7 (9.20-12.0s): Wide Pullback Payoff — shock_hands, Pot BONK + 3f Hit-Stop + SHATTER (9.85s), facepalm held to 12.0s, Warrior STILL frozen!
    { at: 9.20, for: 2.80, pos: [0.95, 1.50, 3.35], posTo: [0.55, 1.46, 4.05], look: [1.15, 1.10, -0.95], lookTo: [0.85, 1.04, -0.85], fov: 34, fovTo: 34 },
  ],

  shakes: [
    { at: T_FREEZE, amount: 0.48, decay: 3.4 },
    { at: T_BUMP,   amount: 0.40, decay: 3.0 },
    { at: T_BONK,   amount: 0.85, decay: 2.2 },
  ],

  // NATIVE 31-CUE SOC MP3 AUDIO (auto-mixed by cartoon.mjs render!)
  sfx: [
    { at: 2.40, cue: 'click',     gain: 0.72 }, // Villager finger_snap!
    { at: 2.58, cue: 'shockwave', gain: 0.82 }, // Still Minute time-freeze lock!
    { at: 2.66, cue: 'tick',      gain: 0.65 }, // Clock-stop tick
    { at: 3.45, cue: 'step',      gain: 0.28 },
    { at: 3.90, cue: 'step',      gain: 0.28 },
    { at: 4.35, cue: 'step',      gain: 0.28 },
    { at: 4.80, cue: 'step',      gain: 0.28 },
    { at: 6.85, cue: 'skid',      gain: 0.55 }, // Pillar bump!
    { at: 7.40, cue: 'click',     gain: 0.38 }, // Clay pot wobble rattle
    { at: 9.30, cue: 'gasp',      gain: 0.68 }, // Villager upward shock!
    { at: 9.85, cue: 'slam',      gain: 0.92 }, // Pot BONK on crown of head!
    { at: 9.88, cue: 'crack',     gain: 0.88 }, // Terracotta pot SHATTER into shards!
    { at: 10.65, cue: 'fail',     gain: 0.58 }, // Comic punchline sting!
  ],

  // Custom Props (Sandstone Pillar BESIDE Villager + Cantilevered Ledge + Intact Clay Pot + 8 Shattered Terracotta Shards!)
  extras({ THREE, toon, solid, mix, clamp, scene, makeClayPot }) {
    const ledgeMat = toon('#b6895a', { hi: '#d6ab7c', lo: '#704f31' });
    // Pillar sits BESIDE Villager (x = 2.52, z = -1.25) so Villager's silhouette is 100% crisp against the background wall!
    const pillar = solid(new THREE.BoxGeometry(0.56, 2.40, 0.56), ledgeMat, { width: 1.3 });
    pillar.position.set(2.52, 1.18, -1.25);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    scene.add(pillar);

    // Cantilevered stone shelf extending LEFT over Villager's standing spot [1.85, -1.15]
    const ledge = solid(new THREE.BoxGeometry(1.15, 0.14, 0.66), ledgeMat, { width: 1.3 });
    ledge.position.set(2.22, 2.38, -1.20);
    ledge.castShadow = true;
    ledge.receiveShadow = true;
    scene.add(ledge);

    // Intact Hero Terracotta Clay Pot
    const pot = makeClayPot({ scale: 1.05 });
    scene.add(pot);

    // RULE 6 ("BREAK SOMETHING"): 8 Shattered Terracotta Shards that burst out on T_BONK = 9.85s!
    const shardMat = toon('#c85e36', { hi: '#e07a50', lo: '#7d341c' });
    const bandMat  = toon('#f6e7c8', { hi: '#ffffff', lo: '#c4b494' });
    const shardSpecs = [
      { v: [-1.45, 2.40,  0.85], rot: [ 6.2,  4.1, -5.0], sz: [0.14, 0.11, 0.04], band: true },
      { v: [ 1.35, 2.60,  0.95], rot: [-5.5,  3.8,  6.4], sz: [0.15, 0.10, 0.04], band: false },
      { v: [-0.95, 2.95,  1.45], rot: [ 7.1, -4.5,  3.2], sz: [0.12, 0.12, 0.04], band: true },
      { v: [ 0.90, 2.20,  1.55], rot: [-4.8, -5.2, -4.0], sz: [0.13, 0.09, 0.04], band: false },
      { v: [-1.75, 1.65, -0.45], rot: [ 5.0,  6.0,  2.8], sz: [0.12, 0.10, 0.04], band: false },
      { v: [ 0.55, 3.15,  0.65], rot: [-6.8,  2.4,  5.6], sz: [0.11, 0.11, 0.04], band: true },
      { v: [-0.40, 1.85,  1.80], rot: [ 4.2, -6.1, -3.5], sz: [0.14, 0.08, 0.04], band: false },
      { v: [ 1.65, 1.95,  0.25], rot: [-5.9,  4.8, -6.2], sz: [0.10, 0.12, 0.04], band: true },
    ];
    const shards = shardSpecs.map((sp) => {
      const m = solid(new THREE.BoxGeometry(...sp.sz), sp.band ? bandMat : shardMat, { width: 1.4 });
      m.visible = false;
      m.castShadow = true;
      scene.add(m);
      return { m, sp };
    });

    const POT_X_LEDGE = 2.02;
    const POT_X_DROP  = 1.85; // Directly over Villager's head at [1.85, -1.15]!
    const POT_Z = -1.15;

    return (realT, ts) => {
      // Pot is NOT an attack, so it runs on realT (except during the 3-frame hitstop at T_BONK!)
      const tPot = realT < T_BONK ? realT : (realT < T_BONK + 0.12 ? T_BONK : realT - 0.12);

      if (tPot < T_BUMP) {
        pot.visible = true;
        pot.position.set(POT_X_LEDGE, 2.45, POT_Z);
        pot.rotation.set(0, 0, 0);
        for (const sh of shards) sh.m.visible = false;
      } else if (tPot < 8.35) {
        pot.visible = true;
        const u = (tPot - T_BUMP) / (8.35 - T_BUMP);
        const wob = Math.sin(u * Math.PI * 7.5) * 0.15 * (1 - u * 0.2) + u * u * 0.55;
        pot.position.set(mix(POT_X_LEDGE, POT_X_DROP, u * u), 2.45 - u * u * 0.05, POT_Z);
        pot.rotation.set(Math.sin(u * 14) * 0.08, 0, wob); // Tips LEFT off cantilevered shelf!
        for (const sh of shards) sh.m.visible = false;
      } else if (tPot < T_BONK) {
        pot.visible = true;
        const u = (tPot - 8.35) / (T_BONK - 8.35);
        const y = mix(2.40, 1.68, u * u);
        pot.position.set(POT_X_DROP, y, POT_Z);
        pot.rotation.set(u * 0.6, u * 0.5, 0.55 + u * 2.1);
        for (const sh of shards) sh.m.visible = false;
      } else if (realT < T_BONK + 0.12) {
        // 3-FRAME HIT-STOP FREEZE RIGHT AT CROWN-OF-HEAD IMPACT!
        pot.visible = true;
        pot.position.set(POT_X_DROP, 1.68, POT_Z);
        pot.rotation.set(0.6, 0.5, 2.65);
        for (const sh of shards) sh.m.visible = false;
      } else {
        // RULE 6 SHATTER: Pot breaks into 8 flying terracotta shards that bounce & settle on flagstones!
        pot.visible = false;
        const dt = tPot - T_BONK;
        for (const { m, sp } of shards) {
          m.visible = true;
          const minY = sp.sz[1] * 0.5;
          const tFloor = (sp.v[1] + Math.sqrt(sp.v[1] * sp.v[1] + 2 * 9.8 * (1.72 - minY))) / 9.8;
          const tEff = Math.min(dt, tFloor);
          let y = Math.max(minY, 1.72 + sp.v[1] * dt - 0.5 * 9.8 * dt * dt);
          if (dt > tFloor) {
            const dt2 = dt - tFloor;
            y = Math.max(minY, minY + 0.55 * dt2 - 0.5 * 9.8 * dt2 * dt2);
          }
          m.position.set(POT_X_DROP + sp.v[0] * tEff, y, POT_Z + sp.v[2] * tEff);
          m.rotation.set(sp.rot[0] * tEff, sp.rot[1] * tEff, sp.rot[2] * tEff);
        }
      }
    };
  },
};
