#!/usr/bin/env python3
"""
SOC-Cartoon-Pro Automated Studio Rulebook & Architecture Gate v3 (studio_gate.py)
Mechanically enforces 5 Architecture Gates (A1-A5) + 6 Production Gates (P1-P6)
+ optional Targeted Impact Close-Up QA (--at t1,t2,...) before any clip is shown to the user.

Usage:
  python3 studio_gate.py clips/<name>.js                                # Full 11-gate check (requires rendered MP4)
  python3 studio_gate.py --pre-render clips/<name>.js                   # 10-gate stills-first check
  python3 studio_gate.py --pre-render --at 1.55,2.75,4.35 clips/<n>.js  # + Targeted impact contact sheet
"""
import os, re, sys, subprocess
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))


def fail(gate, msg):
    print(f"[GATE FAIL] {gate}: {msg}")
    sys.exit(1)


def main():
    args = sys.argv[1:]
    pre_render = False
    at_times = []
    if "--pre-render" in args:
        pre_render = True
        args.remove("--pre-render")
    if "--at" in args:
        idx = args.index("--at")
        if idx + 1 >= len(args):
            fail("USAGE", "--at requires comma-separated timestamps, e.g. --at 1.55,2.75,4.35")
        at_times = [float(x.strip()) for x in args[idx + 1].split(",") if x.strip()]
        del args[idx:idx + 2]

    if len(args) < 1:
        fail("USAGE", "python3 studio_gate.py [--pre-render] [--at t1,t2] clips/<name>.js")

    clip_rel = args[0]
    clip_abs = os.path.join(ROOT, clip_rel) if not os.path.isabs(clip_rel) else clip_rel
    film_abs = os.path.join(ROOT, "kit", "film.js")
    cam_abs = os.path.join(ROOT, "kit", "camera.js")

    mode_lbl = "PRE-RENDER (10 GATES)" if pre_render else "FULL PRODUCTION (11 GATES)"
    print(f"=== STUDIO GATE v3 — {mode_lbl} :: {clip_rel} ===")

    # ---- P1: Core Engine Exclusive ----
    if not clip_rel.startswith("clips/") or not clip_rel.endswith(".js") or not os.path.exists(clip_abs):
        fail("P1", f"Clip must live inside clips/<name>.js (got {clip_rel})")
    src = open(clip_abs).read()
    film_src = open(film_abs).read()
    cam_src = open(cam_abs).read()
    print("[PASS] P1 — Core Engine Exclusive (declarative clips/<name>.js)")

    # ---- A1: No Scratch Character Rigs ----
    for label, text in [("kit/film.js", film_src), (clip_rel, src)]:
        if re.search(r"warrior_character\.js|villager_character\.js|makeWarriorCharacter|makeVillagerCharacter", text):
            fail("A1", f"Deprecated scratch character rig referenced in {label}. Use native kit/character.js bodyPreset + outfits.")
        if re.search(r"\brig\s*:\s*['\"](warrior|villager)['\"]", text):
            fail("A1", f"Deprecated scratch rig selector (`rig: 'warrior'|'villager'`) found in {label}.")
    print("[PASS] A1 — Architecture: Zero Scratch Character Rigs (native kit/character.js only)")

    # ---- A2: HDR VFX Pipeline Wired & Zero Primitive-Blob VFX ----
    if not (re.search(r"import\s+\{[^}]*SocPost[^}]*SocFx[^}]*\}\s+from\s+['\"]\./render_vfx\.js['\"]", film_src)):
        fail("A2", "kit/film.js must import SocPost and SocFx from ./render_vfx.js.")
    prim_vfx = re.search(r"new\s+THREE\.(SphereGeometry|ConeGeometry|CylinderGeometry|TorusGeometry)\s*\(", src)
    if prim_vfx:
        fail("A2", f"Primitive-blob VFX geometry (`{prim_vfx.group(0)}`) detected in {clip_rel}. Use SocFx / makeSonicDome / makeSonicRing / makeFresnelBeam.")
    print("[PASS] A2 — Architecture: SocPost/SocFx Wired & Zero Primitive-Blob VFX")

    # ---- A3: Determinism Audit (0 mismatches across 12 scrambled timestamps) ----
    det = subprocess.run(["node", "cartoon.mjs", "determinism", clip_rel], cwd=ROOT, capture_output=True, text=True)
    if det.returncode != 0 or "0 mismatches" not in det.stdout:
        fail("A3", f"Determinism check failed:\n{det.stdout}\n{det.stderr}")
    print("[PASS] A3 — Architecture: Determinism Audit (0 mismatches)")

    # ---- A4: SOC-Environment 5-Shader Set Parity ----
    shader_moods = ("office_20f", "city_night", "snap_dual", "lake", "underwater", "arena")
    m_mood = re.search(r"mood\s*:\s*['\"]([a-zA-Z0-9_]+)['\"]", src)
    mood_val = m_mood.group(1) if m_mood else ""
    if mood_val not in shader_moods and "buildFortArena" not in src and "buildChessStage" not in src:
        fail("A4", f"Bare/flat set mood `{mood_val}` blocked. Use a 5-shader SOC-Environment set ({', '.join(shader_moods)}).")
    print(f"[PASS] A4 — Architecture: 5-Shader SOC-Environment Set Parity (`mood: '{mood_val}'`)")

    # ---- A5: Non-Linear Eased & PCHIP Camera Engine Wired ----
    if "applyCurve" not in cam_src or "pchipCam" not in cam_src or "buildCamera" not in film_src:
        fail("A5", "Non-linear camera easing (`applyCurve`) and PCHIP (`buildCamera`) must be wired in kit/camera.js & kit/film.js.")
    print("[PASS] A5 — Architecture: Non-Linear Easing & PCHIP Camera Engine Wired")

    # ---- P2: Zero Opaque Screen-Blind Flash ----
    if re.search(r"flashes\s*:\s*\[\s*\{", src):
        fail("P2", "Full-screen clip.flashes[] detected (blinds hero frames). Use SocPost waves / 3D additive VFX instead.")
    print("[PASS] P2 — Production: Zero Opaque Screen-Blind Flash")

    # ---- P3: Dynamic Facial Expression Acting ----
    if not re.search(r"\bfeel\s*:", src):
        fail("P3", "No facial expression (`feel:`) acting found in clip.")
    print("[PASS] P3 — Production: Dynamic Facial Expression Acting Present")

    # ---- P4: Audio Onset (-52ms MP3 Padding) Compensation ----
    if ("cue: 'click'" in src or "name: 'click'" in src) and "T_FREEZE," in src and "T_FREEZE - 0.0" not in src:
        fail("P4", "click.mp3 scheduled directly on T_FREEZE without -52ms MP3 leading-silence compensation.")
    print("[PASS] P4 — Production: Audio Onset (-52ms MP3 Padding) Verified")

    # ---- P5: Stills Contact Sheet Check ----
    stem = os.path.splitext(os.path.basename(clip_rel))[0]
    stills_png = os.path.join(ROOT, "out", f"{stem}_contact_sheet.png")
    if not os.path.exists(stills_png):
        st = subprocess.run(["node", "cartoon.mjs", "stills", clip_rel], cwd=ROOT, capture_output=True, text=True)
        if st.returncode != 0 or not os.path.exists(stills_png):
            fail("P5", f"Failed to generate stills contact sheet:\n{st.stdout}\n{st.stderr}")
    print(f"[PASS] P5 — Production: Stills Contact Sheet Present -> out/{stem}_contact_sheet.png")

    # Optional Targeted Impact Close-Ups (--at t1,t2,...)
    if at_times:
        at_arg = ",".join(f"{t:.3f}" for t in at_times)
        imp = subprocess.run(
            ["python3", "kit/live_inspect.py", clip_rel, at_arg],
            cwd=ROOT, capture_output=True, text=True
        )
        if imp.returncode != 0:
            fail("P5-AT", f"Targeted --at impact capture failed:\n{imp.stdout}\n{imp.stderr}")
        print(f"[PASS] P5-AT — Targeted Impact Stills Captured ({at_arg})")

    if pre_render:
        print("=== ALL 10 PRE-RENDER GATES PASSED (APPROVED FOR STILLS REVIEW & MP4 RENDER) ===")
        return

    # ---- P6: Rendered MP4 Sanity + Mandatory 0.1s Interval QA Sheet ----
    mp4 = os.path.join(ROOT, "out", f"{stem}_720p_24fps.mp4")
    if not os.path.exists(mp4):
        fail("P6", f"Rendered MP4 missing: {mp4}. Run `node cartoon.mjs render {clip_rel}` first.")

    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", mp4
    ], text=True).strip().splitlines()
    if "video" not in probe or "audio" not in probe:
        fail("P6", f"Rendered MP4 missing video or audio stream: {probe}")

    tmp_dir = os.path.join(ROOT, "out", f"_qa01s_{stem}")
    os.makedirs(tmp_dir, exist_ok=True)
    for f in os.listdir(tmp_dir):
        os.remove(os.path.join(tmp_dir, f))
    subprocess.run(
        ["ffmpeg", "-y", "-i", mp4, "-vf", "fps=10,scale=384:216", f"{tmp_dir}/f_%03d.png"],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    files = sorted([f for f in os.listdir(tmp_dir) if f.endswith(".png")])
    if len(files) < 10:
        fail("P6", f"0.1s QA extraction produced too few frames ({len(files)})")

    cols = 5
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 384, rows * 216), (15, 18, 26))
    draw = ImageDraw.Draw(sheet)
    for idx, fn in enumerate(files):
        im = Image.open(os.path.join(tmp_dir, fn))
        r, c = divmod(idx, cols)
        x, y = c * 384, r * 216
        sheet.paste(im, (x, y))
        draw.rectangle([x + 4, y + 4, x + 78, y + 24], fill=(15, 20, 32))
        draw.text((x + 10, y + 8), f"t={idx * 0.1:0.1f}s", fill=(255, 240, 140))

    qa_out = os.path.join(ROOT, "out", f"{stem}_01s_QA.png")
    sheet.save(qa_out)
    print(f"[PASS] P6 — Production: 0.1s QA Sheet Generated ({len(files)} frames) -> out/{stem}_01s_QA.png")
    print("=== ALL 11 STUDIO GATE v3 CHECKS PASSED (READY FOR VERIFIER & MP4 SELF-WATCH) ===")


if __name__ == "__main__":
    main()
