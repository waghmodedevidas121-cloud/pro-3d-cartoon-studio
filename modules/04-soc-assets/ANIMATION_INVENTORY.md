# SOC Animation & Asset Inventory (khajina)

**He kay ahe:** Original SOC data bundles (`game/fen.js`, `boone.js`, `sable.js`, `pit.js`, `sounds.js`) madhe kiti animation, texture, sound ani power-choreography ahe tyacha purn inventory. Ha document + `extract/` folder he **original files varun kadhlele** aahet (originals kahich badaleli nahit). Lab (`render-lab.html`) madhe **sagle 79 clips** already aahet ani chaltat — he verify kelele ahe.

> Offline private study sathi. Assets SunOfCode che ahet — publicly redistribute karu naka.

---

## 1. Ek nazaret (summary)

| Character | Verts | Clips | Frames | Total duration | Palette | Face atlas | Special |
|---|---:|---:|---:|---:|---:|---|---|
| **Fen** | 20,712 | 24 | 637 | 20.56 s | 16 | textures/fen-face.webp (2 rows × 4 = 8 tiles) | procedural scarf 2 ribbons (in game.js) |
| **Boone** | 39,787 | 25 | 713 | 23.07 s | 16 | textures/boone-face.webp (2 rows × 4 = 8 tiles) |  |
| **Sable** | 43,199 | 30 | 882 | 28.53 s | 19 | textures/sable-face.webp (4 rows × 4 = 16 tiles) | coat #b8432f (cloth), hot face rows (+8 tiles) |

- **Total: 79 animation clips, 2232 frames, 72.16 seconds** of keyframed animation (30 fps baked, decoded from `q`/`p`/`h`/`k` buffers).
- **16 clips sagle 3 characters madhe common** aahet: `idle, run, walk, dash, back, flip, backflip, flinch, hurt, fall, launch, getup, down, block, blockhit, win` — mhanje story madhe konihi kahi pan karu shakto.
- **Lab verification:** `render-lab.html` madhe dropdown madhe **24 / 25 / 30** clips — sagले data madhle clips, kami-jasta nahi; sagle 79 programmatically sample karun test kele — **0 error**.
- **Hidden extra clips:** nahit. Data madhe jitke clips aahet titkech (kotihi unused/anonymous clip nahi).

---

## 2. Clip metadata kase vachayche

| Field | Arth |
|---|---|
| `frames` / `len` | Keyframes ani seconds (≈ 30 fps) |
| `loop` | 1 = cycle chalत rahto (idle, walk, run) |
| `cycle` | Ek cycle madhe kiti meter chalato (walk/run) → **foot-slide naslela walk/run speed = cycle ÷ len** |
| `hit` | Attack cha exact impact time (clip cha second) — VFX/hit-stop tyach frame la lav |
| `reach` | Haat/pay kiti meter paryant pohochat (height-matched: Boone motha, Sable cha @fen/@boone variant) |
| `air` | Flip madhe pay zaminivarun kiti vel (`[start, end]` s) |

**Walk/Run natural speeds (foot-slide free):**

| Character | Walk (m/s) | Run (m/s) | Walk cycle | Run cycle |
|---|---:|---:|---:|---:|
| Fen | 1.025 | 3.569 | 1 m / 0.976 s | 1.474 m / 0.413 s |
| Boone | 2.05 | 5.437 | 2 m / 0.976 s | 4.667 m / 0.858 s |
| Sable | 1.822 | 5.197 | 1.778 m / 0.976 s | 4 m / 0.77 s |

---

## 3. Sagle clips (complete list)

### Fen — 24 clips (637 frames, 20.56 s)

