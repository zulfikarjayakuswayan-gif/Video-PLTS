# Solar Power Plant (PLTS) Simulation Video

A 38 second vertical (1080x1920) explainer video, built with [Remotion](https://www.remotion.dev/):
sunlight, solar cell, modules and strings, inverter, transformer and grid, home.

Everything is generated locally. No external assets, fonts or network calls at render time.

## Requirements

- Node.js 20+
- Google Chrome (or Chromium)
- ffmpeg
- Kokoro TTS for offline English narration: `pip install kokoro-onnx soundfile` in a venv, plus the model files `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases (model-files-v1.0). Set `KOKORO_DIR` to their folder.
- Python 3 with numpy

## Build

```bash
npm ci --ignore-scripts              # exact versions from package-lock.json
python3 tools/narration.py           # run with the venv python; offline narration + scene timing (src/timing.json)
python3 tools/audio.py               # music, sound effects and narration mix (out/audio.wav)
npx remotion render src/index.ts PltsSolar out/silent.mp4 \
  --browser-executable=/usr/bin/google-chrome --concurrency=2
ffmpeg -i out/silent.mp4 -i out/audio.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 160k -ac 2 -shortest out/final.mp4
```

## Notes

- Values shown in the video (for example about 600 V DC, 0.4 kV to 20 kV) are illustrative.
- Remotion has its own license terms. Check them before commercial or company use.
- Do not commit tokens or credentials. `.gitignore` already excludes `node_modules/` and `out/`.
