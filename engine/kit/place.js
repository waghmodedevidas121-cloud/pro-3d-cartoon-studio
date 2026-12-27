// Places: SOC Pit Arena (decoded from SOC-Environment) + cartoon-starter Sunny Park (day & golden)
import { THREE, V, toon, flat, solid, skin, blob, tube, ink, mix, ease, INK } from './toon.js';
import { makeLakePlace, makeUnderwaterPlace } from './water.js';
import { makeCityNightPlace } from './city_night.js';
import { buildBeachGroup } from './beach.js';
import { makeOffice20FPlace } from './office_stage.js';
import { makeFrozenSquareSets } from './fsq_sets.js';

export const MOODS = {
  arena:  { top: '#13162b', low: '#2a2248', sun: [0.95, 0.90, 0.84], air: [0.44, 0.42, 0.62], floor: '#2c3148', ring: '#38e8ff', accent: '#ffbe3b', wall: '#1f233a' },
  day:    { top: '#3fa4ef', low: '#c9efff', sun: [0.64, 0.66, 0.52], air: [0.38, 0.36, 0.50], grass: '#7cc950', hills: ['#8fd07a', '#a9d9a8', '#bfe2d2'], path: '#e8cb93', leaf: '#4fae52', cloud: '#ffffff' },
  golden: { top: '#8a5fc0', low: '#ffb46b', sun: [0.78, 0.52, 0.29], air: [0.34, 0.27, 0.48], grass: '#b5a646', hills: ['#c08a55', '#b8698a', '#9a68b0'], path: '#efbb86', leaf: '#96913c', cloud: '#ffd3c2' },
};

