# REPO_MAP.md — Unified 3D Cartoon Studio Ground-Truth Index

> **Status:** Living Ground Truth (Build Step 1 — Read-Only Index)  
> **Scope:** Unifies `cartoon-starter-plugin.zip`, `soc-cartoon-pro/`, and the Pro 3D Cartoon Studio reference architecture into one canonical module map.  
> **Rule:** Every agent (Coordinator, Kit Engineer, Scene Director, Independent Verifier) MUST read this file before planning or editing. Never duplicate an existing module or bypass a frozen contract.

---

## 1. Canonical Three-Kit Architecture Mapping

| Layer | `cartoon-starter-plugin.zip` (Base Template) | `soc-cartoon-pro/` (Active Engine) | Pro 3D Cartoon Studio (Target Spec) | Canonical Decision |
| :--- | :--- | :--- | :--- | :--- |
| **CLI Runner** | `cartoon.mjs` (59L) | `cartoon.mjs` (35L) → `kit/capture_driver.py` (234L) | `scripts/render_studio.py` | **Canonical:** `cartoon.mjs` + `kit/capture_driver.py` (supports `stills`, `determinism`, `render`) |
| **Core Render Loop** | `kit/film.js` (72L) | `kit/film.js` (353L) | `kit/director.js` + `kit/render_vfx.js` | **Canonical:** `kit/film.js` upgraded to wire `SocPost` + `SocFx` from `kit/render_vfx.js` |
| **Shading & Math** | `kit/toon.js` (121L) | `kit/toon.js` (121L) | `kit/toon.js` | **Frozen Core** (identical across all 3 kits) |
| **Characters & Rigs** | `kit/character.js` (128L) | `kit/character.js` (162L) + scratch `warrior_character.js` (582L) & `villager_character.js` (554L) | `kit/character.js` (`det = +1` sockets + `setVisible`) | **Canonical:** Extend `kit/character.js` natively; **deprecate** scratch `warrior_character.js` & `villager_character.js` |
| **Facial Acting** | `kit/face.js` (42L) | `kit/face.js` (42L) | `kit/face.js` (1024px curved canvas, `blendFeel`) | **Extensible Core:** Extend `kit/face.js` natively for optional `mustache`, `tilak`, and fierce/smug presets |
| **Motion & Combat** | `kit/moves.js` (91L) | `kit/moves.js` (223L), `gestures.js` (363L), `strikes.js` (254L), `powers.js` (172L), `time.js` (81L) | `kit/moves.js` + `anime-fight` 7 rules | **Frozen Core** (all tuned to `kit/character.js` `BODY` constants) |
| **HDR Post-FX & VFX** | *(none)* | `kit/render_vfx.js` (510L — **currently unimported**) | `kit/render_vfx.js` (`SocPost`, `SocFx`, beams/domes) | **Must Wire:** Import into `kit/film.js`; ban primitive-blob VFX |
| **Environments** | `kit/place.js` (49L) | `kit/place.js` (169L), `fort_arena.js` (382L), `city_night.js` (707L), `beach.js` (293L), `water.js` (661L) | `SOC-Environment` 5-shader parity | **Extensible Sets:** Keep modular per-set builders routed through `kit/place.js` |
| **Props** | *(inline extras)* | `kit/props.js` (256L), `kit/clay_pot.js` (111L) | `kit/props.js` (1:1 caliber + `attach()` sockets) | **Extensible Props:** Move `makeWarriorSpear()` into `kit/props.js` |
| **Quality Gates** | `kit/check.js` (28L) + `RULES.md` | `studio_gate.py` (93L) + `RULES.md` (28L) | 8-Point Stills + 4-Point Hit-Frame + MP4 Audit | **Canonical:** Upgrade `studio_gate.py` to v2 (architecture + production linter) |

---

## 2. Frozen Engine Contracts (DO NOT BREAK)

Any actor, animation, gesture, strike, or prop MUST obey these exact constants from `kit/character.js` and `kit/toon.js`:

