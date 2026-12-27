// Hero Prop: Traditional Indian Terracotta Clay Pot (Matka / Ghada)
// Pure-Code Three.js toon-shaded lathe mesh with painted shoulder band & crisp ink outline.

import { THREE, solid } from './toon.js';

function makePotTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  // Rich warm terracotta clay gradient (darker base, sun-baked belly, warm rim)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, '#c85e36');
  g.addColorStop(0.28, '#d46b40');
  g.addColorStop(0.62, '#bc542d');
  g.addColorStop(1.00, '#7d341c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle hand-thrown clay horizontal wheel rings
  ctx.strokeStyle = 'rgba(72, 26, 12, 0.16)';
  ctx.lineWidth = 3;
  for (let y = 24; y < 512; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Traditional white chalk decorative band aligned to LatheGeometry shoulder UV band (y ~ 220..305)
  ctx.fillStyle = '#f8ecd2';
  ctx.fillRect(0, 224, 512, 12);
  ctx.fillRect(0, 294, 512, 10);

  // Folk zig-zag motif between the bands
  ctx.strokeStyle = '#f8ecd2';
  ctx.lineWidth = 7;
  ctx.beginPath();
  const teeth = 14;
  const step = 512 / teeth;
  for (let i = 0; i <= teeth; i++) {
    const x = i * step;
    const y = i % 2 === 0 ? 244 : 280;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Accent white dots in zig-zag valleys
  ctx.fillStyle = '#fff9e6';
  for (let i = 0; i < teeth; i++) {
    const x = (i + 0.5) * step;
    const y = i % 2 === 0 ? 268 : 256;
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeClayPot({ scale = 1.0 } = {}) {
  const root = new THREE.Group();
  root.name = 'HeroClayPot';

  // Classic Indian matka profile (y from 0.00 base to 0.38 rim, max radius 0.175 -> 0.35m diameter)
  const pts = [
    new THREE.Vector2(0.000, 0.000),
    new THREE.Vector2(0.085, 0.004),
    new THREE.Vector2(0.135, 0.045),
    new THREE.Vector2(0.172, 0.125),
    new THREE.Vector2(0.176, 0.195),
    new THREE.Vector2(0.152, 0.258),
    new THREE.Vector2(0.098, 0.312),
    new THREE.Vector2(0.088, 0.340),
    new THREE.Vector2(0.112, 0.368),
    new THREE.Vector2(0.104, 0.382),
    new THREE.Vector2(0.080, 0.368),
    new THREE.Vector2(0.072, 0.325),
  ];

  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();

  const tex = makePotTex();
  const mat = new THREE.MeshToonMaterial({
    map: tex,
    color: '#ffffff',
  });

  const body = solid(geo, mat, { width: 1.5, ink: '#241c28' });
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Dark hollow interior cap inside the neck so top-down shots look genuinely hollow
  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(0.074, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#2b140d' })
  );
  hole.position.y = 0.330;
  root.add(hole);

  root.scale.setScalar(scale);
  return root;
}