const rnd = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export function makePlace(place = { mood: 'arena' }, scene) {
  const kind = place.mood || 'arena';
  if (kind === 'lake') return makeLakePlace(place, scene);
  if (kind === 'underwater') return makeUnderwaterPlace(place, scene);
  if (kind === 'city_night') return makeCityNightPlace(place, scene);
  if (kind === 'office_20f') return makeOffice20FPlace(place, scene);
  if (kind === 'fsq_sets') return makeFrozenSquareSets(place, scene);
  if (kind === 'snap_dual') {
    const nightRoot = new THREE.Group();
    scene.add(nightRoot);
    const night = makeCityNightPlace(place, scene, nightRoot);
    const beach = buildBeachGroup();
    beach.group.visible = false;
    scene.add(beach.group);
    const nightFog = new THREE.Fog('#16163a', 14, 56);
    const beachFog = new THREE.Fog('#bfe8ff', 28, 110);
    const switchAt = place.switchAt ?? 10.00;
    let isBeach = false;
    return {
      update(t) {
        isBeach = t >= switchAt;
        nightRoot.visible = !isBeach;
        beach.group.visible = isBeach;
        scene.fog = isBeach ? beachFog : nightFog;
        if (!isBeach) night.update(t);
        else beach.update(t);
      },
      beforeRender(renderer, cam, focusPos, W, H) {
        if (!isBeach && typeof night.beforeRender === 'function') {
          night.beforeRender(renderer, cam, focusPos, W, H);
        }
      },
    };
  }
  const M = { ...(MOODS[kind] || MOODS.arena) };
  const R = rnd(7);
  const live = [];

  // Calibrated lighting (matches cartoon-starter's exact crisp 2-tone toon lighting)
  const sun = new THREE.DirectionalLight(new THREE.Color(...M.sun), Math.PI);
  sun.position.set(-2.4, 5.2, 4.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 24 });
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.0002;
  scene.add(sun, sun.target, new THREE.AmbientLight(new THREE.Color(...M.air), Math.PI));

  // Sky gradient dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { a: { value: new THREE.Color(M.top) }, b: { value: new THREE.Color(M.low) } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a,b; varying float h; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.02, 0.55, h)), 1.0); \n#include <colorspace_fragment>\n }',
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);

  if (kind === 'arena') {
    // ---- SOC Pit Arena (stylized toon pit floor, neon ring, perimeter wall, spotlights, floating motes) ----
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7.2, 64).rotateX(-Math.PI / 2), toon(M.floor));
    floor.receiveShadow = true;
    scene.add(floor);

    // Inner fighting mat + concentric arena rings
    const inner = new THREE.Mesh(new THREE.CircleGeometry(3.8, 64).rotateX(-Math.PI / 2), toon('#383e5c'));
    inner.position.y = 0.004;
    inner.receiveShadow = true;
    scene.add(inner);

    const neonRing = new THREE.Mesh(new THREE.RingGeometry(3.72, 3.88, 64).rotateX(-Math.PI / 2), flat(M.ring));
    neonRing.position.y = 0.008;
    scene.add(neonRing);

    const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.24, 48).rotateX(-Math.PI / 2), flat(M.accent));
    centerRing.position.y = 0.008;
    scene.add(centerRing);

    // Arena Pit Wall with glowing neon strip & structural pillars
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 3.4, 48, 1, true), toon(M.wall, { side: THREE.BackSide }));
    wall.position.y = 1.7;
    scene.add(wall);

    const strip = new THREE.Mesh(new THREE.CylinderGeometry(7.12, 7.12, 0.14, 48, 1, true), flat(M.ring, { side: THREE.BackSide }));
    strip.position.y = 1.15;
    scene.add(strip);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.sin(a) * 6.95, pz = Math.cos(a) * 6.95;
      const pil = solid(new THREE.BoxGeometry(0.45, 3.8, 0.45), toon('#262b46'), { width: 2.5, shadow: false });
      pil.position.set(px, 1.9, pz);
      pil.rotation.y = a;
      scene.add(pil);
    }

    //Overhead volumetric spotlight cones
    for (const sx of [-2.4, 0, 2.4]) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(2.3, 6.2, 24, 1, true),
        flat(sx === 0 ? '#55e4ff' : '#ffd58a', { side: THREE.DoubleSide, transparent: true, opacity: 0.06, depthWrite: false })
      );
      cone.position.set(sx, 3.1, -1.6);
      scene.add(cone);
    }

    // Scoreboard banner on back wall
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#15182d'; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#38e8ff'; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 236);
    g.fillStyle = '#ffffff'; g.font = '900 74px "Trebuchet MS", Arial, sans-serif'; g.textAlign = 'center';
    g.fillText(place.banner || 'SOC ARENA · PRO', 512, 118);
    g.fillStyle = '#ffbe3b'; g.font = '700 34px "Trebuchet MS", Arial, sans-serif';
    g.fillText('33 GESTURES  ·  11 STRIKES  ·  11 POWERS  ·  SLOW-MO', 512, 186);
    const bTex = new THREE.CanvasTexture(cv); bTex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: bTex }));
    board.position.set(0, 2.35, -6.5);
    scene.add(board);

    // Deterministic floating arena dust motes
    const motes = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.025 + R() * 0.02, 6, 6), flat(i % 2 ? '#5ef2ff' : '#ffd97d'));
      const bx = (R() - 0.5) * 9, by = 0.4 + R() * 3.0, bz = (R() - 0.5) * 6 - 1;
      m.position.set(bx, by, bz);
      scene.add(m);
      motes.push({ m, bx, by, bz, sp: 0.4 + R() * 0.8, ph: R() * 6.28 });
    }
    live.push((t) => {
      for (const d of motes) {
        d.m.position.set(d.bx + Math.sin(t * d.sp + d.ph) * 0.25, d.by + Math.cos(t * d.sp * 0.8 + d.ph) * 0.18, d.bz);
      }
    });
  } else {
    // ---- Sunny Hilltop Park (cartoon-starter look) ----
    const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 64).rotateX(-Math.PI / 2), toon(M.grass));
    ground.receiveShadow = true;
    scene.add(ground);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 20).rotateX(-Math.PI / 2), toon(M.path));
    path.position.y = 0.005;
    path.receiveShadow = true;
    scene.add(path);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI - Math.PI / 2;
      const h = solid(blob(3.4 + R() * 2, 1.2 + R() * 1.1, 2.8, 2, 24, 14), toon(M.hills[i % M.hills.length]), { width: 2.2, shadow: false });
      h.position.set(Math.sin(a) * 14, -0.3, -Math.cos(a) * 12 - 3);
      scene.add(h);
    }
  }

  return { update: (t) => { for (const f of live) f(t); } };
}
