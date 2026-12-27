# SOC Environment Inventory (charactor shivay cha scene)

**He kay ahe:** Original SOC game madhla **charactor shivay cha purna scene** — environment, objects, lighting, crowd, scoreboard, reflection, toon stage-shading, post-processing ani te kontya gameplay values varun chaltat tyacha detail. Sagle numbers original code madhun kadhle aahet:

- `game/game.js` madhle **`Hu`** (arena builder, offset ~790,553–802,071), **`Ki`** (toon material, ~754,504–756,863), **`Lt` + `Xi` + `TS` + `ip` + `ES`** (~750,491–754,504), **`sr`** (ink material, ~756,863–757,837), **`RS`** (noise, ~757,837–758,594), **`Ou`** (renderer: `build()` mirror targets, `mirror()`, `draw()`, ~759,463–772,910), **`Zu#lights()`** (~852,521–854,041).
- `game/pit.js` (pit geometry data + 3 textures).

> He sagle original SunOfCode code/assets varun **read-only** kadhle aahet — originals kahich badaleli nahit. Private study sathi; publicly redistribute karu naka.

---

## 1. Ek nazaret

| # | Object / System | Kiti | Kothe / scene | Ek line madhe |
|---|---|---:|---|---|
| 1 | Sky dome | 1 | solid | 100 m sphere, dark navy gradient (horizon → zenith), fog-free |
| 2 | Sun (DirectionalLight) | 1 | solid | warm white π intensity, 61.3° elevation, 4096² shadows, focus follow |
| 3 | Ambient light | 1 | solid | cool blue-violet `(0.15, 0.145, 0.34)` × π |
| 4 | `fires` PointLights | 3 | solid | dynamic blue/gold lights (Sable hand, player aura, VFX lit), default 0 |
| 5 | Fog | 1 | solid | `#141a44`, near 15, far 58 |
| 6 | Floor | 1 | solid (mirror surface) | Circle 8.4 local → **10.5 m** radius, `pit-floor.webp` 4096², stage "floor" |
| 7 | Wall | 1 | solid (in mirror) | Cylinder radius 10.5 m × **3.375 m**, `pit-wall.webp` 8192×1024, neon amber strip @ 2.54 m |
| 8 | Outer ground | 1 | solid | Circle **57.5 m**, flat `#4a4f7c`, stage "set" |
| 9 | Set mesh | 18,372 v / 32,272 t | solid (in mirror) | raw vertex-coloured scenery up to 13.95 m, stage "set" |
| 10 | Set ink hull | 16,504 v / 30,424 t | solid (in mirror) | inverted-hull outline, ink `#1d1530` |
| 11 | Scoreboards | 2 | solid | 2048×840 canvas, HDR ×1.7, amber italic text + scanlines, world (0, 7.75, ±14.5) |
| 12 | Lamp spheres | 4 | solid | radius 0.4, HDR `(2.3, 2.4, 2.7)` at the 4 floodlight positions |
| 13 | Crowd | 943 instances | **light** (overlay) | billboard atlas 32 people × 2 poses, hype-driven jump + sparkle + warm rim |
| 14 | Spotlight cones | 4 | **light** (overlay) | fake volumetric additive blue cones (no real light) |
| 15 | Dust motes | 420 points | **light** (overlay) | additive twinkling dust, only near focus pool |
| 16 | Noise atlas | 256×256 RGBA | uniform | deterministic procedural value noise (`RS()`, seed 7) |
| 17 | Floor mirror | 2 targets (`m`, `m2`) | renderer | half-res blurry Fresnel reflection on wet-concrete floor |
| 18 | Post stack | a / AO / mLines / b / bloom / mEdge | renderer | AO, ink edge lines, additive light pass, bloom mips, final edge/shock |
| 19 | FX layer (`Yu`) | particles/rings/scars/spikes | solid + light | flame, dust, spark, glow, star, rings, debris, trails (separate class) |

**Mhat: original madhe vegla props (khurchi, table, door, crate, torch…) nahit.** Set = fakt `pit.js` madhla raw mesh. Navin object pahije asel tar add karav lagel.

---

