# SOC Environment Pack — README

**He kay ahe:** Original SOC game madhla **charactor shivay cha purna scene** — environment, objects, lighting, crowd, scoreboards, reflection, toon stage-shaders ani post chain — tyacha inventory + **wrapped original codes** + alag `.glsl` shaders + machine-readable JSON. Ha zip fakt environment cha ahe; animations/assets `SOC-Assets.zip` madhe, lab + original game `SOC-Render-Lab.zip` madhe.

> **Important:** SOC cha original game, code, shaders, characters, textures ani sounds he SunOfCode che ahet. Ha pack fakt private study / personal project sathi ahe — publicly redistribute kiva commercial use karu naka.

---

## 1. Folder madhe kay ahe

| File / Folder | Kay ahe |
|---|---|
| `ENVIRONMENT_INVENTORY.md` | Purn inventory (Roman Marathi): 2 scenes, lighting table, sky, pit geometry, spotlights, crowd, motes, scoreboards, toon stage-shaders (floor/wall/set formulas), mirror reflection, post chain, dynamic drivers, lab madhe kay aahe/kami, limits |
| `data/env-data.json` | Sagle environment parameters machine-readable JSON (scale, fog, sky, lights, floor, wall, neon strip, set, crowd, motes, cones, scoreboard, toon, mirror, post) |
| `codes/00-uniforms-and-constants.js` | `sp` + `Lt` uniforms + constants (`Ia`, `Zi`, `$i`, `qn`, `zu`, `hn`) |
| `codes/01-arena-Hu.js` | Original arena class **`Hu`** (sky, lights, pit, set, ink, crowd, cones, motes, scoreboard, `say`, `shadows`, `update`) — wrapped |
| `codes/02-toon-material-Ki.js` | **`Ki()`** toon material factory (gradient replace, emissive, mirror discard, TS/ES hook) |
| `codes/03-shaders-TS-ES.js` | `Xi` (depth helpers), `TS` (character pass), `ip` (pool), `ES = {floor, wall, set}` |
| `codes/04-ink-material-sr.js` | **`sr()`** ink outline material (inverted hull, `#1d1530`) |
| `codes/05-noise-RS.js` | **`RS()`** 256×256 RGBA value-noise atlas (seed 7, LCG 16807) |
| `codes/06-renderer-mirror.js` | **Renderer excerpts**: `build()` targets (`m`, `m2`), `mirror()` pass, `draw()` main pass |
| `codes/07-fight-lights.js` | **`Zu#lights(t)`** — `fires[0..2]` point lights + `uMood` + `uT` |
| `codes/08-gameplay-drivers.js` | `arena.update(...)`, hype/focus formula, shadows quality line (comment reference) |
| `codes/09-lab-arena.js` | Lab cha svata cha re-implementation (`makeNoise`, `makeInk`, `makeToon`, `buildArena`) — reference |
| `shaders/` (13 `.glsl`) | `sky.vert/frag`, `crowd.vert/frag`, `cone.vert/frag`, `motes.vert/frag`, `character-TS`, `shared-ip`, `floor`, `wall`, `set` |

---

## 2. Code kasa vaparaycha

- Sagle `.js` files **wrapped** aahet (line breaks + indentation) pan code **verbatim** aahe — original bundle che aliases (`X`, `j`, `Ki`, `Lt`, `bi`, `Be`, `Ga`…) tashech thevle aahet. Mhanje he **standalone run hot nahit**; original `game/game.js` + three bundle lagtat. Reference / study / port sathi.
- `01-arena-Hu.js` madhla `Hu` class original bundle madhla exact code aahe (fakt `var Hu=` prefix + wrapping). `Hu.load(pit)` ne arena ban-to; `Hu.update(dt, focus, hypeTarget)` ne crowd/sun/focus update hote; `Hu.say(text, sub)` ne scoreboard canvas redraw hote.
- `03-shaders-TS-ES.js` madhle shader strings + `shaders/*.glsl` madhle same content — GLSL edit/port karayla sopa.
- `09-lab-arena.js` madhle functions lab chya `render-lab.html` madhun aahet (tyanche globals `T`, `G`, `S`, `ES`, `TS`… lab madhe defined aahet).
- `data/env-data.json` madhe sagle numbers structured aahet — tools/Director mode sathi direct vaparta yetil.

---

## 3. Sources (original `game/game.js` offsets)

| Code | Source |
|---|---|
| `sp`, `Lt`, `Xi`, `TS`, `ip`, `ES` | `game.js` ~750,470–754,504 |
| `Ki` | `game.js` ~754,504–756,863 |
| `sr` | `game.js` ~756,863–757,837 |
| `RS` | `game.js` ~757,837–758,594 |
| Renderer (`Ou`) `build` / `mirror` / `draw` | `game.js` ~759,463–772,910 (excerpts) |
| `Hu` | `game.js` ~790,553–802,071 |
| `lights(t)` (in `Zu`) | `game.js` ~852,521–854,041 |
| Drivers (`arena.update` line, shadows line) | `game.js` ~830,952, ~834,551 |
| Lab functions | `render-lab.html` (`makeNoise`, `makeInk`, `makeToon`, `buildArena`) |

Originals kahich badaleli nahit — he sagle read-only extracts aahet.

---

## 4. Limits

- `.js` extracts standalone nahit; original three bundle + baaki classes vaparav lagtat.
- `08-gameplay-drivers.js` fakt comment-reference aahe (executable nahi).
- Lab cha code (09) reference sathi — lab madhe `fires` lights, `uMood`, hype auto-driver, scoreboard subtitle/shrink ajun hookup kelele nahit (details `ENVIRONMENT_INVENTORY.md` section 14).
