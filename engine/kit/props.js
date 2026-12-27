// High-Detail Stylized 3D Props Library for SOC-Cartoon-Pro
// Physically caliber-matched: Bullet radius (0.0145) fits strictly inside Pistol barrel bore (0.0155)!

import { THREE, V, toon, flat, solid, blob, tube, clamp } from './toon.js';

// ---- 1. Detailed Stylized 3D Pistol (gripSocket local frame: +Y forward, +X up, 0,0,0 = palm grip center) ----
export function makePistol() {
  const g = new THREE.Group();

  const slideMat  = toon('#3c4156'); // brushed gunmetal upper slide
  const frameMat  = toon('#202230'); // dark polymer lower frame
  const gripMat   = toon('#151722'); // textured rubber grip panels & mag base
  const steelMat  = toon('#6c738f'); // barrel steel, trigger, hammer, sights
  const accentMat = flat('#d9f5ff'); // crisp white-cyan sight dots
  const boreMat   = flat('#090a10'); // deep dark inner barrel bore

  // 1. Main Upper Slide (chunky cartoon proportions matching 0.0155 bore caliber)
  const slide = solid(blob(0.038, 0.150, 0.032, 7, 18, 12), slideMat, { width: 1.9, shadow: false });
  slide.position.set(0.058, 0.072, 0);
  g.add(slide);

  // Recessed Ejection Port on right side (+Z) of slide
  const port = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.058, 0.012), frameMat);
  port.position.set(0.070, 0.055, 0.028);
  g.add(port);

  // Rear Cocking Serrations (4 crisp machined grooves on both sides of rear slide)
  for (const sz of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const ser = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.005, 0.004), gripMat);
      ser.position.set(0.057, -0.048 + i * 0.013, sz * 0.0325);
      ser.rotation.z = -0.18;
      g.add(ser);
    }
  }

  // Hammer Spur at rear of slide
  const hammer = solid(blob(0.018, 0.016, 0.011, 4, 10, 8), steelMat, { width: 1.2, shadow: false });
  hammer.position.set(0.046, -0.080, 0);
  hammer.rotation.z = 0.45;
  g.add(hammer);

  // Front Blade Sight + Rear Notched Sights with Glowing Dots
  const frontSight = solid(new THREE.BoxGeometry(0.014, 0.018, 0.009), frameMat, { width: 1.0, shadow: false });
  frontSight.position.set(0.098, 0.197, 0);
  const frontDot = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 6, 6), accentMat);
  frontDot.position.set(0.100, 0.188, 0);
  g.add(frontSight, frontDot);

  for (const sz of [-0.012, 0.012]) {
    const rearPost = solid(new THREE.BoxGeometry(0.014, 0.016, 0.008), frameMat, { width: 1.0, shadow: false });
    rearPost.position.set(0.098, -0.058, sz);
    const rearDot = new THREE.Mesh(new THREE.SphereGeometry(0.003, 6, 6), accentMat);
    rearDot.position.set(0.099, -0.066, sz);
    g.add(rearPost, rearDot);
  }

  // 2. Protruding Steel Barrel (outer r = 0.022) + Hollow Dark Bore (inner r = 0.0155 -> matches bullet r = 0.0145!)
  const barrel = solid(new THREE.CylinderGeometry(0.022, 0.022, 0.048, 16), steelMat, { width: 1.4, shadow: false });
  barrel.position.set(0.060, 0.224, 0);
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.010, 14), boreMat);
  bore.position.set(0.060, 0.245, 0);
  g.add(barrel, bore);

  // 3. Lower Receiver Frame + Under-Barrel Tactical Rail
  const lower = solid(blob(0.022, 0.125, 0.028, 6, 16, 10), frameMat, { width: 1.7, shadow: false });
  lower.position.set(0.024, 0.066, 0);
  g.add(lower);

  for (let i = 0; i < 3; i++) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.010, 0.027), gripMat);
    notch.position.set(0.004, 0.125 + i * 0.022, 0);
    g.add(notch);
  }

  // Slide-release lever & magazine-release button
  const slideStop = solid(new THREE.BoxGeometry(0.008, 0.028, 0.007), steelMat, { width: 0.9, shadow: false });
  slideStop.position.set(0.032, 0.025, 0.030);
  const magBtn = solid(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8).rotateX(Math.PI / 2), steelMat, { width: 0.8, shadow: false });
  magBtn.position.set(-0.004, 0.016, 0.029);
  g.add(slideStop, magBtn);

  // 4. Ergonomic Angled Grip (centered at 0,0,0 inside curled palm/fingers) + Side Panels + Magazine Floorplate
  const grip = solid(blob(0.068, 0.030, 0.025, 5, 14, 10), frameMat, { width: 1.8, shadow: false });
  grip.position.set(-0.024, -0.012, 0);
  grip.rotation.z = -0.24;
  g.add(grip);

  for (const sz of [-1, 1]) {
    const plate = solid(blob(0.052, 0.022, 0.006, 5, 12, 8), gripMat, { width: 1.0, shadow: false });
    plate.position.set(-0.026, -0.012, sz * 0.023);
    plate.rotation.z = -0.24;
    g.add(plate);
  }

  const magBase = solid(blob(0.014, 0.036, 0.028, 6, 12, 8), gripMat, { width: 1.4, shadow: false });
  magBase.position.set(-0.092, -0.028, 0);
  magBase.rotation.z = -0.24;
  g.add(magBase);

  // 5. Open Sculpted Trigger Guard + Curved Steel Trigger
  const guardPts = [
    V(0.018, 0.014, 0),
    V(-0.022, 0.024, 0),
    V(-0.024, 0.068, 0),
    V(0.012, 0.092, 0),
  ];
  g.add(tube(guardPts, 0.0075, frameMat, { seg: 8, width: 1.3, shadow: false }));

  const trigPts = [
    V(0.018, 0.056, 0),
    V(0.001, 0.048, 0),
    V(-0.012, 0.055, 0),
  ];
  g.add(tube(trigPts, 0.0055, steelMat, { seg: 8, width: 1.1, shadow: false }));

  // Exact barrel bore exit anchor for muzzle flash & straight ballistic bullet spawn
  const muzzleTip = new THREE.Object3D();
  muzzleTip.position.set(0.060, 0.250, 0);
  g.add(muzzleTip);

  return { group: g, muzzleTip };
}

