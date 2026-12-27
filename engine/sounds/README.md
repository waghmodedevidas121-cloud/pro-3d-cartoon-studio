# Engine Sound Effects (`engine/sounds/`)

Run once after cloning to generate all 44 calibrated SFX cues locally (`.mp3` if `ffmpeg` is installed, `.wav` fallback otherwise — `capture_driver.py` loads both):

```bash
python3 engine/sounds/generate_sfx.py
```

Or drop the original 31 SOC `.mp3` files from `pro-3d-cartoon-studio-v4-full.zip` directly into this folder (existing `.mp3` files are preserved and never overwritten by `generate_sfx.py`).
