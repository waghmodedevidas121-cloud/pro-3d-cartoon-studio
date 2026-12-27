#!/usr/bin/env python3
"""
kit/chunk_render.py — Resumable Chunked MP4 Renderer for Pro 3D Cartoon Studio (P3CS).
Usage:
  python3 kit/chunk_render.py clips/<name>.js [pure_vo.wav] [chunk_sec=7.0]
"""
import math, os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from capture_driver import launch_browser, boot_page

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 kit/chunk_render.py clips/<name>.js [pure_vo.wav] [chunk_sec=7.0]")
        sys.exit(1)
    root = Path(__file__).resolve().parents[1]
    clip_rel = sys.argv[1]
    vo_arg = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != "-" else None
    chunk_sec = float(sys.argv[3]) if len(sys.argv) > 3 else 7.0
    stem = Path(clip_rel).stem

    chunk_dir = root / "out" / "chunks" / stem
    chunk_dir.mkdir(parents=True, exist_ok=True)
    out_dir = root / "out"

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        meta = boot_page(page, root, clip_rel)
        W, H = int(meta["width"]), int(meta["height"])
        fps = int(meta["fps"])
        seconds = float(meta["seconds"])
        total_frames = int(round(seconds * fps))
        frames_per_chunk = max(fps, int(round(chunk_sec * fps)))
        page.set_viewport_size({"width": W, "height": H})

        n_chunks = math.ceil(total_frames / frames_per_chunk)
        print(f"[render-fast] {stem}: {W}x{H} @ {fps}fps | {total_frames} frames -> {n_chunks} resumable chunks")

        chunk_files = []
        for ci in range(n_chunks):
            f0 = ci * frames_per_chunk
            f1 = min(total_frames, (ci + 1) * frames_per_chunk)
            c_mp4 = chunk_dir / f"{stem}_c{ci:03d}.mp4"
            c_ok = chunk_dir / f"{stem}_c{ci:03d}.{f0}_{f1}_{H}.ok"
            chunk_files.append(c_mp4)
            if c_ok.exists() and c_mp4.exists():
                print(f"  [skip] chunk {ci+1}/{n_chunks} ({f0}-{f1}) already done")
                continue

            t_start = time.time()
            ff_cmd = [
                "ffmpeg", "-y",
                "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
                "-c:v", "libx264", "-preset", "fast", "-crf", "18",
                "-pix_fmt", "yuv420p",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                str(c_mp4),
            ]
            proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
            for f in range(f0, f1):
                t = f / fps
                page.evaluate("(t) => window.renderAt(t)", t)
                proc.stdin.write(page.screenshot(type="png"))
            proc.stdin.close()
            if proc.wait() != 0:
                print(f"[error] ffmpeg failed on chunk {ci+1}")
                sys.exit(2)
            c_ok.write_text("ok")
            print(f"  [done] chunk {ci+1}/{n_chunks} ({f0}-{f1}) in {time.time() - t_start:.1f}s")
        browser.close()

    list_txt = chunk_dir / "concat.txt"
    list_txt.write_text("\n".join(f"file '{cf.resolve()}'" for cf in chunk_files) + "\n")
    raw_mp4 = out_dir / f"{stem}_{H}p_{fps}fps_video.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_txt),
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(fps),
        str(raw_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    final_mp4 = out_dir / f"{stem}_{H}p_{fps}fps.mp4"
    if vo_arg:
        vo_path = Path(vo_arg)
        if not vo_path.is_absolute():
            vo_path = root / vo_arg
        subprocess.run([
            "ffmpeg", "-y", "-i", str(raw_mp4), "-i", str(vo_path),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest",
            str(final_mp4),
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"[render-fast] DONE + PURE VO MUXED -> {final_mp4}")
    else:
        raw_mp4.replace(final_mp4)
        print(f"[render-fast] DONE (video only) -> {final_mp4}")

if __name__ == "__main__":
    main()
