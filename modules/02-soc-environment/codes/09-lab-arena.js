/* =====================================================================
 * SOC environment extract — lab re-implementation (our own code, render-lab.html)
 * These four functions are the lab's independent re-implementation of the original
 * environment (already formatted). They reference lab globals (T, G, S, ES, TS, IX, ...).
 * ===================================================================== */

/* ----- function makeNoise ----- */
function makeNoise(r = 256) {
    let t = 7; const e = () => (t = t * 16807 % 2147483647) / 2147483647;
    const lat = l => {
      const c = Float32Array.from({ length: l * l }, e);
      return (h, u) => {
        h *= l; u *= l; const d = Math.floor(h), f = Math.floor(u), p = h - d, x = u - f;
        const px = p * p * (3 - 2 * p), xx = x * x * (3 - 2 * x), m = (g, _) => c[(_ % l + l) % l * l + (g % l + l) % l];
        return lerp(lerp(m(d, f), m(d + 1, f), px), lerp(m(d, f + 1), m(d + 1, f + 1), px), xx);
      };
    };
    const n = [0, 1].map(() => [lat(5), lat(11), lat(23), lat(47)]), s = [.46, .28, .17, .09], a = new Uint8Array(r * r * 4);
    for (let y = 0; y < r; y++) for (let x = 0; x < r; x++) {
      const h = (y * r + x) * 4, u = n.map(f => f.reduce((p, fn, m) => p + fn(x / r, y / r) * s[m], 0));
      let d = 0; n[0].forEach((f, p) => { d += (1 - Math.abs(2 * f(x / r, y / r) - 1)) * s[p]; });
      a[h] = clamp((u[0] - .2) / .6) * 255; a[h + 1] = clamp((u[1] - .2) / .6) * 255; a[h + 2] = clamp(d) * 255; a[h + 3] = 255;
    }
    const o = new T.DataTexture(a, r, r, T.RGBAFormat);
    o.wrapS = o.wrapT = T.RepeatWrapping; o.minFilter = T.LinearMipmapLinearFilter; o.magFilter = T.LinearFilter; o.generateMipmaps = true; o.needsUpdate = true;
    return o;
  }

/* ----- function makeInk ----- */
function makeInk(share = null) {
    const uw = share ? share.u : null;
    const m = new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: {
        uRes: G.uRes, uFog: G.uFog, uFogAt: G.uFogAt,
        uKeep: uw ? uw.uKeep : { value: 0 },
        uWidth: uw ? (uw.uWidth ||= { value: 1 }) : { value: 1 },
        uInk: { value: new T.Color('#1d1530') },
      },
      vertexShader: `#include <common>
#include <skinning_pars_vertex>
attribute float line; uniform vec2 uRes; uniform float uWidth; varying float vD;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vec3 n = normalize(mat3(modelViewMatrix) * objectNormal); vec4 p = projectionMatrix * mv;
  float px = line * uWidth * min(uRes.x, uRes.y) / 1080.0 * clamp(5.5 / max(0.1, -mv.z), 0.4, 1.35); p.xy += n.xy * px * 2.0 / uRes * p.w; p.z += 0.0004 * p.w; vD = -mv.z; gl_Position = p; }`,
      fragmentShader: `uniform vec3 uInk, uFog; uniform vec2 uFogAt; uniform float uKeep; varying float vD; void main(){ gl_FragColor = vec4(mix(uInk, uFog, smoothstep(uFogAt.x, uFogAt.y, vD)), uKeep); }`,
    });
    inkUniforms.push(m);
    return m;
  }

