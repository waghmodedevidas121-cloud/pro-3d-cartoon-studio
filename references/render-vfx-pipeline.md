# Render, Lookdev, Post-FX & GPU Particle VFX Bible (`SOC-Render-Lab`)

This reference defines the exact rendering, cel-shading, ink-outline, post-processing, and VFX standard derived from `SOC-Render-Lab` and live production audits.

---

## 1. Two-Tone Cel Shading & Skin Calibration

- **Hard-step toon ramps (`kit/toon.js`)**:
  - Body / outfit / prop ramp edge: **`0.555`** (crisp 0.012 transition band).
  - Face / head ramp edge: **`0.45`** (softer shadow threshold so cartoon faces stay bright and readable from every camera angle).
- **Warm skin emissive lift (`skinTone`)**:
  - Multiply base skin color by `(1 - w)` diffuse and add `w = (0.34, 0.25, 0.25)` warm emissive so shadows on skin shift warmly rather than turning muddy grey.
- **Head shadow protection**:
  - Always keep `skullMesh.receiveShadow = false` on characters so hair, hats, and noses never cast harsh jagged shadows across the face canvas.
- **Vertical falloff, sheen & rim (`TS` lookdev)**:
  - On hero surfaces and stylized environments, layer subtle vertical gradient grounding, specular sheen band, and cool/warm rim separation so characters pop cleanly off dark or saturated backgrounds.

---

## 2. Distance-Scaled Inverted-Hull Ink Outlines

Every solid cartoon shape uses `BackSide` inverted-hull extrusion (`kit/toon.js`):

```glsl
float px = uW * min(uRes.x, uRes.y) / 1080.0 * clamp(5.5 / max(0.1, -mv.z), 0.4, 1.35);
p.xy += n.xy * px * 2.0 / uRes * p.w;
p.z += 0.0004 * p.w;
```

- **Ink color**: `#1d1530` (deep plum-indigo, never harsh pure `#000000`).
- **Depth push**: `0.0004 * p.w` prevents Z-fighting on overlapping joints and sleeves.
- **Supersampling**: Always render with `supersample: 2` (or MSAA HDR target) so ink lines remain razor-clean at both 360p previews and 1080p finals.
- **Rounded silhouettes**: Build custom props with `blob()` / beveled `skin()` / `tube()` geometry rather than raw sharp `BoxGeometry`, because sharp 90° normals split inverted-hull outlines at corners.

---

## 3. Full Post-Processing Chain (`SOC-Render-Lab` Spec)

When building high-impact action scenes or full `SOC-Render-Lab` renders, structure the post-processing pipeline in this order:

1. **HDR MSAA Main Pass**: Render scene in half-float HDR so neon, muzzle flashes, portals, and energy beams exceed `1.0` luminance cleanly.
2. **Half-Res Ambient Occlusion**: Soft contact grounding where shoes, props, and walls meet.
3. **Depth-Curvature Lines (`mLines`)**: Subtle screen-space crease lines for architectural and mechanical detail where BackSide hulls alone aren't enough.
4. **Additive Light Pass**: Streetlamp cones, glowing beams, energy auras, and motes.
5. **6-Level Bloom Pyramid**: Dual-filter/mip bloom triggered exclusively by HDR values `> 1.0` (neon strips, flash cores, energy sparks) without washing out character skin.
6. **Final Composite**:
   - Radial shockwave distortion rings on heavy impacts
   - Subtle edge chromatic aberration on explosions/snaps
   - Optional "Still Minute" desaturation + vignette for time-freeze beats
   - Full-screen flash overlay (supports 100% white peak transitions via `clip.flashes`)
   - Subtle unsharp mask / sharpen pass so 2D face ink stays crisp

---

## 4. GPU Particle Pool & Zero Primitive-Blob VFX Rule

### The `SOC-Render-Lab` 5-Shape Particle Standard
Build all dynamic VFX from a deterministic particle/sprite system supporting **5 procedural SDF shapes** and **6 HDR color ramps**:

- **5 Shapes**:
  1. `flame` — tapered teardrop / flickering fire tongue
  2. `dust` — soft billowing cloud puff with radial edge fade
  3. `spark` — velocity-stretched glowing needle streak
  4. `glow` — smooth radial Gaussian/exponential light orb
  5. `star` — crisp 4-point / 8-point anime/cartoon glint flare
- **6 HDR Color Ramps**: Fire/muzzle (white → gold → orange → ember), Electric/cyan (white → cyan → cobalt), Teleport/violet (white → ice-blue → violet), Smoke/dust (warm cream → cool slate), Gold/snap (white → warm gold → amber), Crimson/hit (white → hot pink → deep red).
- **Floor Rings & Ground Scars**: Up to 12 expanding shockwave rings + 9 persistent scorch/impact decals with depth soft-clipping (`smoothstep` against scene depth so particles never slice sharply into floors or walls).

### Banned vs. Required VFX Implementations (Learned from Live Audits)

| Effect | BANNED (Looks Amateur / 3/10) | REQUIRED (Studio Grade / 8–10/10) |
|---|---|---|
| **Muzzle Flash** | Solid yellow sphere or raw cone mesh | Multi-layered 4-point `star` + `flame` directional spikes + brief HDR `glow` core + 1-frame warm key-light flash on shooter's face & chest + subtle smoke wisp |
| **Bullet / Projectile Trail** | Rigid solid cylinder stretched behind bullet | Tapered additive gradient ribbon (bright hot core fading to transparent tail) + trailing `spark` particles + subtle heat-shimmer ring |
| **Teleport / Energy Beam** | Flat opaque cylinder + hard-edged white `CircleGeometry` floor disc | Soft Fresnel-faded vertical core + outer additive plasma sheath + radial-gradient floor glow (`exp(-r*r*k)`, zero hard circle edge) + rising `star`/`spark` spiral particles + 100% white peak flash cut |
| **Impact / Dust / Sand Puff** | Bare opaque spheres scaling up | Soft alpha-feathered `dust` billboard puffs with varied rotation, easing drag, and warm/cool ground-color tinting |
| **Finger Snap / Magic Cue** | Tiny static dot or nothing | Crisp 4-point expanding `star` glint at fingertip + concentric thin shock ring + 2-frame micro camera punch + synchronized `click`/`shing` SFX |

### Impact Layering Rule (Non-Negotiable)
Every major physical or magical impact MUST layer **at least 3 synchronized cues** on the exact impact timestamp:
1. **3D/Shader Visual**: Multi-shape particle burst + Fresnel ring/beam.
2. **Camera Kinetic Response**: `springShake(t, at, { amp, freq, decay })` + brief FOV punch or eased recoil.
3. **Screen & Audio Punch**: Calibrated `impactFlash` (2–4 frames) + layered SFX (`punch`/`explosion`/`shockwave`/`shing`).

### `SocPost.setWaves()` Exact API Contract
- Always pass a **3D world-space `THREE.Vector3`** for `pos` (NEVER a 2D UV `{x, y}`), because `setWaves()` projects `pos` through `camera` internally.
- Always pass **pixel units** (at 1080p baseline) for `speed` (e.g. `1320–1450`), `width` (e.g. `64–74`), and `k` (e.g. `34`) — passing normalized `0..1` values flattens the screen-space ripple to zero.