## 2. Scene structure — 2 scenes

| Scene | Kay asta | Render |
|---|---|---|
| **`solid`** | Sky, lights, pit group (floor, wall, outer ground, set, set ink, scoreboards, lamp spheres), characters, FX | Main HDR buffer (`a`), clear colour `#090c28`, fog sobat |
| **`light`** | Crowd, 4 cones, 420 motes | Main scene nantar **additive overlay pass** (`b`) — he khare light denat nahit, fakt glow detaat |

Pit cha pura group **`scale = 1.25`** (`Ia`) var aahe. Constants: `Ia = 1.25`, `Zi = 8.4 × 1.25 = 10.5` (wall radius), `$i = 10.5 − 1.5 = 9.0 m` (playable radius), `qn = 15` bones, `zu = 30` fps, `hn = 2π`.

---

## 3. Lighting

### 3.1 Sun — DirectionalLight
| Property | Value |
|---|---|
| Colour (linear) | `(0.92, 0.85, 0.76)` warm white |
| Intensity | **π ≈ 3.1416** |
| Direction | `normalize(-1.4, 5.4, 2.6)` ≈ `(-0.2275, 0.8775, 0.4225)` |
| Elevation / azimuth | **61.3° / −28.3°** |
| castShadow | yes, map **4096 × 4096** (low/soft quality: **1024**) |
| Shadow camera | Ortho ±6.4 m (box 12.8 m), near 1, far 26 |
| Bias / normalBias / radius | −0.0008 / 0.02 / 2.2 |
| Follow | `sun.position = focus + sunDir × 14`; `sun.target = focus` |
| Update | `shadowMap.autoUpdate = false`, manual `needsUpdate` pratyek frame |

### 3.2 Ambient — AmbientLight
- Colour linear `(0.15, 0.145, 0.34)`, intensity **π** → shadow side **cool blue-violet** yeto (black nahi).

### 3.3 Fog
- `THREE.Fog('#141a44', 15, 58)`. Sky fog-free; 58 m nantar sagla fog madhe milto.

### 3.4 `fires` — 3 dynamic PointLights (game varun)
Sagle `#4aa8ff` default, `distance 7`, `decay 1.6`, default intensity **0** ani `(0, −5, 0)` la parked. Fade = exponential (`r + (t − r)(1 − e^(−speed·dt))`).

| Light | Colour | Intensity (target) | Position |
|---|---|---|---|
| `fires[0]` | `#3f9dff` | Sable: **2.2** normal / **5** hot / **16** beam, KO la 0; flicker `a = 0.85 + 0.15 sin(31t) + 0.1 sin(47t)` | Sable chya hatak |
| `fires[1]` | `#7ff6ff` (Fen) / `#ffb340` (Boone) | **4 × a** joparyant aura/power active, nahitar 0 | Player chya hatak |
| `fires[2]` | `FS[col]` (aura palette) | VFX "lit": **3.5 + 5.5 × k** | `fx.lit` point, camera kade 0.55 m push, y ≥ 0.5 |

### 3.5 `uMood` — Sable hot form
- Target: `ai.hot && ph === "fight" ? 1 : 0`, lerp speed **1.6**.
- Floor + wall shader: `c = mix(c, c × vec3(0.72, 0.9, 1.25), uMood × 0.7)` → arena **cool blue** hoto.

### 3.6 Spotlights
- Khare light **nahit** — fakt additive cones + lamp spheres (point 6).

---

## 4. Sky dome
- `SphereGeometry(100, 24, 12)`, **BackSide**, depthWrite false, fog false, `renderOrder = −10`, `frustumCulled = false`.
- Shader: `h = normalize(position).y`; `colour = mix(horizon, zenith, smoothstep(0.0, 0.5, h))`
  - Horizon: `vec3(0.0045, 0.006, 0.034)`
  - Zenith: `vec3(0.0014, 0.002, 0.011)`
- Result: **almost black navy void** — tare, chandra, mhag kahi nahi.

---

## 5. Pit geometry (group scale 1.25)

