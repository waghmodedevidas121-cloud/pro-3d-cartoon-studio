# SOC Render Lab — Package README

**Kay ahe he:** SunOfCode (SOC) game cha original renderer vaprun banavlela **local Render Lab** + original SOC game files. He fakt offline study / rendering / animation reference sathi ahe — internet nahi lagat, kahich install nahi kara lagat.

> **Important:** SOC cha original game, code, characters, textures ani sounds he SunOfCode che ahet. Ha package fakt private study / personal project sathi ahe — publicly redistribute kiva commercial use karu naka.

---

## 1. Kase ughadaycha (How to open)

1. Zip extract kara (kuthlahi folder — path madhe space asli tari chaltं).
2. Folder structure **ubahan naka** (`game/` folder `render-lab.html` chya shajula pahije).
3. **`render-lab.html`** var double-click kara → Chrome / Edge / Firefox madhe ughadel (WebGL 2 pahije).
4. Loading 5–15 second (original data bundles decode hotat). Internet lagat nahi.
5. Hardware GPU asel tar default **High** quality, software GL asel tar **Soft** automatically.

**Salah:** Chrome kiva Edge (latest) vapara. Lab console madhe `window.__lab` ne extra control milto (developer sathi).

---

## 2. Folder madhe kay ahe (Contents)

| File / Folder | Kay ahe | Lab vaparto ka? |
|---|---|---|
| **`render-lab.html`** | **Main lab** — sagla HTML/CSS/JS ekach file madhe. Renderer, pipeline, characters, VFX, UI. | Ho (main) |
| `README.md` | Ha file. | — |
| `inspect.html` | Adhich banavlela vegla character viewer (reference sathi). | Nahi |
| `game/game.js` | Original SOC game bundle (Three.js r187 + game). Lab fakt `window.PitFight.THREE` vaparto. | Ho (fakt THREE) |
| `game/pit.js` | Original pit data: floor/wall/crowd textures, set mesh, set ink hull, crowd placements. | Ho (data) |
| `game/fen.js` | Fen cha model, face atlas, skeleton, clips. | Ho (data) |
| `game/boone.js` | Boone cha model, face atlas, skeleton, clips. | Ho (data) |
| `game/sable.js` | Sable cha model, face atlas, skeleton, clips, coat data. | Ho (data) |
| `game/sounds.js` | Original sounds data. | **Nahi** (lab silent ahe) |
| `game/game.css`, `game/pick-*.webp` | Original game page che assets. | Nahi |
| `play.html`, `play.js`, `style.css`, `site.js`, `guy.js`, `settings.js` | Original SOC website + game page (jase ahet tase). | Nahi |
| `media/logo.webp`, `media/pit.webp`, `favicon.png`, `apple-touch-icon.png` | Original site images. | Nahi |

Original SOC files kahich edit kelele nahit — te jase ahet tase ahet.

---

## 3. Lab madhe kay ahe (Tabs)

### Environment
- Scene: **Duel** (Fen/Boone/Sable vs Sable/Boone/Fen), **Solo**, **Arena only**.
- Opponent dropdown (Sable / Boone / Fen).
- **Layers** toggle: sky dome, floor, wall, outer ground, set pieces, set ink, scoreboard, crowd, spotlights, dust motes.
- **Crowd & fog**: crowd hype, crowd time speed, fog start/end/colour.

### Light & Toon
- Sun elevation / azimuth / intensity / colour, ambient intensity / colour, sun shadow on/off.
- Shading model compare: **Toon (original)**, Lambert, Standard (PBR), Normal.
- Toon step threshold (original 0.555 / glossy 0.45), sheen multiplier, rim multiplier, Reset.

### Ink Outline
- Character ink / Set ink on-off.
- Hull width multiplier, ink colour.
- Depth-curvature ink (`mLines`) on-off + strength, SSAO multiply + strength, depth ink colour.

