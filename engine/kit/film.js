// Deterministic SOC-Cartoon-Pro Film Runner
// Unifies cartoon-starter pure-function-of-t timing with SocPost HDR bloom/wave/Still-Minute + SocFx GPU particles.
import { THREE, V, toon, flat, solid, blob, tube, mix, ease, screen, clamp } from './toon.js';
import { makeCharacter } from './character.js';
import { planActor, poseActor } from './moves.js';
import { makePlace } from './place.js';
import { makeDirector } from './camera.js';
import { MOVES, buildCamera } from './cam_engine.js';
import { makePowerVFX, POWERS } from './powers.js';
import { STRIKES, REACTIONS } from './strikes.js';
import { HAND_POSES } from './gestures.js';
import { makeTimeEngine } from './time.js';
import { makePistol, makeBullet, makeChaiCup, makeWarriorSpear } from './props.js';
import { buildFortArena, gripBasis } from './fort_arena.js';
import { makeClayPot } from './clay_pot.js';
import { SocPost, SocFx, FX_KIND, FX_COL, hash01, makeFresnelBeam, makeSonicDome, makeSonicRing } from './render_vfx.js';

// Sound design gains (SOC-Assets calibrated mix)
const DS_GAINS = {
  whoosh: 0.72, swing: 0.68, punch: 0.96, kick: 0.94, heavy: 0.98,
  impact: 0.92, thunder: 0.88, power: 0.78, flame: 0.74, ice: 0.76,
  laser: 0.82, charge: 0.72, shockwave: 0.92, teleport: 0.78,
  click: 0.72, tick: 0.42, swoosh: 0.64, land: 0.62, cheer: 0.70,
  step: 0.28, pop: 0.56, chime: 0.62,
};

function collectAudioEvents(clip) {
  const ev = [];
  const push = (cue, at, gain, rate = 1.0) => ev.push({ cue, at: Math.max(0, at), gain: gain ?? DS_GAINS[cue] ?? 0.7, rate });

  for (const a of clip.actors || []) {
    for (const b of a.beats || []) {
      if (STRIKES[b.do]) {
        const S = STRIKES[b.do];
        push('whoosh', b.at + S.hit - 0.08, 0.74);
        push(S.sfx || 'punch', b.at + S.hit, S.heavy ? 0.98 : 0.90);
      } else if (POWERS[b.do]) {
        const map = {
          fireball: 'flame', lightning: 'thunder', beam: 'laser', energy_wave: 'laser',
          aura_burst: 'power', ground_slam: 'shockwave', time_freeze: 'ice',
          teleport_blink: 'teleport', sonic_scream: 'shockwave', ice_blast: 'ice', shield_bubble: 'power',
        };
        push(map[b.do] || 'power', b.at + 0.06, 0.84);
      } else if (b.do === 'jump') {
        push('swoosh', b.at, 0.52);
        push('land', b.at + (b.for || 0.7) - 0.04, 0.58);
      }
    }
  }
  for (const tw of clip.timeWarps || []) {
    if ((tw.kind === 'still' || tw.type === 'still')) push('ice', tw.at, 0.86);
    if ((tw.kind === 'slowmo' || tw.type === 'slowmo')) push('swoosh', tw.at, 0.65, 0.75);
  }
  for (const s of clip.sfx || []) {
    push(s.cue || s.name, s.at, s.gain, s.rate);
  }
  return ev.sort((a, b) => a.at - b.at);
}