| Clip | Frames | Len (s) | Loop | Cycle | Hit (s) | Reach (m) | Air (s) | Note |
|---|---:|---:|:---:|---:|---:|---:|---|---|
| `idle` | 62 | 2.027 | ✓ | – | – | – | – | looping |
| `run` | 12 | 0.413 | ✓ | 1.474 | – | – | – | locomotion loop — speed 3.569 m/s |
| `walk` | 29 | 0.976 | ✓ | 1 | – | – | – | locomotion loop — speed 1.025 m/s |
| `dash` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `back` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `flip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `backflip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `jab` | 15 | 0.48 | – | – | 0.17 | 0.825 | – | attack — impact @ 0.17 s |
| `punch` | 23 | 0.72 | – | – | 0.25 | 0.869 | – | attack — impact @ 0.25 s |
| `hook` | 23 | 0.72 | – | – | 0.26 | 0.715 | – | attack — impact @ 0.26 s |
| `uppercut` | 26 | 0.85 | – | – | 0.3 | 0.638 | – | attack — impact @ 0.3 s |
| `kick` | 25 | 0.8 | – | – | 0.3 | 0.794 | – | attack — impact @ 0.3 s |
| `spinkick` | 30 | 0.95 | – | – | 0.46 | 0.794 | – | attack — impact @ 0.46 s |
| `flinch` | 15 | 0.46 | – | – | – | – | – | light hit reaction |
| `hurt` | 26 | 0.85 | – | – | – | – | – |  |
| `fall` | 30 | 0.97 | – | – | – | – | – | knockback |
| `launch` | 39 | 1.27 | – | – | – | – | – | knockback |
| `getup` | 32 | 1.05 | – | – | – | – | – | knockdown recovery |
| `down` | 4 | 0.1 | – | – | – | – | – | KO grounded (4 frames) |
| `block` | 16 | 0.5 | – | – | – | – | – | guard |
| `blockhit` | 16 | 0.5 | – | – | – | – | – | guard |
| `still` | 30 | 0.95 | – | – | – | – | – | power cast (Still Minute) |
| `throw` | 26 | 0.85 | – | – | – | – | – | power cast (throw) |
| `win` | 64 | 2.1 | – | – | – | – | – | victory |

### Boone — 25 clips (713 frames, 23.07 s)

| Clip | Frames | Len (s) | Loop | Cycle | Hit (s) | Reach (m) | Air (s) | Note |
|---|---:|---:|:---:|---:|---:|---:|---|---|
| `idle` | 62 | 2.027 | ✓ | – | – | – | – | looping |
| `run` | 26 | 0.858 | ✓ | 4.667 | – | – | – | locomotion loop — speed 5.437 m/s |
| `walk` | 29 | 0.976 | ✓ | 2 | – | – | – | locomotion loop — speed 2.05 m/s |
| `dash` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `back` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `flip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `backflip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `jab` | 15 | 0.48 | – | – | 0.17 | 1.388 | – | attack — impact @ 0.17 s |
| `punch` | 23 | 0.72 | – | – | 0.25 | 1.467 | – | attack — impact @ 0.25 s |
| `hook` | 23 | 0.72 | – | – | 0.26 | 1.19 | – | attack — impact @ 0.26 s |
| `uppercut` | 26 | 0.85 | – | – | 0.3 | 1.051 | – | attack — impact @ 0.3 s |
| `kick` | 25 | 0.8 | – | – | 0.3 | 1.466 | – | attack — impact @ 0.3 s |
| `slam` | 28 | 0.9 | – | – | 0.36 | 1.15 | – | attack — impact @ 0.36 s |
| `flinch` | 15 | 0.46 | – | – | – | – | – | light hit reaction |
| `hurt` | 26 | 0.85 | – | – | – | – | – |  |
| `fall` | 30 | 0.97 | – | – | – | – | – | knockback |
| `launch` | 39 | 1.27 | – | – | – | – | – | knockback |
| `getup` | 32 | 1.05 | – | – | – | – | – | knockdown recovery |
| `down` | 4 | 0.1 | – | – | – | – | – | KO grounded (4 frames) |
| `block` | 16 | 0.5 | – | – | – | – | – | guard |
| `blockhit` | 16 | 0.5 | – | – | – | – | – | guard |
| `rock` | 41 | 1.35 | – | – | – | – | – | power cast (Rock Throw) |
| `rush` | 13 | 0.4 | – | – | – | – | – | power cast (Bull Rush — upper body) |
| `quake` | 57 | 1.87 | – | – | – | – | – | power cast (Pit Quake) |
| `win` | 73 | 2.4 | – | – | – | – | – | victory |

### Sable — 30 clips (882 frames, 28.53 s)

