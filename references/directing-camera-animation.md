# Directing, Camera Choreography, Rigging & Acting Bible

Synthesized from `cartoon-starter-plugin` (`SKILL.md`), `SOC-Assets` movement rules, and our live `snap.mp4` engineering and directing audits.

---

## 1. Story & Directing Grammar (`cartoon-starter`)

- **3-Beat Clip Shape**: Every Short or scene needs a clear arc: **Hook** (immediate visual question or action within 0.5s) → **Turn / Surprise** (escalation, reversal, or reveal) → **Final Look** (button pose, reaction, or punchline held cleanly to the end).
- **One Thing at a Time**: Never stack two unrelated actions or emotional shifts on the same timestamp. Leave a readable **~0.4–0.5s beat gap** between distinct story events so the viewer's eye registers each beat.
- **Feeling Leads Action**: Trigger the facial expression change **0.10–0.25s BEFORE** the spoken line or physical gesture lands (the face thinks it, then the body does it).
- **Speech & Audio-Envelope Timing**:
  - Estimate spoken dialogue at **2.5–3.0 words/second** (`talkSeconds`).
  - When a voice file exists, run audio-envelope analysis (`listen` / `loadVoice`) and align clip beats to real spoken phrase timestamps via `voiceAt`.
- **100% Pure-Function Determinism from `t`**:
  - Every character pose, camera transform, prop trajectory, particle state, and flash MUST be computed deterministically from timestamp `t` alone.
  - Zero `Math.random()` during playback, zero per-frame state accumulation (`x += vx * dt`). This guarantees **stills == video frames 1:1** and makes instant `--at t1,t2` QA inspection exact.

---

## 2. Camera Choreography & Continuity Rules

### Reference-First Camera Audit
Before coding camera keyframes for any recreation or multi-shot sequence, explicitly write down a shot table specifying:
- **Shot index & exact time range** (`t0`–`t1`)
- **Primary subject(s) & screen-left/right placement**
- **Camera height (`y`), distance (`z`/offset), angle (eye-level / low-angle hero / OTS / side tracking), and lens FOV (`22–34°` telephoto default; wider only for intentional epic reveals)**
- **Motion curve** (eased push-in, whip/eased chase, subtle handheld drift, or locked reaction)

### Non-Negotiable Framing & Continuity Locks
1. **Headroom Safety (`>= 8–10%`)**: Never let the top of a character's head, hair spikes, hat, or sprout touch or clip the top frame edge (verified automatically via `auditFrame(t)` and visually on stills).
2. **180-Degree Screen-Direction Rule**: Keep character A on screen-left and character B on screen-right consistently across cuts (including over-the-shoulder, close-ups, and cutaways) unless an explicit motivated camera move crosses the line on-screen.
3. **Non-Linear Eased Camera Curves (No Robotic Linear Pans)**:
   - Never use flat linear interpolation (`mix(a, b, k)`) for chase shots or dramatic dollies.
   - Use **cubic-out / expo-out** for whip-pans and bullet chases (fast launch, smooth settle), **smoothstep/S-curve** for deliberate pushes, and **damped spring** for impact recoil.
4. **Tighter, Purposeful Framing on Action Beats**:
   - Close-up gestures (e.g., a finger snap, trigger pull, bullet catch) MUST frame the **face + acting hand together cleanly** in a balanced 3/4 composition—never shoved awkwardly into a corner or cut off at the wrist.

---

## 3. Character Rigging, 3D Sockets & Physical Continuity

### Non-Mirrored 3D Hand Sockets (`kit/character.js`)
- `makeHand()` mirrors the left/right hand basis (`X * s`), which flips normals if props are parented directly to the hand mesh.
- Always attach held props (`pistol`, `bullet`, `sword`, `cup`, `phone`) via `character.attach('rightGrip' | 'leftGrip' | 'rightPinch' | 'leftPinch', propMesh, { pos, rot, scale })` which uses a **non-mirrored (`det = +1`) world-space socket** updated every frame.
- Never float a prop in world space trying to manually chase a moving hand.