### A. Skeleton & Proportion Contract (`kit/character.js:18–19`)
- `HIP = 0.553`
- `SHOULDER = V(0.158, 0.395, 0)` *(positioned outside torso curve so arms never clip torso/vest)*
- `NECK = 0.47`
- `UP = 0.185` *(upper arm length)*
- `FORE = 0.185` *(forearm length)*
- `THIGH = 0.235`, `SHIN = 0.235`, `ANKLE = 0.075`
- `BODY = { HIP, NECK, ankle: ANKLE, hipX: 0.082 }`
- **Why frozen:** `kit/moves.js`, `kit/gestures.js`, `kit/strikes.js`, and `kit/powers.js` compute IK reach, foot stride (`STEP = 0.45`, `PACE = 2.05`), and weapon/hand targets directly from these constants. Changing them breaks every built-in move and gesture.

### B. Clothing & Shading Contract (`kit/character.js:38–42, 57, 78–80`)
- Torso garments MUST be generated via `bodyAt(a, y, grow)` and `loft(lo, hi, grow, nv, nu)` so fabric follows the exact torso cross-section with mathematical clearance (`grow > 0`).
- Arm sleeves and leg garments MUST use live `Tube` instances (`sleeve`, `cloth`) driven by the same IK `bend()` spline as the underlying limb.
- `skullMesh.receiveShadow = false` (prevents dark self-shadow blotches on faces/cheeks).
- Cel shading uses `toon()` (`0.555` body ramp) and `skinTone()` (warm emissive lift) with `#1d1530` BackSide `inkMaterial`.

### C. Actor Interface & Prop Socket Contract (`kit/character.js`)
Every character returned by `makeCharacter(look, scene)` MUST expose:
- `update(pose, t)` — pure deterministic function of pose + time `t`.
- `hands()` — returns `[leftHandWorldPos, rightHandWorldPos]`.
- `attach(socketName, object3D, opts)` — non-mirrored (`det = +1`) sockets: `L`, `R`, `L_pinch`, `R_pinch`, `neck`, `head`.
- `setVisible(bool)` — atomically toggles root, scene-level limb tubes, hands, shoes, and attached props.

### D. Pure-Function Determinism Contract (`kit/film.js` & `kit/capture_driver.py`)
- Every frame rendered at `renderAt(realT)` MUST be a pure function of `realT` (zero `Math.random()`, zero stateful frame accumulation).
- `node cartoon.mjs determinism <clip.js>` MUST pass with **0 pixel mismatches**.
- All MP3 SFX triggers MUST apply `-0.052s` (`-52ms`) onset compensation for MP3 encoder leading silence.

---

## 3. Complete `soc-cartoon-pro/kit/` Module Inventory (23 Files)

