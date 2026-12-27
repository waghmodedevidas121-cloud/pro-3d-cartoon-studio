// kit/tfl_props.js — Diegetic "Talking Props" for "If Time Froze Every Time Someone Lied to You"
// High-DPI Canvas-textured 3D cel-shaded props with crisp #1d1530 BackSide ink outlines.
import { THREE, V, toon, flat, ink, solid } from './toon.js';

function makeCanvasTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return { tex, canvas: c, ctx };
}

function addInkedMesh(parent, geo, mat, inkWidth = 0.0045) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  if (inkWidth > 0) ink(m, inkWidth);
  return m;
}

// 1. "WORLD'S MOST HONEST BOSS" Ceramic Mug (compatible with MUG_GRIP_R / MUG_GRIP_L)
export function makeHonestBossMug() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(0, 0, w, h);
    // Gold top & bottom bands
    ctx.fillStyle = '#e5a93c';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(0, h - 34, w, 34);
    // Draw bold readable text on BOTH front and back hemispheres so any camera angle reads clearly
    const drawBadge = (cx) => {
      ctx.save();
      ctx.translate(cx, h * 0.5);
      ctx.fillStyle = '#1b2436';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Arial Black", Impact, sans-serif';
      ctx.fillText("WORLD'S MOST", 0, -86);
      ctx.fillStyle = '#c82333';
      ctx.font = '900 88px "Arial Black", Impact, sans-serif';
      ctx.fillText('HONEST', 0, 4);
      ctx.fillStyle = '#1b2436';
      ctx.font = '900 76px "Arial Black", Impact, sans-serif';
      ctx.fillText('BOSS', 0, 92);
      // Small gold star
      ctx.fillStyle = '#e5a93c';
      ctx.font = '900 44px sans-serif';
      ctx.fillText('★', -185, 4);
      ctx.fillText('★', 185, 4);
      ctx.restore();
    };
    drawBadge(w * 0.25);
    drawBadge(w * 0.75);
  });

  const bodyGeo = new THREE.CylinderGeometry(0.056, 0.050, 0.125, 24, 1, false);
  const bodyMat = new THREE.MeshToonMaterial({ map: tex });
  addInkedMesh(g, bodyGeo, [bodyMat, flat('#f8f6f0'), flat('#f8f6f0')], 0.004);

  // Dark coffee liquid inside
  const coffeeGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.01, 20);
  const coffee = new THREE.Mesh(coffeeGeo, flat('#3a2012'));
  coffee.position.y = 0.055;
  g.add(coffee);

  // Ceramic handle (+X side for MUG_GRIP_R)
  const handleGeo = new THREE.TorusGeometry(0.036, 0.0095, 10, 20, Math.PI * 1.15);
  const handle = new THREE.Mesh(handleGeo, toon('#f3efe6'));
  handle.position.set(0.055, 0.0, 0.0);
  handle.rotation.z = -Math.PI * 0.57;
  handle.castShadow = true;
  g.add(handle);
  ink(handle, 0.0035);

  return g;
}

// 2. "PROMOTION: NEXT QUARTER" Yellow Sticky Note
export function makeStickyNote(line1 = 'PROMOTION:', line2 = 'NEXT QUARTER') {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(512, 512, (ctx, w, h) => {
    // Warm sticky yellow gradient
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#ffe866');
    grd.addColorStop(1, '#f7cf38');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    // Subtle adhesive top strip
    ctx.fillStyle = 'rgba(180, 130, 10, 0.18)';
    ctx.fillRect(0, 0, w, 62);
    // Marker border
    ctx.strokeStyle = '#241c28';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    // Handwritten bold text
    ctx.fillStyle = '#1b1b28';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 58px "Arial Black", sans-serif';
    ctx.fillText(line1, w * 0.5, h * 0.36);
    ctx.fillStyle = '#c82333';
    ctx.font = '900 52px "Arial Black", sans-serif';
    ctx.fillText(line2, w * 0.5, h * 0.58);
    // Underlined smirk scribble
    ctx.strokeStyle = '#c82333';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(64, h * 0.70);
    ctx.lineTo(w - 64, h * 0.68);
    ctx.stroke();
    ctx.fillStyle = '#2a2a38';
    ctx.font = '700 34px sans-serif';
    ctx.fillText('(Promise!)', w * 0.5, h * 0.82);
  });

  const geo = new THREE.BoxGeometry(0.18, 0.18, 0.006);
  const sideMat = flat('#e5bd30');
  const faceMat = new THREE.MeshBasicMaterial({ map: tex });
  const mats = [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat];
  addInkedMesh(g, geo, mats, 0.004);
  return g;
}