| Object | Geometry (local) | World size / position | Material + texture | Mirror madhe? |
|---|---|---|---|---|
| **Floor** | `CircleGeometry(8.4, 96)` rot −π/2 | radius **10.5 m**, y 0 | Toon `stage:"floor"`, `pit-floor.webp` **4096²**, aniso 16, plain, receiveShadow | ❌ (toch mirror) |
| **Wall** | `CylinderGeometry(8.4, 8.4, 2.7, 120, 1, true)`, y 1.35 | radius **10.5 m**, height **3.375 m** (WALLH), open | Toon `stage:"wall"`, **BackSide**, `pit-wall.webp` **8192×1024**, repeat, `repeat.x = −1`, aniso 16, receiveShadow | ✅ |
| **Outer ground** | `CircleGeometry(46, 48)` rot −π/2, y −0.03 | radius **57.5 m**, y **−0.0375** | Toon `stage:"set"`, plain **`#4a4f7c`**, no texture | ❌ |
| **Set mesh** | `pit.pos` Float32 **18,372 verts**, `nor` Int8 norm, `col` Uint8 (sRGB→linear), `tri` Uint32 **32,272 tris**, `kind = 0` | X/Z ±46 → **±57.5 m**, Y −0.17..11.16 → **−0.21..13.95 m** | Toon `stage:"set"`, **DoubleSide**, vertexColors, no texture, frustumCulled false | ✅ |
| **Set ink hull** | `pit.ink.pos` **16,504 verts**, `nor`, `w` Uint8 → `line = w/40`, index **30,424 tris** | same bounds | Ink `sr()`: BackSide inverted hull, **`#1d1530`**, width pixel-based, fog, uKeep | ✅ |
| **Scoreboard × 2** | box + plane (point 9) | **(0, 7.75, ±14.5)** | `#14163a` toon + canvas screen | ❌ |
| **Lamp sphere × 4** | `SphereGeometry(0.4, 16, 10)` | at lamp K + 0.6 m along axis | `MeshBasicMaterial` `(2.3, 2.4, 2.7)`, fog false | ✅ |

Mirror exclusion list: **floor, outer ground, crowd, 4 cones, 420 motes, 2 scoreboards** (`notInMirror`). Mirror madhe disat: **wall, set, set ink, lamp spheres, characters**.

---

## 6. Four fake floodlights

| # | Local lamp (×1.25 → world) | Aim local (→ world target) | Cone length |
|---|---|---|---|
| 1 | (−6.2, 9.7, −6.5) → (−7.75, 12.125, −8.125) | (−1, −0.2) → (−1.25, 0, −0.25) | ≈ 15.9 m |
| 2 | (6.2, 9.7, −6.5) → (7.75, 12.125, −8.125) | (1, −0.2) → (1.25, 0, −0.25) | ≈ 15.9 m |
| 3 | (−2.2, 9.7, −8.5) → (−2.75, 12.125, −10.625) | (0.4, −1.4) → (0.5, 0, −1.75) | ≈ 15.4 m |
| 4 | (2.4, 9.7, −8.5) → (3.0, 12.125, −10.625) | (−0.4, −1.4) → (−0.5, 0, −1.75) | ≈ 15.4 m |

- **Lamp colour** `(2.3, 2.4, 2.7)` HDR basic → bloom madhe chamakta.
- **Cone**: `CylinderGeometry(0.42, 3.1, Nt, 40, 1, true)`, additive One/One, depthTest false, depthWrite false, DoubleSide, renderOrder 3, `light` scene, notInMirror.
- Shader: colour `vec3(0.42, 0.52, 1.0)`;
  - `f = pow(|dot(N, E)|, 1.7)` — soft volumetric edge
  - `k = pow(v.y, 1.35) × 0.15 + 0.016` — lamp javal bright, jaminivar haluvar
  - `d = 0.7 + 0.6 × noise(v.xy + uT)` — shimmer
  - `clamp((behindMe() − vD) × 0.6, 0, 1)` — samor alelya vastu mage cut
  - `smoothstep(0.4, 2.5, vD)` — camera javal fade

---

## 7. Crowd — 943 billboard instances

