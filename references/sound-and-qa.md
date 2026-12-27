# Sound Mastering (`SOC-Assets`) & Visual QA Gate Protocol

---

## 1. Calibrated 31-Cue Sound Library & Mix Chain (`SOC-Assets`)

Every beat should land with tactile, non-fatiguing sound design calibrated to the `SOC-Assets` cue library and `DS` volume table:

### Core 31 Cues
- **Movement & Footwork**: `step`, `whoosh`, `dash`, `skid`, `fall`, `land`
- **Combat & Physical Impact**: `punch1`, `punch2`, `kick`, `block`, `slam`, `crack`, `clang`, `explosion`, `shockwave`
- **Energy, Magic & Props**: `charge`, `beam`, `fireball`, `powerup`, `ignite`, `vanish`, `appear`, `shing`, `click`, `tick`, `pillar`
- **Reactions & Stingers**: `gasp`, `cheer`, `crowd`, `ding`, `fail`

### Calibrated Master Bus & Dynamics Chain
- **Master Gain**: `0.90`
- **DynamicsCompressor** (prevents clipping when layered impacts + music + voice stack):
  - `threshold: -12 dB`
  - `ratio: 6`
  - `attack: 0.002s`
  - `release: 0.12s`
- **Still-Minute / Time-Freeze Filter**: Drop a `380 Hz` low-pass filter on the ambient/music bed during slow-motion or time-stop moments so the hero's snap, catch, or voice cuts through with cinematic clarity.
- **Export Standard**: AAC `192 kbps`, `44.1 kHz` or `48 kHz` stereo, muxed with `-shortest` and `-movflags +faststart`.

---

## 2. The 8-Point Stills QA Checklist (`cartoon-starter`)

Before rendering ANY video, generate the contact sheet (`stills` / `render_studio.py ... qa`) plus targeted `--at t1,t2` close-ups on critical moments (hand contacts, snaps, prop grips, transitions), inspect every tile with `view_file`, and verify ALL 8 points:

1. **Story reads without explanation**: Could a viewer understand the setup, twist, and ending from the stills alone?
2. **Action starts in the first 0.5s with the right face**: No dead statue frames at `t = 0.0–0.5s`; expression matches the opening beat.
3. **Whole head in frame when still (`>= 8–10%` headroom)**: Top of head, hair spikes, hat, or sprout never clipped or grazing the top edge (`auditFrame(t)` returns zero warnings).
4. **Titles readable & faces/props uncovered**: Any on-screen title or caption sits in clear negative space without covering eyes, mouths, or key props.
5. **Pointing, waving & hero gestures stay inside frame**: Extended hands, weapons, and catch poses are never amputated by screen borders.
6. **Signs & props sit beside, not awkwardly behind the head**: Clear silhouette separation so props don't visually tangle with hair or faces.
7. **Clothes & skin contrast cleanly against the background**: No dark hoodie disappearing into a dark wall, or bright skin washing out into a bright sky/flash.
8. **Close-up physical contacts verified (`--at t1,t2`)**: Prop grips sit inside fingers (zero floating or inverted normals), bullet aligns with barrel bore, and VFX edges fade cleanly (zero solid sphere/cylinder/hard-disc artifacts).

**Fix every "Worth fixing" item before showing stills to the user.**

---

## 3. Mandatory Native MP4 Self-Audit Gate (Post-Render)

Never hand off a rendered MP4 blindly after checking `ffprobe` alone. Before delivering ANY final video:

1. **Technical Integrity (`ffprobe`)**:
   - Confirm exact target resolution (`1280×720` or `1920×1080`), frame rate (`24` or `30 fps`), duration, H.264 `yuv420p`, AAC audio stream present, and `0` black/freeze frames.
2. **Watch the Rendered MP4 Natively (`view_file`)**:
   - Inspect the actual rendered `.mp4` directly to verify motion pacing, camera ease smoothness, VFX readability in motion, lip/SFX sync, secondary environment quality, and final-frame pose hold.
3. **Honest Quality Check**:
   - If any pillar (Environment, Camera, Animation, VFX, or Audio) looks amateur or breaks continuity, fix it before calling it "final" — or state the exact trade-offs transparently if delivering a preview.
4. **Update `RULES.md` on Enduring User Feedback**:
   - Whenever the user gives a permanent taste or quality correction, append **1 plain, specific line** to `RULES.md` so every future clip automatically obeys it.

### VO-Aware Dynamic Ducking & Prop-Grip QA Addenda
- **VO-Aware Sustained Bed Ducking**: For continuous SFX beds (`beam.mp3`, `crowd.mp3`, ambient loops) under narration, compute a smoothed speech-activity envelope (~80–150 ms) and duck the bed to **`-17 to -20 dB`** during active dialogue while letting it breathe gently up to **`-14 dB`** in natural pauses. Target integrated loudness around **`-14 to -16 LUFS`** with True Peak **`<= -1.0 dBFS`** (zero clipping).
- **4-Angle Prop-Grip & Dense `0.1s` Motion QA**: Whenever a character holds a prop with a handle, trigger, or pinch contact, inspect a dedicated close-up prop-grip contact sheet (ECU + wide + action beats) alongside the `0.1s` (10 fps) motion QA strip before rendering full video.
