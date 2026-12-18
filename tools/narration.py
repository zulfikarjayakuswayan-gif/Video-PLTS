"""Offline English narration with Kokoro (ONNX, runs locally on CPU).

Run with a Python that has kokoro-onnx installed. Set KOKORO_DIR to the folder
holding kokoro-v1.0.onnx and voices-v1.0.bin. Text is passed as a Python
string, never through a shell. Nothing leaves the machine.
"""
import json
import math
import os
import subprocess
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out", "narr")
os.makedirs(OUT, exist_ok=True)

LINES = [
    "Sunlight carries energy to Earth in tiny packets of light called photons.",
    "In a solar cell, photons free electrons, creating a flow of direct current.",
    "Cells form modules, and modules in series form strings that raise the DC voltage.",
    "The inverter converts DC into AC, synchronized with the grid at fifty hertz.",
    "A transformer steps up the voltage, and the grid delivers the power.",
    "Finally, the electricity reaches homes and businesses. Sunlight has become power.",
]
SR = 44100
FPS = 30
LEAD_S = 0.4   # narration starts 0.4 s into each scene
TAIL_S = 1.0   # silence after narration before the next scene
MIN_FRAMES = 150

from kokoro_onnx import Kokoro

MODEL_DIR = os.environ.get("KOKORO_DIR", "/home/claude/tts-models")
VOICE = os.environ.get("KOKORO_VOICE", "af_heart")
SPEED = float(os.environ.get("KOKORO_SPEED", "0.95"))
kokoro = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))

durations = []
for i, text in enumerate(LINES):
    wav = os.path.join(OUT, f"line{i}.wav")
    samples, sr = kokoro.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    data = np.asarray(samples, dtype=np.float32)
    # high-quality resample (soxr) via ffmpeg, data passed through temp WAV files
    raw, rs = os.path.join(OUT, f"raw{i}.wav"), os.path.join(OUT, f"rs{i}.wav")
    with wave.open(raw, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ar", str(SR), "-af", "aresample=resampler=soxr", rs], check=True)
    with wave.open(rs, "rb") as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    idx = np.where(np.abs(data) > 0.01)[0]
    start_i = max(0, (idx[0] if len(idx) else 0) - int(0.05 * SR))
    end_i = (idx[-1] if len(idx) else len(data)) + int(0.15 * SR)
    data = data[start_i:end_i]
    # gentle fades to avoid clicks
    f = int(0.01 * SR)
    data[:f] *= np.linspace(0, 1, f)
    data[-f:] *= np.linspace(1, 0, f)
    pcm = (np.clip(data, -1, 1) * 32767).astype(np.int16)
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    durations.append(len(data) / SR)

frames = [max(MIN_FRAMES, math.ceil((LEAD_S + d + TAIL_S) * FPS)) for d in durations]
starts = [sum(frames[:i]) for i in range(len(frames))]
timing = {
    "fps": FPS,
    "lines": LINES,
    "durations_s": [round(d, 2) for d in durations],
    "scene_frames": frames,
    "starts": starts,
    "total": sum(frames),
    "lead_s": LEAD_S,
}
with open(os.path.join(ROOT, "src", "timing.json"), "w") as fh:
    json.dump(timing, fh, indent=2)
print(json.dumps(timing, indent=2))