| Aspect | Detail |
|---|---|
| Count / draw | **943** instances, 1 draw call (`InstancedBufferGeometry`), `light` scene |
| Per-instance data | `at` (x, y, z) × 1.25 world; `who` = (sprite index, seed, scale, brightness) |
| Geometry | `PlaneGeometry(1, 1)` bottom-center pivot |
| Atlas | `pit-crowd.webp` **2048²**, **8×8 = 64 cells** = **32 people × 2 poses** (normal + cheer), aniso 4 |
| Size | height **1.88 × who.z** m; world-aligned billboard |
| Mirror flip | 50% (`fract(s × 11.7) < 0.5`) |
| Tint | `#7076b8` × `who.w` × `(0.72 + 0.4 × uv.y)` |
| Warm rim | `tex × vec3(1.5, 0.5, 0.1) × exp(−length(vec2(at.x, \|at.z\| − 14)) × 0.24)` — scoreboard bajula orange rim |
| Sway | `0.03 × sin(T × (2 + fract(s×7.3)) + s×5) × (0.4 + hype)` |
| Jump | fraction `hype × 0.9`; height `0.22 × hype × \|sin(T × (3.2 + fract(s×3.1)) + s×9)\|`; cell `who.x + PEOPLE` |
| Sparkle | `step(1 − 0.0016 − hype² × 0.006, hash)`, flash `f² × vec3(5.0, 5.4, 6.4)` at `(0.5, 0.52)` radius 0.17 — hype 0.35 la ~0.23%/frame, hype 1 la ~0.76% |
| Alpha / depth | depthTest false, depthWrite false; custom blend srcAlpha/1−srcAlpha + alpha Zero/One; soft depth `behindMe() < vD − 0.12` discard; `a < 0.3` discard |
| Fog | `mix(colour, uFog, smoothstep(15, 58, vD))` |
| Time `T` | `dt × (0.8 + hype)` (Still Minute madhe arena time 0 → crowd sthir) |
| Hype | default **0.35**, lerp `dt × 2.5` |
| Hype driver (original) | `phase === "end" ? 1 : clamp(0.32 + combo × 0.07 + kick × 0.5)`; `kick` decay `× (1 − dt×0.5)` |
| Audio link | crowd bed volume `still > 0 ? 0.04 : 0.42 + 0.6 × hype` |

---

## 8. Dust motes — 420 additive points

| Aspect | Detail |
|---|---|
| Count | **420** `THREE.Points`, `light` scene, renderOrder 4, depthTest false, additive One/One |
| Distribution | angle random, radius `sqrt(rand) × 9.5 m`, y `0.1 .. 5.6 m` (unscaled) |
| Drift | `p += vec3(sin(t×1.3 + s×9), sin(t×0.9 + s×23)×0.6, cos(t×1.1 + s×5)) × 0.7`; `t = uT×(0.10 + 0.12s) + s×40` |
| Twinkle | `k = 0.25 + 0.75 × sin³(uT×(0.6 + s) + s×60)` |
| Focus pool | `smoothstep(8.5, 2.0, \|p.xz − uFocus.xz\|)` — fakt action javal |
| Near fade | `smoothstep(0.5, 1.6, vD)` |
| Size | `clamp((2 + 2.6s) × uRes.y/1080 × 5 / max(vD, 0.5), 1.2, 9.0)` px |
| Colour | `vec3(0.85, 0.82, 1.0) × a × 0.5`; soft disc `smoothstep(0.5, 0, r)`; geometry mage hide |

---

## 9. Scoreboards (2)

