// Reusable Grand Chess Championship Stage & 4 Interlocking Hero Props for "The Blind Checkmate"
// Pure stylized toon + BackSide ink outlines matching kit/character.js & kit/toon.js.
import { THREE, V, toon, flat, solid, blob, tube, ink, mix, INK } from './toon.js';

function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeChessPiece(kind, colorHex) {
  const mat = toon(colorHex);
  const g = new THREE.Group();
  let pts;
  if (kind === 'K') {
    pts = [
      [0.0, 0.0], [0.022, 0.0], [0.022, 0.008], [0.015, 0.016],
      [0.011, 0.048], [0.017, 0.060], [0.012, 0.068], [0.018, 0.084], [0.004, 0.088], [0.0, 0.088],
    ];
  } else if (kind === 'Q') {
    pts = [
      [0.0, 0.0], [0.021, 0.0], [0.021, 0.008], [0.014, 0.015],
      [0.010, 0.044], [0.016, 0.056], [0.011, 0.064], [0.017, 0.076], [0.006, 0.080], [0.0, 0.080],
    ];
  } else if (kind === 'R') {
    pts = [
      [0.0, 0.0], [0.019, 0.0], [0.019, 0.008], [0.013, 0.015],
      [0.011, 0.044], [0.016, 0.048], [0.016, 0.060], [0.0, 0.060],
    ];
  } else if (kind === 'B') {
    pts = [
      [0.0, 0.0], [0.018, 0.0], [0.018, 0.007], [0.012, 0.014],
      [0.009, 0.042], [0.015, 0.052], [0.011, 0.066], [0.004, 0.070], [0.0, 0.070],
    ];
  } else if (kind === 'N') {
    pts = [
      [0.0, 0.0], [0.018, 0.0], [0.018, 0.007], [0.013, 0.015],
      [0.012, 0.036], [0.016, 0.046], [0.010, 0.062], [0.0, 0.062],
    ];
  } else {
    pts = [
      [0.0, 0.0], [0.016, 0.0], [0.016, 0.006], [0.010, 0.012],
      [0.008, 0.032], [0.013, 0.040], [0.010, 0.048], [0.0, 0.050],
    ];
  }
  const v2 = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const body = solid(new THREE.LatheGeometry(v2, 16), mat, { width: 1.5 });
  g.add(body);

  if (kind === 'K') {
    const vBar = solid(new THREE.BoxGeometry(0.006, 0.020, 0.006), mat, { width: 1.1 });
    vBar.position.y = 0.096;
    const hBar = solid(new THREE.BoxGeometry(0.016, 0.005, 0.006), mat, { width: 1.1 });
    hBar.position.y = 0.099;
    g.add(vBar, hBar);
  } else if (kind === 'Q') {
    const finial = solid(blob(0.007, 0.007, 0.007), mat, { width: 1.1 });
    finial.position.y = 0.085;
    g.add(finial);
  } else if (kind === 'N') {
    const snout = solid(new THREE.BoxGeometry(0.014, 0.018, 0.024), mat, { width: 1.2 });
    snout.position.set(0, 0.050, 0.009);
    snout.rotation.x = 0.35;
    g.add(snout);
  }
  return g;
}

export function makeCrackedGlasses() {
  const g = new THREE.Group();
  const frameMat = toon('#191a22');
  const lensTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8ecff';
    ctx.fillRect(0, 0, w, h);
    // Bold cartoon spiderweb shatter lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    const cx = w * 0.48, cy = h * 0.52;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
      ctx.stroke();
    }
    ctx.strokeStyle = '#1d1530';
    ctx.lineWidth = 4;
    for (const r of [34, 68, 102]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  const crackedMat = new THREE.MeshBasicMaterial({ map: lensTex, transparent: true, opacity: 0.92 });
  const clearMat = new THREE.MeshBasicMaterial({ color: '#b8e4ff', transparent: true, opacity: 0.65 });

  // Left half (snapped slightly askew at bridge!)
  const leftHalf = new THREE.Group();
  const rimL = solid(new THREE.BoxGeometry(0.092, 0.064, 0.014), frameMat, { width: 1.8 });
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.046, 0.016), crackedMat);
  const armL = solid(new THREE.BoxGeometry(0.012, 0.012, 0.145), frameMat, { width: 1.4 });
  armL.position.set(-0.044, 0.010, -0.070);
  leftHalf.add(rimL, lensL, armL);
  leftHalf.position.set(-0.056, 0, 0);
  leftHalf.rotation.set(0.08, 0.14, -0.16);

  // Right half
  const rightHalf = new THREE.Group();
  const rimR = solid(new THREE.BoxGeometry(0.092, 0.064, 0.014), frameMat, { width: 1.8 });
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.046, 0.016), clearMat);
  const armR = solid(new THREE.BoxGeometry(0.012, 0.012, 0.145), frameMat, { width: 1.4 });
  armR.position.set(0.044, 0.010, -0.070);
  rightHalf.add(rimR, lensR, armR);
  rightHalf.position.set(0.058, -0.004, 0.006);
  rightHalf.rotation.set(-0.06, -0.16, 0.14);

  g.add(leftHalf, rightHalf);
  return g;
}