// ---- 2. Caliber-Matched Ballistic Bullet (radius = 0.0145 < pistol bore 0.0155! Oriented along +X) ----
export function makeBullet(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  // Physically accurate FMJ pistol projectile: radius 0.0145 (diameter 0.029), total length 0.058 (2:1 aspect)
  const pts = [
    new THREE.Vector2(0.0000, -0.024), // flat base center
    new THREE.Vector2(0.0115, -0.024), // boat-tail rear chamfer
    new THREE.Vector2(0.0145, -0.018), // full caliber body (fits inside 0.0155 bore!)
    new THREE.Vector2(0.0145, -0.008),
    new THREE.Vector2(0.0125, -0.006), // recessed cannelure groove
    new THREE.Vector2(0.0125, -0.003),
    new THREE.Vector2(0.0145, -0.001),
    new THREE.Vector2(0.0145,  0.006), // ogive start
    new THREE.Vector2(0.0132,  0.015),
    new THREE.Vector2(0.0102,  0.024),
    new THREE.Vector2(0.0058,  0.031),
    new THREE.Vector2(0.0000,  0.034), // aerodynamic rounded FMJ tip
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 24).rotateZ(-Math.PI / 2);

  const jacketMat = toon('#e6952e');
  const bodyMesh = solid(bodyGeo, jacketMat, { width: 1.5, shadow: false });
  g.add(bodyMesh);

  // Dark recessed cannelure crimp band
  const grooveGeo = new THREE.CylinderGeometry(0.0135, 0.0135, 0.0035, 18).rotateZ(Math.PI / 2);
  const groove = new THREE.Mesh(grooveGeo, toon('#5c3818'));
  groove.position.set(-0.0045, 0, 0);
  g.add(groove);

  // Rear copper-brass base cap
  const baseGeo = new THREE.CylinderGeometry(0.0146, 0.0116, 0.006, 18).rotateZ(Math.PI / 2);
  const base = solid(baseGeo, toon('#785c42'), { width: 1.0, shadow: false });
  base.position.set(-0.021, 0, 0);
  g.add(base);

  // Subtle specular highlight along upper ogive
  const hlPts = [
    V(0.002, 0.0138, 0.004),
    V(0.015, 0.0118, 0.0035),
    V(0.026, 0.0072, 0.002),
  ];
  g.add(tube(hlPts, s => 0.0024 * (1 - s * 0.45), flat('#fff4bf'), { seg: 6, width: 0, shadow: false }));

  // Additive hot-glow shell when flying (tightly hugs the true bullet silhouette)
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#ff961c',
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowMesh = new THREE.Mesh(bodyGeo, glowMat);
  glowMesh.scale.set(1.08, 1.18, 1.18);
  g.add(glowMesh);

  const coolJacket = new THREE.Color('#d4842c');
  const hotJacket  = new THREE.Color('#ffaa2b');

  function setHeat(h) {
    const k = clamp(h);
    jacketMat.color.copy(coolJacket).lerp(hotJacket, k);
    jacketMat.emissive.set('#ff6b14').multiplyScalar(k * 0.65);
    glowMat.opacity = k * 0.55;
    glowMesh.visible = k > 0.02;
  }
  setHeat(1.0);

  return { group: g, setHeat };
}