export async function bootClip(clip) {
  const W = clip.width || 1280, H = clip.height || 720, fps = clip.fps || 24, seconds = clip.seconds || 10.0;

  const glCanvas = document.getElementById('gl');
  const hudCanvas = document.getElementById('hud');
  glCanvas.width = W; glCanvas.height = H;
  hudCanvas.width = W; hudCanvas.height = H;
  const ctx = hudCanvas.getContext('2d');

  // Wire SocPost HDR 6-level Bloom + Depth Ink + Screen-Space Wave Ripple + Still-Minute + FXAA
  const usePost = clip.postFx !== false;
  const post = usePost ? new SocPost(glCanvas, W, H) : null;
  const renderer = post ? post.renderer : new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
  if (!post) {
    renderer.setSize(W, H, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else {
    // Tune post-FX defaults cleanly for daytime/stylized cartoon-starter scenes
    post.mLines.uniforms.lineK.value = clip.postLineK ?? 0.35;
    post.fx.glow.value = clip.postGlow ?? 0.48;
    post.fx.shade.value = clip.postShade ?? 0.16;
    post.mEdge.uniforms.sharp.value = clip.postSharp ?? 0.22;
  }
  screen.res.value.set(W, H);

  const scene = new THREE.Scene();
  const lightScene = new THREE.Scene();
  const fx = post ? new SocFx(lightScene, post) : null;

  const place = clip.place?.mood === 'fort' ? buildFortArena(scene, clip.place) : makePlace(clip.place || { mood: 'arena' }, scene);

  // Build all actors strictly through native kit/character.js
  const actors = (clip.actors || []).map((spec) => {
    const ch = makeCharacter(spec.look || {}, scene);
    let spear = null;
    if (spec.spear) {
      spear = makeWarriorSpear();
      if (spec.spearScale) spear.group.scale.setScalar(spec.spearScale);
      scene.add(spear.group);
    }
    const plan = planActor(spec);
    return { id: spec.id, spec, ch, spear, plan, lastPos: V(0, 0, 0), lastYaw: 0 };
  });

  // Collect all power events from actor beats + explicit clip.powers
  const powerEvents = [...(clip.powers || [])];
  for (const a of clip.actors || []) {
    for (const b of a.beats || []) {
      if (POWERS[b.do]) {
        powerEvents.push({ power: b.do, at: b.at, for: b.for, who: a.id, target: b.target, pos: b.pos, color: b.color, radius: b.radius });
      }
    }
  }
  const powerVFX = makePowerVFX(scene, powerEvents);

  // Shader-based Sonic Air-Wave Strike Bursts (zero primitive-blob cones/cylinders)
  const hitBursts = [];
  for (const a of clip.actors || []) {
    for (const b of a.beats || []) {
      if (STRIKES[b.do] && !b.noBurst) {
        const S = STRIKES[b.do];
        const isLeft = (b.hand || S.hand) === 'L';
        const dome = post ? makeSonicDome(lightScene, post, 0) : null;
        const ring = post ? makeSonicRing(lightScene, post, 0) : null;
        hitBursts.push({ who: a.id, isLeft, at: b.at + S.hit, dur: 0.45, dome, ring, seed: hitBursts.length * 17 + 3 });
      }
    }
  }

  // Auto-add camera shakes on strike impacts + clip.shakes
  const shakes = [...(clip.shakes || [])];
  for (const a of clip.actors || []) {
    for (const b of a.beats || []) {
      if (STRIKES[b.do]) shakes.push({ at: b.at + STRIKES[b.do].hit, amount: STRIKES[b.do].trauma, decay: 2.2 });
    }
  }

  const pchipCam = typeof clip.pchipCamera === 'function'
    ? clip.pchipCamera({ MOVES, buildCamera, aspect: W / H })
    : null;
  const director = makeDirector(clip.cuts || [], shakes, W / H, pchipCam);
  const timeEngine = makeTimeEngine(clip.timeWarps || []);
  const audioEvents = collectAudioEvents(clip);

  // Optional clip.extras hook with full HDR VFX toolkit
  const extrasUpdate = typeof clip.extras === 'function'
    ? clip.extras({
        THREE, V, toon, flat, solid, blob, tube, mix, ease, clamp,
        scene, lightScene, place, actors, post, fx, FX_KIND, FX_COL, hash01,
        makeFresnelBeam, makeSonicDome, makeSonicRing,
        makePistol, makeBullet, makeChaiCup, makeWarriorSpear, makeClayPot, gripBasis,
      })
    : null;

  const getActorPos = (id) => {
    const f = actors.find(a => a.id === id);
    return f ? f.lastPos : null;
  };

  // Identify unfrozen hero actor objects for Still-Minute hero masking
  function getUnfrozenHeroSet(realT) {
    const exemptIds = new Set();
    for (const tw of clip.timeWarps || []) {
      if ((tw.kind === 'still' || tw.type === 'still') && realT >= tw.at && realT <= tw.at + (tw.for || 2.0)) {
        if (tw.actor) exemptIds.add(tw.actor);
        for (const id of tw.exempt || []) exemptIds.add(id);
      }
    }
    if (!exemptIds.size) return null;
    const objs = new Set();
    for (const a of actors) {
      if (exemptIds.has(a.id) && a.ch.actorObjects) {
        for (const o of a.ch.actorObjects()) objs.add(o);
      }
    }
    return objs.size ? objs : null;
  }

  function renderAt(realT) {
    const ts = timeEngine.stateAt(realT);
    place.update(ts.worldT);
    if (fx) fx.begin();

    for (const a of actors) {
      const aT = ts.actorTime(a.id);
      const talk = (clip.lines || []).some(L => L.who === a.id && realT >= L.at && realT <= L.at + L.for)
        ? 0.25 + 0.55 * Math.abs(Math.sin(realT * 18))
        : 0;
      const p = poseActor(a.plan, aT, { talk });
      if (typeof a.spec.postPose === 'function') {
        a.spec.postPose(p, aT, realT, ts, { V, mix, clamp, ease, gripBasis });
      }
      // Native 2-hand polearm grip lock (both hands curl tightly around shaft; front L guides, rear R drives)
      if (a.spear) {
        const fist = { curl: [0.95, 0.95, 0.95, 0.95], thumb: 0.88, spread: 0.03 };
        // Detect active strike or guard phase on this actor for 2-hand shaft choreography
        let lungeK = 0, windK = 0, guardK = 0;
        for (const b of a.spec.beats || []) {
          if (STRIKES[b.do]) {
            const S = STRIKES[b.do];
            const lt = aT - b.at;
            if (lt >= 0 && lt <= S.len) {
              if (lt < S.hit) windK = Math.max(windK, Math.sin((lt / S.hit) * Math.PI * 0.5));
              else {
                const ru = clamp((lt - S.hit) / Math.max(0.05, S.len - S.hit));
                lungeK = Math.max(lungeK, 1.0 - ease(clamp((ru - 0.18) / 0.82)));
              }
            }
          } else if (b.do === 'guard_up') {
            const dur = b.for || 0.8;
            const lt = aT - b.at;
            if (lt >= 0 && lt <= dur) {
              guardK = Math.max(guardK, Math.min(ease(clamp(lt / 0.14)), ease(clamp((dur - lt) / 0.14))));
            }
          }
        }
        const actK = Math.max(windK, lungeK);
        if (actK > 0.01) {
          p.twist *= mix(1.0, 0.22, actK);
          p.lean = mix(p.lean, 0.18, lungeK * 0.75);
        }
        const rearZ  = mix(0.02, mix(-0.08, 0.12, lungeK), actK) - guardK * 0.02;
        const rearY  = mix(-0.16, mix(-0.10, -0.02, lungeK), actK) + guardK * 0.05;
        const frontZ = mix(0.32,  mix(0.24,  0.46, lungeK), actK) + guardK * 0.02;
        const frontY = mix(-0.09, mix(-0.04, 0.02, lungeK), actK) + guardK * 0.07;
        const R = p.arms[1], L = p.arms[0];
        R.to.set(-0.08, rearY, rearZ);
        R.pole.set(-0.78, -0.45, -0.42).normalize();
        R.aim.set(0.0, 0.12, 0.99).normalize();
        R.palm.set(1, 0, 0);
        R.aimW = 0.88;
        R.pose = fist;

        L.to.set(-0.26, frontY, frontZ);
        L.pole.set(0.50, -0.68, -0.42).normalize();
        L.aim.set(0.0, 0.12, 0.99).normalize();
        L.palm.set(-1, 0, 0);
        L.aimW = 0.88;
        L.pose = fist;
      }
      if (a.ch.setVisible) a.ch.setVisible(!p.hidden); else a.ch.root.visible = !p.hidden;
      a.ch.update(p, aT);
      if (a.spear) {
        a.spear.group.visible = !p.hidden;
        const pRear  = V().setFromMatrixPosition(a.ch.socket('R').matrix);
        const pFront = V().setFromMatrixPosition(a.ch.socket('L').matrix);
        const shaftDir = pFront.clone().sub(pRear);
        if (shaftDir.lengthSq() > 1e-6) {
          shaftDir.normalize();
          a.spear.group.position.copy(pRear).lerp(pFront, 0.45);
          a.spear.group.quaternion.setFromUnitVectors(V(0, 1, 0), shaftDir);
        }
      }
      a.lastPos.set(p.x, 0, p.z);
      a.lastYaw = p.yaw;
    }

    powerVFX.update(realT, getActorPos);

    // Collect screen-space distortion waves (strikes + time-freeze onset + explicit clip.waves)
    const activeWaves = [];
    for (const tw of clip.timeWarps || []) {
      if ((tw.kind === 'still' || tw.type === 'still')) {
        const dt = realT - tw.at;
        if (dt >= 0 && dt <= 0.72) {
          const heroId = tw.actor || (tw.exempt && tw.exempt[0]) || (actors[0] && actors[0].id);
          const ha = actors.find(x => x.id === heroId);
          const pos = tw.origin ? V(tw.origin[0], tw.origin[1], tw.origin[2])
            : (ha ? ha.ch.hands()[1].clone() : V(0, 1.0, 0));
          activeWaves.push({ pos, dt, life: 0.72, speed: 1550, width: 72, k: 38 });
        }
      }
    }

    for (const hb of hitBursts) {
      const actorObj = actors.find(x => x.id === hb.who);
      const dt = realT - hb.at;
      if (!actorObj || dt < 0 || dt > hb.dur) {
        if (hb.dome) hb.dome.m.visible = false;
        if (hb.ring) hb.ring.m.visible = false;
        continue;
      }
      const u = clamp(dt / hb.dur);
      const hands = actorObj.ch.hands();
      const fist = hands[hb.isLeft ? 0 : 1];
      activeWaves.push({ pos: fist.clone(), dt, life: 0.42, speed: 1350, width: 54, k: 26 });

      if (hb.dome) {
        hb.dome.m.visible = true;
        hb.dome.m.position.set(fist.x, Math.max(0.25, fist.y), fist.z);
        hb.dome.m.rotation.set(0, actorObj.lastYaw, 0);
        const s = 0.25 + u * 1.45;
        hb.dome.m.scale.set(s, s, s * 1.25);
        hb.dome.u.uAlpha.value = (1 - u) * (1 - u) * 0.85;
      }
      if (hb.ring) {
        hb.ring.m.visible = true;
        hb.ring.m.position.set(fist.x, Math.max(0.25, fist.y), fist.z);
        hb.ring.m.rotation.set(0, actorObj.lastYaw, 0);
        const s = 0.35 + u * 2.2;
        hb.ring.m.scale.set(s, s, 1);
        hb.ring.u.uAlpha.value = (1 - u) * 0.92;
      }
      if (fx) {
        for (let i = 0; i < 16; i++) {
          const ang = hash01(hb.seed + i * 3.1) * Math.PI * 2;
          const spd = 1.2 + hash01(hb.seed + i * 7.3) * 2.4;
          const vx = Math.cos(ang) * spd, vy = Math.sin(ang) * spd * 0.7 + 0.4, vz = 0.8 * spd;
          fx.push(FX_KIND.spark, FX_COL.blue, fist.x + vx * dt * 0.35, fist.y + vy * dt * 0.35, fist.z + vz * dt * 0.35, 0.08 * (1 - u), u, 1.4, hash01(hb.seed + i), vx, vy, vz, 2.2);
        }
      }
    }

    if (typeof extrasUpdate === 'function') extrasUpdate(realT, ts, activeWaves);
    if (fx) fx.end();

    const cam = director.apply(realT);
    const beforeSolid = typeof place.beforeRender === 'function'
      ? (r) => {
          const mx = actors.length ? actors.reduce((s, a) => s + a.lastPos.x, 0) / actors.length : 0;
          const mz = actors.length ? actors.reduce((s, a) => s + a.lastPos.z, 0) / actors.length : 0;
          place.beforeRender(r, cam, V(mx, 0, mz), W, H);
        }
      : null;

    if (post) {
      post.fx.still.value = clamp(ts.stillAlpha || 0, 0, 1);
      post.fx.flash.value = ts.stillAlpha > 0.01 ? 0.0 : clamp(ts.flash || 0, 0, 0.18);
      post.setWaves(cam, activeWaves.slice(0, 3));
      const heroSet = getUnfrozenHeroSet(realT);
      post.draw(scene, lightScene, cam, realT, beforeSolid, heroSet);
    } else {
      if (beforeSolid) beforeSolid(renderer);
      renderer.render(scene, cam);
    }

    // ---- 2D HUD Overlay (Slow-Mo bars, Titles — Still-Minute tint is now handled natively by SocPost shader!) ----
    ctx.clearRect(0, 0, W, H);

    if (!post && ts.stillAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(38, 130, 210, ${(ts.stillAlpha * 0.24).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (ts.slowAlpha > 0.01) {
      const barH = Math.round(H * 0.065 * ts.slowAlpha);
      ctx.fillStyle = '#0c0d18';
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
    }

    // Subtle non-opaque flashes only (capped <= 0.45 per RULES.md)
    for (const FL of clip.flashes || []) {
      const dt = realT - FL.at;
      const half = (FL.dur || 0.24) * 0.5;
      if (Math.abs(dt) <= half) {
        const u = 1.0 - Math.abs(dt) / half;
        const a = Math.min(0.45, Math.pow(u, 0.65) * 0.45);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = FL.color || '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    // Titles / Power Callouts
    for (const T of clip.titles || []) {
      if (realT < T.at || realT > T.at + T.for) continue;
      const u = clamp((realT - T.at) / 0.16);
      const out = clamp((T.at + T.for - realT) / 0.16);
      const alpha = Math.min(u, out);
      ctx.save();
      ctx.globalAlpha = alpha;
      const fs = Math.round((T.size || 1.0) * H * 0.072);
      ctx.font = `900 ${fs}px "Trebuchet MS", "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ty = T.where === 'top' ? H * 0.12 : T.where === 'center' ? H * 0.50 : H * 0.86;
      ctx.lineWidth = Math.max(8, fs * 0.18);
      ctx.strokeStyle = '#1d1530';
      ctx.lineJoin = 'round';
      ctx.strokeText(T.text, W / 2, ty);
      ctx.fillStyle = T.color || '#ffffff';
      ctx.fillText(T.text, W / 2, ty);
      ctx.restore();
    }
  }

  function getQAFrame(t) {
    renderAt(t);
    const cam = director.cam;
    const boxes = [];
    const box3 = new THREE.Box3();
    const corners = Array.from({ length: 8 }, () => new THREE.Vector3());

    for (const a of actors) {
      if (!a.ch.root.visible) continue;
      box3.setFromObject(a.ch.root);
      if (box3.isEmpty()) continue;
      const mn = box3.min, mx = box3.max;
      corners[0].set(mn.x, mn.y, mn.z); corners[1].set(mx.x, mn.y, mn.z);
      corners[2].set(mn.x, mx.y, mn.z); corners[3].set(mx.x, mx.y, mn.z);
      corners[4].set(mn.x, mn.y, mx.z); corners[5].set(mx.x, mn.y, mx.z);
      corners[6].set(mn.x, mx.y, mx.z); corners[7].set(mx.x, mx.y, mx.z);

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, behind = false;
      for (const pt of corners) {
        pt.project(cam);
        if (pt.z > 1) behind = true;
        const px = (pt.x + 1) * 0.5 * W, py = (1 - pt.y) * 0.5 * H;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
      }
      const offScreen = maxX <= 0 || minX >= W || maxY <= 0 || minY >= H || behind;
      boxes.push({
        id: a.id,
        box: [Math.round(minX), Math.round(minY), Math.round(maxX - minX), Math.round(maxY - minY)],
        offScreen,
        clipped: !offScreen && (minX < 0 || maxX > W || minY < 0 || maxY > H),
      });
    }
    return { t, width: W, height: H, characters: boxes };
  }

  function getSocDebug() {
    const cam = director.cam;
    const boxes = [];
    const positions = [];
    const box3 = new THREE.Box3();
    const corners = Array.from({ length: 8 }, () => new THREE.Vector3());

    for (const a of actors) {
      if (!a.ch.root.visible) continue;
      positions.push({
        id: a.id,
        x: Number(a.lastPos.x.toFixed(3)),
        y: Number(a.lastPos.y.toFixed(3)),
        z: Number(a.lastPos.z.toFixed(3)),
      });
      box3.setFromObject(a.ch.root);
      if (box3.isEmpty()) continue;
      const mn = box3.min, mx = box3.max;
      corners[0].set(mn.x, mn.y, mn.z); corners[1].set(mx.x, mn.y, mn.z);
      corners[2].set(mn.x, mx.y, mn.z); corners[3].set(mx.x, mx.y, mn.z);
      corners[4].set(mn.x, mn.y, mx.z); corners[5].set(mx.x, mn.y, mx.z);
      corners[6].set(mn.x, mx.y, mx.z); corners[7].set(mx.x, mx.y, mx.z);

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, behind = false;
      for (const pt of corners) {
        pt.project(cam);
        if (pt.z > 1) behind = true;
        const px = (pt.x + 1) * 0.5 * W, py = (1 - pt.y) * 0.5 * H;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
      }
      const offScreen = maxX <= 0 || minX >= W || maxY <= 0 || minY >= H || behind;
      boxes.push({
        id: a.id,
        x: Math.round(minX),
        y: Math.round(minY),
        w: Math.round(maxX - minX),
        h: Math.round(maxY - minY),
        offScreen,
        clipped: !offScreen && (minX < 0 || maxX > W || minY < 0 || maxY > H),
      });
    }
    return { width: W, height: H, boxes, positions };
  }

  renderAt(0);
  window.renderAt = renderAt;
  window.getQAFrame = getQAFrame;
  window.__socDebug = getSocDebug;
  window.getAudioEvents = () => audioEvents;
  window.__CLIP_META__ = {
    width: W, height: H, fps, seconds,
    cuts: (clip.cuts || []).map(c => ({ at: c.at || 0, for: c.for || seconds })),
  };
  return window.__CLIP_META__;
}

window.bootClip = bootClip;