/* ----- function makeToon ----- */
function makeToon({ map = null, side = T.FrontSide, plain = false, color = '#ffffff', stage = '', share = null } = {}) {
    const mat = new T.MeshToonMaterial({ color, map, side, vertexColors: !plain });
    const u = share ? share.u : { uFlash: { value: 0 }, uFlashC: { value: new T.Color(1, 1, 1) }, uKeep: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) }, uThresh: { value: 0.555 }, uSheen: { value: 1 }, uRim: { value: 1 } };
    if (!share) toonUs.push(u);
    mat.u = u;
    mat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, u, { uSun: G.uSun, uFocus: G.uFocus, uNoise: G.uNoise, uRefl: G.uRefl, uReflK: G.uReflK, uRes: G.uRes, uMood: G.uMood, uUnder: G.uUnder });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${plain ? '' : 'attribute float kind;'} varying float vKind; varying vec3 vW;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvKind = ${plain ? '0.0' : 'kind'};`)
        .replace('#include <project_vertex>', `#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vKind; varying vec3 vW; uniform float uFlash, uKeep, uReflK, uMood, uUnder, uThresh, uSheen, uRim; uniform vec3 uFlashC, uTint, uSun, uFocus; uniform vec2 uRes; uniform sampler2D uNoise, uRefl;\n#define WALLH 3.375\n#define WALLR 10.5`)
        .replace('#include <gradientmap_pars_fragment>', plain ? GRAD_PLAIN : GRAD_CHAR)
        .replace('#include <color_fragment>', `#include <color_fragment>\nif (uUnder > 0.5 && vW.y < 0.035) discard;\n{ diffuseColor.rgb *= uTint; vec3 own = vKind > 0.5 ? vec3(0.17, 0.09, 0.11) : vec3(0.0); totalEmissiveRadiance += diffuseColor.rgb * own; diffuseColor.rgb *= 1.0 - own; }`)
        .replace('#include <dithering_fragment>', `vec3 c = gl_FragColor.rgb; float lit = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(0.001, dot(diffuseColor.rgb, vec3(0.8))), 0.0, 1.0); ${plain ? (ES[stage] || '') : TS} gl_FragColor = vec4(mix(c, uFlashC, uFlash), uKeep);`);
    };
    mat.customProgramCacheKey = () => 'lab-toon-' + plain + stage;
    return mat;
  }