| Aspect | Detail |
|---|---|
| Placement | local `(0, 6.2, ±11.6)` → **world (0, 7.75, ±14.5)**, atamukh (inward) (rotation.y 0 / π), `notInMirror` |
| Box | `BoxGeometry(6.6, 2.75, 0.4)` → world **8.25 × 3.44 × 0.5 m**, toon `#14163a`, `stage:"set"` |
| Screen | `PlaneGeometry(6.2, 2.5)` at local z = +0.21, `MeshBasicMaterial` + CanvasTexture (SRGB), colour **× 1.7** (HDR → bloom), **fog:false** |
| Canvas | **2048 × 840**; bg `#080920`; drawing scale(2, 2) → 1024 × 420 logical |
| Font | **italic 800**, `Kanit` (online Google font; offline fallback `"Arial Black"`), **210 px**, auto-shrink **−6 px** steps while width > 90% (min 40 px) |
| Text | fill **`#ffa24a`**, shadow **`#ff7a14`** blur **34**; y = 0.54H (or 0.42H with subtitle) |
| Subtitle | main 170 px; sub line **64 px** `Figtree`/`Segoe UI` `#8fb4ff` at 0.8H |
| CRT | scanlines: every **9 px**, **3 px** bar `rgba(8,9,32,0.32)` |
| Default | `SUNOFCODE` |
| API | `arena.say(text, sub = "")` → canvas redraw + `boardTex.needsUpdate` |
| Messages | `SUNOFCODE` · `<NAME> VS SABLE` · `FIGHT!` (go) · `STILL MINUTE` (time) · `PIT QUAKE` (gold) · `SHE IS ANGRY NOW` (blue) · `K.O.` (ko) |

---

## 10. Environment toon shading (`Ki` + `TS` / `ES`)

`Ki({map, side, plain, color, stage, share})` = `MeshToonMaterial` + `onBeforeCompile`. Uniforms: `uSun, uFocus, uNoise, uRefl, uReflK, uRes, uMood, uUnder` + per-material `uFlash, uFlashC, uKeep, uTint`.

- Vertex: `vKind = plain ? 0 : attribute kind`; `vW = world position`.
- **Gradient replace**: characters — `d = dot(N,L)×0.5 + 0.5`; threshold `e = kind > 1.5 ? 0.45 : 0.555`; `w = max(0.012, fwidth(d))`; `k = smoothstep(e − w×0.5, e + w×0.9, d)`; seam colour `skin ? (0.98,0.66,0.56) : (0.80,0.78,0.86)` → 1.0 over `e+0.02..e+0.16`; brightness `0.93 → 1.07`.
  - Stage materials (`floor/wall/set`): single `smoothstep(0.555 − w×0.4, 0.555 + w×0.8, d)`.
- **Emissive**: `own = kind > 0.5 ? (0.17, 0.09, 0.11) : 0`; `totalEmissiveRadiance += colour × own`; `diffuseColor.rgb *= 1 − own`.
- **Mirror clip**: `if (uUnder > 0.5 && vW.y < 0.035) discard;`
- Final: `lit = clamp(dot(directDiffuse, 1) / max(0.001, dot(diffuseColor, 0.8)), 0, 1)`; `gl_FragColor.rgb = mix(c, uFlashC, uFlash)`, alpha `uKeep`.

### 10.1 `TS` (characters only)
- Hemisphere: `c *= mix(vec3(0.70, 0.68, 0.80), vec3(1.05), smoothstep(−0.9, 0.75, dot(N, up)))`
- Floor proximity: `c *= mix(0.74, 1.0, smoothstep(−0.1, 0.95, vW.y))`
- Sheen: `sheen = mix(smoothstep(0.86,0.985,h)×0.13, smoothstep(0.80,0.99,h)×0.10, skin)`; head: `smoothstep(0.93,0.955,h)×0.26 + smoothstep(0.7,1.0,h)×0.08`; `c += sheen × (c×1.4 + vec3(0.35,0.36,0.42)) × lit`
- Cool rim: `smoothstep(0.46,0.62,f) × smoothstep(0.02,0.42, dot(N, normalize(0.82,0.42,−0.30)))` → `(1 − 0.6·skin) × (c×0.9 + vec3(0.16,0.24,0.42))`
- Warm rim: `smoothstep(0.52,0.70,f) × smoothstep(0.10,0.5, dot(N, normalize(−0.86,0.16,−0.35)))` → `c×0.6 + vec3(0.30,0.115,0.02)`

### 10.2 `ES` (environment stage shaders)
Shared (`ip`): `around = length(vW.xz − uFocus.xz × 0.75)`; **pool** `= smoothstep(9.6, 2.2, around) × 0.86 + 0.14 × smoothstep(5.9, 5.5, around)`.

