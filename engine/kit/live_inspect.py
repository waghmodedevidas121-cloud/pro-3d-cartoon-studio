#!/usr/bin/env python3
"""
SOC Cartoon Pro — Live Beat-by-Beat & Targeted --at Impact Inspector (Zero MP4 Encoding)
Supports:
  1. Range strip:    live_inspect.py <clip_rel> <t_start> <t_end> [step=0.10]
  2. Targeted --at:  live_inspect.py <clip_rel> <t1,t2,t3,...>  -> out/<stem>_impacts_QA.png (640x360/tile)
"""
import sys, os, json, math
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

def find_chrome():
    for cand in [os.environ.get("CHROME_PATH"), "/usr/bin/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium-browser"]:
        if cand and os.path.exists(cand):
            return cand
    return None

def run_inspect(root_dir: Path, clip_rel: str, times, strip_path: Path, tile_wh=(426, 240), cols=4):
    out_dir = root_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    exe = find_chrome()
    args = [
        "--no-sandbox", "--disable-dev-shm-usage", "--disable-web-security",
        "--allow-file-access-from-files", "--use-gl=angle", "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=exe, args=args)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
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
        W, H = meta["width"], meta["height"]
        page.set_viewport_size({"width": W, "height": H})

        rows = math.ceil(len(times) / cols)
        tw, th = tile_wh
        sheet = Image.new("RGB", (cols * tw, rows * th), (12, 13, 24))

        for i, ts in enumerate(times):
            page.evaluate("(t) => window.renderAt(t)", float(ts))
            png_bytes = page.screenshot(type="png")
            tmp = out_dir / f"_live_{i}.png"
            tmp.write_bytes(png_bytes)
            im = Image.open(tmp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
            tmp.unlink(missing_ok=True)
            draw = ImageDraw.Draw(im)
            draw.rectangle([0, 0, 178, 26], fill=(16, 18, 34))
            draw.text((8, 7), f"IMPACT {i+1:02d}  t={ts:.2f}s", fill=(255, 232, 120))
            sheet.paste(im, ((i % cols) * tw, (i // cols) * th))

        sheet.save(strip_path)
        browser.close()
        if errors:
            print("[live errors]", "\n".join(errors), file=sys.stderr)

    print(f"[live-inspect] Saved {len(times)} frames: {strip_path}")

if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    if len(sys.argv) == 3 and "," in sys.argv[2]:
        clip_rel = sys.argv[1]
        times = [float(x.strip()) for x in sys.argv[2].split(",") if x.strip()]
        stem = Path(clip_rel).stem
        out_p = root / "out" / f"{stem}_impacts_QA.png"
        cols = 2 if len(times) <= 4 else 3
        run_inspect(root, clip_rel, times, out_p, tile_wh=(640, 360), cols=cols)
    elif len(sys.argv) >= 4:
        clip_rel = sys.argv[1]
        t_start, t_end = float(sys.argv[2]), float(sys.argv[3])
        step = float(sys.argv[4]) if len(sys.argv) > 4 else 0.10
        times, t = [], t_start
        while t <= t_end + 1e-6:
            times.append(round(t, 3))
            t += step
        stem = Path(clip_rel).stem
        out_p = root / "out" / f"{stem}_live_{t_start:.2f}s_to_{t_end:.2f}s.png"
        run_inspect(root, clip_rel, times, out_p)
    else:
        print("Usage: live_inspect.py <clip_rel> <t1,t2,...>  OR  <t_start> <t_end> [step]")
        sys.exit(1)