// 3. Red "CONFIDENTIAL — LEO" Folder + Inner "FIRED — EFFECTIVE TODAY" Stamped Sheet
export function makeRedFolder({ open = true } = {}) {
  const g = new THREE.Group();

  // Cover texture: CONFIDENTIAL - LEO
  const { tex: coverTex } = makeCanvasTex(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#c62834';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7e121b';
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    // White label box
    ctx.fillStyle = '#fdfbf5';
    ctx.fillRect(46, 150, w - 92, 230);
    ctx.strokeStyle = '#1f1924';
    ctx.lineWidth = 8;
    ctx.strokeRect(46, 150, w - 92, 230);
    ctx.fillStyle = '#c62834';
    ctx.textAlign = 'center';
    ctx.font = '900 46px "Arial Black", sans-serif';
    ctx.fillText('CONFIDENTIAL', w * 0.5, 230);
    ctx.fillStyle = '#1b1d2a';
    ctx.font = '900 84px "Arial Black", sans-serif';
    ctx.fillText('LEO', w * 0.5, 332);
    // Top secret red bar
    ctx.fillStyle = '#1b1d2a';
    ctx.fillRect(80, 440, w - 160, 56);
    ctx.fillStyle = '#ffdf4d';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('EYES ONLY', w * 0.5, 480);
  });

  // Inner document texture: FIRED - EFFECTIVE TODAY
  const { tex: docTex } = makeCanvasTex(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#faf7ef';
    ctx.fillRect(0, 0, w, h);
    // Header
    ctx.fillStyle = '#1e2433';
    ctx.fillRect(0, 0, w, 84);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('HR TERMINATION NOTICE', w * 0.5, 54);
    // Fake typed lines
    ctx.fillStyle = '#333b4d';
    ctx.textAlign = 'left';
    ctx.font = '700 28px sans-serif';
    ctx.fillText('EMPLOYEE: LEO', 44, 148);
    ctx.fillText('DEPARTMENT: FLOOR 20', 44, 194);
    ctx.fillStyle = '#9aa3b5';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(44, 240 + i * 32, w - 88 - (i % 2) * 70, 12);
    }
    // Giant tilted red FIRED stamp
    ctx.save();
    ctx.translate(w * 0.5, h * 0.65);
    ctx.rotate(-0.16);
    ctx.strokeStyle = '#d41c2c';
    ctx.lineWidth = 14;
    ctx.strokeRect(-205, -96, 410, 192);
    ctx.fillStyle = '#d41c2c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 104px "Arial Black", Impact, sans-serif';
    ctx.fillText('FIRED', 0, -24);
    ctx.font = '900 36px "Arial Black", sans-serif';
    ctx.fillText('EFFECTIVE TODAY', 0, 56);
    ctx.restore();
  });

  const redMat = toon('#b8222e');
  const coverMat = new THREE.MeshBasicMaterial({ map: coverTex });
  const docMat = new THREE.MeshBasicMaterial({ map: docTex });

  // Back folder leaf (flat on desk)
  const backGeo = new THREE.BoxGeometry(0.32, 0.012, 0.40);
  addInkedMesh(g, backGeo, redMat, 0.004);

  // Inner FIRED document resting on back leaf
  const sheetGeo = new THREE.BoxGeometry(0.29, 0.008, 0.37);
  const sheetMats = [flat('#ddd8cc'), flat('#ddd8cc'), docMat, flat('#faf7ef'), flat('#ddd8cc'), flat('#ddd8cc')];
  const sheet = addInkedMesh(g, sheetGeo, sheetMats, 0.003);
  sheet.position.y = 0.011;

  // Front cover leaf (either flipped open beside it or closed on top)
  const frontGeo = new THREE.BoxGeometry(0.32, 0.010, 0.40);
  const frontMats = [redMat, redMat, coverMat, redMat, redMat, redMat];
  const front = addInkedMesh(g, frontGeo, frontMats, 0.004);
  if (open) {
    // Open like a book: cover visible on left, FIRED sheet visible on right!
    front.position.set(-0.33, 0.008, 0.0);
    front.rotation.z = 0.04;
  } else {
    front.position.set(0.0, 0.022, 0.0);
  }

  return g;
}