export function makeShrimpFork() {
  // 2.2x hero-scale neon crimson plastic cocktail shrimp fork (instant focal pop!)
  const g = new THREE.Group();
  const redMat = toon('#ff233d');
  const stem = solid(new THREE.BoxGeometry(0.012, 0.135, 0.008), redMat, { width: 1.8 });
  stem.position.y = 0.068;
  const hilt = solid(blob(0.016, 0.022, 0.008, 2.5), redMat, { width: 1.5 });
  hilt.position.y = 0.016;
  const shoulder = solid(new THREE.BoxGeometry(0.038, 0.014, 0.009), redMat, { width: 1.5 });
  shoulder.position.y = 0.138;
  for (const px of [-0.014, 0.0, 0.014]) {
    const tine = solid(new THREE.BoxGeometry(0.006, 0.052, 0.006), redMat, { width: 1.3 });
    tine.position.set(px, 0.168, 0);
    g.add(tine);
  }
  g.add(stem, hilt, shoulder);
  return g;
}

export function makeChessClock(timeL = '00:59', timeR = '00:59') {
  const g = new THREE.Group();
  const body = solid(new THREE.BoxGeometry(0.21, 0.095, 0.085), toon('#262936'), { width: 2.2 });
  body.position.y = 0.048;
  g.add(body);

  const screenTex = makeCanvasTexture(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#0d0f16';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#40485e';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ff2a3c';
    ctx.font = 'bold 76px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${timeL}  ${timeR}`, w / 2, h / 2 + 4);
  });
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.185, 0.066),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  face.position.set(0, 0.050, 0.044);
  g.add(face);

  for (const bx of [-0.055, 0.055]) {
    const btn = solid(new THREE.BoxGeometry(0.052, 0.018, 0.036), toon(bx < 0 ? '#e6424c' : '#d8dde8'), { width: 1.5 });
    btn.position.set(bx, 0.102, 0);
    g.add(btn);
  }
  return g;
}

export function makeSaltShaker() {
  // 1.8x hero-scale silver & glass diner salt shaker
  const g = new THREE.Group();
  const glassPts = [
    [0.0, 0.0], [0.030, 0.0], [0.032, 0.012], [0.028, 0.075], [0.020, 0.088], [0.0, 0.088],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = solid(new THREE.LatheGeometry(glassPts, 8), toon('#edf4fa'), { width: 1.9 });
  const capPts = [
    [0.022, 0.086], [0.024, 0.098], [0.020, 0.112], [0.008, 0.118], [0.0, 0.118],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const cap = solid(new THREE.LatheGeometry(capPts, 16), toon('#c6cedb'), { width: 1.8 });
  g.add(body, cap);
  return g;
}

export function makeCateringClipboard() {
  const g = new THREE.Group();
  const board = solid(new THREE.BoxGeometry(0.24, 0.32, 0.014), toon('#8b5a34'), { width: 1.8 });
  const paperTex = makeCanvasTexture(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b91c2e';
    ctx.fillRect(0, 0, w, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIP BANQUET', w / 2, 52);
    ctx.fillStyle = '#1e2230';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('400 JUMBO', w / 2, 165);
    ctx.fillText('PRAWNS', w / 2, 212);
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = '#b91c2e';
    ctx.fillText('BUFFET: 3:00 PM', w / 2, 290);
    ctx.strokeStyle = '#9aa3b2';
    ctx.lineWidth = 4;
    for (let y = 345; y < 465; y += 34) {
      ctx.beginPath();
      ctx.moveTo(42, y);
      ctx.lineTo(w - 42, y);
      ctx.stroke();
    }
  });
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.20, 0.27),
    new THREE.MeshBasicMaterial({ map: paperTex })
  );
  paper.position.set(0, -0.008, 0.009);
  const clip = solid(new THREE.BoxGeometry(0.085, 0.028, 0.022), toon('#c7ced8'), { width: 1.4 });
  clip.position.set(0, 0.145, 0.008);
  g.add(board, paper, clip);
  return g;
}