### 1:1 Caliber, Scale & Momentum Continuity
- Props that interact physically MUST match real geometry scale: e.g., in `kit/props.js`, `makeBullet()` radius (`0.0145`) is strictly smaller than `makePistol()` hollow barrel bore (`0.0155`).
- A projectile leaving a barrel MUST spawn at the exact world position and forward vector of `pistol.muzzleTip`, maintain its travel orientation during flight, and preserve physical orientation when caught (nose pointing in travel direction—never randomly flipping 180° on catch).

### Dual-World & Teleport Visibility (`ch.setVisible`)
- Because character arms, legs, hands, shoes, and sockets are added at scene root level, never hide a character with `root.visible = false` alone (limbs will stay floating behind!).
- Always use **`ch.setVisible(false)`** (bundled in `kit/character.js`) to hide/show the entire rig atomically, or pair it with a dedicated second-world actor for instant location cuts.

---

## 4. Acting, Timing & Expression Polish (`SOC-Assets` + Live Audits)

- **Natural Stride Speeds**: Drive walk/run speed from the character's stride metadata (`cycle / len`) so feet never ice-skate across the floor. Respect `hit`, `reach`, and `air` timing anchors on strikes, jumps, and landings.
- **Zero Statue Starts**: Never freeze a character motionless for the first 0.5–1.0s of a shot. Start with motivated micro-action (e.g., raising a pistol into aim, shifting weight, breathing + eye dart, turning head into light).
- **Full Expressive Eyelids & Brows**:
  - Go beyond just mouth shapes: animate upper/lower eyelids for **half-lidded smug/confident looks**, tight angry squints, wide-eyed shock, and asymmetric brow tilts.
  - Keep blink timing natural and never blink right through a critical 0.2s punchline or snap moment.
- **Crisp Anticipation → Impulse → Follow-Through**:
  - Every key gesture (finger snap, punch, recoil, catch) needs a 3-part curve: **anticipation wind-up** (0.12–0.20s) → **sharp fast impulse** (0.04–0.08s) → **settled follow-through** (0.15–0.30s). Never animate a snap as a slow, mushy float.
- **Background & Secondary Reactions**:
  - When the hero does something shocking (catching a bullet, vanishing in a beam), the opponent/bystander MUST react on beat (jaw drop, double-take head turn, pistol droop, step back) rather than staying frozen in their previous pose.
- **Hold Final Pose Cleanly**:
  - On the closing beat (e.g., peace sign, smirk, heroic stance), hold the exact target pose and expression steadily until `t = duration` — never let a gesture ease-out drop 0.3s before the video ends.

### Orthogonal Hand Basis, Clear-Face Firing & Handled Prop Socket Math
- **Strict Orthogonality (`dot(aim, palm) === 0`)**: `makeHand()` builds `Z = normalize(palm - Y * dot(palm, Y))` and `X = Y × Z`. Passing nearly-parallel `aim` and `palm` vectors triggers a basis singularity that twists wrists and inverts fingers. Always choose perpendicular `aim` and `palm` vectors.
- **Clear-Face Firing Height**: For two-handed plasma beams, charges, or blasts, place wrists at chest/sternum level (`y ≈ -0.07`, `z ≈ +0.34`) and spawn the beam slightly ahead of the palms (`palmMid + forward * 0.12`) so the character's eyes and expression remain 100% unobstructed.
- **Handled Prop Socket (`makeChaiCup` / Mugs)**: With upright `+Y_cup` and handle on `+X_cup`, attaching to the left hand (`L`) with `rot: [0, 0, Math.PI * 0.5]` points the handle outward into empty air and clips the mug body into the palm. Instead use **`rot: [0, Math.PI, -Math.PI * 0.5]`** and forward offset **`pos: [0.004, 0.136, 0.004]`** (`scale: 1.22`) so the handle bar sits dead-center inside the curled fingers (`curl: [0.84, 0.88, 0.86, 0.74]`, `thumb: 0.44` on top arch) with zero body clipping, plus protective micro-acting (tuck on impact, slight lift on ECU inspect).
