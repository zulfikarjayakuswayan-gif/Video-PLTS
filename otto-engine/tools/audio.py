"""Soundtrack for the Otto video: soft music bed, gentle cues, Kokoro narration.
Everything is synthesized locally; no noise bursts (avoids crackle)."""
import json, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
T = json.load(open(os.path.join(ROOT, "src", "timing.json")))
FPS = T["fps"]
total_s = T["total"] / FPS
n = int(total_s * SR) + SR
bed = np.zeros(n); voice = np.zeros(n)

def add(buf, start_s, sig, amp=1.0):
    i0 = int(start_s * SR)
    if i0 >= n: return
    m = min(len(sig), n - i0)
    buf[i0:i0 + m] += amp * sig[:m]

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def tone(freq, length, decay=3.0, harm=(1.0, 0.35, 0.12), attack=0.01):
    t = np.arange(int(length * SR)) / SR
    env = np.exp(-decay * t) * np.minimum(1, t / attack)
    return env * sum(a * np.sin(2 * np.pi * freq * (k + 1) * t) for k, a in enumerate(harm))

def lowpass(x, k):
    return np.convolve(x, np.ones(int(k)) / int(k), mode="same")

# music: Am - F - C - G arpeggio, 100 bpm
beat = 60 / 100; step = beat / 2
chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (60, [60, 64, 67]), (55, [55, 59, 62])]
pat = [0, 1, 2, 1, 0, 1, 2, 1]
t_cur, k = 0.0, 0
while t_cur < total_s:
    root, tones = chords[int(t_cur // (beat * 4)) % 4]
    add(bed, t_cur, tone(hz(tones[pat[k % 8]] + 12), 0.5, decay=5.0), 0.14)
    if k % 8 == 0:
        add(bed, t_cur, tone(hz(root - 12), 1.6, decay=1.6, harm=(1.0, 0.3)), 0.2)
    t_cur += step; k += 1

# cues (tonal, soft): a ping at each stroke change, a low thump + bright ping on the spark
starts = [s / FPS for s in T["starts"]]
for s in starts[1:5]:
    add(bed, s, tone(880, 0.5, decay=9, harm=(1.0, 0.2), attack=0.02), 0.07)
s3 = starts[3]
t = np.arange(int(0.6 * SR)) / SR
thump = np.exp(-7 * t) * np.sin(2 * np.pi * (90 * np.exp(-3 * t) + 40) * t)
add(bed, s3 + 0.15, thump, 0.45)
add(bed, s3 + 0.15, tone(1760, 0.3, decay=14, harm=(1.0,), attack=0.005), 0.08)
# engine hum while the cycle runs: low steady tone
L = (T["stroke"] * 4) / FPS
t = np.arange(int(L * SR)) / SR
hum = (np.sin(2 * np.pi * 55 * t) + 0.4 * np.sin(2 * np.pi * 110 * t)) * np.minimum(1, t / 1.0) * np.minimum(1, (L - t) / 0.8)
add(bed, starts[1], hum, 0.06)

for i, lead in enumerate(T["leads"]):
    with wave.open(os.path.join(ROOT, "out", "narr", f"line{i}.wav"), "rb") as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.85
    add(voice, starts[i] + lead, x, 1.0)

bed = lowpass(bed * 0.55, 4)
mix = (bed + voice * 1.5)[: int(total_s * SR)]
fi, fo = int(0.3 * SR), int(1.2 * SR)
mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
mix = mix / np.max(np.abs(mix)) * 0.9
with wave.open(os.path.join(ROOT, "out", "audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("audio ok", round(total_s, 2), "s")