export function makeArbiterBadge() {
  const tex = makeCanvasTexture(256, 112, (ctx, w, h) => {
    ctx.fillStyle = '#f6d24a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d1530';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    // Deliberately upside down text!
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(Math.PI);
    ctx.fillStyle = '#1d1530';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARBITER', 0, 2);
    ctx.restore();
  });
  const g = new THREE.Group();
  const plate = solid(new THREE.BoxGeometry(0.115, 0.052, 0.008), toon('#f6d24a'), { width: 1.4 });
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.110, 0.048),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  face.position.z = 0.005;
  g.add(plate, face);
  return g;
}

function makeChair(seatColor = '#7d2030') {
  const g = new THREE.Group();
  const wood = toon('#4a2b1c');
  const leather = toon(seatColor);
  const seat = solid(new THREE.BoxGeometry(0.46, 0.07, 0.46), leather, { width: 2.0 });
  seat.position.y = 0.45;
  const back = solid(new THREE.BoxGeometry(0.44, 0.56, 0.07), leather, { width: 2.0 });
  back.position.set(0, 0.76, -0.20);
  const frameBack = solid(new THREE.BoxGeometry(0.48, 0.60, 0.04), wood, { width: 1.8 });
  frameBack.position.set(0, 0.76, -0.22);
  g.add(seat, back, frameBack);
  for (const lx of [-0.19, 0.19]) {
    for (const lz of [-0.19, 0.19]) {
      const leg = solid(new THREE.BoxGeometry(0.048, 0.44, 0.048), wood, { width: 1.6 });
      leg.position.set(lx, 0.22, lz);
      g.add(leg);
    }
  }
  return g;
}