**FLOOR**
- `p = vW.xz`; `pr = (0.8p.x − 0.6p.y, 0.6p.x + 0.8p.y)`
- `n1 = noise(p×0.053).r`, `n2 = noise(pr×0.21 + 0.3).g`, `n3 = noise(p×1.13).r×0.5 + noise(pr×1.71 + 0.4).r×0.5`, `n4 = noise(pr×7.3).b`, `far = smoothstep(16, 5, viewDist)`
- Worn concrete: `c *= 0.80 + 0.20×smoothstep(0.3, 0.7, n1) + 0.20×(n2 − 0.5) + (0.10×(n3 − 0.5) + 0.09×(n4 − 0.5))×far`
- Pool tint: `c *= mix(vec3(0.20, 0.20, 0.36), vec3(1.02, 0.93, 0.86), pool)`
- Mood: `c = mix(c, c × (0.72, 0.9, 1.25), uMood × 0.7)`
- Wall edge shadow: `edge = 10.5 − |p|; c *= mix(0.42, 1.0, smoothstep(0, 1.1, edge))`
- Reflection block → point 11

**WALL**
- `h = vW.y / 3.375`; `a = atan(vW.x, vW.z)`; `p = (a × 10.5, vW.y)`
- `n1 = noise(p×(0.06,0.03)).r`, `n2 = noise(p×(0.7,0.16)+0.2).g`, `n3 = noise(p×2).r`
- `c *= 0.82 + 0.26×(n1 − 0.1) + 0.2×(n2 − 0.5) + 0.12×(n3 − 0.5)`
- `near = smoothstep(14, 4, around)`
- `c *= mix(vec3(0.24, 0.23, 0.42), vec3(0.86, 0.78, 0.84), near × (0.55 + 0.45×smoothstep(0, 0.35, h)×smoothstep(1.25, 0.5, h)))`
- Vertical falloff: `mix(0.5, 1.0, smoothstep(0, 0.22, h)) × mix(0.55, 1.0, smoothstep(1.0, 0.86, h))`
- Mood blue shift `× 0.7`
- **Neon strip**: `strip = smoothstep(0.0065, 0.004, |h − 0.752|); c += strip × vec3(2.3, 0.78, 0.13)`; glow `c += vec3(0.55, 0.17, 0.025) × exp(−|h − 0.752| × 9) × 0.55` → **h 0.752 = 2.54 m height la HDR amber ring**

**SET**
- `c *= mix(vec3(0.34, 0.33, 0.52), vec3(0.95, 0.90, 0.92), smoothstep(14, 4, around) × mix(1.0, 0.35, smoothstep(3.375, 5.375, vW.y)))` — lamb dim blue-slate, javal warm vertex colour, **3.375–5.375 m var 35%** brightness (silhouette fade)

### 10.3 Noise (`RS`, `uNoise`)
- **256×256 RGBA** value-noise atlas; Park–Miller LCG `t = t×16807 % 2147483647`, seed `7`, smoothstep interpolation, 4 independent channels. Deterministic (har run la same).

---

## 11. Floor mirror / reflection

- Targets: `m` (scene res × quality.mirror, with depthTexture) + `m2` (same size, mipmaps, linear filter). `uReflK = m2 ? 1 : 0`.
- Mirror camera: camera matrixWorld cha y flip — elements `1, 5, 9, 13` ani `4, 5, 6` negate; projection copy.
- Pass order (in `mirror()`):
  1. Hide `notInMirror` objects (floor, outer ground, crowd, 4 cones, 420 motes, 2 scoreboards).
  2. `uRes = m.size`; `uDepth = m.depthTexture`; `uRefl = null`; **`uUnder = 1`**.
  3. Render `solid` scene (mirrored cam) → `m` (shader `vW.y < 0.035` discard).
  4. Blit `m` → `m2` via `mCopy` shader (`min(rgb, 6.0)` clamp).
  5. Render `light` scene → `m2` (mirrored).
  6. `uUnder = 0`; restore visibility; `uRes = full`; `uDepth = a.depthTexture`; `uRefl = m2.texture`.