| Clip | Frames | Len (s) | Loop | Cycle | Hit (s) | Reach (m) | Air (s) | Note |
|---|---:|---:|:---:|---:|---:|---:|---|---|
| `idle` | 62 | 2.027 | ✓ | – | – | – | – | looping |
| `run` | 23 | 0.77 | ✓ | 4 | – | – | – | locomotion loop — speed 5.197 m/s |
| `walk` | 29 | 0.976 | ✓ | 1.778 | – | – | – | locomotion loop — speed 1.822 m/s |
| `dash` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `back` | 13 | 0.4 | – | – | – | – | – | evade / step |
| `flip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `backflip` | 34 | 1.11 | – | – | – | – | 0.19–0.81 | airborne 0.19–0.81 s |
| `jab@fen` | 15 | 0.48 | – | – | 0.17 | 1.369 | – | attack — impact @ 0.17 s |
| `punch@fen` | 23 | 0.72 | – | – | 0.25 | 1.437 | – | attack — impact @ 0.25 s |
| `hook@fen` | 23 | 0.72 | – | – | 0.26 | 1.199 | – | attack — impact @ 0.26 s |
| `uppercut@fen` | 26 | 0.85 | – | – | 0.3 | 1.08 | – | attack — impact @ 0.3 s |
| `spinkick@fen` | 30 | 0.95 | – | – | 0.46 | 1.378 | – | attack — impact @ 0.46 s |
| `jab@boone` | 15 | 0.48 | – | – | 0.17 | 1.229 | – | attack — impact @ 0.17 s |
| `punch@boone` | 23 | 0.72 | – | – | 0.25 | 1.297 | – | attack — impact @ 0.25 s |
| `hook@boone` | 23 | 0.72 | – | – | 0.26 | 1.059 | – | attack — impact @ 0.26 s |
| `uppercut@boone` | 26 | 0.85 | – | – | 0.3 | 0.94 | – | attack — impact @ 0.3 s |
| `spinkick@boone` | 30 | 0.95 | – | – | 0.46 | 1.404 | – | attack — impact @ 0.46 s |
| `flinch` | 15 | 0.46 | – | – | – | – | – | light hit reaction |
| `hurt` | 26 | 0.85 | – | – | – | – | – |  |
| `fall` | 30 | 0.97 | – | – | – | – | – | knockback |
| `launch` | 39 | 1.27 | – | – | – | – | – | knockback |
| `getup` | 32 | 1.05 | – | – | – | – | – | knockdown recovery |
| `down` | 4 | 0.1 | – | – | – | – | – | KO grounded (4 frames) |
| `block` | 16 | 0.5 | – | – | – | – | – | guard |
| `blockhit` | 16 | 0.5 | – | – | – | – | – | guard |
| `throw` | 26 | 0.85 | – | – | – | – | – | power cast (throw) |
| `blast` | 71 | 2.35 | – | – | – | – | – | power cast (fire beam) |
| `raise` | 40 | 1.3 | – | – | – | – | – | power cast (fire pillars) |
| `powerup` | 52 | 1.7 | – | – | – | – | – | power-up / hot form |
| `win` | 73 | 2.4 | – | – | – | – | – | victory |

**Clip sets farak:**
- **Common (16):** idle, run, walk, dash, back, flip, backflip, flinch, hurt, fall, launch, getup, down, block, blockhit, win — sagle karakter same.
- **Fen (+8):** kick, spinkick, jab, punch, hook, uppercut (light/fast, reach 0.64–0.87 m), still, throw.
- **Boone (+9):** kick, slam, jab, punch, hook, uppercut (heavy, reach 0.94–1.47 m), rock, rush, quake.
- **Sable (+14):** throw, blast, raise, powerup, ani height-matched attack variants: `jab/punch/hook/uppercut/spinkick` × `@fen` (reach 1.08–1.44 m) ani `@boone` (0.94–1.40 m).

---

## 4. Treasure #2 — Face atlases (expressions)

| File | Size | Tiles | Notes |
|---|---|---|---|
| `textures/fen-face.webp` | 2048×1024 (30864 B) | 2 rows × 4 cols | ready, blink, shout, hurt, out, happy, talk, calm |
| `textures/boone-face.webp` | 2048×1024 (50664 B) | 2 rows × 4 cols | ready, blink, shout, hurt, out, happy, talk, calm |
| `textures/sable-face.webp` | 2048×2048 (119110 B) | 4 rows × 4 cols | rows 0–1 = ready, blink, shout, hurt, out, happy, talk, calm; **rows 2–3 = hot/powered set (8 more tiles)** |

Atlas layout: standard tiles 0–7 = `ready`, `blink`, `shout`, `hurt`, `out`, `happy`, `talk`, `calm`. Sable che `hot` = 1 var (powered/angry) la extra rows vaparतात. Clips madhe `h` channel ne frame-by-frame konta tile aahe te data madheच encoded aahe (lab to play karto).

---

## 5. Treasure #3 — Textures (extracted to `extract/textures/`)

| File | Size | Source key | Kay ahe |
|---|---|---|---|
| `textures/pit-floor.webp` | 4096×4096 (187004 B) | `pit.floor` | Pit floor texture (4096²) |
| `textures/pit-wall.webp` | 8192×1024 (105426 B) | `pit.wall` | Pit wall band texture (8192×1024, repeating) |
| `textures/pit-crowd.webp` | 2048×2048 (287516 B) | `pit.crowd` | Crowd 8×8 atlas — 32 people / 64 sprites (2048²) |

Note: `pit.floor`, `pit.wall`, `pit.crowd` he data URI madhe `pit.js` madhe aahet; face maps `*.face.map` madhe. Original webp bytes jase aahet tase kadhle aahet.

---

## 6. Treasure #4 — Sounds (extracted to `extract/sounds/`)

**31 cues, 383,952 bytes (~375 KB) — original `sounds.js` madhun MP3 kadhle.** Lab aata silent ahe, pan he video sathi direct vaparta yetil.

| Cue | File | Size |
|---|---|---:|
| `step` | `sounds/step.mp3` | 4746 B |
| `whoosh` | `sounds/whoosh.mp3` | 5791 B |
| `dash` | `sounds/dash.mp3` | 6313 B |
| `punch1` | `sounds/punch1.mp3` | 6313 B |
| `punch2` | `sounds/punch2.mp3` | 7097 B |
| `kick` | `sounds/kick.mp3` | 7097 B |
| `block` | `sounds/block.mp3` | 5791 B |
| `fall` | `sounds/fall.mp3` | 8142 B |
| `land` | `sounds/land.mp3` | 6313 B |
| `slam` | `sounds/slam.mp3` | 18069 B |
| `crack` | `sounds/crack.mp3` | 9187 B |
| `explosion` | `sounds/explosion.mp3` | 19113 B |
| `charge` | `sounds/charge.mp3` | 11277 B |
| `beam` | `sounds/beam.mp3` | 17285 B |
| `fireball` | `sounds/fireball.mp3` | 8142 B |
| `powerup` | `sounds/powerup.mp3` | 23293 B |
| `ignite` | `sounds/ignite.mp3` | 9187 B |
| `vanish` | `sounds/vanish.mp3` | 5269 B |
| `appear` | `sounds/appear.mp3` | 5269 B |
| `shockwave` | `sounds/shockwave.mp3` | 10232 B |
| `shing` | `sounds/shing.mp3` | 6313 B |
| `tick` | `sounds/tick.mp3` | 2395 B |
| `clang` | `sounds/clang.mp3` | 11277 B |
| `cheer` | `sounds/cheer.mp3` | 27211 B |
| `gasp` | `sounds/gasp.mp3` | 11277 B |
| `skid` | `sounds/skid.mp3` | 6313 B |
| `click` | `sounds/click.mp3` | 2134 B |
| `pillar` | `sounds/pillar.mp3` | 17285 B |
| `ding` | `sounds/ding.mp3` | 13105 B |
| `fail` | `sounds/fail.mp3` | 20158 B |
| `crowd` | `sounds/crowd.mp3` | 72558 B |

Original mixer settings (game.js `DS`): step .16, whoosh .34, dash .42, punch1 .62, punch2 .85, kick .8, block .6, fall .6, land .5, slam .95, crack .75, explosion .85, charge .5, beam .75, fireball .55, powerup .7, ignite .55, vanish .5, appear .5, shockwave .7, shing .35, tick .55, clang .5, cheer .5, gasp .5, skid .35, click .4, pillar .4, ding .4, fail .4. (`crowd` = looping bed).

---

## 7. Treasure #5 — Powers choreography (`extract/powers.json`)

Original `JOBS` map madhe 11 powers che exact beat-by-beat timings aahet (konta clip, katha rate, konta frame la VFX/ring/star/wave/shake/flash/sound, damage). Lab madhe aata fakt generic triggers aahet; he data Director mode sathi direct vaparta yeil.

| Job | Title | Character | Clip (rate) | Main beats |
|---|---|---|---|---|
| `fenq` | Tick Shot | fen | `throw` (×1.55) | 0.194s: spawn time bolt from right hand toward foe chest |
| `fene` | Skip | fen | `dash` (×1) | 0.000s: ghost burst · 0.090s: vanish (character hidden) · 0.240s: teleport to foe (spinkick@fen reach 1.378 m), reappear · 0.800s: spinkick ends |
| `fenr` | Still Minute | fen | `still` (×1.1) | 0.000s: ring kind 2 at self radius 1.7 life 0.8 spin 2.2 · 0.345s: world freeze 4.6 s (only Fen moves |
| `booneq` | Rock Throw | boone | `rock` (×1.45) | 0.207s: tear rock from floor 0.7 m ahead · 0.586s: throw rock from hand toward foe |
| `boonee` | Bull Rush | boone | `rush` (×1) | 0.000s: dust 12 behind · on contact: dmg 17 (heavy, gold, through guard), push 13 · 0.950s: if no hit / ring edge · hit + 0.34: job ends |
| `booner` | Pit Quake | boone | `quake` (×1.12) | 0.000s: scoreboard say 'PIT QUAKE' (gold) · clip landing (impact): quake front travels 11 m/s to 14 m (dmg 36 unblockable, gold) · impact + 0.62: job ends |
| `sablefire` | Sable Fire (AI) | sable | `throw` (×1.35) | 0.222s: fireball from right hand toward (led) foe · 0.460s: next throw if count left, else end |
| `sablepillar` | Fire Pillar (AI) | sable | `raise` (×1.1) | 0.420s: place trap at foe predicted position · after wait: trap eruption |
| `sablebeam` | Fire Beam (AI) | sable | `blast` (×1) | 0.000s: charge until blastAt · blastAt: beam starts · max(blastAt + 0.95, 2.1): job ends |
| `sableflare` | Flare (AI) | sable | `powerup` (×1) | 0.000s: telegraph ring kind 1 blue radius 2.5 life 0.4 · 0.400s: burst blue 1.05 at torso |
| `sablepower` | Hot form / 'SHE IS ANGRY NOW' (AI) | sable | `powerup` (×1) | 0.000s: scoreboard say 'SHE IS ANGRY NOW' (blue) · 0.950s: hot = 1 (Sable hot face rows + fire) |

HUD power names & text (original `POWERS`): Fen — **Tick Shot / Skip / Still Minute**; Boone — **Rock Throw / Bull Rush / Pit Quake**. Sable che powers AI-only (Fire, Fire Pillar, Fire Beam, Flare, Hot form).
Scoreboard messages original code madhe: `SUNOFCODE`, `<NAME> VS SABLE`, `FIGHT!`, `STILL MINUTE`, `PIT QUAKE`, `SHE IS ANGRY NOW`, `K.O.`; notes: `PERFECT BLOCK`, `GUARD BROKEN`, `NICE DODGE`, `WALL SLAM`, `<n> HITS AT ONCE`.

---

## 8. Treasure #6 — Character stats (`animations.json` madhe pan aahet)

| Character | HP | Run (game) | Body radius | Aura | Dash | Flip | Combo chain | Power cooldowns (Q/E s) |
|---|---:|---:|---:|---|---:|---:|---|---|
| Fen | 104 | 4.7 | 0.34 | time | 7.6 | 3.1 | jab (6, light) → punch (7, light) → hook (8, medium) → spinkick (13, heavy) | {"q":4,"e":6.5} |
| Boone | 134 | 4.3 | 0.44 | gold | 7 | 2.9 | jab (7, light) → punch (9, light) → hook (10, medium) → uppercut (15, up) | {"q":5,"e":7} |
| Sable | 330 | 4.2 | 0.34 | blue | 7.4 | 3 | – | {} |

Dive attack: Fen = `kick` (12, medium), Boone = `slam` (15, heavy).

---

## 9. Kay data madhe NAAHI (limits)

- Nava character nahi (fakt Fen, Boone, Sable; **Kai** locked — fakt `pick-kai.webp`, 3D data nahi).
- Fingers/specific gestures cha vegla animation nahi; face = 8 (Sable 16) decal tiles, lip-sync nahi.
- Nava location/set/props nahi — fakt ek pit (texture 3: floor, wall, crowd; set geometry `pit.pos/tri`).
- Extra hidden/locked clips nahi; sound cues 31; koi music track nahi (crowd bed aahe).

---

## 10. `extract/` folder madhe kay ahe

| File / Folder | Kay |
|---|---|
| `extract/animations.json` | Sagle 79 clips (frames, len, loop, cycle, hit, reach, air, strideSpeed) + char meta + stats + face info + coat + sounds list |
| `extract/powers.json` | 11 powers che beat timings + HUD text + scoreboard messages |
| `extract/textures/*.webp` | 6 original textures: 3 face atlases + pit floor/wall/crowd |
| `extract/sounds/*.mp3` | 31 original sound cues |
| `ANIMATION_INVENTORY.md` | Ha document |

He sagle `game/*.js` madhun read-only extract kele aahet — original SOC files jashi ahet tashi aahet.
