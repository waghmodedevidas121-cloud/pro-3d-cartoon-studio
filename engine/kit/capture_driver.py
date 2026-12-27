#!/usr/bin/env python3
"""
SOC Cartoon Pro — Deterministic Headless Chromium Capture + 31-Cue SOC MP3 Audio Mixer
Modes: stills | determinism | render
"""
import sys, os, json, math, hashlib, subprocess, shutil
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

def find_chrome():
    for cand in [os.environ.get("CHROME_PATH"), "/usr/bin/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium-browser"]:
        if cand and os.path.exists(cand):
            return cand
    return None

def launch_browser(p):
    exe = find_chrome()
    args = [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-web-security",
        "--allow-file-access-from-files",
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
    ]
    return p.chromium.launch(headless=True, executable_path=exe, args=args)

def boot_page(page, root_dir: Path, clip_rel: str):
    page_url = (root_dir / "kit" / "page.html").resolve().as_uri()
    clip_url = (root_dir / clip_rel).resolve().as_uri()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(page_url, wait_until="load")
    meta = page.evaluate(f"""async () => {{
        const mod = await import({json.dumps(clip_url)});
        return await window.bootClip(mod.default);
    }}""")
    if errors:
        print("[page errors]", "\n".join(errors), file=sys.stderr)
    return meta