### Post FX
- **Quality tiers**: Soft / Medium / High / Ultra (original `np[]` values).
- Internal resolution scale: 0.5× / 0.75× / 1.0×.
- **Pass viewer**: Final / Scene HDR (a) / AO buffer / After lines + light (b) / Bloom (g2[0]) / Composite (mLast).
- Composite uniforms: bloom glow, chromatic aberration, still minute, flash, flash colour, vignette shade, hurt, fade.
- Final pass: sharpen auto/manual.
- Trigger buttons: Punch ring, Still minute (2.5s), Chroma punch, Flash, Reset FX.
- Info panels: buffer sizes, bloom chain, shock waves, GPU.

### VFX
- Triggers: Hit spark, Big impact, Dust puff, Fire burst, Glow burst, Star burst, Floor ring, Telegraph ring, Clock ring, Ground scar, Quake pulse, Time pulse.
- Amount multiplier (particle counts / sizes).
- Colour ramp legend + live pool info.

### Character
- Primary character: **Fen / Boone / Sable**.
- Clip select (24 / 27 / 30 original clips), Play/Pause, Prev/Next, Loop clip.
- Clip time slider (scrub), speed 0.1× / 0.25× / 0.5× / 1× / 2×.
- Clip info: frame count, time, root position, leg lengths `k`, hand variant `h`, face + blink timer.
- Face decal tiles: ready, blink, shout, hurt, out, happy, talk, calm (click kara → face fixed, auto blink off).
- **Hot look** (fakt Sable): rows 2–3 of 4×4 atlas.
- Auto blink + clip-driven tile toggle (attacks → shout, hits → hurt, win → happy).
- Layers: toon body, ink outline, face, wireframe.
- Character info: verts, tris, palette, skeleton (21 bones), coat, world position.

---

## 4. Camera controls

| Action | Kay hote |
|---|---|
| Drag (left mouse) | Orbit (theta / phi) |
| Mouse wheel | Zoom (2.2–18) |
| Double-click | Reset |
| Top bar: Side / ¾ / Close / Low / High / Reset | Camera presets |

---

## 5. Quality tiers (original `np[]`)

| Tier | MSAA | AO (half-res) | Floor mirror | Shadow map | Pixel budget |
|---|---|---|---|---|---|
| Soft | 0× | off | off | 1024 | 1.6 MP |
| Medium | 4× | off | off | 2048 | 2560×1440 |
| High | 4× | on | 40% res | 2048 | 2560×1440 |
| Ultra | 4× | on | 50% res | 4096 | 3840×2160 (up to 1.4× supersample) |

- Hardware GPU → default **High**. Software GL (SwiftShader) → **Soft**.
- Internal buffer pixel budget pramane scale hoto; canvas backing DPR capped at 2.

---

## 6. Lab madhe kay original ahe vs kay lab-only ahe

**Original logic (default values = original look):**
- Arena: sky, floor, wall, ground, set mesh + ink hull, 943-crowd instanced billboards, 4 fake volumetric spot cones, 420 dust motes, scoreboard canvas.
- Lights: warm sun (linear .92,.85,.76 × π) + cool ambient (linear .15,.145,.34 × π), PCF shadow.
- Toon shading: hard-step `getGradientIrradiance` (0.555 / 0.45), kind-aware ramp, `TS` block (vertical falloff, sheen, cool/warm rim), environment stages (floor/wall/set noise + neon strip + focus pool), floor mirror Fresnel.
- Ink: inverted hull formula `line · min(w,h)/1080 · clamp(5.5/−mv.z, 0.4, 1.35)`, depth push .0004, fog blend; depth-curvature ink + SSAO multiply.
- Post chain: HDR MSAA buffer → AO 12-tap + 4×4 bilateral blur → mLines → additive light pass → 6-level bloom → composite (shock rings, chroma, bloom, still desat, contrast, vignette, hurt, flash, fade, sRGB) → FXAA-style edge + sharpen + grain.
- VFX: 1100 GPU particle pool (5 shapes: flame, dust, spark, glow, star), 6 HDR colour ramps, 12 floor rings (shock / telegraph / clock), 9 ground scars, depth soft-clip.
- Characters: original meshes, palettes, 21-bone skeleton, GPU skinning, 30 fps quantized clips with nlerp blending, crossfade, face atlas decals (4×2, Sable 4×4 + hot), hand variants, rigid Sable coat rest shape.