/* ----- function buildArena ----- */
function buildArena(data, imgs) {
    const solid = new T.Scene(), light = new T.Scene();
    solid.fog = new T.Fog('#141a44', 15, 58); solid.fog.color = G.uFog.value;
    const parts = {}, notInMirror = [];
    solid.userData.notInMirror = notInMirror; light.userData.notInMirror = [];
    const V3 = (x, y, z) => new T.Vector3(x, y, z);

    // --- sky dome
    const sky = new T.Mesh(new T.SphereGeometry(100, 24, 12), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(mix(vec3(0.0045, 0.006, 0.034), vec3(0.0014, 0.002, 0.011), smoothstep(0.0, 0.5, h)), 0.0); }',
    }));
    sky.renderOrder = -10; sky.frustumCulled = false; solid.add(sky); parts.sky = sky;

    // --- lights
    const PI = Math.PI;
    const sun = new T.DirectionalLight(new T.Color().setRGB(.92, .85, .76), PI);
    const sunDir = V3(-1.4, 5.4, 2.6).normalize();
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    { const c = sun.shadow.camera; c.left = c.bottom = -6.4; c.right = c.top = 6.4; c.near = 1; c.far = 26; sun.shadow.bias = -8e-4; sun.shadow.normalBias = .02; sun.shadow.radius = 2.2; }
    solid.add(sun, sun.target);
    const ambient = new T.AmbientLight(new T.Color().setRGB(.15, .145, .34), PI); solid.add(ambient);
    G.uSun.value.copy(sunDir);
    const fires = [0, 1, 2].map(() => { const q = new T.PointLight('#4aa8ff', 0, 7, 1.6); q.position.set(0, -5, 0); solid.add(q); return q; });

    // --- scaled pit group
    const u = new T.Group(); u.scale.setScalar(IA); solid.add(u);

    const floorTex = socTex(imgs.floor, { aniso: 16 });
    const floorMat = makeToon({ map: floorTex, plain: true, stage: 'floor' });
    const floor = new T.Mesh(new T.CircleGeometry(8.4, 96).rotateX(-PI / 2), floorMat);
    floor.receiveShadow = true; u.add(floor); parts.floor = floor;

    const wallTex = socTex(imgs.wall, { repeat: true, aniso: 16 }); wallTex.repeat.x = -1;
    const wallMat = makeToon({ map: wallTex, side: T.BackSide, plain: true, stage: 'wall' });
    const wall = new T.Mesh(new T.CylinderGeometry(8.4, 8.4, 2.7, 120, 1, true), wallMat);
    wall.position.y = 1.35; wall.receiveShadow = true; u.add(wall); parts.wall = wall;

    const groundMat = makeToon({ plain: true, color: '#4a4f7c', stage: 'set' });
    const ground = new T.Mesh(new T.CircleGeometry(46, 48).rotateX(-PI / 2), groundMat);
    ground.position.y = -.03; u.add(ground); parts.ground = ground;
    notInMirror.push(floor, ground);

    // --- set pieces (18,372 verts, vertex-coloured toon, kind = 0)
    {
      const pos = typed(data.pos, Float32Array), nor = typed(data.nor, Int8Array), col = typed(data.col, Uint8Array), tri = typed(data.tri, Uint32Array);
      const n = pos.length / 3, colors = new Float32Array(n * 3), kind = new Float32Array(n), c = new T.Color();
      for (let q = 0; q < n; q++) { c.setRGB(col[q * 3] / 255, col[q * 3 + 1] / 255, col[q * 3 + 2] / 255, T.SRGBColorSpace); colors[q * 3] = c.r; colors[q * 3 + 1] = c.g; colors[q * 3 + 2] = c.b; }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.BufferAttribute(nor, 3, true));
      g.setAttribute('color', new T.BufferAttribute(colors, 3));
      g.setAttribute('kind', new T.BufferAttribute(kind, 1));
      g.setIndex(new T.BufferAttribute(tri, 1));
      const setMat = makeToon({ side: T.DoubleSide, stage: 'set' });
      const set = new T.Mesh(g, setMat); set.frustumCulled = false; u.add(set); parts.set = set;
      registerSwap(set, setMat, { vertexColors: true, side: T.DoubleSide });
    }
    // --- set ink hull (16,504 verts, per-vertex width w/40)
    {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(typed(data.ink.pos, Float32Array), 3));
      g.setAttribute('normal', new T.BufferAttribute(typed(data.ink.nor, Int8Array), 3, true));
      g.setAttribute('line', new T.BufferAttribute(Float32Array.from(typed(data.ink.w, Uint8Array), q => q / 40), 1));
      g.setIndex(new T.BufferAttribute(typed(data.ink.tri, Uint32Array), 1));
      const ink = new T.Mesh(g, makeInk()); ink.frustumCulled = false; u.add(ink); parts.setInk = ink;
    }

    // --- crowd: one instanced draw call for 943 billboards (8×8 character atlas)
    const crowdU = { T: { value: 0 }, hype: { value: .35 } };
    {
      const E = new Float32Array(typed(data.at, Float32Array)), L = new Float32Array(typed(data.who, Float32Array));
      for (let q = 0; q < E.length; q++) E[q] *= IA;
      const g = new T.InstancedBufferGeometry(), plane = new T.PlaneGeometry(1, 1).translate(0, .5, 0);
      g.index = plane.index; g.attributes.position = plane.attributes.position; g.attributes.uv = plane.attributes.uv;
      g.instanceCount = E.length / 3;
      g.setAttribute('at', new T.InstancedBufferAttribute(E, 3));
      g.setAttribute('who', new T.InstancedBufferAttribute(L, 4));
      const mat = new T.ShaderMaterial({
        transparent: true, depthTest: false, depthWrite: false,
        blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
        uniforms: { map: { value: socTex(imgs.crowd, { aniso: 4 }) }, tint: { value: new T.Color('#7076b8') }, uFog: G.uFog, uFogAt: G.uFogAt, uDepth: G.uDepth, uRes: G.uRes, uClip: G.uClip, ...crowdU },
        vertexShader: `attribute vec3 at; attribute vec4 who; uniform float T, hype; varying vec2 vu, vq; varying float vD, vL, vB, vF; void main(){ float s = who.y; vq = uv; vB = exp(-length(vec2(at.x, abs(at.z) - 14.0)) * 0.24); vF = step(1.0 - 0.0016 - hype * hype * 0.006, fract(sin(s * 91.7 + floor(T * 11.0) * 0.731) * 43758.5)); float wave = sin(T * (2.0 + fract(s * 7.3)) + s * 5.0), hop = abs(sin(T * (3.2 + fract(s * 3.1)) + s * 9.0)), up = step(1.0 - hype * 0.9, fract(s * 13.7 + floor(T * (0.35 + 0.3 * fract(s * 5.3)) + s) * 0.618)); vec4 c = viewMatrix * vec4(at + vec3(0.0, 0.03 * wave * (0.4 + hype) + up * hop * 0.22 * hype, 0.0), 1.0); vec3 uy = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float mirror = fract(s * 11.7) < 0.5 ? -1.0 : 1.0; c.xyz += vec3(position.x * 1.88 * who.z, 0.0, 0.0) + uy * position.y * 1.88 * who.z; float k = who.x + up * PEOPLE; vec2 cell = vec2(mod(k, COLS), floor(k / COLS)); vu = vec2((cell.x + 0.5 + (uv.x - 0.5) * mirror * 0.97) / COLS, 1.0 - (cell.y + 1.0 - uv.y * 0.97 - 0.015) / ROWS); vD = -c.z; vL = who.w; gl_Position = projectionMatrix * c; }`,
        fragmentShader: `uniform sampler2D map; uniform vec3 tint, uFog; uniform vec2 uFogAt; varying vec2 vu, vq; varying float vD, vL, vB, vF; ${XI} void main(){ vec4 t = texture2D(map, vu); float f = vF * smoothstep(0.17, 0.0, length((vq - vec2(0.5, 0.52)) * vec2(1.0, 1.0))); if (t.a < 0.3 && f < 0.02 || behindMe() < vD - 0.12) discard; vec3 c = t.rgb * tint * vL * (0.72 + 0.4 * vq.y) + t.rgb * vec3(1.5, 0.5, 0.1) * vB; gl_FragColor = vec4(mix(c, uFog, smoothstep(uFogAt.x, uFogAt.y, vD)) + f * f * vec3(5.0, 5.4, 6.4), max(smoothstep(0.3, 0.7, t.a), f)); }`,
        defines: { PEOPLE: data.people.toFixed(1), COLS: data.cols.toFixed(1), ROWS: data.rows.toFixed(1) },
      });
      const crowd = new T.Mesh(g, mat); crowd.frustumCulled = false; crowd.renderOrder = 0; light.add(crowd); parts.crowd = crowd; light.userData.notInMirror.push(crowd);
    }

    // --- four fake volumetric spotlight cones + lamp spheres
    const lampMat = new T.MeshBasicMaterial({ color: new T.Color().setRGB(2.3, 2.4, 2.7), fog: false });
    const coneMat = new T.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      uniforms: { uT: G.uT, uNoise: G.uNoise, uDepth: G.uDepth, uRes: G.uRes, uClip: G.uClip },
      vertexShader: 'varying vec2 v; varying vec3 n, e; varying float vD; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(mat3(modelViewMatrix) * normal); e = normalize(-m.xyz); vD = -m.z; gl_Position = projectionMatrix * m; }',
      fragmentShader: `varying vec2 v; varying vec3 n, e; varying float vD; uniform float uT; uniform sampler2D uNoise; ${XI} void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 1.7), k = pow(v.y, 1.35) * 0.15 + 0.016, d = 0.7 + 0.6 * texture2D(uNoise, vec2(v.x * 2.0 + uT * 0.01, v.y * 0.6 + uT * 0.02)).r; gl_FragColor = vec4(vec3(0.42, 0.52, 1.0) * f * k * d * clamp((behindMe() - vD) * 0.6, 0.0, 1.0) * smoothstep(0.4, 2.5, vD), 0.0); }`,
    });
    parts.spots = [];
    for (const [q, Y, St, Dt] of [[-6.2, -6.5, -1, -.2], [6.2, -6.5, 1, -.2], [-2.2, -8.5, .4, -1.4], [2.4, -8.5, -.4, -1.4]]) {
      const K = V3(q, 9.7, Y).multiplyScalar(IA), rt = V3(St, 0, Dt).multiplyScalar(IA), ct = rt.clone().sub(K), Nt = ct.length(); ct.normalize();
      const lamp = new T.Mesh(new T.SphereGeometry(.4, 16, 10), lampMat); lamp.position.copy(K).addScaledVector(ct, .6); solid.add(lamp);
      const cone = new T.Mesh(new T.CylinderGeometry(.42, 3.1, Nt, 40, 1, true), coneMat);
      cone.position.copy(K).addScaledVector(ct, Nt / 2); cone.quaternion.setFromUnitVectors(V3(0, -1, 0), ct); cone.renderOrder = 3; cone.frustumCulled = false; light.add(cone);
      light.userData.notInMirror.push(cone); parts.spots.push({ lamp, cone });
    }

    // --- 420 additive dust motes around the pit
    {
      const P = new Float32Array(1260), S = new Float32Array(420);
      for (let rt = 0; rt < 420; rt++) { const ang = Math.random() * TAU, rr = Math.sqrt(Math.random()) * 9.5; P[rt * 3] = Math.sin(ang) * rr; P[rt * 3 + 1] = Math.random() * 5.5 + .1; P[rt * 3 + 2] = Math.cos(ang) * rr; S[rt] = Math.random(); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('s', new T.BufferAttribute(S, 1));
      const motes = new T.Points(g, new T.ShaderMaterial({
        transparent: true, depthTest: false, depthWrite: false,
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
        uniforms: { uT: G.uT, uDepth: G.uDepth, uRes: G.uRes, uClip: G.uClip, uFocus: G.uFocus },
        vertexShader: `attribute float s; uniform float uT; uniform vec2 uRes; uniform vec3 uFocus; varying float vD, k; void main(){ vec3 p = position; float t = uT * (0.10 + 0.12 * s) + s * 40.0; p += vec3(sin(t * 1.3 + s * 9.0), sin(t * 0.9 + s * 23.0) * 0.6, cos(t * 1.1 + s * 5.0)) * 0.7; vec4 m = viewMatrix * vec4(p, 1.0); vD = -m.z; k = (0.25 + 0.75 * pow(0.5 + 0.5 * sin(uT * (0.6 + s) + s * 60.0), 3.0)) * smoothstep(8.5, 2.0, length(p.xz - uFocus.xz)) * smoothstep(0.5, 1.6, vD); gl_PointSize = clamp((2.0 + 2.6 * s) * uRes.y / 1080.0 * 5.0 / max(vD, 0.5), 1.2, 9.0); gl_Position = projectionMatrix * m; }`,
        fragmentShader: `varying float vD, k; ${XI} void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r) * k * step(vD, behindMe()); gl_FragColor = vec4(vec3(0.85, 0.82, 1.0) * a * 0.5, 0.0); }`,
      }));
      motes.frustumCulled = false; motes.renderOrder = 4; light.add(motes); light.userData.notInMirror.push(motes); parts.motes = motes;
    }

    // --- scoreboard (canvas 2048×840, both ends of the pit)
    {
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 840;
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const Q = new T.Mesh(new T.BoxGeometry(6.6, 2.75, .4), makeToon({ plain: true, color: '#14163a', stage: 'set' }));
      const Wm = new T.Mesh(new T.PlaneGeometry(6.2, 2.5), new T.MeshBasicMaterial({ map: tex, fog: false })); Wm.material.color.setScalar(1.7); Wm.position.z = .21;
      parts.boards = [0, 1].map(q => { const g = new T.Group(); g.add(q ? Q.clone() : Q, q ? Wm.clone() : Wm); g.position.set(0, 6.2, q ? 11.6 : -11.6); g.rotation.y = q ? PI : 0; u.add(g); return g; });
      notInMirror.push(...parts.boards);
      const say = t => {
        const n = cv.getContext('2d'), s = cv.width, a = cv.height; n.fillStyle = '#080920'; n.fillRect(0, 0, s, a);
        n.textAlign = 'center'; n.textBaseline = 'middle'; n.save(); n.scale(2, 2);
        const o = s / 2, l = a / 2;
        n.font = 'italic 800 210px Kanit, "Arial Black", sans-serif';
        n.shadowColor = '#ff7a14'; n.shadowBlur = 34; n.fillStyle = '#ffa24a'; n.fillText(t, o / 2, l * .54); n.shadowBlur = 0; n.restore();
        n.fillStyle = 'rgba(8,9,32,0.32)'; for (let h = 0; h < a; h += 9) n.fillRect(0, h, s, 3);
        tex.needsUpdate = true;
      };
      say('SUNOFCODE'); parts.say = say;
    }

    // --- runtime state
    const st = { t: 0, hype: .35, speed: 1 };
    const arena = {
      solid, light, parts, sun, sunDir, ambient, fires, crowdU, floorMat, wallMat, groundMat, floorTex, wallTex,
      update(dt, focus, hypeTarget) {
        G.uFocus.value.lerp(focus, Math.min(1, dt * 2.2));
        st.hype += (hypeTarget - st.hype) * Math.min(1, dt * 2.5);
        st.t += dt * (.8 + st.hype) * st.speed;
        crowdU.T.value = st.t; crowdU.hype.value = st.hype;
        sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(sunDir, 14);
      },
      setSunDir(dir) { sunDir.copy(dir).normalize(); G.uSun.value.copy(sunDir); },
      setShadow(size) { if (sun.shadow.mapSize.x === size) return; sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } },
      setSpeed(v) { st.speed = v; },
    };
    return arena;
  }