function makePottedFicus() {
  const g = new THREE.Group();
  const potPts = [
    [0.0, 0.0], [0.16, 0.0], [0.22, 0.36], [0.24, 0.40], [0.20, 0.40], [0.0, 0.36],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const pot = solid(new THREE.LatheGeometry(potPts, 16), toon('#b85d38'), { width: 2.2 });
  const rim = solid(new THREE.BoxGeometry(0.46, 0.05, 0.46), toon('#d4a046'), { width: 1.6 });
  rim.position.y = 0.38;
  g.add(pot);

  const trunkPts = [V(0, 0.34, 0), V(0.03, 0.72, 0.02), V(-0.02, 1.08, -0.02), V(0.01, 1.32, 0.01)];
  g.add(tube(trunkPts, u => mix(0.045, 0.018, u), toon('#5c3c24'), { width: 1.8 }));

  // Layered broad stylized ficus leaves (handshake target leaf extends cleanly toward +X!)
  const leafDark = toon('#266e3b');
  const leafBright = toon('#38944f');
  const leafConfigs = [
    [0.0, 1.44, 0.0, 0.26, 0.22, 0.26, 0, 0, 0, leafBright],
    [-0.18, 1.24, 0.12, 0.22, 0.18, 0.22, 0.2, 0.4, 0.2, leafDark],
    [0.20, 1.26, -0.10, 0.22, 0.18, 0.22, -0.1, -0.3, -0.2, leafDark],
    [-0.16, 1.06, -0.14, 0.20, 0.16, 0.20, 0.1, 0.2, 0.3, leafBright],
    [0.14, 1.10, 0.18, 0.20, 0.16, 0.20, -0.2, 0.1, -0.2, leafBright],
    // Extended handshake leaf facing right (+X) at Arthur's hand height!
    [0.34, 1.12, 0.06, 0.19, 0.045, 0.11, 0.0, 0.15, -0.12, leafBright],
  ];
  for (const [x, y, z, rx, ry, rz, ax, ay, az, mat] of leafConfigs) {
    const lf = solid(blob(rx, ry, rz, 2.2), mat, { width: 1.8 });
    lf.position.set(x, y, z);
    lf.rotation.set(ax, ay, az);
    g.add(lf);
  }
  return g;
}

export function buildChessStage(scene) {
  // 1. Hide default sci-fi arena meshes from makePlace('arena') while keeping sky dome & lights clean
  for (const child of [...scene.children]) {
    if (child.isMesh && child.renderOrder !== -10) {
      child.visible = false;
    }
    if (child.isDirectionalLight) {
      // Warm 3800K championship spotlight key
      child.color.set('#ffebd0');
      child.intensity = 3.2;
      child.position.set(-1.6, 5.8, 3.8);
      child.shadow.mapSize.set(2048, 2048);
    }
    if (child.isAmbientLight) {
      // Cool 6200K auditorium fill for crisp silhouette separation
      child.color.set('#5a6d9c');
      child.intensity = 1.65;
    }
  }

  // Add subtle cool rim light from upstage so dark hair & Viktor's charcoal suit separate cleanly from curtains
  const rim = new THREE.DirectionalLight('#7ea8ff', 1.45);
  rim.position.set(1.8, 3.6, -3.5);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  // 2. Grand Championship Walnut Stage Deck with subtle plank texture & brass edge trim
  const deckTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#33221a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3a271e' : '#2d1d16';
      ctx.fillRect(0, i * 32, w, 30);
      ctx.fillStyle = '#1f130e';
      ctx.fillRect(0, i * 32 + 30, w, 2);
    }
  });
  deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping;
  deckTex.repeat.set(4, 4);
  const deckMat = toon('#ffffff', { map: deckTex });
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.20, 7.2), deckMat);
  stageDeck.position.set(0, -0.10, -0.4);
  stageDeck.receiveShadow = true;
  root.add(stageDeck);

  // Brass carpet inlay circle directly beneath the Championship Table
  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 48).rotateX(-Math.PI / 2),
    toon('#5c1d2a')
  );
  rug.position.y = 0.004;
  rug.receiveShadow = true;
  root.add(rug);
  const rugTrim = new THREE.Mesh(
    new THREE.RingGeometry(2.24, 2.34, 48).rotateX(-Math.PI / 2),
    toon('#d4a644')
  );
  rugTrim.position.y = 0.006;
  root.add(rugTrim);

  // 3. Deep Navy Velvet Backdrop Curtains (fluted vertical folds — zero bare flat wall!)
  const curtainDark = toon('#141c33');
  const curtainMid = toon('#1c2747');
  const foldCount = 15;
  for (let i = 0; i < foldCount; i++) {
    const fx = -4.2 + (i / (foldCount - 1)) * 8.4;
    const fold = solid(
      new THREE.BoxGeometry(0.62, 5.2, 0.34),
      i % 2 === 0 ? curtainDark : curtainMid,
      { width: 0, shadow: false }
    );
    fold.position.set(fx, 2.5, -3.15 + (i % 2 === 0 ? 0.0 : -0.12));
    root.add(fold);
  }
  // Subtle gold championship header valence high upstage
  const valence = solid(new THREE.BoxGeometry(8.8, 0.24, 0.45), toon('#c8993a'), { width: 2.0, shadow: false });
  valence.position.set(0, 4.35, -2.95);
  root.add(valence);

  // Soft overhead volumetric spotlight cone (warm 3800K)
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(2.35, 5.6, 32, 1, true),
    flat('#ffe2a8', { side: THREE.DoubleSide, transparent: true, opacity: 0.065, depthWrite: false })
  );
  cone.position.set(0, 2.8, 0);
  root.add(cone);

  // 4. Mahogany Chess Table at [0, 0, 0], top y = 0.78m (1.20m x 0.85m)
  const tableWood = toon('#562b1c');
  const tableTrim = toon('#d1a040');
  const tableTop = solid(new THREE.BoxGeometry(1.20, 0.065, 0.85), tableWood, { width: 2.2 });
  tableTop.position.set(0, 0.748, 0);
  const apron = solid(new THREE.BoxGeometry(1.06, 0.085, 0.72), toon('#3e1e13'), { width: 1.8 });
  apron.position.set(0, 0.675, 0);
  const trimBand = solid(new THREE.BoxGeometry(1.22, 0.018, 0.87), tableTrim, { width: 1.2 });
  trimBand.position.set(0, 0.752, 0);
  root.add(tableTop, apron, trimBand);

  for (const lx of [-0.50, 0.50]) {
    for (const lz of [-0.33, 0.33]) {
      const leg = solid(new THREE.BoxGeometry(0.068, 0.71, 0.068), tableWood, { width: 1.8 });
      leg.position.set(lx, 0.355, lz);
      root.add(leg);
    }
  }

  // 5. High-Contrast 8x8 Chessboard at [0, 0.80, 0] (0.54m x 0.54m)
  const boardBase = solid(new THREE.BoxGeometry(0.58, 0.022, 0.58), toon('#361b12'), { width: 1.8 });
  boardBase.position.set(0, 0.791, 0);
  root.add(boardBase);

  const boardTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    const sq = w / 8;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f4ead2' : '#2a242c';
        ctx.fillRect(c * sq, r * sq, sq, sq);
      }
    }
  });
  const boardSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.52).rotateX(-Math.PI / 2),
    toon('#ffffff', { map: boardTex })
  );
  boardSurface.position.set(0, 0.804, 0);
  boardSurface.receiveShadow = true;
  root.add(boardSurface);

  // Populate 32 stylized lathe chess pieces (Arthur = Black on -X side, Viktor = White on +X side)
  const piecesGroup = new THREE.Group();
  const sqSize = 0.52 / 8;
  const backRank = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  const sqPos = (colX, rowZ) => [
    -0.26 + (colX + 0.5) * sqSize,
    0.804,
    -0.26 + (rowZ + 0.5) * sqSize,
  ];
  const pieceMap = {};
  for (let r = 0; r < 8; r++) {
    // Arthur's Black pieces (columns 0 & 1 on Left -X)
    const bBack = makeChessPiece(backRank[r], '#2c2f3e');
    bBack.position.set(...sqPos(0, r));
    bBack.rotation.y = Math.PI / 2;
    piecesGroup.add(bBack);
    pieceMap[`B_${backRank[r]}_${r}`] = bBack;

    const bPawn = makeChessPiece('P', '#2c2f3e');
    bPawn.position.set(...sqPos(1, r));
    piecesGroup.add(bPawn);
    pieceMap[`BP_${r}`] = bPawn;

    // Viktor's White pieces (columns 7 & 6 on Right +X)
    const wBack = makeChessPiece(backRank[r], '#f6eedc');
    wBack.position.set(...sqPos(7, r));
    wBack.rotation.y = -Math.PI / 2;
    piecesGroup.add(wBack);
    pieceMap[`W_${backRank[r]}_${r}`] = wBack;

    const wPawn = makeChessPiece('P', '#f6eedc');
    wPawn.position.set(...sqPos(6, r));
    piecesGroup.add(wPawn);
    pieceMap[`WP_${r}`] = wPawn;
  }
  root.add(piecesGroup);

  // 6. Two Upholstered Chairs (Arthur Left, Viktor Right)
  const chairL = makeChair('#7d2030');
  chairL.position.set(-0.95, 0.0, 0.0);
  chairL.rotation.y = Math.PI / 2;
  const chairR = makeChair('#7d2030');
  chairR.position.set(0.95, 0.0, 0.0);
  chairR.rotation.y = -Math.PI / 2;
  root.add(chairL, chairR);

  // 7. Potted Ficus Plant at [-2.10, 0.0, -1.10]
  const ficus = makePottedFicus();
  ficus.position.set(-2.18, 0.0, -0.45);
  root.add(ficus);

  // 8. All 4 Exaggerated Hero Props
  const crackedGlasses = makeCrackedGlasses();
  crackedGlasses.position.set(-0.34, 0.835, 0.10);
  crackedGlasses.rotation.set(-0.48, 0.28, 0.06);
  root.add(crackedGlasses);

  const shrimpFork = makeShrimpFork();
  // Stage 0 display position: planted upright on d8-area so Close-Up Cut 4 inspects all 4 props clearly
  shrimpFork.position.set(-0.08, 0.804, -0.08);
  root.add(shrimpFork);

  const chessClock = makeChessClock('00:59', '00:59');
  chessClock.position.set(0.32, 0.782, 0.30);
  chessClock.rotation.y = -0.18;
  root.add(chessClock);

  const saltShaker = makeSaltShaker();
  saltShaker.position.set(-0.44, 0.782, 0.26);
  root.add(saltShaker);

  return {
    root,
    piecesGroup,
    pieceMap,
    ficus,
    props: {
      crackedGlasses,
      shrimpFork,
      chessClock,
      saltShaker,
      makeCateringClipboard,
      makeArbiterBadge,
      makeShrimpFork,
    },
  };
}
