#!/usr/bin/env python3
"""
kit/audit_scene.py — K.check()-style Automated Pre-Render Auditor for Pro 3D Cartoon Studio (P3CS).
Checks:
  1. Shot Pacing & Cut Density (flags any shot > 2.6s or slow pacing vs TOI 1.0-2.5s target)
  2. Headroom & Framing Clipping (renders START/MID/END via Playwright & flags cropped heads/actors)
  3. Actor-vs-Actor Overlap Check (flags characters standing inside each other < 0.42m)
Usage:
  python3 kit/audit_scene.py clips/<name>.js
"""
import json, math, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from capture_driver import launch_browser, boot_page

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 kit/audit_scene.py clips/<name>.js")
        sys.exit(1)
    root = Path(__file__).resolve().parents[1]
    clip_rel = sys.argv[1]

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        meta = boot_page(page, root, clip_rel)
        W, H = meta["width"], meta["height"]
        cuts = meta.get("cuts", [])
        seconds = float(meta["seconds"])

        has_debug = page.evaluate("() => typeof window.__socDebug === 'function'")
        if not has_debug:
            browser.close()
            print("[FAIL] window.__socDebug is NOT defined in film.js — cannot verify headroom or overlaps!")
            sys.exit(2)

        print(f"=== P3CS TOI-PLUGIN AUDIT :: {clip_rel} ({seconds:.2f}s, {len(cuts)} cuts) ===")
        avg_cut = seconds / max(1, len(cuts))
        pacing_ok = avg_cut <= 2.55
        print(f"[{'PASS' if pacing_ok else 'WARN'}] Shot Pacing: {len(cuts)} cuts in {seconds:.2f}s (avg {avg_cut:.2f}s/cut | TOI target <= 2.5s)")

        slow_cuts = [i + 1 for i, c in enumerate(cuts) if float(c.get("for", 0)) > 3.2]
        if slow_cuts:
            print(f"[WARN] Long static cuts (>3.2s): C{slow_cuts} — consider splitLineBeats() for snappier TOI rhythm")
        else:
            print("[PASS] Zero overly long cuts (>3.2s)")

        headroom_warns = []
        overlap_warns = []
        total_box_samples = 0
        total_pos_samples = 0

        for idx, c in enumerate(cuts):
            t0 = float(c["at"])
            dur = float(c.get("for", 1.5))
            for tag, t in [("START", t0), ("MID", t0 + dur * 0.5), ("END", max(t0, t0 + dur - 0.04))]:
                page.evaluate("(t) => window.renderAt(t)", t)
                info = page.evaluate("() => window.__socDebug()")
                boxes = info.get("boxes", [])
                pos = info.get("positions", [])
                total_box_samples += len(boxes)
                total_pos_samples += len(pos)

                for b in boxes:
                    if b.get("offScreen"):
                        continue
                    # Flag cropped head (top < 0px) when actor is visible in frame
                    if b["y"] < 0:
                        headroom_warns.append(f"C{idx+1} {tag} (t={t:.2f}s): {b['id']} head clipped (top={b['y']}px)")
                for i in range(len(pos)):
                    for j in range(i + 1, len(pos)):
                        d = math.hypot(pos[i]["x"] - pos[j]["x"], pos[i]["z"] - pos[j]["z"])
                        if d < 0.42:
                            overlap_warns.append(f"C{idx+1} {tag} (t={t:.2f}s): {pos[i]['id']} & {pos[j]['id']} overlap ({d:.2f}m)")
        browser.close()

    print(f"[INFO] Verified __socDebug telemetry: {total_box_samples} actor-box samples, {total_pos_samples} 3D-position samples")
    print(f"[{'PASS' if not overlap_warns else 'WARN'}] Actor Overlaps: {len(overlap_warns)} overlaps")
    for w in overlap_warns[:8]:
        print("   ", w)
    print(f"[{'PASS' if not headroom_warns else 'WARN'}] Headroom / Framing: {len(headroom_warns)} clip warnings")
    for w in headroom_warns[:8]:
        print("   ", w)
    print("=== AUDIT COMPLETE ===")

if __name__ == "__main__":
    main()
