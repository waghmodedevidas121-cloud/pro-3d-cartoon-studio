# Permanent Studio Production Rulebook (NEVER BYPASS)

Every 3D animated clip produced in this studio MUST follow these rules and pass `python3 studio_gate.py clips/<name>.js` (v3 — 11 Mechanical Gates) before being shown to the user.

## Official 4-Step Studio SOP
1. **Asset Lock (Wide + ECU Prop Grip + 4-Pose Stress Test)**: Inspect and lock every character rig (wide, ECU face/hair/hands/mug-handle grip, AND 4 dynamic poses: walk stride, attack/duck, recoil/bonk, shock/catch) plus 5-shader environment set before animating.
2. **Engine First (Core Engine Exclusive — ZERO External Raw HTML/Python Scripts)**: Every scene MUST be built declaratively inside `clips/<name>.js` and executed exclusively via `node cartoon.mjs <stills|determinism|render>` (`kit/film.js` + `kit/time.js` + `kit/moves.js` + `kit/strikes.js` + `kit/gestures.js` + `kit/powers.js` + `kit/camera.js` + `kit/cam_engine.js`).
3. **Micro-Stage Build (`3s–6s` Pattern + Targeted `--at` Impact QA)**: Never render a long multi-beat clip blindly in one pass. Build one `3s–6s` micro-stage at a time, inspect stills + targeted `--at` impact close-ups + 0.1s QA, get user approval on Stage N, then start Stage N+1, and merge approved stages into the final Master clip.
4. **Single Fixed Target**: Lock one explicit deliverable format, duration, and story beat sheet up front and finish it without mid-task switching.

## Mandatory Production & Craft Rules
1. **5-Shader `SOC-Environment` Parity (Gate A4)**: Every environment MUST include `RS()` 256x256 value-noise atlas, `floor.glsl` focus-pool + half-res Fresnel mirror reflection (`beforeRender`), `wall.glsl` vertical contact AO, `cone.frag.glsl` Fresnel volumetric light shafts, `motes.glsl` dust motes, and texel-snapped `4096x4096` shadows. Bare flat `mood: 'day'` planes are blocked.
2. **Non-Linear Eased & PCHIP Camera Choreography (Gate A5)**: Use `kit/camera.js` non-linear easing (`smooth`, `expoOut`, `cubicOut`, `spring`, `whip`) or `clip.pchipCamera` (`kit/cam_engine.js`), telephoto `24–34°` FOV, `>= 10–12%` headroom on every cut, and 180° screen-direction continuity.
3. **Causal Timing, `hitstop` & `-52ms` Audio Onset Sync**: Derive every key timestamp mathematically from real `1.0x` audio peaks. Use `kit/time.js` 3-frame `hitstop` on major physical impacts.
4. **Authentic Hand & Handled-Prop Grip**: Use `lockHandProp()` / `MUG_GRIP_R` / `MUG_GRIP_L` so props sit flush in hands with zero floating.
5. **Expressive Character Acting (Zero Dead Faces)**: Feeling leads physical action by `0.15s`; use native `kit/moves.js` (`walk`, `run`, `dash`, `back`, `jump`, `flip`, `backflip`, `sit`, `kneel`, `lookAt`), `kit/gestures.js` (45 gestures), and `kit/strikes.js` (13 strikes/casts + 8 reactions).
6. **3D Event-Locked HDR VFX (Zero Primitive-Blob VFX, Zero Opaque Flashes)**: Layer `SocPost` screen waves + `SocFx` 5-shape GPU particles (`flame`, `dust`, `spark`, `glow`, `star`) + `makeSonicDome()` / `makeSonicRing()` on every major impact.
7. **Mandatory 0.1s QA Gate + Native MP4 Self-Watch**: Every rendered stage MUST pass all 11 gates of `studio_gate.py` v3 AND be visually inspected via `view_file` (both 0.1s QA sheet AND native MP4 playback with audio) before presenting to the user.
