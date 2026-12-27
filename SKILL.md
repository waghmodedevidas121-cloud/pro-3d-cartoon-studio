---
name: pro-3d-cartoon-studio
description: Master Operator Skill & Complete Pure-Code 3D Cartoon Animation Studio Engine (zero Blender required). Binds and orchestrates all 5 extracted sub-skill modules (01-cartoon-starter, 02-soc-environment, 03-soc-render-lab, 04-soc-assets, 05-anime-fight) with the live Three.js engine (26 unified kit modules, Expression Engine v3 with 20+ custom expressions, custom tailored outfits & hair sculpts, 45 gestures, 13 strikes/casts, 8 SOC reactions, PCHIP camera, 5-shader SOC-Environment sets, SocPost HDR bloom/waves/Still-Minute, SocFx 5-shape GPU particles, Diegetic Talking Props) and the 11-Gate Studio Production Gate v3. Use whenever creating, directing, animating, rendering, or iterating on any pure-code 3D cartoon scene, story episode, comedy pilot, anime fight, or stylized 3D Short.
---
# Pro 3D Cartoon Studio — Master Operator Skill

Unified Master Operator and complete pure-code Three.js 3D cartoon studio (zero Blender required). Every bound sub-skill is extracted cleanly under `modules/` (zero nested ZIPs), wired directly into the runnable engine under `engine/`, and mechanically enforced by `studio_gate.py` (11 Gates) and `RULES.md`.

## Master Architecture Map (All Extracted Modules & Engine)

### 1. Governance & Automated QA (Root)
- `RULES.md`: Permanent user taste & studio production rulebook (**always read first; user rules win over defaults**).
- `SPEC.md`: Multi-stage production specification & sign-off protocol.
- `REPO_MAP.md`: Ground-truth frozen skeleton constants (`BODY`) and module ownership index.
- `studio_gate.py`: Automated **11-Gate Studio Production Gate v3** (`--pre-render --at t1,t2,...` and `--post-render`).

### 2. Extracted Bound Sub-Skill Modules (`modules/` — Zero Nested ZIPs)
- **`modules/01-cartoon-starter/`**: Core declarative clip workflow (`SKILL.md`, `CLAUDE.md`, `RULES_TEMPLATE.md`, `example_hello_clip.js`) — 9-step loop, pure-function-of-`t` determinism, and 8-point stills checklist.
- **`modules/02-soc-environment/`**: Complete 5-shader `SOC-Environment` library (`ENVIRONMENT_INVENTORY.md`, all 13 GLSL shaders: `floor.glsl`, `wall.glsl`, `cone.vert/frag.glsl`, `motes.vert/frag.glsl`, `sky.vert/frag.glsl`, `character-TS.glsl`, `set.glsl`, `shared-ip.glsl`, `crowd.vert/frag.glsl`, plus 10 shader/lighting reference JS modules & `env-data.json`).
- **`modules/03-soc-render-lab/`**: `SOC-Render-Lab` HDR post-FX & GPU VFX spec (`README.md`, `render_vfx.js` — 6-level HDR bloom, depth-curvature ink, Still-Minute icy-blue time-freeze, screen-space wave ripples, 5-shape GPU particle pool).
- **`modules/04-soc-assets/`**: Complete `SOC-Assets` animation & audio calibration inventory (`ANIMATION_INVENTORY.md`, `data/animations.json`, `data/powers.json`, `clips/boone.json`, `clips/fen.json`, `clips/sable.json` — exact foot-slide-free walk/run speeds, hit frames, reach meters, and 31 calibrated SFX cues).
- **`modules/05-anime-fight/`**: `anime-fight` combat direction skill (`SKILL.md` — 7 Fight Rules: 12f wind-up, 2f skip-middle strike, foot->hip->shoulder->fist whip chain, 3f hit-stop, victim sells the hit, break something, extreme close-up + 4-point silent hit-frame QA).

