# Otto 1876 Four-Stroke Engine Animation

32 second vertical (1080x1920) animation of the four-stroke cycle (intake, compression, power, exhaust), built with Remotion. Captions and narration are in English.

## Build

```bash
npm ci --ignore-scripts
python3 -I tools/narration.py   # Kokoro TTS (venv with kokoro-onnx), writes src/timing.json
python3 -I tools/audio.py       # music, cues and narration mix -> out/audio.wav
npx remotion render src/index.ts OttoEngine out/silent.mp4 \
  --browser-executable=/usr/bin/google-chrome --concurrency=2
ffmpeg -i out/silent.mp4 -i out/audio.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v copy -c:a aac -shortest out/final.mp4
```

Remotion has its own license terms. Check them before commercial or company use.