def mix_soc_audio(root_dir: Path, events: list, duration: float, out_wav: Path):
    sounds_dir = root_dir / "sounds"
    valid = []
    for ev in events:
        snd = sounds_dir / f"{ev['cue']}.mp3"
        if not snd.exists():
            snd = sounds_dir / f"{ev['cue']}.wav"
        if snd.exists():
            valid.append((snd, max(0.0, float(ev["at"])), float(ev.get("gain", 0.65)), bool(ev.get("loop", False))))
    if not valid:
        return None

    cmd = ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=stereo:d={duration:.3f}"]
    filters = []
    labels = ["[0:a]"]
    for idx, (mp3, at_s, gain, loop) in enumerate(valid, start=1):
        if loop:
            cmd += ["-stream_loop", "-1", "-t", f"{duration:.3f}", "-i", str(mp3)]
        else:
            cmd += ["-i", str(mp3)]
        ms = int(round(at_s * 1000))
        lbl = f"[a{idx}]"
        filters.append(f"[{idx}:a]aresample=44100,aformat=channel_layouts=stereo,volume={gain:.3f},adelay={ms}|{ms}{lbl}")
        labels.append(lbl)

    mix_filter = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,alimiter=limit=0.95[out]"
    cmd += ["-filter_complex", mix_filter, "-map", "[out]", "-t", f"{duration:.3f}", "-c:a", "pcm_s16le", str(out_wav)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("[audio] Warning: audio mix failed:", res.stderr[-400:], file=sys.stderr)
        return None
    return out_wav

def run_stills(root_dir: Path, clip_rel: str):
    out_dir = root_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = Path(clip_rel).stem
    sheet_path = out_dir / f"{stem}_contact_sheet.png"

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        meta = boot_page(page, root_dir, clip_rel)
        W, H = meta["width"], meta["height"]
        page.set_viewport_size({"width": W, "height": H})

        cuts = meta.get("cuts") or [{"at": 0, "for": meta["seconds"]}]
        samples = []
        for idx, c in enumerate(cuts, start=1):
            t0 = float(c["at"])
            dur = float(c["for"])
            samples.append((f"C{idx} START", t0))
            samples.append((f"C{idx} MID", t0 + dur * 0.5))
            samples.append((f"C{idx} END", max(t0, t0 + dur - 0.04)))

        cols = 3
        rows = math.ceil(len(samples) / cols)
        tw, th = 426, 240
        sheet = Image.new("RGB", (cols * tw, rows * th), (12, 13, 24))
        warnings = []

        for i, (label, t) in enumerate(samples):
            qa = page.evaluate("(t) => window.getQAFrame(t)", t)
            png_bytes = page.screenshot(type="png")
            tmp_img = out_dir / f"_tile_{i}.png"
            tmp_img.write_bytes(png_bytes)
            im = Image.open(tmp_img).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
            tmp_img.unlink(missing_ok=True)
            draw = ImageDraw.Draw(im)
            draw.rectangle([0, 0, 175, 22], fill=(16, 18, 34))
            draw.text((6, 5), f"{label} t={t:.2f}s", fill=(255, 235, 160))
            sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
            for ch in qa.get("characters", []):
                if ch.get("clipped"):
                    warnings.append(f"  WARN: {label} (t={t:.2f}s): {ch['id']} clipped box={ch['box']}")

        sheet.save(sheet_path)
        browser.close()

    print(f"[stills] Contact sheet saved: {sheet_path} ({len(samples)} tiles, {len(warnings)} clipping warnings)")
    for w in warnings:
        print(w)

def run_determinism(root_dir: Path, clip_rel: str):
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        meta = boot_page(page, root_dir, clip_rel)
        W, H = meta["width"], meta["height"]
        page.set_viewport_size({"width": W, "height": H})

        times = [round(i * meta["seconds"] / 12.0, 3) for i in range(12)]
        order_a = list(times)
        order_b = list(reversed(times))

        hashes_a = {}
        for t in order_a:
            page.evaluate("(t) => window.renderAt(t)", t)
            hashes_a[t] = hashlib.sha1(page.screenshot(type="png")).hexdigest()

        mismatches = 0
        for t in order_b:
            page.evaluate("(t) => window.renderAt(t)", t)
            h = hashlib.sha1(page.screenshot(type="png")).hexdigest()
            if h != hashes_a[t]:
                mismatches += 1
        browser.close()

    print(f"[determinism] Checked {len(times)} scrambled timestamps -> {mismatches} mismatches")
    if mismatches > 0:
        sys.exit(2)

def run_render(root_dir: Path, clip_rel: str):
    out_dir = root_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = Path(clip_rel).stem

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        meta = boot_page(page, root_dir, clip_rel)
        W, H = meta["width"], meta["height"]
        fps = int(meta["fps"])
        seconds = float(meta["seconds"])
        total_frames = int(round(seconds * fps))
        page.set_viewport_size({"width": W, "height": H})

        audio_events = page.evaluate("() => window.getAudioEvents ? window.getAudioEvents() : []")
        wav_path = out_dir / f"_{stem}_mix.wav"
        mixed_wav = mix_soc_audio(root_dir, audio_events, seconds, wav_path)

        mp4_path = out_dir / f"{stem}_{H}p_{fps}fps.mp4"
        ff_cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
        ]
        if mixed_wav:
            ff_cmd += ["-i", str(mixed_wav)]
        ff_cmd += [
            "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-movflags", "+faststart",
        ]
        if mixed_wav:
            ff_cmd += ["-c:a", "aac", "-b:a", "192k", "-shortest"]
        ff_cmd.append(str(mp4_path))

        print(f"[render] {W}x{H} @ {fps}fps | {total_frames} frames | {len(audio_events)} SOC audio cues")
        proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        for f in range(total_frames):
            t = f / fps
            page.evaluate("(t) => window.renderAt(t)", t)
            proc.stdin.write(page.screenshot(type="png"))
            if (f + 1) % fps == 0 or f + 1 == total_frames:
                print(f"[render] frame {f + 1}/{total_frames} ({t:.2f}s)", flush=True)

        proc.stdin.close()
        stderr = proc.stderr.read().decode("utf-8", "ignore")
        rc = proc.wait()
        browser.close()
        if wav_path.exists():
            wav_path.unlink(missing_ok=True)
        if rc != 0:
            print("[render] FFmpeg error:", stderr[-600:], file=sys.stderr)
            sys.exit(1)

    print(f"[render] Saved {mp4_path} ({mp4_path.stat().st_size} bytes)")
    # Post-render FFmpeg blackdetect + freezedetect QA
    qa_cmd = ["ffmpeg", "-i", str(mp4_path), "-vf", "blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.001:d=2.5", "-f", "null", "-"]
    qa_out = subprocess.run(qa_cmd, capture_output=True, text=True).stderr
    blacks = qa_out.count("black_start:")
    freezes = qa_out.count("freeze_start:")
    print(f"[qa] Video sanity audit: {blacks} black frames, {freezes} freeze warnings")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: capture_driver.py <stills|determinism|render> <clip_rel_path>")
        sys.exit(1)
    mode = sys.argv[1]
    clip_rel = sys.argv[2]
    root = Path(__file__).resolve().parent.parent
    if mode == "stills":
        run_stills(root, clip_rel)
    elif mode == "determinism":
        run_determinism(root, clip_rel)
    elif mode == "render":
        run_render(root, clip_rel)
    else:
        print("Unknown mode:", mode)
        sys.exit(1)
