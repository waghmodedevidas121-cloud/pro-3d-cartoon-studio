// kit/fsq_props.js — Oversized Readable Diegetic "Talking Props" for "1-Meter Frozen Square"
// Every prop uses bold CanvasTexture typography (readable on mobile) + #1d1530 toon ink outlines.
import { THREE, toon, flat, solid, ink, INK } from './toon.js';

function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 1. 1m x 1m Bolted Rusty Brass Time-Freeze Square + Animated Icy-Cyan Shimmer
export function makeBrassSquare() {
  const grp = new THREE.Group();
  const brassMat = toon('#b67d38');
  const boltMat = toon('#5b4636');
  const darkBase = toon('#332b26');

  // Concrete / recessed ground pad
  const pad = solid(new THREE.BoxGeometry(1.16, 0.04, 1.16), darkBase, { width: 2.0, shadow: false });
  pad.position.y = 0.02;
  grp.add(pad);

  // 4 thick bolted brass rim bars (outer 1.08m, inner 0.92m)
  const barLen = 1.08, barW = 0.08, barH = 0.065;
  const bars = [
    [0, barH * 0.5 + 0.01, -0.50, barLen, barH, barW],
    [0, barH * 0.5 + 0.01,  0.50, barLen, barH, barW],
    [-0.50, barH * 0.5 + 0.01, 0, barW, barH, barLen - barW * 2],
    [ 0.50, barH * 0.5 + 0.01, 0, barW, barH, barLen - barW * 2],
  ];
  for (const [x, y, z, sx, sy, sz] of bars) {
    const m = solid(new THREE.BoxGeometry(sx, sy, sz), brassMat, { width: 2.2 });
    m.position.set(x, y, z);
    grp.add(m);
  }

  // 4 corner hex bolts
  for (const sx of [-0.50, 0.50]) {
    for (const sz of [-0.50, 0.50]) {
      const bolt = solid(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 6), boltMat, { width: 1.5 });
      bolt.position.set(sx, 0.085, sz);
      grp.add(bolt);
    }
  }

  // Front brass plaque: "STAY OUTSIDE · 1.0M"
  const plaqueTex = makeCanvasTex(512, 96, (g, w, h) => {
    g.fillStyle = '#9e6a2a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3b240d'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#241406'; g.font = '900 44px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('STAY OUTSIDE · 1.0M', w / 2, h / 2 + 2);
  });
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.115),
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  plaque.rotation.x = -Math.PI * 0.5;
  plaque.position.set(0, 0.078, 0.50);
  grp.add(plaque);

  // Subtle icy-cyan Time-Freeze shimmer plane inside the square
  const shimmerMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.45 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      void main() {
        vec2 c = abs(vUv - 0.5) * 2.0;
        float edge = smoothstep(0.62, 1.0, max(c.x, c.y));
        float wave = 0.5 + 0.5 * sin((vUv.x + vUv.y) * 14.0 - uTime * 3.5);
        float alpha = (0.14 + 0.48 * edge + 0.16 * wave) * uIntensity;
        vec3 col = mix(vec3(0.32, 0.88, 1.0), vec3(0.85, 0.98, 1.0), edge);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const shimmer = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), shimmerMat);
  shimmer.rotation.x = -Math.PI * 0.5;
  shimmer.position.y = 0.048;
  grp.add(shimmer);

  // Optional vertical invisible-glass barrier flash (activated when Leo slams hand!)
  const wallMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uFlash: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uFlash;
      void main(){
        if (uFlash <= 0.01) discard;
        float d = length(vUv - vec2(0.5, 0.45));
        float ring = smoothstep(0.36, 0.30, d) * smoothstep(0.18, 0.28, d);
        float edge = smoothstep(0.75, 1.0, max(abs(vUv.x-0.5)*2.0, abs(vUv.y-0.5)*2.0));
        float a = clamp((ring * 0.95 + edge * 0.55 + 0.18) * uFlash, 0.0, 0.92);
        gl_FragColor = vec4(vec3(0.42, 0.94, 1.0), a);
      }
    `,
  });
  const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.85, 0.94), wallMat);
  barrier.position.y = 0.46;
  barrier.visible = false;
  grp.add(barrier);

  grp.userData.update = (t, { intensity = 0.48, barrierFlash = 0 } = {}) => {
    shimmerMat.uniforms.uTime.value = t;
    shimmerMat.uniforms.uIntensity.value = intensity;
    wallMat.uniforms.uFlash.value = barrierFlash;
    barrier.visible = barrierFlash > 0.01;
  };
  return grp;
}

// 2. Open "EST. 1994" Pizza Box + Steaming Half-Eaten Pepperoni Slice
export function makePizza1994({ includeBox = true } = {}) {
  const grp = new THREE.Group();

  if (includeBox) {
    const base = solid(new THREE.BoxGeometry(0.42, 0.045, 0.42), toon('#d8b88a'), { width: 2.0 });
    base.position.y = 0.022;
    grp.add(base);

    // Open tilted lid with giant TOI-style red-boxed "EST. 1994" stamp!
    const lidTex = makeCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#e0c294'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#9c7848'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = '#5a3a1e'; g.font = '900 44px "Trebuchet MS", Arial, sans-serif';
      g.textAlign = 'center';
      g.fillText("TONY'S HOT PIZZA", w / 2, 115);
      // Giant red-boxed TOI stamp
      g.save();
      g.translate(w / 2, 295);
      g.rotate(-0.08);
      g.fillStyle = '#fff4e6';
      g.fillRect(-195, -82, 390, 164);
      g.strokeStyle = '#d62424';
      g.lineWidth = 14;
      g.strokeRect(-195, -82, 390, 164);
      g.fillStyle = '#d62424';
      g.font = '900 76px "Trebuchet MS", Arial, sans-serif';
      g.fillText('EST. 1994', 0, 26);
      g.restore();
    });
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.045, -0.21);
    lidPivot.rotation.x = -1.18;
    const lidMesh = solid(new THREE.BoxGeometry(0.42, 0.02, 0.42), toon('#e0c294'), { width: 1.8 });
    lidMesh.position.set(0, 0, 0.21);
    const stampFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.40, 0.40),
      new THREE.MeshBasicMaterial({ map: lidTex })
    );
    stampFace.rotation.x = Math.PI * 0.5;
    stampFace.position.set(0, -0.012, 0.21);
    lidPivot.add(lidMesh, stampFace);
    grp.add(lidPivot);
  }

  // Chunky triangular pepperoni pizza slice
  const sliceGrp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.14);
  shape.lineTo(-0.11, -0.10);
  shape.lineTo(0.11, -0.10);
  shape.closePath();
  const sliceGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  sliceGeo.rotateX(Math.PI * 0.5);
  const cheese = solid(sliceGeo, toon('#ffbe32'), { width: 1.8 });
  cheese.position.y = 0.068;
  sliceGrp.add(cheese);

  // Golden crust along back edge
  const crust = solid(new THREE.CylinderGeometry(0.019, 0.019, 0.23, 10).rotateZ(Math.PI * 0.5), toon('#c87c34'), { width: 1.6 });
  crust.position.set(0, 0.066, -0.105);
  sliceGrp.add(crust);

  // 3 bright pepperoni discs
  for (const [px, pz] of [[0, 0.04], [-0.045, -0.035], [0.048, -0.04]]) {
    const pep = solid(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 12), toon('#c62828'), { width: 1.1 });
    pep.position.set(px, 0.074, pz);
    sliceGrp.add(pep);
  }

  // Stylized rising golden-white steam ribbons
  const steamGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const sMat = flat('#fff6d6', { transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.18), sMat);
    puff.position.set((i - 1) * 0.055, 0.18 + i * 0.04, (i % 2) * 0.02);
    puff.userData.phase = i * 2.1;
    steamGroup.add(puff);
  }
  sliceGrp.add(steamGroup);
  grp.add(sliceGrp);

  grp.userData.slice = sliceGrp;
  grp.userData.updateSteam = (t) => {
    steamGroup.children.forEach((p, idx) => {
      const k = (t * 0.9 + idx * 0.33) % 1;
      p.position.y = 0.13 + k * 0.22;
      p.position.x = (idx - 1) * 0.055 + Math.sin(t * 3.5 + p.userData.phase) * 0.022;
      p.material.opacity = Math.sin(k * Math.PI) * 0.68;
    });
  };
  return grp;
}

// 3. Oversized Melting / Frozen Ice Cream Cone
export function makeIceCreamCone() {
  const grp = new THREE.Group();
  const cone = solid(new THREE.ConeGeometry(0.075, 0.22, 14).rotateX(Math.PI), toon('#d99b52'), { width: 1.8 });
  cone.position.y = 0.11;
  const scoop1 = solid(new THREE.SphereGeometry(0.088, 16, 12), toon('#ff8bb3'), { width: 2.0 });
  scoop1.position.y = 0.235;
  const scoop2 = solid(new THREE.SphereGeometry(0.064, 14, 10), toon('#fff4d4'), { width: 1.8 });
  scoop2.position.set(0.02, 0.315, 0.01);
  // Mid-air frozen drip droplet!
  const drip = solid(new THREE.SphereGeometry(0.024, 10, 8), toon('#ff8bb3'), { width: 1.4 });
  drip.scale.set(0.8, 1.35, 0.8);
  drip.position.set(0.085, 0.145, 0.03);
  grp.add(cone, scoop1, scoop2, drip);
  grp.userData.drip = drip;
  return grp;
}

// 4. Oversized "100% — DAY 4" Glowing Smartphone
export function makePhone100(label = 'DAY 4 · FULL') {
  const grp = new THREE.Group();
  const body = solid(new THREE.BoxGeometry(0.145, 0.26, 0.024), toon('#1d2230'), { width: 1.8 });
  const tex = makeCanvasTex(256, 460, (g, w, h) => {
    g.fillStyle = '#0c1824'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#38e8ff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    // Giant glowing green battery
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(48, 90, 160, 190);
    g.fillStyle = '#ffffff'; g.fillRect(98, 66, 60, 24);
    g.fillStyle = '#2cf27b'; g.fillRect(60, 102, 136, 166);
    g.fillStyle = '#082014'; g.font = '900 54px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center'; g.fillText('100%', w / 2, 204);
    g.fillStyle = '#2cf27b'; g.font = '900 30px "Trebuchet MS", Arial, sans-serif';
    g.fillText(label, w / 2, 355);
  });
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.128, 0.235),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.z = 0.0135;
  grp.add(body, screen);
  return grp;
}

// 5. Comically Oversized Neighbor Binoculars
export function makeBinoculars() {
  const grp = new THREE.Group();
  const bodyMat = toon('#2b3244');
  const lensMat = flat('#6ef2ff');
  for (const sx of [-0.075, 0.075]) {
    const barrel = solid(new THREE.CylinderGeometry(0.052, 0.068, 0.24, 14).rotateX(Math.PI * 0.5), bodyMat, { width: 2.0 });
    barrel.position.set(sx, 0, 0);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.054, 16), lensMat);
    lens.position.set(sx, 0, 0.122);
    grp.add(barrel, lens);
  }
  const bridge = solid(new THREE.BoxGeometry(0.14, 0.045, 0.07), toon('#47526b'), { width: 1.5 });
  grp.add(bridge);
  return grp;
}

// 6. Chunky "ANOMALY HOTLINE" Cordless Phone
export function makeHotlinePhone() {
  const grp = new THREE.Group();
  const body = solid(new THREE.BoxGeometry(0.13, 0.28, 0.042), toon('#e23d3d'), { width: 1.8 });
  const ant = solid(new THREE.CylinderGeometry(0.012, 0.016, 0.10, 8), toon('#262b36'), { width: 1.2 });
  ant.position.set(0.042, 0.18, 0);
  const tex = makeCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1b0b0e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff4b4b'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ff5252'; g.font = '900 38px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('ANOMALY', w / 2, 100);
    g.fillStyle = '#ffe156';
    g.fillText('HOTLINE', w / 2, 152);
    g.fillStyle = '#4bff8c'; g.font = '900 28px "Trebuchet MS", Arial, sans-serif';
    g.fillText('CALLING...', w / 2, 212);
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.108, 0.12), new THREE.MeshBasicMaterial({ map: tex }));
  scr.position.set(0, 0.055, 0.023);
  grp.add(body, ant, scr);
  return grp;
}

// 7. Oversized "FRAGILE" Cardboard Box
export function makeCardboardBox() {
  const grp = new THREE.Group();
  const tex = makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c4935a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a87b45'; g.fillRect(0, h * 0.45, w, 28);
    g.strokeStyle = '#694420'; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32);
    g.strokeStyle = '#b82525'; g.lineWidth = 12; g.strokeRect(56, 160, w - 112, 140);
    g.fillStyle = '#b82525'; g.font = '900 84px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center'; g.fillText('FRAGILE', w / 2, 258);
  });
  const mat = toon('#ffffff', { map: tex });
  const box = solid(new THREE.BoxGeometry(0.96, 0.68, 0.96), mat, { width: 2.2 });
  box.position.y = 0.34;
  grp.add(box);
  return grp;
}

// 8. Director Vance's "NO BLINKING" Clipboard
export function makeNoBlinkingClipboard() {
  const grp = new THREE.Group();
  const board = solid(new THREE.BoxGeometry(0.32, 0.42, 0.022), toon('#3b2c22'), { width: 1.8 });
  const clip = solid(new THREE.BoxGeometry(0.14, 0.048, 0.036), toon('#98a4b8'), { width: 1.3 });
  clip.position.set(0, 0.195, 0.01);
  const tex = makeCanvasTex(384, 512, (g, w, h) => {
    g.fillStyle = '#f8f5ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#182032'; g.font = '900 32px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center'; g.fillText('FEDERAL ORDER', w / 2, 76);
    g.strokeStyle = '#d62027'; g.lineWidth = 12; g.strokeRect(24, 128, w - 48, 175);
    g.fillStyle = '#d62027'; g.font = '900 54px "Trebuchet MS", Arial, sans-serif';
    g.fillText('NO', w / 2, 198);
    g.fillText('BLINKING', w / 2, 268);
    g.fillStyle = '#253048'; g.font = '900 30px "Trebuchet MS", Arial, sans-serif';
    g.fillText('SHIFT: FOREVER', w / 2, 385);
  });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.285, 0.36), new THREE.MeshBasicMaterial({ map: tex }));
  paper.position.set(0, -0.015, 0.013);
  grp.add(board, clip, paper);
  return grp;
}

// 9. Director Vance's Metal Folding Chair
export function makeFoldingChair() {
  const grp = new THREE.Group();
  const frameMat = toon('#444e63');
  const seatMat = toon('#242b3a');
  const seat = solid(new THREE.BoxGeometry(0.46, 0.045, 0.44), seatMat, { width: 1.8 });
  seat.position.set(0, 0.45, 0);
  const back = solid(new THREE.BoxGeometry(0.46, 0.34, 0.045), seatMat, { width: 1.8 });
  back.position.set(0, 0.78, -0.21);
  back.rotation.x = -0.10;
  grp.add(seat, back);
  for (const sx of [-0.20, 0.20]) {
    const legF = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 8), frameMat, { width: 1.2 });
    legF.position.set(sx, 0.24, 0.16); legF.rotation.x = 0.18;
    const legB = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.94, 8), frameMat, { width: 1.2 });
    legB.position.set(sx, 0.44, -0.18); legB.rotation.x = -0.10;
    grp.add(legF, legB);
  }
  return grp;
}

// 10. Grandpa's Crinkled WILL Sheet
export function makeWillPaper() {
  const tex = makeCanvasTex(320, 400, (g, w, h) => {
    g.fillStyle = '#f5ebd1'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a4224'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#2d1e10'; g.font = '900 48px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center'; g.fillText('LAST WILL', w / 2, 92);
    g.fillStyle = '#b62424'; g.font = '900 34px "Trebuchet MS", Arial, sans-serif';
    g.fillText('1-METER', w / 2, 195);
    g.fillText('BRASS SQUARE', w / 2, 248);
    g.fillStyle = '#3b2b18'; g.font = '700 24px "Trebuchet MS", Arial, sans-serif';
    g.fillText('DO NOT BLINK.', w / 2, 330);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.30), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  return m;
}