- Floor shader reflection term:
  - `q = gl_FragCoord.xy / uRes` (y flip) `+ (vec2(n3, n2) − 0.5) × 0.012` (jitter ±0.006)
  - `o = 1.5 / uRes`; `r = (texLod(uRefl, q, 1.6)×2 + texLod(uRefl, q + o×(3,5), 2.2) + texLod(uRefl, q − o×(3,5), 2.2)) × 0.25`
  - `ndv = max(0, dot(viewDir, worldUp))`; `F = 0.10 + 0.72 × pow(1 − ndv, 2.6)`
  - `gloss = 0.45 + 0.55 × smoothstep(0.28, 0.62, n1×0.6 + n2×0.4)`
  - `c = mix(c, min(r, 3.0), clamp(F × gloss × uReflK, 0, 0.7))`

---

## 12. Post-processing (+ FX layer)

Renderer pass chain (`Ou.draw`):
1. `a` — scene HDR buffer (solid scene + mirror + shadows)
2. `o → o2` — AO half-res (`mSSAO` → `mSoft`)
3. `mLines` — ink edge lines from depth/normal + AO (`ppm`, `aoK`, `lineK`, `inkC`)
4. `b` — `mLines` + additive `light` scene pass
5. `g[0..5] → g2[0..4]` — bloom mip chain (6 mips down, 5 kept)
6. `mEdge` — final edge / shock-wave / flash / chromatic / hurt / fade → canvas

FX layer (`Yu`, separate class): flame / dust / spark / glow / star particles (colour ramps `Et`: blue, fire, time, gold, dust, white), rings, floor scars, debris, spikes, trails, `fx.lit` light source. Powers che timings `extract/powers.json` madhe aahet.

HUD (HP bars, power icons, timer, notes `PERFECT BLOCK`, `GUARD BROKEN`, `NICE DODGE`, `WALL SLAM`, `N HITS AT ONCE`) = DOM/CSS overlay, 3D scene cha bhag nahi.

---

## 13. Dynamic parameters (gameplay varun chalachnare)

| Parameter | Original driver | Effect |
|---|---|---|
| `focus` | Don fighters cha midpoint, **y 0.6** | Sun shadow box follow, floor/wall/set pool, motes pool, mirror |
| `hype` | `end ? 1 : clamp(0.32 + combo×0.07 + kick×0.5)` | Crowd jump %, sparkle %, crowd time speed `0.8+hype`, crowd audio |
| Arena `t` | `dt × (0.8 + hype)`; Still Minute madhe `dt = 0` | Crowd swing/jump/sparkle clock |
| `uT` | real time `Lt.uT += dt` | Cones shimmer, motes drift/twinkle, FX noise |
| `uMood` | Sable hot && fight → 1 (speed 1.6) | Floor + wall cool-blue shift |
| `fires[0..2]` | Sable fire state / player aura / `fx.lit` | Local point lights + flicker |
| `say(text, sub)` | Fight events | Scoreboard canvas redraw |
| `shadows(1024\|4096)` | Quality: small/soft → 1024, else 4096 | Shadow map resolution |
| Sun / Ambient / Fog | Fixed rig (default) | — |

---

## 14. Lab (`render-lab.html`) madhe kay aahe / kay Kami

**Ahe (original shi match, defaults same):**
- Sagle 10 layer + toggle: Sky dome, Floor, Wall, Outer ground, Set pieces, Set ink, Scoreboard, Crowd, Spotlights, Dust motes
- Sun elevation 61.3° / azimuth −28.3° / intensity 3.142 / colour; Ambient intensity + colour
- Fog near 15 / far 58 / colour `#141a44`
- Crowd hype 0.35 (slider 0–1), crowd time speed 1.00 (slider 0–2.5)
- Toon threshold 0.555 (glossy 0.45), sheen, rim, ink colour/width, material compare (Toon / Lambert / Standard / Normal)
- Pass viewer (HDR buffer, AO, lines+light, bloom, final), scene modes (Duel / Solo / Arena only)
- Mirror reflection pass (`m`, `m2`, `uReflK`), floor/wall/set `ES` stage shading, neon strip, pool
- `parts.say(text)` — scoreboard canvas redraw

