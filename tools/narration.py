"""Offline English narration with ffmpeg's built-in flite engine.

The text is passed to ffmpeg through a text FILE (never interpolated into a
shell string), so no quoting or injection issues. Nothing leaves the machine.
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
VOICE = "slt"
SR = 44100
FPS = 30
LEAD_S = 0.4   # narration starts 0.4 s into each scene
TAIL_S = 1.0   # silence after narration before the next scene
MIN_FRAMES = 150

durations = []
for i, text in enumerate(LINES):
    txt = os.path.join(OUT, f"line{i}.txt")
    wav = os.path.join(OUT, f"line{i}.wav")
    with open(txt, "w", encoding="utf-8") as fh:
        fh.write(text)
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "lavfi", "-i", f"flite=textfile={txt}:voice={VOICE}",
            "-t", "14", "-ar", str(SR), "-ac", "1", wav,
        ],
        check=True,
    )
    with wave.open(wav, "rb") as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    idx = np.where(np.abs(data) > 0.01)[0]
    end = (idx[-1] if len(idx) else len(data)) + int(0.15 * SR)
    data = data[:end]
    pcm = (data * 32767).astype(np.int16)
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