| File | Lines | Key Exports | Status / Ownership |
| :--- | :---: | :--- | :--- |
| `kit/toon.js` | 121 | `THREE, INK, V, clamp, mix, ease, toon, skinTone, flat, screen, inkMaterial, ink, solid, skin, blob, bend, Tube, tube, joint` | **Frozen Core** (Kit Engineer read-only) |
| `kit/character.js` | 162 | `HEADS, TOPS, OUTFITS, BOTTOMS, LOOK, BODY, makeCharacter` | **Extensible Core** (Kit Engineer only) |
| `kit/face.js` | 42 | `FEELINGS, blendFeel, makeFace` | **Extensible Core** (Kit Engineer only) |
| `kit/moves.js` | 223 | `FACING, walkSeconds, planActor, groundActor, poseActor` | **Frozen Core** (Kit Engineer only) |
| `kit/gestures.js` | 363 | `HAND_POSES, lerpHandPose, GESTURES, GESTURE_NAMES, applyGesture` | **Frozen Core** (33 built-in gestures) |
| `kit/strikes.js` | 254 | `STRIKES, STRIKE_NAMES, REACTIONS, applyStrike, applyReaction` | **Frozen Core** (11 strikes, 5 reactions) |
| `kit/powers.js` | 172 | `POWERS, POWER_NAMES, applyPowerPose, makePowerVFX` | **Extensible Core** (11 powers) |
| `kit/time.js` | 81 | `makeTimeEngine` | **Frozen Core** (`still`, `hitstop`, `slowmo`) |
| `kit/camera.js` | 62 | `makeDirector` | **Frozen Core** (cuts + trauma shakes) |
| `kit/film.js` | 353 | `bootClip` | **Active Refactor Target** (wire `render_vfx.js`, remove scratch rig branches) |
| `kit/render_vfx.js` | 510 | `makeNoise, FX_KIND, FX_COL, SocPost, SocFx, hash01, makeFresnelBeam, makeSonicDome, makeSonicRing` | **Unwired — Must Integrate into `film.js`** |
| `kit/place.js` | 169 | `MOODS, makePlace` | **Extensible Core** (set router) |
| `kit/fort_arena.js` | 382 | `buildFortArena, gripBasis` | **Active Set** (Fort Courtyard) |
| `kit/city_night.js` | 707 | `makeCityNightPlace` | **Active Set** (Rainy Neon City) |
| `kit/beach.js` | 293 | `buildBeachGroup` | **Active Set** (Beach) |
| `kit/water.js` | 661 | `makeLakePlace, makeUnderwaterPlace` | **Active Set** (Lake / Underwater) |
| `kit/props.js` | 256 | `makePistol, makeBullet, makeChaiCup` | **Extensible Props** (add `makeWarriorSpear` here) |
| `kit/clay_pot.js` | 111 | `makeClayPot` | **Active Prop** (Hero Terracotta Pot) |
| `kit/titles.js` | 25 | `titleBox, drawTitles, CARD` | **Frozen Core** |
| `kit/page.html` | 28 | `#gl`, `#hud` canvas host | **Frozen Core** |
| `kit/capture_driver.py` | 234 | `run_stills, run_determinism, run_render, mix_soc_audio` | **Canonical Driver** (Kit Engineer only) |
| `kit/live_inspect.py` | 83 | Targeted timestamp inspection helper | **QA Tool** |
| `kit/warrior_character.js` | 582 | `makeWarriorSpear, makeWarriorCharacter` | **DEPRECATED** (scratch rig — violates `BODY` & `bodyAt()`) |
| `kit/villager_character.js` | 554 | `makeVillagerCharacter` | **DEPRECATED** (scratch rig — violates `BODY` & `bodyAt()`) |

---

## 4. Reference Clips & Root Scripts Classification

### A. Canonical Reference Clips (`clips/`)
- **Regression Fixtures (Must Never Break):** `clips/demo_10s.js` (116L — Intro video), `clips/snap_master_12s.js` (495L — Bullet Gun video), `clips/snap_stage1_setup.js` through `snap_stage4_vanish.js`.
- **Active Rebuild Target:** `clips/whatif_stage1_freeze.js` (418L — will be rebuilt cleanly in Build Step 4 using native `kit/character.js` outfits + `SocPost`/`SocFx`).

### B. Root Workspace Hygiene
- **Canonical Root Files:** `cartoon.mjs` (35L), `studio_gate.py` (93L), `RULES.md` (28L), `REPO_MAP.md`, `SPEC.md`.
- **Legacy / One-Off Experiment Files (~57 root files):** `build_*.py`, `intro_*.html`, `shot_*.py`, `shot_*.html`, `render_*.py`, `test_01_*.py/html`, `vfx_*_lab.html`, `warrior_*.html`, `villager_*.html`, `whatif_*.py/html`. **Rule:** Agents MUST NOT import from, copy patterns from, or modify these legacy scratch files.

---

## 5. Known Misalignments (To Be Resolved in `SPEC.md`)

1. **Bypassed Character Rig (`warrior_character.js` & `villager_character.js`):** Used `HIP = 0.70`, `UA = 0.275`, shoulders buried inside torso meshes, floating torus sashes, and `receiveShadow = true` — causing arm-through-vest clipping and shadow blotches.
2. **Unwired HDR VFX Pipeline (`kit/render_vfx.js`):** 510 lines of `SocPost` (6-level HDR bloom, 3-wave screen ripple, Still-Minute icy-blue time-freeze, FXAA/sharpen) and `SocFx` (1,100-instance 5-shape GPU particles) are never imported in `kit/film.js`.
3. **Primitive-Blob Strike VFX (`kit/film.js:108–152`):** `hitBursts` currently builds raw `RingGeometry`, `ConeGeometry`, and `CylinderGeometry` meshes instead of `makeSonicDome()` / `makeSonicRing()` / `SocFx`.
4. **Missing Architecture Linter (`studio_gate.py`):** Currently checks clip-level hygiene (audio sync, flashes, syntax, 0.1s sheet) but does not mechanically block scratch character rigs or unwired `render_vfx.js`.
