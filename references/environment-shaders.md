# Environment Shaders & Multi-Set Parity Bible (`SOC-Environment`)

Every environment in `pro-3d-cartoon-studio`—whether a rainy neon city street, a sunny tropical beach, a school gym, or an indoor studio—must achieve **the exact visual standard of `SOC-Environment`**: layered surface grain, focus-pool lighting depth, real Fresnel reflections where wet/glossy, soft volumetric light falloff, and floating atmospheric motes.

Never ship a "hero set" at 8/10 quality paired with a lazy 2/10 secondary set. **Every location in a multi-scene clip gets the full shader and prop-detail pass.**

---

## 1. The Mandatory 5-Shader `SOC-Environment` Architecture

Reference implementation bundled in `kit/city_night.js`. Reuse these exact 5 pillars whenever building custom environments:

### Pillar 1: `RS()` Deterministic 256×256 RGBA Value-Noise Atlas
- Seed: `7`, LCG multiplier `16807` (`s = (s * 16807) % 2147483647`).
- Precompute a tileable `256×256` RGBA `DataTexture` (`RepeatWrapping`, `LinearFilter`) once per scene so every floor, wall, sand, and wave shader shares coherent, zero-flicker organic grain across both stills and video.
- Never call `Math.random()` inside frame updates or geometry generation that depends on frame order.

### Pillar 2: `floor.glsl` + `shared-ip.glsl` Focus-Pool Vignette + Half-Res Mirror Pass
- **Multi-octave rotated surface noise**: 4 octaves of rotated value-noise sampling to break up flat asphalt, tile, wood, or sand with organic stains, wear, and subtle specular variation.
- **Focus-pool lighting (`shared-ip.glsl`)**: Frame the action inside a soft pool of light using `smoothstep(9.6, 2.2, around)` so the stage center reads crisply while outer edges fall gently into atmospheric shadow rather than looking flatly lit wall-to-wall.
- **Half-res blurry Fresnel mirror reflection pass**:
  - Render an inverted reflection camera (`cam.position.y = -cam.position.y`, looking across the ground plane) into a half-resolution `WebGLRenderTarget` via a `beforeRender(renderer, scene, camera)` hook before the main pass.
  - Sample the reflection target in `floor.glsl` with 9-tap/Poisson blur offset by the surface noise normal and modulated by Fresnel (`pow(1.0 - max(dot(N, V), 0.0), 3.0)`) + wetness mask.
  - Hide the floor mesh itself during the mirror pass to prevent feedback artifacts.

### Pillar 3: `wall.glsl` Grime, Vertical AO & HDR Neon Strips
- **3-octave building/wall grime**: Breaks up large architectural facades so walls never read as flat untextured rectangles.
- **Vertical Base & Roof AO**: Darken the bottom contact seam (`smoothstep(0.0, 0.45, h)`) and upper roofline (`smoothstep(1.0, 0.85, h)`) so walls sit grounded on the floor with believable contact occlusion.
- **HDR Neon Strip & Halo**: Drive emissive trim/sign bands with exponential glow falloff (`exp(-abs(h - 0.752) * 9.0)`) so neon blooms naturally against night or dim indoor walls.

### Pillar 4: `cone.frag.glsl` Fresnel-Faded Additive Light Cones
- Volumetric streetlamps, spotlights, and ceiling shafts MUST use a custom additive shader (`blending: THREE.AdditiveBlending`, `depthWrite: false`, `side: THREE.DoubleSide`).
- Fade edges cleanly with view-angle Fresnel (`pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.7)`) and vertical distance attenuation plus slow scrolling noise shimmer.
- **Never** use flat semi-transparent `MeshBasicMaterial` cones — they create ugly hard-edged geometric triangles.

### Pillar 5: `motes.glsl` Twinkling Focus-Pool Atmosphere Particles
- Populate the active stage volume with soft additive shader motes (`gl_PointCoord` radial falloff + deterministic phase twinkle `0.5 + 0.5 * sin(uTime * speed + phase)`).
- Keep motes concentrated inside the focus pool and subtle in opacity so they add air depth without cluttering character faces.

---

## 2. Calibrated Lighting & Fog Presets

| Mood | Sun RGB (`* Math.PI`) | Ambient RGB (`* Math.PI`) | Fog / Atmosphere | Best For |
|---|---|---|---|---|
| **Night Neon (`SOC-Environment`)** | `(0.92, 0.85, 0.76)` | `(0.15, 0.145, 0.34)` | Deep blue-violet exponential/linear fog | Rainy streets, alleys, rooftop duels |
| **Warm Day / Beach** | `(0.96, 0.90, 0.76)` | `(0.36, 0.42, 0.56)` | Warm pale-cyan horizon haze | Beaches, parks, daytime exteriors |
| **Golden Hour** | `(0.95, 0.62, 0.34)` | `(0.34, 0.27, 0.48)` | Warm amber-violet atmospheric falloff | Sunset reveals, emotional beats |
| **Indoor / Clinical** | `(0.92, 0.86, 0.78)` | `(0.22, 0.23, 0.40)` | Subtle room depth vignette | Hospitals, gyms, classrooms |

Always snap the `4096×4096` directional shadow camera to world texels (`s = frustumWidth / 4096`, `Math.round(pos / s) * s`) so shadows never shimmer during camera pans or dollies.

---

## 3. Zero-Exception Multi-Environment Parity Rule

When a clip cuts or teleports to a second location (such as a beach, park, rooftop, or room), **never downgrade that set to flat primitives**. Enforce this checklist on every secondary environment:

1. **Organic Ground Shader (No Flat Single-Color Planes)**:
   - Sand, grass, stone, or wood floors MUST use multi-octave value noise (ripples, warm/cool color variation, wetness gradient near water, subtle normal sparkle).
2. **Curved, Layered Transitions (No Straight-Line Seams)**:
   - Shorelines, paths, and curbs MUST curve organically (`sin`/`noise` wave displacement) with a 3-band wet-sand → animated lacy surf foam → shallow turquoise → deep ocean gradient.
3. **Rich Horizon & Sky Depth (No Empty Void)**:
   - Add distant silhouettes (islands, palm trees, sailboats, headland cliffs, or city skyline layers) + atmospheric horizon haze + sculpted multi-lobe toon clouds with warm rim highlights (never bare floating spheres).
4. **Hero-Quality Foreground & Midground Props**:
   - Every prop visible in frame needs multi-panel detail (e.g., 6-panel striped beach ball instead of a solid yellow sphere; ribbed umbrella with wooden pole, valence scallops, and sand base; patterned beach towel conforming to sand; layered palm fronds).
5. **Foreground Depth Framing**:
   - Place subtle framing elements in the foreground/midground corners (e.g., umbrella edge, palm leaf, railing, curb) to give telephoto lenses genuine 3D parallax.
