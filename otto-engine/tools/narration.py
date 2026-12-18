"""Offline English narration for the Otto engine video (Kokoro ONNX, runs locally).

Run with a Python that has kokoro-onnx installed. KOKORO_DIR = folder with
kokoro-v1.0.onnx and voices-v1.0.bin. Writes src/timing.json and out/narr/*.wav.
"""
import json, math, os, subprocess, wave
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out", "narr")
os.makedirs(OUT, exist_ok=True)
SR, FPS = 44100, 30

# (text, lead seconds before the voice starts)
LINES = [
    ("In 1876, Otto built the first practical four-stroke engine.", 0.5),
    ("Intake: the piston moves down, drawing in air and fuel.", 0.4),
    ("Compression: the piston rises and squeezes the mixture.", 0.4),
    ("The spark ignites the mixture, and the burning gas pushes the piston down.", 0.05),
    ("Exhaust: the piston rises again and pushes the burnt gas out.", 0.4),
    ("Then the cycle repeats. Modern petrol engines still work this way.", 0.4),
]
MODEL_DIR = os.environ.get("KOKORO_DIR", "/home/claude/tts-models")
VOICE = os.environ.get("KOKORO_VOICE", "af_heart")
SPEED = float(os.environ.get("KOKORO_SPEED", "0.95"))
kokoro = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))

durs = []
for i, (text, _) in enumerate(LINES):
    samples, sr = kokoro.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    data = np.asarray(samples, dtype=np.float32)
    raw, rs = os.path.join(OUT, f"raw{i}.wav"), os.path.join(OUT, f"rs{i}.wav")
    with wave.open(raw, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ar", str(SR),
                    "-af", "aresample=resampler=soxr", rs], check=True)
    with wave.open(rs, "rb") as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    idx = np.where(np.abs(data) > 0.01)[0]
    a = max(0, (idx[0] if len(idx) else 0) - int(0.05 * SR))
    b = (idx[-1] if len(idx) else len(data)) + int(0.15 * SR)
    data = data[a:b].copy()
    f = int(0.01 * SR)
    data[:f] *= np.linspace(0, 1, f); data[-f:] *= np.linspace(1, 0, f)
    with wave.open(os.path.join(OUT, f"line{i}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())
    durs.append(len(data) / SR)

TAIL = 0.6
need = [math.ceil((LINES[i][1] + durs[i] + TAIL) * FPS) for i in range(len(LINES))]
intro = max(need[0], 105)
stroke = max(need[1:5])          # uniform stroke length so the crank speed is steady
outro = max(need[5], 150)
starts = [0, intro] + [intro + stroke * k for k in range(1, 4)] + [intro + stroke * 4]
timing = {"fps": FPS, "intro": intro, "stroke": stroke, "outro": outro,
          "total": intro + 4 * stroke + outro, "starts": starts,
          "leads": [l for _, l in LINES], "durations_s": [round(d, 2) for d in durs]}
json.dump(timing, open(os.path.join(ROOT, "src", "timing.json"), "w"), indent=2)
print(json.dumps(timing))
