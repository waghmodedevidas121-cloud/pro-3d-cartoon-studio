#!/usr/bin/env python3
"""
engine/sounds/generate_sfx.py — Zero-dependency procedural SFX generator for Pro 3D Cartoon Studio.
Generates all 44 calibrated SFX cues in engine/sounds/ (WAV + MP3 if ffmpeg is installed)
so clips play with full audio immediately after cloning the repository.
Usage:
  python3 engine/sounds/generate_sfx.py
"""
import math, random, shutil, struct, subprocess, wave
from pathlib import Path

SR = 44100
OUT_DIR = Path(__file__).resolve().parent

CUES = {
    "step":      (0.10, "thud",   110, 60),
    "whoosh":    (0.28, "noise",  900, 260),
    "dash":      (0.24, "noise", 1200, 420),
    "punch1":    (0.18, "hit",    180, 55),
    "punch2":    (0.24, "hit",    140, 42),
    "kick":      (0.22, "hit",    160, 48),
    "block":     (0.16, "clang",  520, 310),
    "fall":      (0.45, "sweep",  420, 90),
    "land":      (0.20, "thud",    95, 42),
    "slam":      (0.48, "hit",    110, 32),
    "crack":     (0.26, "noise", 2200, 600),
    "explosion": (0.65, "boom",    90, 28),
    "charge":    (0.55, "sweep",  180, 880),
    "beam":      (0.60, "hum",    320, 480),
    "fireball":  (0.38, "noise",  650, 180),
    "powerup":   (0.55, "sweep",  240, 1120),
    "ignite":    (0.30, "noise", 1600, 420),
    "vanish":    (0.26, "sweep",  920, 240),
    "appear":    (0.26, "sweep",  240, 960),
    "shockwave": (0.55, "boom",   130, 35),
    "shing":     (0.32, "clang", 1800, 1100),
    "tick":      (0.06, "clang", 1400, 900),
    "clang":     (0.35, "clang",  780, 420),
    "cheer":     (0.75, "noise",  820, 520),
    "gasp":      (0.28, "noise", 1100, 700),
    "skid":      (0.30, "noise", 1900, 950),
    "click":     (0.05, "clang", 1600, 1200),
    "pillar":    (0.45, "boom",   120, 44),
    "ding":      (0.42, "clang", 1046, 1046),
    "fail":      (0.45, "sweep",  340, 140),
    "crowd":     (1.50, "noise",  420, 360),
    "punch":     (0.20, "hit",    155, 48),
    "heavy":     (0.34, "boom",   115, 34),
    "impact":    (0.26, "hit",    135, 40),
    "thunder":   (0.65, "boom",    85, 26),
    "power":     (0.45, "sweep",  260, 980),
    "flame":     (0.35, "noise",  720, 220),
    "ice":       (0.42, "clang", 1650, 980),
    "laser":     (0.32, "sweep", 1320, 320),
    "teleport":  (0.28, "sweep",  300, 1240),
    "swoosh":    (0.24, "noise", 1050, 340),
    "swing":     (0.20, "noise",  860, 290),
    "pop":       (0.08, "sweep",  480, 160),
    "chime":     (0.45, "clang", 1318, 1318),
}

def synth(dur, kind, f0, f1, seed):
    rng = random.Random(seed)
    n = int(SR * dur)
    out = []
    lp = 0.0
    phase = 0.0
    for i in range(n):
        u = i / max(1, n - 1)
        env = math.sin(min(1.0, u / 0.06) * math.pi * 0.5) * ((1.0 - u) ** 1.6)
        freq = f0 + (f1 - f0) * u
        phase += 2.0 * math.pi * freq / SR
        if kind == "thud":
            s = math.sin(phase) * 0.85 + (rng.uniform(-1, 1) * 0.25 * (1 - u))
        elif kind == "hit":
            s = math.sin(phase) * 0.75 + math.sin(phase * 2.1) * 0.25 + rng.uniform(-1, 1) * 0.45 * ((1 - u) ** 2.2)
        elif kind == "boom":
            s = math.sin(phase) * 0.8 + rng.uniform(-1, 1) * 0.5 * (1 - u)
            lp = lp * 0.86 + s * 0.14
            s = lp * 1.9
        elif kind == "noise":
            raw = rng.uniform(-1, 1)
            alpha = min(0.9, max(0.04, freq / 3500.0))
            lp = lp * (1 - alpha) + raw * alpha
            s = lp * 1.6
        elif kind == "clang":
            s = (math.sin(phase) * 0.55 + math.sin(phase * 2.76) * 0.28 + math.sin(phase * 4.11) * 0.17)
        elif kind == "hum":
            s = math.sin(phase) * 0.5 + math.sin(phase * 2.0) * 0.3 + math.sin(phase * 3.0) * 0.2
        else:  # sweep
            s = math.sin(phase) * 0.75 + math.sin(phase * 1.5) * 0.25
        val = max(-0.95, min(0.95, s * env * 0.85))
        out.append(int(val * 32767))
    return out

def main():
    has_ffmpeg = shutil.which("ffmpeg") is not None
    generated = 0
    for idx, (name, (dur, kind, f0, f1)) in enumerate(CUES.items()):
        mp3_path = OUT_DIR / f"{name}.mp3"
        wav_path = OUT_DIR / f"{name}.wav"
        if mp3_path.exists() or wav_path.exists():
            continue
        samples = synth(dur, kind, f0, f1, 1000 + idx)
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(struct.pack(f"<{len(samples)}h", *samples))
        if has_ffmpeg:
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path), "-b:a", "128k", str(mp3_path)],
                check=False,
            )
            if mp3_path.exists():
                wav_path.unlink(missing_ok=True)
        generated += 1
    print(f"SFX ready in {OUT_DIR} ({generated} generated, {len(CUES)} total cues)")

if __name__ == "__main__":
    main()
