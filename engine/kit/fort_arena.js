// Rich Lived-In Indian Fort Courtyard Arena (Maratha/Rajput Mahadwar, Props, Foliage, Non-Grid Flagstones)
// Center fighting arena x in [-3.8, +3.8], z in [-4.2, +4.8] stays 100% open & unobstructed for all 10 fight shots!

import { THREE, V, toon, flat, solid, blob } from './toon.js';

function makeSandstoneBrickTex() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#7e5d3e';
  ctx.fillRect(0, 0, 512, 512);

  const brickColors = ['#c09262', '#b68758', '#c89a69', '#ae7f51', '#be8f5f', '#b48354'];
  const rows = 8, cols = 4;
  const rh = 512 / rows, cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off;
      const y = r * rh;
      ctx.fillStyle = brickColors[(r * 7 + (c + 2) * 3) % brickColors.length];
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      ctx.fillStyle = 'rgba(255, 242, 214, 0.14)';
      ctx.fillRect(x + 3, y + 3, cw - 6, 5);
      ctx.fillStyle = 'rgba(58, 36, 18, 0.20)';
      ctx.fillRect(x + 3, y + rh - 8, cw - 6, 5);
      // Weathering moss/water streak speckles
      if ((r + c) % 3 === 0) {
        ctx.fillStyle = 'rgba(72, 58, 38, 0.14)';
        ctx.fillRect(x + 12, y + 10, 24, rh - 20);
      }
    }
  }
  // Deep base ambient occlusion weathering gradient at bottom of walls
  const grad = ctx.createLinearGradient(0, 310, 0, 512);
  grad.addColorStop(0, 'rgba(48, 32, 16, 0.0)');
  grad.addColorStop(1, 'rgba(48, 32, 16, 0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 310, 512, 202);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCourtyardFlagstoneTex() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#8b6f50';
  ctx.fillRect(0, 0, 512, 512);

  // Staggered ashlar rectangular flagstones (breaks sterile square checkerboard!)
  const tiles = ['#cbb18d', '#c3a782', '#d0b692', '#be9f7a', '#c8ad89', '#c1a47f'];
  const rowH = 64;
  for (let r = 0; r < 8; r++) {
    const y = r * rowH;
    let x = -((r * 47) % 96);
    let idx = r * 5;
    while (x < 512) {
      const w = 96 + ((idx * 37) % 3) * 32;
      ctx.fillStyle = tiles[idx % tiles.length];
      ctx.fillRect(x + 3, y + 3, w - 6, rowH - 6);
      // Warm sunlit top edge + worn sandstone dust patch
      ctx.fillStyle = 'rgba(255, 246, 224, 0.13)';
      ctx.fillRect(x + 3, y + 3, w - 6, 4);
      ctx.fillStyle = 'rgba(84, 62, 40, 0.11)';
      ctx.fillRect(x + 12, y + 18, w * 0.42, 14);
      x += w;
      idx++;
    }
  }
  // Subtle sandy wind-blown dust drifts across the stone
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = 'rgba(222, 198, 162, 0.14)';
    ctx.beginPath();
    ctx.ellipse((i * 73) % 512, (i * 119) % 512, 42 + (i % 3) * 18, 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaintedSkyDome(act = 1) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (act === 1) {
    grad.addColorStop(0.00, '#4982bc');
    grad.addColorStop(0.36, '#87bbe2');
    grad.addColorStop(0.55, '#f4e0be');
    grad.addColorStop(1.00, '#d8be98');
  } else {
    grad.addColorStop(0.00, '#3e548a');
    grad.addColorStop(0.38, '#c98055');
    grad.addColorStop(0.56, '#f6c380');
    grad.addColorStop(1.00, '#b57b52');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Sunlit clouds
  ctx.fillStyle = 'rgba(255, 250, 238, 0.45)';
  for (const [cx, cy, rx, ry] of [
    [160, 142, 120, 28], [230, 134, 86, 22], [520, 118, 138, 30],
    [610, 130, 92, 22], [860, 158, 118, 25], [380, 178, 88, 19]
  ]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Layered Sahyadri mountain ridges
  ctx.fillStyle = act === 1 ? 'rgba(128, 142, 162, 0.40)' : 'rgba(110, 74, 72, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, 310);
  for (let x = 0; x <= 1024; x += 48) {
    const h = 236 + Math.sin(x * 0.011) * 32 + Math.cos(x * 0.027) * 18;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(1024, 340); ctx.lineTo(0, 340); ctx.closePath(); ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.SphereGeometry(48, 28, 18),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
}

export function buildFortArena(scene, opts = {}) {
  const act = opts.act || 1;
  scene.fog = new THREE.Fog(act === 1 ? '#e2d0b4' : '#d8a87c', 20, 46);
  scene.add(makePaintedSkyDome(act));

  // Warm 3-point sunlit fort lighting + crisp 2048px shadows
  scene.add(new THREE.HemisphereLight('#fff8e6', '#8a6f52', 1.42));
  const sun = new THREE.DirectionalLight('#fff2cf', 2.30);
  sun.position.set(6.5, 9.5, 4.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 36;
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const rim = new THREE.DirectionalLight('#9cc6ff', 0.82);
  rim.position.set(-5.8, 3.8, -4.5);
  scene.add(rim);

  // Staggered Ashlar Flagstone Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48).rotateX(-Math.PI / 2),
    new THREE.MeshToonMaterial({ map: makeCourtyardFlagstoneTex() })
  );
  floor.receiveShadow = true;
  scene.add(floor);

  // Materials
  const brickTexLong = makeSandstoneBrickTex();
  brickTexLong.repeat.set(6, 1);
  const brickMatLong = new THREE.MeshToonMaterial({ map: brickTexLong });
  const trimMat = toon('#8e6440');
  const darkTrimMat = toon('#724c30');
  const woodMat = toon('#5b3820');
  const darkWoodMat = toon('#3f2514');
  const ironMat = toon('#2c2f33');
  const clayMat = toon('#b85d38');
  const clayDarkMat = toon('#944526');
  const leafDarkMat = toon('#3a6131');
  const leafBrightMat = toon('#4f7d3d');
  const grassMat = toon('#6c823b');
  const bannerMat = toon('#d95b16');
  const flameMat = flat('#ffae2b');

  // Outer Fort Walls + Moulded Cornice
  const wallSpecs = [
    [0, -7.8, 24, 0.85],
    [0,  9.8, 24, 0.85],
    [-10.6, 1.0, 0.85, 18],
    [ 10.6, 1.0, 0.85, 18],
  ];
  for (const [wx, wz, ww, wd] of wallSpecs) {
    const w = solid(new THREE.BoxGeometry(ww, 3.35, wd), brickMatLong, { width: 1.8 });
    w.position.set(wx, 1.675, wz);
    scene.add(w);
    const ledge = solid(new THREE.BoxGeometry(ww + 0.16, 0.22, wd + 0.16), darkTrimMat, { width: 1.4 });
    ledge.position.set(wx, 3.38, wz);
    scene.add(ledge);
  }

  // Kangura Battlements
  for (let x = -9.4; x <= 9.4; x += 1.35) {
    for (const wz of [-7.8, 9.8]) {
      const m = solid(new THREE.BoxGeometry(0.72, 0.62, 0.92), trimMat, { width: 1.5 });
      m.position.set(x, 3.78, wz);
      scene.add(m);
    }
  }
  for (let z = -6.4; z <= 8.4; z += 1.35) {
    for (const wx of [-10.6, 10.6]) {
      const m = solid(new THREE.BoxGeometry(0.92, 0.62, 0.72), trimMat, { width: 1.5 });
      m.position.set(wx, 3.78, z);
      scene.add(m);
    }
  }

  // 1. GRAND ARCHED FORT MAHADWAR (Main Timber Gate on -X wall, right in the main camera BG!)
  const gateG = new THREE.Group();
  gateG.position.set(-10.1, 0, 0.4);
  // Thick flanking stone gate piers + upper arch lintel
  for (const dz of [-1.65, 1.65]) {
    const pier = solid(new THREE.BoxGeometry(1.15, 3.9, 0.95), trimMat, { width: 1.8 });
    pier.position.set(0, 1.95, dz); gateG.add(pier);
    const cap = solid(new THREE.BoxGeometry(1.32, 0.28, 1.12), darkTrimMat, { width: 1.6 });
    cap.position.set(0, 4.0, dz); gateG.add(cap);
  }
  const topArch = solid(new THREE.BoxGeometry(1.18, 0.95, 4.25), darkTrimMat, { width: 1.8 });
  topArch.position.set(0, 3.45, 0); gateG.add(topArch);
  // Recessed massive teakwood double doors with iron bands & studs
  const door = solid(new THREE.BoxGeometry(0.28, 3.0, 2.45), darkWoodMat, { width: 1.6 });
  door.position.set(-0.18, 1.50, 0); gateG.add(door);
  const doorSeam = solid(new THREE.BoxGeometry(0.32, 3.0, 0.06), ironMat, { width: 1.0 });
  doorSeam.position.set(-0.14, 1.50, 0); gateG.add(doorSeam);
  for (const hy of [0.65, 1.55, 2.45]) {
    const band = solid(new THREE.BoxGeometry(0.32, 0.09, 2.42), ironMat, { width: 1.0 });
    band.position.set(-0.14, hy, 0); gateG.add(band);
  }
  // Stepped stone threshold in front of gate
  const step1 = solid(new THREE.BoxGeometry(1.35, 0.14, 3.6), darkTrimMat, { width: 1.4 });
  step1.position.set(0.45, 0.07, 0); gateG.add(step1);
  scene.add(gateG);

  // 2. STONE RAMPART STAIRWAY (along -Z wall back-left)
  for (let si = 0; si < 7; si++) {
    const st = solid(new THREE.BoxGeometry(0.55, 0.28 * (si + 1), 1.45), si % 2 === 0 ? trimMat : darkTrimMat, { width: 1.4 });
    st.position.set(-8.6 + si * 0.52, 0.14 * (si + 1), -6.65);
    scene.add(st);
  }

  // 3. ORNATE CARVED PILLARS + SAFFRON BHAGWA PENNANTS
  const pillarTex = makeSandstoneBrickTex();
  pillarTex.repeat.set(1, 2);
  const pillarMat = new THREE.MeshToonMaterial({ map: pillarTex });
  const banners = [];
  const flames = [];

  const pillarCoords = [
    [-4.8, -5.2], [4.8, -5.2],
    [-6.2,  0.4], [6.2,  0.4],
    [-4.8,  6.2], [4.8,  6.2],
  ];
  for (const [px, pz] of pillarCoords) {
    const b1 = solid(new THREE.BoxGeometry(0.92, 0.24, 0.92), darkTrimMat, { width: 1.6 });
    b1.position.set(px, 0.12, pz); scene.add(b1);
    const b2 = solid(new THREE.BoxGeometry(0.72, 0.22, 0.72), trimMat, { width: 1.5 });
    b2.position.set(px, 0.35, pz); scene.add(b2);
    const sh = solid(new THREE.CylinderGeometry(0.25, 0.28, 3.05, 8), pillarMat, { width: 1.8 });
    sh.position.set(px, 1.98, pz); scene.add(sh);
    const c1 = solid(new THREE.BoxGeometry(0.78, 0.22, 0.78), trimMat, { width: 1.5 });
    c1.position.set(px, 3.60, pz); scene.add(c1);
    const c2 = solid(new THREE.BoxGeometry(0.94, 0.16, 0.94), darkTrimMat, { width: 1.5 });
    c2.position.set(px, 3.79, pz); scene.add(c2);

    // Fluttering saffron fort pennants on outer pillars
    const pole = solid(new THREE.CylinderGeometry(0.025, 0.03, 1.35, 8), woodMat, { width: 1.2 });
    pole.position.set(px, 4.50, pz); scene.add(pole);
    const bShape = new THREE.Shape();
    bShape.moveTo(0, 0.22); bShape.lineTo(0.88, 0.0); bShape.lineTo(0, -0.22); bShape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.015, bevelEnabled: false });
    const banner = new THREE.Mesh(bGeo, bannerMat);
    banner.position.set(px, 4.92, pz);
    scene.add(banner);
    banners.push({ mesh: banner, seed: px + pz });
  }

  // 4. IRON WALL TORCHES (Mashaals) flanking the Mahadwar
  for (const tz of [-1.25, 2.05]) {
    const tG = new THREE.Group();
    tG.position.set(-9.45, 2.15, tz);
    const bracket = solid(new THREE.CylinderGeometry(0.03, 0.025, 0.42, 8), ironMat, { width: 1.2 });
    bracket.rotation.z = -0.35; tG.add(bracket);
    const cup = solid(new THREE.CylinderGeometry(0.11, 0.06, 0.16, 8), ironMat, { width: 1.2 });
    cup.position.set(0.08, 0.22, 0); tG.add(cup);
    const fl = new THREE.Mesh(blob(0.09, 0.18, 0.09, 2.0, 10, 8), flameMat);
    fl.position.set(0.08, 0.36, 0); tG.add(fl);
    flames.push({ mesh: fl, seed: tz });
    scene.add(tG);
  }

  // 5. LIVED-IN COURTYARD PROPS (Terracotta Pots, Wooden Crates, Barrels — Scale Rulers along outer perimeter!)
  function addClayPot(x, z, sc = 1.0) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const body = solid(blob(0.24 * sc, 0.26 * sc, 0.24 * sc, 2.2, 14, 10), sc > 1 ? clayMat : clayDarkMat, { width: 1.6 });
    body.position.y = 0.24 * sc; g.add(body);
    const neck = solid(new THREE.CylinderGeometry(0.13 * sc, 0.11 * sc, 0.12 * sc, 12), clayDarkMat, { width: 1.4 });
    neck.position.y = 0.49 * sc; g.add(neck);
    scene.add(g);
  }
  addClayPot(-8.8, -2.5, 1.15);
  addClayPot(-8.3, -2.9, 0.88);
  addClayPot(-9.0,  3.2, 1.10);
  addClayPot(-8.5,  3.7, 0.82);
  addClayPot(-2.8,  8.6, 1.20);
  addClayPot(-2.2,  8.8, 0.90);

  function addCrate(x, z, w, h, d, ry = 0) {
    const c = solid(new THREE.BoxGeometry(w, h, d), woodMat, { width: 1.6 });
    c.position.set(x, h * 0.5, z); c.rotation.y = ry; scene.add(c);
    const strap = solid(new THREE.BoxGeometry(w + 0.03, 0.08, d + 0.03), darkWoodMat, { width: 1.0 });
    strap.position.set(x, h * 0.72, z); strap.rotation.y = ry; scene.add(strap);
  }
  addCrate(-8.9, 4.8, 0.85, 0.72, 0.85, 0.15);
  addCrate(-8.2, 5.5, 0.65, 0.55, 0.65, -0.22);
  addCrate(-8.9, 4.8, 0.52, 0.45, 0.52, 0.42); // stacked small crate on top!
  scene.children[scene.children.length - 2].position.y = 0.72 + 0.225;
  scene.children[scene.children.length - 1].position.y = 0.72 + 0.34;
  addCrate(3.4, 8.6, 0.90, 0.75, 0.80, 0.12);
  addCrate(2.5, -6.7, 0.82, 0.68, 0.78, -0.18);

  // 6. BANYAN / NEEM TREES PEEKING OVER OUTER FORT WALLS (Lush Organic Green Contrast!)
  function addFortTree(x, z, scale = 1.0) {
    const tg = new THREE.Group(); tg.position.set(x, 0, z);
    const trunk = solid(new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, 4.6 * scale, 8), darkWoodMat, { width: 1.6 });
    trunk.position.y = 2.3 * scale; tg.add(trunk);
    const puffs = [
      [0, 4.9, 0, 1.9, 1.3, 1.8, leafDarkMat],
      [-1.1, 4.5, 0.6, 1.4, 1.1, 1.3, leafBrightMat],
      [1.2, 4.6, -0.4, 1.5, 1.15, 1.4, leafBrightMat],
      [0.2, 5.5, 0.5, 1.3, 1.0, 1.3, leafBrightMat],
    ];
    for (const [cx, cy, cz, rx, ry, rz, mat] of puffs) {
      const m = solid(blob(rx * scale, ry * scale, rz * scale, 2.2, 14, 10), mat, { width: 1.8 });
      m.position.set(cx * scale, cy * scale, cz * scale);
      tg.add(m);
    }
    scene.add(tg);
  }
  addFortTree(-12.2, -4.8, 1.15);
  addFortTree(-12.4,  6.2, 1.25);
  addFortTree( -4.2, 11.4, 1.10);
  addFortTree(  5.2, -9.4, 1.05);

  // 7. DRY GRASS TUFTS & MOSSY STONE RUBBLE ALONG WALL CORNERS & PILLAR BASES
  const grassSpots = [
    [-9.8, -4.2], [-9.9, -1.6], [-9.8, 2.8], [-9.7, 6.4],
    [-6.6, 0.9], [-5.6, -0.1], [-5.2, -5.6], [-4.3, 6.6],
    [-2.5, -7.2], [2.2, 9.2], [-6.8, 9.1]
  ];
  for (const [gx, gz] of grassSpots) {
    for (let k = 0; k < 4; k++) {
      const blade = solid(new THREE.ConeGeometry(0.06, 0.26 + (k % 2) * 0.10, 5), grassMat, { width: 1.0 });
      blade.position.set(gx + (k - 1.5) * 0.08, 0.12, gz + ((k * 7) % 3 - 1) * 0.07);
      blade.rotation.set((k - 1.5) * 0.14, k * 1.1, (k - 1.5) * 0.18);
      scene.add(blade);
    }
  }

  return {
    sun, rim,
    update(t) {
      for (const b of banners) {
        b.mesh.rotation.y = Math.sin(t * 3.8 + b.seed) * 0.22;
      }
      for (const f of flames) {
        const s = 0.88 + Math.sin(t * 14.0 + f.seed) * 0.16;
        f.mesh.scale.set(1.0, s, 1.0);
      }
    }
  };
}

export function gripBasis(spearDir, knuckleHint) {
  const X = spearDir.clone().normalize();
  const Y = knuckleHint.clone().addScaledVector(X, -knuckleHint.dot(X)).normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
  return { aim: Y, palm: Z };
}