// 4. Wall Digital Clock ("09:04:12") with Live Frozen/Warm Mode
export function makeDigitalClock(initialTime = '09:04:12', frozen = false) {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function draw(timeStr, isFrozen) {
    ctx.fillStyle = isFrozen ? '#091a2c' : '#12151f';
    ctx.fillRect(0, 0, c.width, c.height);
    // Subtle LED scanlines
    ctx.strokeStyle = isFrozen ? 'rgba(90, 225, 255, 0.12)' : 'rgba(255, 95, 75, 0.08)';
    ctx.lineWidth = 3;
    for (let y = 12; y < c.height; y += 16) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke();
    }
    // Outer bezel accent
    ctx.strokeStyle = isFrozen ? '#56e8ff' : '#ff5544';
    ctx.lineWidth = 12;
    ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
    // Main digits
    ctx.fillStyle = isFrozen ? '#6cf2ff' : '#ff4d3d';
    ctx.shadowColor = isFrozen ? '#00d8ff' : '#ff2a1a';
    ctx.shadowBlur = 24;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 176px "Courier New", monospace';
    ctx.fillText(timeStr, c.width * 0.5, c.height * 0.46);
    ctx.shadowBlur = 0;
    // Status pill at bottom
    ctx.fillStyle = isFrozen ? '#6cf2ff' : '#8ea0bc';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText(isFrozen ? '❄ TIME FROZEN — 10.0s' : 'FLOOR 20 • LIVE TIME', c.width * 0.5, c.height * 0.84);
    tex.needsUpdate = true;
  }
  draw(initialTime, frozen);

  const frameGeo = new THREE.BoxGeometry(0.96, 0.38, 0.08);
  const frameMat = toon('#1f2533');
  const screenMat = new THREE.MeshBasicMaterial({ map: tex });
  const mats = [frameMat, frameMat, frameMat, frameMat, screenMat, frameMat];
  addInkedMesh(g, frameGeo, mats, 0.008);

  g.userData.setTime = draw;
  return g;
}

// 5. Lobby Guard Placard ("GUARD SHIFT: ZERO INCIDENTS")
export function makeLobbyPlacard() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(768, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1b273c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e5b94c';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#e5b94c';
    ctx.textAlign = 'center';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText('GUARD SHIFT:', w * 0.5, 96);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px "Arial Black", sans-serif';
    ctx.fillText('ZERO INCIDENTS', w * 0.5, 182);
  });
  // Angled brass-and-navy desk wedge
  const geo = new THREE.BoxGeometry(0.46, 0.15, 0.08);
  const brass = toon('#d9ac43');
  const face = new THREE.MeshBasicMaterial({ map: tex });
  const m = addInkedMesh(g, geo, [brass, brass, brass, brass, face, brass], 0.004);
  m.rotation.x = -0.22;
  return g;
}

// 6. Office Paper Shredder ("SHREDDER")
export function makeShredder() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2b3242';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1b202b';
    ctx.fillRect(36, 40, w - 72, 110);
    ctx.fillStyle = '#ffdf4d';
    ctx.textAlign = 'center';
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.fillText('SHREDDER', w * 0.5, 114);
    // Green power LED
    ctx.fillStyle = '#3ef27a';
    ctx.beginPath(); ctx.arc(w * 0.5, 220, 22, 0, Math.PI * 2); ctx.fill();
    // Shredded paper window
    ctx.fillStyle = '#181c26';
    ctx.fillRect(88, 280, w - 176, 175);
    ctx.fillStyle = '#f2eee4';
    for (let x = 104; x < w - 110; x += 26) {
      ctx.fillRect(x, 300, 14, 140);
    }
  });
  const bodyGeo = new THREE.BoxGeometry(0.42, 0.58, 0.36);
  const darkMat = toon('#2b3242');
  const frontMat = new THREE.MeshBasicMaterial({ map: tex });
  const body = addInkedMesh(g, bodyGeo, [darkMat, darkMat, darkMat, darkMat, frontMat, darkMat], 0.006);
  body.position.y = 0.29;

  // Top feed slot
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.04), flat('#0d1017'));
  slot.position.set(0, 0.585, 0);
  g.add(slot);
  return g;
}

// 7. Sam's Half-Sandwich on Napkin (Planted Morning Trust Prop)
export function makeSandwich() {
  const g = new THREE.Group();
  // White napkin base
  const napkin = addInkedMesh(g, new THREE.BoxGeometry(0.14, 0.008, 0.14), toon('#faf8f2'), 0.003);
  napkin.position.y = 0.004;
  // Triangular sandwich layers
  const bread1 = addInkedMesh(g, new THREE.CylinderGeometry(0.062, 0.062, 0.014, 3), toon('#e2b16e'), 0.003);
  bread1.position.y = 0.016;
  const lettuce = addInkedMesh(g, new THREE.CylinderGeometry(0.065, 0.065, 0.010, 3), toon('#4cb848'), 0.002);
  lettuce.position.y = 0.028;
  const tomato = addInkedMesh(g, new THREE.CylinderGeometry(0.058, 0.058, 0.008, 3), toon('#e03e36'), 0.002);
  tomato.position.y = 0.036;
  const bread2 = addInkedMesh(g, new THREE.CylinderGeometry(0.062, 0.062, 0.014, 3), toon('#e2b16e'), 0.003);
  bread2.position.y = 0.047;
  return g;
}
