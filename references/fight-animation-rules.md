# Anime Fight & Combat Choreography Bible (`anime-fight`)

Do not start with "an epic fight". Make **one punch** that people can feel. A fight is just a few great punches in a row.

---

## 1. The 7 Non-Negotiable Fight Animation Rules (24 fps baseline)

Treat these frame counts as starting anchors at 24 fps (scale proportionally for 30 fps) and refine by eye on rendered frames:

1. **Wind up (~12 frames + hold)**:
   - Before a punch goes forward, it goes **back**: shift weight onto the back foot, twist hips and shoulders away, cock the fist deep behind the hip, and **hold the peak coil** briefly so the viewer feels the tension before anything lands.
2. **Skip the middle (~2 frames of strike)**:
   - Jump cleanly from coiled start to extended impact — **no slow, floaty middle frames**. The strike itself takes only ~2 frames (~0.08s); the viewer's eye fills in the blinding speed.
3. **The fist leaves last (Whip Chain)**:
   - Drive every strike sequentially from the ground up: **Foot plant → Hip twist → Shoulder drive → Fist snaps out last**, like a whip. If the arm moves alone without torso torque, the punch has zero weight.
4. **Stop the world (~3 frames of Hit-Stop)**:
   - At the exact instant of impact, **freeze the action for ~3 frames (~0.08–0.12s)** — just long enough for the viewer's brain to register the force and pain of the hit.
5. **He has to sell it (Victim Reaction Priority)**:
   - The **victim** decides how strong the punch felt, not the attacker. Snap the **head back first → then shoulders/torso → feet lift off last**. Whenever a hit looks weak, **fix the victim's reaction before touching the attacker**.
6. **Break something (Environmental Consequence)**:
   - Something in the world must pay for the hit: crater cracks under the planted foot (`SCAR_FS`), dust wake tearing across the floor (`FX_KIND.dust`), flying debris, cracked wall, or shattered prop.
7. **Get too close (Extreme Close-Up Beat)**:
   - Place one **extreme close-up** right next to the hit: a wide-eyed flinch, a clenched knuckle, or a shoe digging hard into the ground.

---

## 2. The 5-Step Fight Production Order of Work

1. **Lock the 3 Story Beats First**: Decide **who** fights, **where**, and **what small concrete detail decides the end** (even an untied shoelace or a slipped foot is enough).
2. **Plain-Grey Single-Punch Proof First**: Build **one single punch** between two simple figures with **zero VFX** and inspect the hit frames.
3. **Single-Rule Iterative Polish**: Check all 7 rules, name **the single weakest rule**, fix **only that one**, and compare before vs. after. Expect multiple rounds — the first pass is always rough.
4. **Add Lookdev, Environment, VFX & Sound Only After Plain-Grey Works**: Once the raw silhouette punch hits hard in plain grey, layer in `SOC-Environment` shaders, `kit/render_vfx.js` (HDR Bloom, 3D Sonic Air-Wave Cones, Screen-Space Wave Ripple, Ground Cracks, Two-Tone Dust), and `SOC-Assets` SFX (`whoosh` → `punch2` + `shockwave` + `crack`).
5. **Expand to a Full Fight (3–5 Varied Exchanges)**: Build 3 to 5 distinct exchanges (no two identical) and let fighters **move across the space** rather than standing planted in one spot trading blows.

---

## 3. The 4-Point Silent Hit-Frame QA Check

Never judge a punch by reading code. Render frames from slightly before the wind-up to slightly after the follow-through, open them with `view_file`, and verify all 4 checks:

1. **Joint Integrity**: Do elbows and knees bend naturally in the right anatomical direction?
2. **True Contact (Zero Clipping)**: Does the fist actually connect cleanly without passing straight through the target?
3. **Silhouette Readability**: Are both fighters immediately readable as distinct shapes against the background?
4. **Silent Impact Test**: With the **sound completely off**, is it instantly clear who hit whom and how hard?

---

## 4. Originality Rule ("Make It Your Own")

Never copy characters or choreography shot-for-shot from an existing anime, game, or channel. Two original characters distinguishable by silhouette alone, **one signature habit each**, and **one small funny or human detail** outperform a hundred generic VFX bursts.
