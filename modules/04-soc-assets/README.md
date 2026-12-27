# SOC Assets Pack — README

**He kay ahe:** SunOfCode (SOC) original data bundles madhun kadhलेले **sagle assets** ekत्र — animations, textures, sounds, powers timings ani inventory. Ha zip fakt assets cha ahe; renderer / lab / original game `SOC-Render-Lab.zip` madhe aahe.

> **Important:** SOC cha original game, code, characters, textures ani sounds he SunOfCode che ahet. Ha pack fakt private study / personal project sathi ahe — publicly redistribute kiva commercial use karu naka.

---

## 1. Folder madhe kay ahe

| File / Folder | Kay ahe | Size |
|---|---|---|
| `ANIMATION_INVENTORY.md` | Purn inventory (Roman Marathi): sagle 79 clips che tables, face atlases, textures, sounds, powers timings, stats | ~18 KB |
| `data/animations.json` | Sagle 79 clips machine-readable: frames, len, loop, cycle, hit, reach, air, stride speed + char meta + stats + textures + sounds list | ~29 KB |
| `data/powers.json` | 11 powers che beat-by-beat timings + HUD power names/text + scoreboard messages | ~9 KB |
| `clips/fen.json` | Fen che **24 clips** — original base64 payloads (`q/p/h/k`) + metadata | ~123 KB |
| `clips/boone.json` | Boone che **25 clips** | ~138 KB |
| `clips/sable.json` | Sable che **30 clips** (incl. `@fen` / `@boone` variants) | ~170 KB |
| `textures/fen-face.webp` | Fen face atlas `2048×1024` — 4×2 = 8 tiles | 30 KB |
| `textures/boone-face.webp` | Boone face atlas `2048×1024` — 4×2 = 8 tiles | 50 KB |
| `textures/sable-face.webp` | Sable face atlas `2048×2048` — 4×4 = 16 tiles (8 standard + 8 hot/angry) | 116 KB |
| `textures/pit-floor.webp` | Pit floor texture `4096×4096` | 183 KB |
| `textures/pit-wall.webp` | Pit wall band `8192×1024` (repeating) | 103 KB |
| `textures/pit-crowd.webp` | Crowd atlas `2048×2048` — 8×8 = 64 sprites (32 people) | 281 KB |
| `sounds/*.mp3` | **31 original sound cues** | 375 KB total |

**Total: 44 files** (ha README sobat).

---

## 2. Animations — kay ahe tyat

- **Total 79 clips (2,232 frames, 72.16 s)**: Fen 24, Boone 25, Sable 30.
- **Common (16):** `idle, run, walk, dash, back, flip, backflip, flinch, hurt, fall, launch, getup, down, block, blockhit, win` — sagle characters la same.
- **Fen extra (8):** `kick, spinkick, jab, punch, hook, uppercut, still, throw`.
- **Boone extra (9):** `kick, slam, jab, punch, hook, uppercut, rock, rush, quake`.
- **Sable extra (14):** `throw, blast, raise, powerup` + `jab/punch/hook/uppercut/spinkick` che `@fen` ani `@boone` height-matched variants.
- Clip metadata: `len` (s), `loop`, `cycle` (meter/cycle → natural speed = `cycle / len`), `hit` (impact time), `reach` (m), `air` (`[start,end]` s).
- **Natural speeds:** walk — Fen 1.025, Boone 2.05, Sable 1.822 m/s; run — Fen 3.57, Boone 5.44, Sable 5.20 m/s.

### `clips/*.json` cha format

```jsonc
{
  "name": "fen", "height": 1.934, "verts": 20712, "palette": [...],
  "face": { "tiles": ["ready","blink","shout","hurt","out","happy","talk","calm"], "hot": false, "rows": 2 },
  "clips": {
    "walk": {
      "n": 29, "len": 0.9756, "loop": 1, "cycle": 1,
      "q": "<base64>",  // Int16Array  — frames × 15 bones × 4 (quat x,y,z,w)
      "p": "<base64>",  // Float32Array — frames × 3 (root x,y,z)
      "h": "<base64>",  // Uint8Array  — frames × 2 (face tile indices)
      "k": "<base64>"   // Float32Array — frames × 2 (leg lengths)
    }
  }
}
```

Base64 decode kelyavar original typed arrays miltat (30 fps, frame 0..n-1). Renderer madhe vaparaycha asel tar `SOC-Render-Lab.zip` madhla `render-lab.html` ha data direct `SOC/game/*.js` madhun vaparto — tya sathi he JSON copy karण्याची garaj nahi.

---

## 3. Textures

- **Face atlases:** standard tiles = `ready, blink, shout, hurt, out, happy, talk, calm` (4 columns). Sable che extra rows 2–3 = hot/powered set (8 tiles). Sable cha hot mode = `hot = 1`.
- **Pit:** floor + wall band + crowd atlas (8×8). Original shader crowd atlas madhun pratyek person cha sprite kadhतो.
- Original webp bytes jase aahet tase aahet (re-encode kelele nahi).

---

## 4. Sounds (31 cues)

`step, whoosh, dash, punch1, punch2, kick, block, fall, land, slam, crack, explosion, charge, beam, fireball, powerup, ignite, vanish, appear, shockwave, shing, tick, clang, cheer, gasp, skid, click, pillar, ding, fail, crowd`

- `crowd.mp3` = looping crowd bed (original loop start 0.4 s, end duration − 0.8 s).
- Original volume table (`DS`): step .16, whoosh .34, dash .42, punch1 .62, punch2 .85, kick .8, block .6, fall .6, land .5, slam .95, crack .75, explosion .85, charge .5, beam .75, fireball .55, powerup .7, ignite .55, vanish .5, appear .5, shockwave .7, shing .35, tick .55, clang .5, cheer .5, gasp .5, skid .35, click .4, pillar .4, ding .4, fail .4.
- Original mixer: DynamicsCompressor (thresh −12, ratio 6, attack .002, release .12), master gain .9, lowpass "world" filter (20 kHz normal; 380 Hz when muffled during Still Minute).

---

## 5. Sources

He sagle assets `SOC/game/` madhle original data bundles madhun read-only kadhle aahet:

| Asset | Source |
|---|---|
| Clips + character meta | `game/fen.js`, `game/boone.js`, `game/sable.js` (`FIGHT_DATA.<char>`) |
| Face atlases | `FIGHT_DATA.<char>.face.map` |
| Pit floor / wall / crowd | `game/pit.js` (`floor`, `wall`, `crowd`) |
| Sounds | `game/sounds.js` |
| Powers timings / HUD text / stats | `game/game.js` (JOBS, POWERS, `lr`, `DS`) |

Originals kahich badaleli nahit.

---

## 6. Kay NAAHI (limits)

- Nava character nahi (Kai locked — fakt `pick-kai.webp`); nava set/location nahi (fakt ek pit).
- Lip-sync / finger animation nahi (face = decal tiles).
- Music track nahi (fakt crowd bed + cues).
- Renderer, lab, original game files **ya zip madhe nahit** — te `SOC-Render-Lab.zip` madhe aahet (tyat `extract/` pan ahe).
