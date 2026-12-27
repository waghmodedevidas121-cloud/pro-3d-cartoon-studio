// Upgraded SOC-Environment Sunny Tropical Beach Set
// Organic FBM wind-rippled sand shader, curved wet shoreline transition, animated GLSL ocean + dual surf foam,
// sculpted cel-shaded clouds, layered tropical palm silhouettes & distant island, striped umbrella, towel, and 6-panel beach ball.

import { THREE, V, toon, flat, solid, blob, tube } from './toon.js';

export function buildBeachGroup() {
  const grp = new THREE.Group();
  const live = [];
  const uTime = { value: 0 };

  // 1. Rich Sunlit Tropical Sky Dome with Warm Horizon Glow
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#2d8ce0') },
        uMid: { value: new THREE.Color('#78c8ff') },
        uLow: { value: new THREE.Color('#ffecc8') },
        uSunDir: { value: new THREE.Vector3(0.45, 0.42, -0.78).normalize() },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 uTop, uMid, uLow, uSunDir;
        varying vec3 vDir;
        void main() {
          float y = clamp(vDir.y, 0.0, 1.0);
          vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.16, y));
          c = mix(c, uTop, smoothstep(0.14, 0.62, y));
          float sunDot = max(dot(normalize(vDir), uSunDir), 0.0);
          c += vec3(1.0, 0.92, 0.72) * pow(sunDot, 22.0) * 0.45;
          c += vec3(1.0, 0.98, 0.90) * smoothstep(0.996, 0.9992, sunDot) * 0.85;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  sky.renderOrder = -20;
  grp.add(sky);

  // 2. Sculpted Multi-Lobe Cel-Shaded Clouds (warm sunlit tops + soft sky undersides)
  const cloudMat = toon('#fffdf7');
  cloudMat.emissive = new THREE.Color('#9ecdf2');
  cloudMat.emissiveIntensity = 0.22;
  for (const [cx, cy, cz, sc] of [
    [-14, 9.5, -36, 1.5], [7, 10.8, -42, 1.8], [19, 8.2, -32, 1.3], [-24, 7.6, -28, 1.15], [0, 11.4, -48, 1.4]
  ]) {
    const cg = new THREE.Group();
    const lobes = [
      [0, 0.2, 0, 1.6, 0.92, 0.85],
      [-1.45, -0.18, 0.12, 1.18, 0.76, 0.78],
      [1.52, -0.15, -0.08, 1.24, 0.78, 0.76],
      [0.65, 0.58, 0.1, 1.05, 0.72, 0.74],
      [-0.68, 0.48, -0.1, 0.96, 0.68, 0.72],
    ];
    for (const [lx, ly, lz, rx, ry, rz] of lobes) {
      const m = new THREE.Mesh(blob(rx, ry, rz, 3.2, 14, 10), cloudMat);
      m.position.set(lx, ly, lz);
      cg.add(m);
    }
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    grp.add(cg);
    live.push((t) => { cg.position.x = cx + Math.sin(t * 0.12 + cx) * 0.35; });
  }

  // 3. Distant Tropical Island Silhouette on Horizon for 3-Plane Depth
  const islandMat = toon('#3c8a72');
  const island = new THREE.Group();
  const peak1 = new THREE.Mesh(blob(6.5, 2.8, 3.4, 2.8, 18, 12), islandMat);
  peak1.position.set(-18, 0.4, -52);
  const peak2 = new THREE.Mesh(blob(4.2, 1.8, 2.8, 2.6, 16, 10), toon('#4c9e82'));
  peak2.position.set(-12.5, 0.1, -49);
  island.add(peak1, peak2);
  grp.add(island);

  // 4. Organic FBM Wind-Rippled Sand Shader with Curved Wet Shoreline & Focus-Pool Depth
  const sandMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime,
      uDryLight: { value: new THREE.Color('#f7e2a8') },
      uDryMid:   { value: new THREE.Color('#e6c67e') },
      uWetSand:  { value: new THREE.Color('#c79f58') },
    },
    vertexShader: `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDryLight, uDryMid, uWetSand;
      varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for(int i=0;i<3;i++){ v += a*noise(p); p *= 2.05; a *= 0.5; }
        return v;
      }
      void main() {
        // Curved organic shoreline line around z ≈ -4.2
        float shoreZ = -4.2 + sin(vW.x * 0.24) * 0.72 + cos(vW.x * 0.58) * 0.25;
        float distFromShore = vW.z - shoreZ;
        // Wind-blown sand ripples
        float ripple = sin(vW.z * 3.8 + fbm(vW.xz * 0.55) * 3.2) * 0.5 + 0.5;
        float grain = noise(vW.xz * 18.0) * 0.06;
        vec3 col = mix(uDryMid, uDryLight, smoothstep(0.28, 0.72, ripple) * 0.78 + grain);
        // Subtle warm focus pool under hero (0,0,0)
        float pool = smoothstep(14.0, 2.5, length(vW.xz - vec2(0.0, 0.5)));
        col *= mix(0.86, 1.03, pool);
        // Curved wet-sand strip near ocean surf
        float wet = 1.0 - smoothstep(-0.2, 2.2 + sin(vW.x * 0.4 + uTime * 1.1) * 0.22, distFromShore);
        col = mix(col, uWetSand, wet * 0.85);
        // Subtle foam kiss at very edge
        float edgeFoam = smoothstep(0.32, -0.05, distFromShore + sin(vW.x * 1.4 + uTime * 1.8) * 0.14);
        col = mix(col, vec3(0.95, 0.99, 1.0), edgeFoam * 0.78);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(90, 30, 32, 16).rotateX(-Math.PI / 2), sandMat);
  sand.position.set(0, 0.0, 10.5);
  sand.receiveShadow = true;
  grp.add(sand);

  // Subtle shadow-catcher overlay on sand so character shadows still land crisply on the ShaderMaterial sand!
  const shadowCatch = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 18).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: '#5c3f1c', opacity: 0.32 })
  );
  shadowCatch.position.set(0, 0.004, 1.5);
  shadowCatch.receiveShadow = true;
  grp.add(shadowCatch);

  // 5. Animated GLSL Ocean Water + Curved Dual-Layer Surf Foam
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime,
      uDeep:    { value: new THREE.Color('#186ba8') },
      uMid:     { value: new THREE.Color('#2ea3cf') },
      uShallow: { value: new THREE.Color('#64d6e8') },
      uFoam:    { value: new THREE.Color('#f2fcff') },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vW;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.42 + uTime * 2.1) * 0.055 + cos(p.z * 0.65 - uTime * 1.7) * 0.04;
        p.y += w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep, uMid, uShallow, uFoam;
      varying vec3 vW;
      varying vec2 vUv;
      void main() {
        float shoreZ = -4.2 + sin(vW.x * 0.24) * 0.72 + cos(vW.x * 0.58) * 0.25;
        float d = max(0.0, shoreZ - vW.z);
        vec3 c = mix(uShallow, uMid, smoothstep(0.0, 9.0, d));
        c = mix(c, uDeep, smoothstep(8.0, 38.0, d));
        // Sunlit wave glints
        float rip = sin(d * 2.4 - uTime * 2.4 + sin(vW.x * 0.9) * 1.8);
        c = mix(c, uFoam, smoothstep(0.84, 0.98, rip) * 0.26 * (1.0 - smoothstep(2.0, 26.0, d)));
        // Dual animated shoreline surf foam ribbons
        float f1 = smoothstep(1.15, 0.05, d + sin(vW.x * 0.8 + uTime * 2.0) * 0.24);
        float f2 = smoothstep(0.22, 0.0, abs(d - 2.6 - sin(vW.x * 0.45 - uTime * 1.4) * 0.35));
        c = mix(c, uFoam, clamp(f1 * 0.86 + f2 * 0.42, 0.0, 0.92));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(160, 82, 64, 32).rotateX(-Math.PI / 2), oceanMat);
  ocean.position.set(0, -0.025, -45.0);
  grp.add(ocean);

  // 6. Stylized Palm Trees Flanking the Background
  function makePalm(x, z, rotY, sc) {
    const p = new THREE.Group();
    const trunkPts = [V(0, 0, 0), V(0.18, 1.4, 0.08), V(0.48, 2.8, 0.14), V(0.86, 4.1, 0.12)];
    p.add(tube(trunkPts, s => 0.17 * (1 - s * 0.42), toon('#9c6b43'), { seg: 10, width: 1.8 }));
    const frondMat = toon('#2f9e52', { side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const fg = new THREE.Group();
      fg.position.set(0.86, 4.05, 0.12);
      fg.rotation.y = a;
      const leaf = solid(blob(0.85, 0.06, 0.24, 3, 10, 6), frondMat, { width: 1.2 });
      leaf.position.set(0.85, -0.18, 0);
      leaf.rotation.z = -0.38;
      fg.add(leaf);
      p.add(fg);
    }
    p.position.set(x, 0, z);
    p.rotation.y = rotY;
    p.scale.setScalar(sc);
    return p;
  }
  grp.add(makePalm(-5.4, -2.6, 0.6, 1.12), makePalm(6.2, -3.1, -1.2, 1.05));

  // 7. Red-and-White Striped 3D Beach Umbrella + Striped Towel on Right
  const umb = new THREE.Group();
  const pole = solid(new THREE.CylinderGeometry(0.036, 0.042, 2.45, 10), toon('#e2c89e'), { width: 1.8 });
  pole.position.y = 1.20;
  umb.add(pole);

  const canopy = new THREE.Group();
  canopy.position.y = 2.26;
  const redMat = toon('#e8453c', { side: THREE.DoubleSide });
  const whtMat = toon('#fff9f0', { side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const seg = solid(
      new THREE.ConeGeometry(1.48, 0.58, 3, 1, true, (i / 8) * Math.PI * 2, (1 / 8) * Math.PI * 2),
      i % 2 === 0 ? redMat : whtMat,
      { width: 1.6 }
    );
    canopy.add(seg);
  }
  const finial = solid(new THREE.SphereGeometry(0.065, 10, 8), toon('#e8453c'), { width: 1.4 });
  finial.position.y = 0.30;
  canopy.add(finial);
  umb.add(canopy);
  umb.position.set(2.35, 0, -1.35);
  umb.rotation.z = -0.11;
  grp.add(umb);

  // Striped Beach Towel under Umbrella
  const towel = new THREE.Group();
  const tBase = solid(new THREE.BoxGeometry(1.22, 0.026, 1.92), toon('#3498e8'), { width: 1.4, shadow: false });
  const tStripe1 = new THREE.Mesh(new THREE.BoxGeometry(1.23, 0.029, 0.24), flat('#fff9f0'));
  tStripe1.position.z = -0.52;
  const tStripe2 = new THREE.Mesh(new THREE.BoxGeometry(1.23, 0.029, 0.24), flat('#fff9f0'));
  tStripe2.position.z = 0.52;
  towel.add(tBase, tStripe1, tStripe2);
  towel.position.set(2.2, 0.015, -0.62);
  towel.rotation.y = 0.24;
  grp.add(towel);

  // 8. Multi-Panel 6-Color Striped Beach Ball on Left
  const ball = new THREE.Group();
  const panelColors = ['#ff4b42', '#fff9f0', '#ffd230', '#fff9f0', '#2b95ff', '#fff9f0'];
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12, (i / 6) * Math.PI * 2, (1 / 6) * Math.PI * 2),
      toon(panelColors[i])
    );
    ball.add(seg);
  }
  const ballInk = new THREE.Mesh(
    new THREE.SphereGeometry(0.286, 18, 14),
    new THREE.MeshBasicMaterial({ color: '#1d1530', side: THREE.BackSide })
  );
  ball.add(ballInk);
  ball.position.set(-2.15, 0.28, -0.45);
  grp.add(ball);

  // 9. Sunny Beach Lighting Rig (active only when beachGroup is visible)
  const sun = new THREE.DirectionalLight(new THREE.Color(1.0, 0.96, 0.88), Math.PI * 1.15);
  sun.position.set(4.5, 9.2, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 28 });
  sun.shadow.normalBias = 0.014;
  const amb = new THREE.AmbientLight(new THREE.Color(0.58, 0.76, 0.96), Math.PI * 0.72);
  grp.add(sun, sun.target, amb);

  live.push((t) => {
    uTime.value = t;
    ball.position.y = 0.28 + Math.abs(Math.sin(t * 1.6)) * 0.014;
    ball.rotation.y = t * 0.25;
  });

  return { group: grp, update: (t) => { for (const f of live) f(t); } };
}