// ---- 3. Stylized 3D Chai Cup (gripSocket local frame: +Y up along cup, 0,0,0 = palm grip center) ----
export function makeChaiCup(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const cupMat    = toon('#f7efe2'); // warm ceramic cream mug
  const bandMat   = toon('#e07a2e'); // saffron-terracotta decorative band
  const rimMat    = toon('#d4b48c'); // glazed lip
  const chaiMat   = toon('#b8682c'); // rich masala chai liquid
  const foamMat   = flat('#f4dec2'); // creamy swirl highlight

  // Sculpted ceramic mug body (LatheGeometry, radius ~0.048 bottom -> 0.056 top, height 0.135)
  const pts = [
    new THREE.Vector2(0.000, -0.062),
    new THREE.Vector2(0.044, -0.062),
    new THREE.Vector2(0.049, -0.052),
    new THREE.Vector2(0.054,  0.005),
    new THREE.Vector2(0.058,  0.064),
    new THREE.Vector2(0.055,  0.072),
    new THREE.Vector2(0.049,  0.072),
    new THREE.Vector2(0.047,  0.050),
    new THREE.Vector2(0.000,  0.050),
  ];
  const mug = solid(new THREE.LatheGeometry(pts, 20), cupMat, { width: 1.6, shadow: false });
  g.add(mug);

  // Decorative saffron terracotta mid-band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0565, 0.0532, 0.032, 20, 1, true), bandMat);
  band.position.y = 0.004;
  g.add(band);

  // Glazed upper lip ring
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.0535, 0.0045, 8, 20).rotateX(Math.PI / 2), rimMat);
  lip.position.y = 0.070;
  g.add(lip);

  // Masala Chai liquid surface + tiny cream swirl
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.049, 18).rotateX(-Math.PI / 2), chaiMat);
  liquid.position.y = 0.056;
  const swirl = new THREE.Mesh(new THREE.RingGeometry(0.014, 0.024, 14).rotateX(-Math.PI / 2), foamMat);
  swirl.position.set(0.006, 0.057, -0.004);
  g.add(liquid, swirl);

  // Curved 3D handle on +X side (generous ergonomic loop so 5-finger cartoon hand passes cleanly through)
  const handlePts = [
    V(0.053,  0.048, 0),
    V(0.104,  0.044, 0),
    V(0.108, -0.016, 0),
    V(0.049, -0.044, 0),
  ];
  g.add(tube(handlePts, 0.0095, cupMat, { seg: 12, width: 1.4, shadow: false }));

  // Anchor right above liquid for shader steam wisps
  const steamOrigin = new THREE.Object3D();
  steamOrigin.position.set(0, 0.078, 0);
  g.add(steamOrigin);

  return { group: g, steamOrigin };
}

// ---- 4. Warrior Spear (Calibrated to kit/character.js R/L hand sockets) ----
export function makeWarriorSpear() {
  const g = new THREE.Group();
  const woodMat = toon('#7a4c28');
  const darkWoodMat = toon('#56341a');
  const steelMat = toon('#b4bcc2');

  const shaftGeo = new THREE.CylinderGeometry(0.020, 0.018, 1.66, 12);
  shaftGeo.translate(0, -0.10, 0);
  g.add(solid(shaftGeo, woodMat, { width: 2.0 }));

  const collarGeo = new THREE.CylinderGeometry(0.044, 0.022, 0.044, 14);
  collarGeo.translate(0, 0.72, 0);
  g.add(solid(collarGeo, darkWoodMat, { width: 2.0 }));

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.0);
  shape.quadraticCurveTo(0.052, 0.09, 0.025, 0.20);
  shape.quadraticCurveTo(0.008, 0.31, 0.0, 0.42);
  shape.quadraticCurveTo(-0.008, 0.31, -0.025, 0.20);
  shape.quadraticCurveTo(-0.052, 0.09, 0, 0.0);
  const bladeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 });
  bladeGeo.translate(0, 0.736, -0.007);
  g.add(solid(bladeGeo, steelMat, { width: 2.2 }));

  const tip = new THREE.Object3D();
  tip.position.set(0, 1.156, 0);
  g.add(tip);

  return { group: g, tip };
}