**Lab-only additions (tunables / tools):**
- All sliders/toggles/compare modes/pass viewer/resolution scale.
- Camera orbit rig + presets.
- Scene modes, opponent select.
- Loop / speed / scrub / face chip manual override / auto-blink toggle.
- VFX trigger presets + auto envelopes (Still minute 2.5 s, Chroma .6 s, Flash .6 s).
- Info panels + `window.__lab` console hook.

---

## 7. Kay nahi ahe (Known limits — mahatvache)

- **Gameplay nahi:** koi controls, AI, combat, hit detection, HP/rounds, powers cha fight logic nahi. He fakt renderer / visual study lab ahe.
- **Audio nahi:** `sounds.js` load hot nahi; lab silent ahe.
- **Sable cha coat:** original madhe Verlet cloth simulation ahe; lab madhe coat rest shape **rigid** ahe (hip bone sobat move hote, udat nahi).
- **Sway springs nahi:** head/hip helper bones ahet pan sway zero ahe.
- **Lip-sync / expressions:** face la fakt 8 decal tiles; mouth animation nahi.
- **Original gameplay-driven effects nahi:** hit flash, camera shake/trauma, dynamic scoreboard messages, Sable che blue fire orbs, Boone slam debris, still-minute cha world freeze — kahich auto trigger hot nahit. Lab madhe manual triggers ahet.
- **Camera:** lab cha orbit camera ahe; original gameplay camera nahi.
- **Font:** scoreboard canvas "Kanit" font vaparto; offline nasel tar Arial Black/system fallback hoto.
- **Video export / Director mode:** ha package madhe nahi (ha fakt render lab ahe). Frame-by-frame rendering sathi vegla module lavava lagel.

---

## 8. Original game shi compare kelele (validation)

- Original `play.html` file:// madhun chalavla ani "Start the fight" kela: lab cha default look (High) original rendering shi match hoto — palette, toon bands, ink, floor/wall/crowd, fog, bloom.
- Farak apekshit: original frame madhe gameplay camera + HUD + dynamic scoreboard + Sable blue fire + flowing coat disतो; lab madhe orbit camera, static "SUNOFCODE" board, fire trigger varun, rigid coat.
- Hardware GPU (Intel UHD, D3D11) var Chrome madhe **0 console/page errors**, High var ~50–60 fps, Ultra 1249×1008 var ~46 fps.
- Sagले tabs/sliders/toggles, quality tiers, resize, pass viewer, camera, scene modes, character clips, VFX triggers, still/chroma/flash — test kelele ahet.

---

## 9. Console hook (`window.__lab`)

Developer console madhe vapar sathi:

```js
__lab.S                      // current state (scene, prim, opp, clip, play…)
__lab.st                     // runtime (rigs, fps, ready…)
__lab.post                   // post pipeline (W, H, level, viewMode, shocks…)
__lab.arena                  // arena parts, sun, ambient, update…
__lab.fx                     // VFX pool (list, rings, scars…)
__lab.triggerFx('big')       // 'hit','big','dust','fire','glow','star','ring','tele','clock','scar','quake','time'
__lab.postRing(); __lab.triggerStill(); __lab.resetFx()
__lab.setScene('duel'); __lab.selectChar('sable'); __lab.setQuality(3)
__lab.playClip('spinkick@fen'); __lab.setCam(__lab.CAM_PRESETS.close)
__lab.arena.parts.say('ROUND 2')   // scoreboard text
```

---

## 10. Troubleshooting

- **Kora (black) screen / error box:** `render-lab.html` `SOC` folder chya baher halavla asel tar error disel — folder structure tase theva (`game/` folder shajyala).
- **Slow (5–15 fps):** GPU acceleration off asel kiva software rendering var asel — Chrome settings madhe "Use graphics acceleration when available" on kara; athva Post FX madhe **Soft** tier nivad.
- **Font vegla disतो:** offline asle tar scoreboard "Kanit" font fallback hoto (normal ahe).
- **Lab chalu hot nahi:** latest Chrome/Edge vapara (WebGL 2 pahije).

---

*Package prepared: December 2026 · SOC Render Lab (offline, single-folder)*