### 3. Unified Live Three.js Engine (`engine/kit/` & `engine/cartoon.mjs`)
- `engine/kit/toon.js`: Frozen core — hard-step 2-tone cel shading (`0.555`/`0.45`), `skinTone()`, `#1d1530` BackSide `ink()`, `blob()`, `skin()`, `bend()`, `Tube`, `joint()` 2-bone IK.
- `engine/kit/character.js`: Native actors with 4 body presets (`chibi`, `adult_slim`, `adult_stout`, `adult_lanky`), tailored 3D outfits (`suit`, `office_shirt`, `cardigan`, `hoodie`, `tee`, `overalls`, `vest`, `bare_warrior`), distinct hair sculpts (`messy_quiff`, `bald_tufts`, `curly_puff`, `short`, `long`, `spikes`, `ponytail`, `cap`, `beanie`), optional 3D `ears` & `nose`, non-mirrored `attach()` prop sockets, and atomic `setVisible()`.
- `engine/kit/face.js`: **Expression Engine v3** — 1024px curved UV canvas with **20 built-in dramatic expressions** (`calm`, `happy`, `excited`, `surprised`, `panic`, `wince`, `dizzy`, `sad`, `angry`, `fierce`, `smug`, `deadpan`, `betrayed`, `suspicious`, `evil_grin`, `starstruck`, `crying`, `awkward_sweat`, `shock_blank`, `sleeping`) + runtime `defineCustomFeeling(name, spec)` generator.
- `engine/kit/moves.js`, `gestures.js`, `strikes.js`, `powers.js`, `time.js`: Full acting & combat library (45 native `GESTURES` + 5-finger `HAND_POSES`, 13 `STRIKES`/casts, 8 `REACTIONS`, 11 `POWERS`, and `makeTimeEngine` for `still`, `hitstop`, `slowmo`).
- `engine/kit/film.js`, `camera.js`, `cam_engine.js`, `render_vfx.js`, `capture_driver.py`, `page.html`: Unified pure-function-of-`t` render loop wiring `SocPost` + `SocFx` + PCHIP monotone-cubic continuous camera (`MOVES`/`buildCamera`) + `0`-mismatch determinism runner.

### 4. Integrated TOI / AgentCut Directing & Production Plugin (`engine/kit/toi_plugin.js`, `audit_scene.py`, `chunk_render.py`)
- **`engine/kit/toi_plugin.js`**:
  - `lockHandProp(actor, slot, obj, preset)`: Zero-float wrist/palm socket presets (`paper`, `phone`, `cone`, `cup`, `clipboard`, `binoculars`).
  - `whipCut({ at, for, pos, posTo, look, lookTo, fov, fovTo })`: High-energy hold -> whip-pan -> settle camera cut using `camera.js`'s `'whip'` curve.
  - `makePovPhoneInsert({ title, bigText, subText, accent, sleeveColor })`: 1st-person POV giant sleeved hands holding & tapping a readable phone screen.
  - `splitLineBeats(start, end, ratios)`: Splits 1 spoken VO line into 2–4 TOI-paced sub-cuts.
  - `makeSocCrowd({ count, width, z, y })`: Animated background crowd helper.
- **`node cartoon.mjs audit clips/<name>.js`** (`engine/kit/audit_scene.py`): Automated pre-render audit checking actor overlaps (`0 overlaps`), headroom clipping, and TOI shot-pacing density.
- **`node cartoon.mjs render-fast clips/<name>.js [pure_vo.wav] [chunk_sec=7]`** (`engine/kit/chunk_render.py`): Resumable 7-second chunked renderer with `.ok` checkpoints + automatic lossless concat & pure `1.0x` VO muxing.

## P3CS v4 Extended SOC Animations & Locomotion
All custom characters natively support these extended SOC locomotion, posture, action, and reaction beats in `kit/moves.js`, `kit/strikes.js`, `kit/gestures.js`, and `kit/toi_plugin.js` (zero `postPose` hacks needed):
- **Locomotion & Acrobatics (`moves.js`):** `walk`, `run` (foot-slide-free sprint), `dash` (0.40s forward burst), `back` (0.40s evade backstep), `jump` (3-phase anticipation/air/landing squash), `flip` & `backflip` (1.11s airborne 360° flips), `turn`, `teleport`.
- **Postures (`moves.js`):** `sit` (seated on chair/bench), `kneel` (crouching/inspecting).
- **Automatic Eye-Lead (`moves.js`):** Pass `lookAt: [x, y, z]` on any beat (or actor) for automatic 0.10s eye-lead (`lookX`/`lookY`) followed by smooth anatomical head tracking.
- **Extended SOC Strikes & Reactions (`strikes.js`):** `throw` (0.85s), `still` (0.95s Still-Minute cast), `fall` (0.97s), `down` (KO flat), `blockhit` (0.50s), alongside all 11 strikes and 5 core reactions.
- **Storytelling Gestures (`gestures.js`):** `carry_box`, `phone_call`, `double_take` (total 45 5-finger gestures).
- **Crowd Helper (`toi_plugin.js`):** `makeSocCrowd({ count, width, z, y })` for animated background crowds, plus unobstructed `makePovPhoneInsert`.