**Kami (non-character side):**
1. **`fires` 3 point lights** create zale aahet pan intensity 0 var — Sable hand glow, player aura, VFX flash driver nahi.
2. **`uMood`** hamesha 0 — hot-form blue shift cha manual trigger nahi.
3. **Hype auto-driver** nahi — manual slider; original madhe combo/kick varun vadhte.
4. **Focus follow** — lab Duel madhe fixed `(0, 1.05, 0)`, solo madhe character cha position; original madhe don fighters cha midpoint.
5. **Scoreboard subtitle + auto-shrink** — lab chya `say` madhe fakt text (fixed px, shrink loop nahi, sub line nahi).
6. **Dynamic post events** (screen wave, hurt pulse, hit flash, Still Minute muffle) — lab madhe events nahit, manual sliders aahet.

---

## 15. `extract/env/` folder (wrapped codes) — `SOC-Environment.zip`

| File | Kay |
|---|---|
| `README.md` | Env pack cha readme (kay ahe, kasa vaparaycha, sources) |
| `ENVIRONMENT_INVENTORY.md` | Ha document |
| `data/env-data.json` | Sagle environment parameters machine-readable JSON |
| `codes/00-uniforms-and-constants.js` | `sp` + `Lt` uniforms + constants (`Ia`, `Zi`, `$i`, `qn`, `zu`, `hn`) |
| `codes/01-arena-Hu.js` | Original arena class `Hu` (sky, lights, pit, set, ink, crowd, cones, motes, scoreboard, say, shadows, update) — wrapped (~158 lines) |
| `codes/02-toon-material-Ki.js` | `Ki()` toon material factory (gradient replace, emissive, mirror discard, TS/ES hook) |
| `codes/03-shaders-TS-ES.js` | `Xi` (depth helpers), `TS`, `ip`, `ES={floor, wall, set}` strings |
| `codes/04-ink-material-sr.js` | `sr()` ink outline material |
| `codes/05-noise-RS.js` | `RS()` 256² value-noise atlas |
| `codes/06-renderer-mirror.js` | `build()` targets, `mirror()`, `draw()` (renderer excerpts) |
| `codes/07-fight-lights.js` | `Zu#lights(t)` — fires[0..2] + uMood + uT |
| `codes/08-gameplay-drivers.js` | `arena.update(...)`, hype/focus formula, shadows quality line (comment reference) |
| `codes/09-lab-arena.js` | Lab cha svata cha re-implementation (`makeNoise`, `makeInk`, `makeToon`, `buildArena`) |
| `shaders/*.glsl` (13) | `sky.vert/frag`, `crowd.vert/frag`, `cone.vert/frag`, `motes.vert/frag`, `character-TS`, `shared-ip`, `floor`, `wall`, `set` |

Notes:
- Sagle `.js` files **wrapped** aahet (line breaks + indentation, 100+ char lines kami) — pan code **verbatim** aahe, original bundle aliases (`X`, `j`, `Ki`, `Lt`, `bi`, `bi`, …) tashech thevle aahet; he standalone run hot nahit (original three bundle + baaki classes lagtat). Reference / study sathi.
- `08` fakt comment-reference aahe.
- Lab che functions (`09`) reference globals vapartat (`T`, `G`, `S`, `ES`, `TS`, `IX`…) — te `render-lab.html` madhe defined aahet.

---

## 16. Limits (kay NAAHI)

- Nava prop / furniture / door / vehicle nahi — set fakt raw vertex-coloured mesh (`pit.js`).
- Navin location / weather / day-night nahi — ekach night arena (mood fakt `uMood` blue shift + lights).
- Sky madhe tare / mhag / chandra nahi; reflection fakt floor var (half-res, blur).
- Original madhla fonts `Kanit` / `Figtree` online Google Fonts aahet; offline la `Arial Black` / `Segoe UI` fallback yeto (scoreboard thoda vegla disu shakto).
- Audio ha `sounds.js` cues + crowd bed (cha mixer `ANIMATION_INVENTORY.md` madhe) — env cha bhag nahi pan sync sathi upyogi.
