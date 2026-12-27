// Stylized 3D Toon Water Engine for soc-cartoon-pro
// Provides:
//   1. makeLakePlace(place, scene)       — Sunset lake GLSL shader (Fresnel ripples + sun glints),
//                                          wooden dock, distant pine mountains, dynamic punch-triggered
//                                          parting wave walls + foam crests + mist/spray burst + seabed.
//   2. makeUnderwaterPlace(place, scene) — Underwater teal fog, animated GLSL sandy seabed caustics,
//                                          swaying kelp/reeds, river boulders, rising bubbles & god-rays.

import { THREE, V, toon, flat, solid, blob, tube, mix, clamp, ease } from './toon.js';

const rnd = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// ============================================================================
// 1. GOLDEN-HOUR LAKE + WOODEN DOCK + DYNAMIC WAVE-SPLIT ENGINE
// ============================================================================
export function makeLakePlace(place = {}, scene) {
  const R = rnd(42);
  const live = [];
  const waterY = place.waterY ?? -0.52;
  const splitAt = place.splitAt ?? 0.62;       // time (s) when punch wave hits the lake
  const collapseAt = place.collapseAt ?? 3.15; // time (s) when the split walls crash back together
  const splitRise = place.splitRise ?? 0.85;
  const collapseDur = place.collapseDur ?? 0.78;

  // Warm sunset directional sun (casting crisp shadows across the dock) + cool-warm fill
  const sun = new THREE.DirectionalLight(new THREE.Color('#ffe0b8'), Math.PI * 0.96);
  sun.position.set(16.0, 7.2, -5.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 35 });
  sun.shadow.normalBias = 0.014;
  sun.shadow.bias = -0.0002;
  scene.add(sun, sun.target);
  scene.add(new THREE.AmbientLight(new THREE.Color('#889ab8'), Math.PI * 0.48));
  scene.add(new THREE.HemisphereLight('#f6d2b0', '#2b5d6c', Math.PI * 0.28));

  // ---- Sunset Sky Dome with Soft Clouds & Glowing Sun ----
  const skyUniforms = {
    uTop:     { value: new THREE.Color('#6f8fc0') },
    uMid:     { value: new THREE.Color('#d8b8c0') },
    uHorizon: { value: new THREE.Color('#f9d6b0') },
    uSunDir:  { value: new THREE.Vector3(0.92, 0.19, -0.22).normalize() },
    uTime:    { value: 0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(130, 40, 28),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uMid, uHorizon, uSunDir;
        uniform float uTime;
        varying vec3 vDir;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
          col = mix(col, uTop, smoothstep(0.20, 0.68, h));

          // Soft painted sunset cloud bands
          if (d.y > 0.01) {
            vec2 uv = d.xz / (d.y + 0.22) * 1.4 + vec2(uTime * 0.012, 0.0);
            float c = noise(uv * 2.2) * 0.6 + noise(uv * 4.7 + 3.1) * 0.4;
            float band = smoothstep(0.46, 0.78, c) * smoothstep(0.02, 0.14, d.y) * (1.0 - smoothstep(0.45, 0.82, d.y));
            vec3 cloudCol = mix(vec3(0.98, 0.87, 0.78), vec3(0.76, 0.66, 0.76), smoothstep(0.08, 0.35, d.y));
            col = mix(col, cloudCol, band * 0.55);
          }

          // Warm sun glow + crisp sun disc
          float s = max(dot(d, uSunDir), 0.0);
          col += vec3(1.0, 0.86, 0.64) * pow(s, 14.0) * 0.48;
          col += vec3(1.0, 0.97, 0.88) * smoothstep(0.9965, 0.9992, s) * 0.95;

          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  sky.renderOrder = -20;
  scene.add(sky);

  // ---- Distant Mountains & Pine-Tree Shoreline (around the far lake perimeter) ----
  const mountainMat = new THREE.MeshBasicMaterial({ color: '#8e7f98', fog: false });
  const hillConfigs = [
    { x: 46, z: -26, rx: 22, ry: 8.5, rz: 14, col: '#9e8b9c' },
    { x: 54, z: 2,   rx: 26, ry: 10.5, rz: 18, col: '#8d7f98' },
    { x: 48, z: 28,  rx: 22, ry: 7.5, rz: 15, col: '#9c8a9a' },
    { x: 18, z: -48, rx: 24, ry: 7.2, rz: 12, col: '#94869e' },
    { x: 20, z: 48,  rx: 24, ry: 6.8, rz: 12, col: '#94869e' },
  ];
  for (const hc of hillConfigs) {
    const m = new THREE.Mesh(blob(hc.rx, hc.ry, hc.rz, 2, 20, 12), new THREE.MeshBasicMaterial({ color: hc.col }));
    m.position.set(hc.x, waterY - 1.2, hc.z);
    scene.add(m);
  }
  // Distant pine-tree silhouettes along far shore
  const pineGeo = new THREE.ConeGeometry(1.15, 4.2, 5);
  const pineMat = new THREE.MeshBasicMaterial({ color: '#6b6f7e' });
  const pineCount = 175;
  const pines = new THREE.InstancedMesh(pineGeo, pineMat, pineCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pineCount; i++) {
    const ang = -Math.PI * 0.62 + (i / (pineCount - 1)) * Math.PI * 1.24;
    const dist = 41 + R() * 8;
    const sc = 0.75 + R() * 0.9;
    dummy.position.set(Math.cos(ang) * dist, waterY + 1.4 * sc, Math.sin(ang) * dist);
    dummy.scale.set(sc, sc * (0.9 + R() * 0.4), sc);
    dummy.rotation.y = R() * 6.28;
    dummy.updateMatrix();
    pines.setMatrixAt(i, dummy.matrix);
  }
  scene.add(pines);

  // ---- Wooden Dock (deck top at y = 0.0 so actors stand naturally on it!) ----
  const dock = new THREE.Group();
  const woodLight = toon('#9d6840');
  const woodMid = toon('#875534');
  const woodDark = toon('#6b4128');

  // Support stringers underneath planks
  for (const sz of [-0.62, 0.62]) {
    const beam = solid(new THREE.BoxGeometry(4.4, 0.14, 0.14), woodDark, { width: 1.8 });
    beam.position.set(-1.95, -0.14, sz);
    dock.add(beam);
  }
  // Individual wooden planks (slight height/tone variation for hand-crafted toon feel)
  const plankCount = 15;
  for (let i = 0; i < plankCount; i++) {
    const px = -3.9 + i * 0.285;
    const pw = 0.255;
    const pMat = i % 3 === 0 ? woodLight : woodMid;
    const plank = solid(new THREE.BoxGeometry(pw, 0.08, 1.72), pMat, { width: 2.0 });
    plank.position.set(px, -0.04 + (R() - 0.5) * 0.006, (R() - 0.5) * 0.02);
    plank.rotation.y = (R() - 0.5) * 0.015;
    dock.add(plank);
  }
  // Vertical dock pilings (front two rise slightly above deck as mooring posts!)
  const postPositions = [
    [0.12, -0.82, 1.55, 0.34],
    [0.12,  0.82, 1.55, 0.34],
    [-1.45, -0.82, 1.35, 0.16],
    [-1.45,  0.82, 1.35, 0.16],
    [-3.15, -0.82, 1.35, 0.16],
    [-3.15,  0.82, 1.35, 0.16],
  ];
  for (const [px, pz, h, topY] of postPositions) {
    const post = solid(new THREE.CylinderGeometry(0.105, 0.118, h, 10), woodDark, { width: 2.2 });
    post.position.set(px, topY - h * 0.5, pz);
    dock.add(post);
  }
  scene.add(dock);

  // ---- Sandy Lakebed Revealed When Water Splits ----
  const bed = new THREE.Mesh(
    new THREE.PlaneGeometry(55, 22, 24, 12).rotateX(-Math.PI / 2),
    toon('#a69274')
  );
  bed.position.set(16, waterY - 1.02, 0);
  bed.receiveShadow = true;
  scene.add(bed);

  // Rocks & pebbles along the revealed split floor
  for (let i = 0; i < 18; i++) {
    const rx = 2.2 + R() * 14.0;
    const rz = (R() - 0.5) * 2.2;
    const rs = 0.12 + R() * 0.22;
    const rock = solid(blob(rs * 1.3, rs * 0.65, rs, 2, 10, 8), toon(i % 2 ? '#787d7c' : '#8c8376'), { width: 1.6, shadow: false });
    rock.position.set(rx, waterY - 1.0, rz);
    scene.add(rock);
  }

  // ---- Procedural GLSL Lake Water Surface + Parting Wave Walls ----
  const waterUniforms = {
    uTime:       { value: 0 },
    uSplit:      { value: 0 },      // 0..1 wave wall height & parting width
    uSplitReach: { value: 0 },      // how far along +X the split has traveled
    uWaterY:     { value: waterY },
    uSunDir:     { value: new THREE.Vector3(0.92, 0.19, -0.22).normalize() },
    uSkyHorizon: { value: new THREE.Color('#f7d2ae') },
    uSkyTop:     { value: new THREE.Color('#6f96c4') },
    uDeepCol:    { value: new THREE.Color('#1a5d70') },
    uWallCol:    { value: new THREE.Color('#27b4b0') },
    uCrestCol:   { value: new THREE.Color('#c8faf5') },
  };

  // High-resolution water plane centered toward +X so split walls have crisp silhouettes
  const waterGeo = new THREE.PlaneGeometry(110, 96, 220, 180);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSplit;
      uniform float uSplitReach;
      uniform float uWaterY;

      varying vec3 vWorldPos;
      varying float vLift;
      varying float vCrest;
      varying float vChannel;
      varying float vWaveH;

      // Multi-directional lake ripples
      float waveHeight(vec2 p, float t) {
        float w = 0.0;
        w += sin(p.x * 0.85 + p.y * 0.45 + t * 1.9) * 0.032;
        w += sin(p.x * 1.65 - p.y * 1.25 + t * 2.5) * 0.018;
        w += sin(p.x * 3.10 + p.y * 2.40 - t * 3.2) * 0.009;
        return w;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float t = uTime;

        // Ambient lake ripples
        float wh = waveHeight(wp.xz, t);
        float lift = 0.0;
        float crest = 0.0;
        float channel = 0.0;

        // Punch-driven water parting along +X starting right off the dock edge (x = 0.65)
        if (uSplit > 0.001 && wp.x > 0.35) {
          float dx = wp.x - 0.65;
          // Longitudinal envelope: ramps up fast at dock edge, travels to uSplitReach
          float frontEdge = smoothstep(0.0, 1.8, dx);
          float farEdge = 1.0 - smoothstep(uSplitReach * 0.65, uSplitReach + 2.5, dx);
          float along = frontEdge * farEdge * uSplit;

          if (along > 0.001) {
            // Channel widens slightly with distance like a real shockwave cone
            float halfGap = (1.15 + dx * 0.14) * clamp(uSplit * 1.15, 0.25, 1.0);
            float az = abs(wp.z);

            // Center trench drops down to seabed
            float trench = (1.0 - smoothstep(halfGap * 0.45, halfGap * 0.95, az)) * along;
            channel = trench;

            // Towering curved water walls flanking the parted trench
            float wallCenter = halfGap * 1.38;
            float wallWidth  = 1.15 + dx * 0.065;
            float wallBell   = exp(-pow((az - wallCenter) / wallWidth, 2.0));

            // Turbulent wavy ridge along the wall crest
            float ridge = 1.0 + 0.16 * sin(dx * 1.45 - t * 6.5) + 0.10 * cos(dx * 2.9 + az * 1.8 - t * 9.0);
            float wallH = wallBell * along * (2.65 + 0.55 * smoothstep(2.0, 10.0, dx)) * ridge;

            // Curl wall tip slightly inward toward the trench for dramatic anime wave curve
            float curl = wallBell * along * 0.48 * smoothstep(0.4, 1.6, wallH);
            wp.z -= sign(wp.z) * curl;

            lift = wallH;
            crest = smoothstep(1.05, 2.35, wallH) * wallBell * along;

            wp.y += wallH - trench * 1.12;
          }
        }

        wp.y += wh * (1.0 - channel * 0.85);
        vWorldPos = wp.xyz;
        vLift = lift;
        vCrest = crest;
        vChannel = channel;
        vWaveH = wh;

        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      uniform vec3 uSunDir;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyTop;
      uniform vec3 uDeepCol;
      uniform vec3 uWallCol;
      uniform vec3 uCrestCol;

      varying vec3 vWorldPos;
      varying float vLift;
      varying float vCrest;
      varying float vChannel;
      varying float vWaveH;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        // Discard thin center floor so the sandy lakebed & pebbles show cleanly inside the split
        if (vChannel > 0.72) discard;

        vec2 p = vWorldPos.xz;
        float t = uTime;

        // Crisp animated normal perturbation for shimmering sunset ripples
        float e = 0.08;
        float n1 = vnoise(p * 1.35 + vec2(t * 0.45, t * 0.22));
        float n2 = vnoise(p * 3.20 - vec2(t * 0.75, -t * 0.35));
        float n1x = vnoise((p + vec2(e, 0.0)) * 1.35 + vec2(t * 0.45, t * 0.22));
        float n1z = vnoise((p + vec2(0.0, e)) * 1.35 + vec2(t * 0.45, t * 0.22));
        float n2x = vnoise((p + vec2(e, 0.0)) * 3.20 - vec2(t * 0.75, -t * 0.35));
        float n2z = vnoise((p + vec2(0.0, e)) * 3.20 - vec2(t * 0.75, -t * 0.35));

        vec3 baseN = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
        if (baseN.y < 0.0) baseN = -baseN;
        vec3 rippleN = normalize(vec3((n1 - n1x) * 1.8 + (n2 - n2x) * 1.1, 1.0, (n1 - n1z) * 1.8 + (n2 - n2z) * 1.1));
        vec3 N = normalize(mix(rippleN, baseN, clamp(vLift * 0.45, 0.0, 0.75)));

        vec3 Vdir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(N, Vdir), 0.0), 3.1);

        // Sky reflection tint (golden peach near horizon, cool slate blue overhead)
        vec3 Rdir = reflect(-Vdir, N);
        vec3 skyRefl = mix(uSkyHorizon, uSkyTop, smoothstep(0.0, 0.55, max(Rdir.y, 0.0)));

        // Base calm lake color blended with sky reflection
        vec3 lakeCol = mix(uDeepCol, skyRefl, clamp(0.24 + fresnel * 0.68, 0.0, 0.92));

        // Sunset sun specular glints across the ripples
        vec3 Hdir = normalize(uSunDir + Vdir);
        float spec = pow(max(dot(N, Hdir), 0.0), 96.0);
        float broadSpec = pow(max(dot(N, Hdir), 0.0), 16.0);
        lakeCol += vec3(1.0, 0.88, 0.68) * (spec * 1.15 + broadSpec * 0.22);

        // Subtle bright ripple highlight lines (gives that painted cartoon water shimmer)
        float shimmer = smoothstep(0.64, 0.84, n1 * 0.55 + n2 * 0.45);
        lakeCol = mix(lakeCol, uSkyHorizon * 1.08, shimmer * 0.16 * (1.0 - clamp(vLift, 0.0, 1.0)));

        // Parting wave-wall subsurface teal/emerald glow + vertical rush streaks + white foam crest
        float wallMask = smoothstep(0.08, 0.95, vLift);
        float streak = vnoise(vec2(vWorldPos.x * 2.2 - t * 4.5, vWorldPos.y * 1.8));
        vec3 wallBody = mix(uDeepCol * 0.95, uWallCol, smoothstep(0.1, 1.5, vLift));
        wallBody = mix(wallBody, uCrestCol, smoothstep(0.55, 0.92, streak) * 0.32 * wallMask);
        vec3 col = mix(lakeCol, wallBody, wallMask * 0.86);

        // Frothy white foam along wave crest & trench base
        float foamNoise = vnoise(vec2(vWorldPos.x * 2.4 - t * 3.8, vWorldPos.z * 2.6));
        float crestFoam = smoothstep(0.22, 0.78, vCrest + (foamNoise - 0.35) * 0.45 * wallMask);
        float edgeFoam = smoothstep(0.32, 0.70, vChannel) * smoothstep(0.35, 0.75, foamNoise);
        col = mix(col, vec3(0.95, 0.99, 1.0), clamp(crestFoam * 0.92 + edgeFoam * 0.75, 0.0, 0.96));

        // Soft distance haze into warm sunset horizon
        float dist = length(vWorldPos.xz);
        float fogAmt = smoothstep(22.0, 56.0, dist);
        col = mix(col, uSkyHorizon, fogAmt * 0.78);

        float alpha = mix(0.94, 0.86, wallMask * 0.6) * (1.0 - smoothstep(0.56, 0.72, vChannel));
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        #include <colorspace_fragment>
      }
    `,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(22, waterY, 0);
  waterMesh.renderOrder = 2;
  scene.add(waterMesh);


  // ---- Playful Toon Fish Revealed Inside the Parted Lake Canyon ----
  function makeToonFish(bodyCol, finCol, sc) {
    const g = new THREE.Group();
    const body = solid(blob(0.28 * sc, 0.20 * sc, 0.16 * sc, 2.2, 16, 12), toon(bodyCol), { width: 2.2, shadow: false });
    g.add(body);
    const tail = solid(new THREE.ConeGeometry(0.16 * sc, 0.24 * sc, 4).rotateZ(Math.PI / 2), toon(finCol), { width: 1.8, shadow: false });
    tail.position.set(-0.30 * sc, 0, 0);
    g.add(tail);
    const dorsal = solid(new THREE.ConeGeometry(0.08 * sc, 0.16 * sc, 4), toon(finCol), { width: 1.6, shadow: false });
    dorsal.position.set(-0.02 * sc, 0.20 * sc, 0);
    g.add(dorsal);
    for (const s of [-1, 1]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.055 * sc, 10, 8), flat('#ffffff'));
      eyeW.position.set(0.16 * sc, 0.05 * sc, s * 0.12 * sc);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03 * sc, 8, 6), flat('#1d1530'));
      pupil.position.set(0.20 * sc, 0.05 * sc, s * 0.145 * sc);
      g.add(eyeW, pupil);
    }
    g.visible = false;
    scene.add(g);
    return g;
  }
  const canyonFish = [
    { m: makeToonFish('#e86d28', '#f59e42', 1.45), x: 3.9, z: 0.72, yBase: waterY + 0.55, ph: 0.2, yaw: -2.4 },
    { m: makeToonFish('#5c829e', '#88aec7', 1.10), x: 5.8, z: -0.68, yBase: waterY + 0.42, ph: 1.8, yaw: -0.9 },
    { m: makeToonFish('#4a6e8a', '#7aa0b8', 0.95), x: 8.2, z: 0.25, yBase: waterY + 0.85, ph: 3.1, yaw: -2.7 },
  ];

  // ---- Mist / Spray / Splash Particle Clouds (Deterministic!) ----
  const sprayGroup = new THREE.Group();
  const puffs = [];
  const puffGeo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 64; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? '#ffffff' : '#dff8fa',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(puffGeo, mat);
    m.visible = false;
    sprayGroup.add(m);
    puffs.push({
      m, mat,
      side: i % 2 === 0 ? 1 : -1,
      slot: i / 64,
      r1: R(), r2: R(), r3: R(),
    });
  }
  scene.add(sprayGroup);

  live.push((t) => {
    skyUniforms.uTime.value = t;
    waterUniforms.uTime.value = t;

    // Deterministic split envelope: calm -> explosive punch split -> sustained parted canyon -> crash splash!
    let split = 0;
    let reach = 0;
    let collapsePulse = 0;

    if (t >= splitAt) {
      const dt = t - splitAt;
      const openUp = ease(clamp(dt / splitRise));
      reach = mix(2.0, 28.0, ease(clamp(dt / (splitRise * 1.35))));
      if (t < collapseAt) {
        split = openUp;
      } else {
        const cd = (t - collapseAt) / collapseDur;
        split = openUp * (1.0 - ease(clamp(cd)));
        collapsePulse = Math.sin(clamp(cd) * Math.PI);
      }
    }
    waterUniforms.uSplit.value = split;
    waterUniforms.uSplitReach.value = reach;


    // Animate playful canyon fish hovering/flopping when lake is split
    for (const cf of canyonFish) {
      if (split > 0.35) {
        const vis = ease(clamp((split - 0.35) / 0.45));
        cf.m.visible = true;
        cf.m.position.set(
          cf.x + Math.sin(t * 1.4 + cf.ph) * 0.18,
          mix(waterY - 0.6, cf.yBase, vis) + Math.sin(t * 4.2 + cf.ph) * 0.14,
          cf.z + Math.cos(t * 1.9 + cf.ph) * 0.12
        );
        cf.m.rotation.set(Math.sin(t * 5.0 + cf.ph) * 0.14, cf.yaw + Math.sin(t * 3.2 + cf.ph) * 0.22, Math.cos(t * 4.5 + cf.ph) * 0.16);
      } else {
        cf.m.visible = false;
      }
    }

    // Animate spray/mist puffs along the wave crests & collapse plume
    for (const p of puffs) {
      if (split < 0.05 && collapsePulse < 0.05) {
        p.m.visible = false;
        continue;
      }
      p.m.visible = true;
      if (collapsePulse > 0.12) {
        // Towering central splash plume when walls slam back together
        const rise = collapsePulse * (1.6 + p.r1 * 3.8);
        p.m.position.set(1.5 + p.r2 * 9.5, waterY + 0.3 + rise, (p.r3 - 0.5) * 2.2);
        const sc = (0.22 + p.r1 * 0.45) * collapsePulse;
        p.m.scale.set(sc * 1.0, sc * 1.8, sc);
        p.mat.opacity = clamp(collapsePulse * 0.34, 0, 0.38);
      } else {
        // Billowing foam mist riding the top of both parting wave walls
        const x = 1.1 + p.slot * Math.max(4.0, reach * 0.72);
        const halfGap = (1.15 + (x - 0.65) * 0.14) * clamp(split * 1.15, 0.25, 1.0);
        const z = p.side * (halfGap * 1.28 + (p.r2 - 0.5) * 0.65);
        const bob = Math.sin(t * 5.2 + p.r1 * 6.28) * 0.18;
        p.m.position.set(x, waterY + (1.7 + p.r3 * 1.2) * split + bob, z);
        const sc = (0.14 + p.r1 * 0.28) * split;
        p.m.scale.set(sc * 1.5, sc * 0.75, sc);
        p.mat.opacity = clamp(split * 0.20, 0, 0.24);
      }
    }
  });

  return { update: (t) => { for (const f of live) f(t); } };
}

// ============================================================================
// 2. UNDERWATER LAKEBED (CAUSTICS + BUBBLES + SWAYING KELP + TEAL FOG)
// ============================================================================
export function makeUnderwaterPlace(place = {}, scene) {
  const R = rnd(99);
  const live = [];

  scene.fog = new THREE.FogExp2('#1d636b', 0.068);

  // Soft underwater cyan-gold top light
  const sun = new THREE.DirectionalLight(new THREE.Color('#b8f0d8'), Math.PI * 0.85);
  sun.position.set(-1.5, 8.0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 24 });
  sun.shadow.normalBias = 0.012;
  scene.add(sun, sun.target);
  scene.add(new THREE.AmbientLight(new THREE.Color('#4a989e'), Math.PI * 0.62));

  // Underwater gradient backdrop dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(80, 28, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#2a8488') },
        uBot: { value: new THREE.Color('#1c636b') },
      },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uTop,uBot; varying float h; void main(){ gl_FragColor = vec4(mix(uBot, uTop, smoothstep(-0.1, 0.65, h)), 1.0); \n#include <colorspace_fragment>\n }',
    })
  );
  dome.renderOrder = -20;
  scene.add(dome);

  // Sandy Lakebed with Animated GLSL Caustics Shader (y = 0.0 so character walks cleanly on bottom!)
  const causticUniforms = { uTime: { value: 0 } };
  const seabed = new THREE.Mesh(
    new THREE.CircleGeometry(34, 64).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: causticUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vW;

        float caustic(vec2 p, float t) {
          vec2 a = p * 1.15 + vec2(t * 0.35, -t * 0.25);
          vec2 b = p * 1.45 - vec2(t * 0.28, t * 0.42);
          float w1 = sin(a.x * 2.1 + sin(a.y * 1.9 + t * 0.8));
          float w2 = sin(b.y * 2.3 + cos(b.x * 1.7 - t * 0.9));
          float c = 1.0 - abs(w1 + w2) * 0.5;
          return pow(clamp(c, 0.0, 1.0), 4.0);
        }

        void main() {
          vec2 p = vW.xz;
          float c1 = caustic(p * 0.72, uTime);
          float c2 = caustic(p * 1.08 + 2.4, uTime * 1.15);
          float caust = clamp(c1 * 0.7 + c2 * 0.55, 0.0, 1.0);

          vec3 sand = vec3(0.55, 0.61, 0.47);
          vec3 glow = vec3(0.84, 0.95, 0.78);
          vec3 col = mix(sand, glow, caust * 0.58);

          // Soft underwater distance fog
          float d = length(vW.xz);
          col = mix(col, vec3(0.11, 0.388, 0.42), smoothstep(3.2, 13.5, d));

          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  seabed.receiveShadow = true;
  scene.add(seabed);

  // Smooth river boulders
  for (let i = 0; i < 12; i++) {
    const ang = R() * Math.PI * 2;
    const rad = 1.8 + R() * 5.2;
    const s = 0.26 + R() * 0.42;
    const rock = solid(blob(s * 1.4, s * 0.72, s * 1.1, 2, 14, 10), toon(i % 2 ? '#4d6f6a' : '#3e5e5e'), { width: 2.0 });
    rock.position.set(Math.cos(ang) * rad, s * 0.22, Math.sin(ang) * rad);
    scene.add(rock);
  }

  // Swaying underwater kelp/reeds
  const kelpMat = toon('#2d6b5e');
  const kelps = [];
  for (let i = 0; i < 14; i++) {
    const kx = (R() - 0.5) * 9.5;
    const kz = -0.8 - R() * 5.5;
    const kh = 1.2 + R() * 1.9;
    const pts = [];
    for (let j = 0; j <= 8; j++) {
      const f = j / 8;
      pts.push(V(Math.sin(f * 2.5 + i) * 0.14, f * kh, 0));
    }
    const stalk = tube(pts, (s) => mix(0.032, 0.012, s), kelpMat, { seg: 8, width: 1.6, shadow: false });
    stalk.position.set(kx, 0, kz);
    scene.add(stalk);
    kelps.push({ stalk, ph: R() * 6.28, sp: 1.1 + R() * 0.7 });
  }

  // Rising transparent bubbles
  const bubbles = [];
  const bubGeo = new THREE.SphereGeometry(1, 10, 8);
  const bubMat = new THREE.MeshBasicMaterial({ color: '#d8ffff', transparent: true, opacity: 0.48 });
  for (let i = 0; i < 42; i++) {
    const b = new THREE.Mesh(bubGeo, bubMat);
    const sz = 0.016 + R() * 0.036;
    b.scale.setScalar(sz);
    scene.add(b);
    bubbles.push({
      b,
      bx: (R() - 0.5) * 7.5,
      bz: (R() - 0.5) * 5.0 - 0.5,
      y0: R() * 3.8,
      sp: 0.45 + R() * 0.65,
      ph: R() * 6.28,
    });
  }

  live.push((t) => {
    causticUniforms.uTime.value = t;
    for (const k of kelps) {
      k.stalk.rotation.z = Math.sin(t * k.sp + k.ph) * 0.12;
    }
    for (const d of bubbles) {
      const y = ((d.y0 + t * d.sp) % 4.0);
      d.b.position.set(d.bx + Math.sin(t * 2.1 + d.ph) * 0.08, y, d.bz);
    }
  });

  return { update: (t) => { for (const f of live) f(t); } };
}
