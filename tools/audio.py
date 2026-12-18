"""Original soundtrack: music bed + sound effects per scene + offline narration.

Everything is synthesized locally with numpy; no samples, no downloads.
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
timing = json.load(open(os.path.join(ROOT, "src", "timing.json")))
FPS = timing["fps"]
total_s = timing["total"] / FPS
n = int(total_s * SR) + SR
rng = np.random.default_rng(11)

music = np.zeros(n)
sfx = np.zeros(n)
voice = np.zeros(n)


def add(buf, start_s, sig, amp=1.0):
    i0 = int(start_s * SR)
    if i0 >= n:
        return
    m = min(len(sig), n - i0)
    buf[i0:i0 + m] += amp * sig[:m]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def tone(freq, length, decay=3.0, harm=(1.0, 0.35, 0.12), attack=0.01):
    t = np.arange(int(length * SR)) / SR
    env = np.exp(-decay * t) * np.minimum(1, t / attack)
    w = sum(a * np.sin(2 * np.pi * freq * (k + 1) * t) for k, a in enumerate(harm))
    return env * w


def lowpass(x, k):
    k = max(1, int(k))
    return np.convolve(x, np.ones(k) / k, mode="same")


# ------------------------------------------------------------------ music
bpm = 96
beat = 60 / bpm
chords = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
pat = [0, 1, 2, 1, 0, 1, 2, 1]
t_cur, k = 0.0, 0
step = beat / 2
while t_cur < total_s:
    ci = int(t_cur // (beat * 4)) % 4
    root, tones = chords[ci]
    add(music, t_cur, tone(hz(tones[pat[k % 8]] + 12), 0.6, decay=5.5), 0.14)
    if k % 8 == 0:
        add(music, t_cur, tone(hz(root), 2.4, decay=1.2, harm=(1.0, 0.3)), 0.20)
        for nt in tones:  # soft pad
            add(music, t_cur, tone(hz(nt), 2.6, decay=0.9, harm=(1.0, 0.2), attack=0.25), 0.05)
    t_cur += step
    k += 1

# ------------------------------------------------------------------ sfx
starts = [s / FPS for s in timing["starts"]]
frames = timing["scene_frames"]

# scene 1: shimmering sweep + airy swell
s0 = starts[0]
L = 4.5
t = np.arange(int(L * SR)) / SR
sweep = np.sin(2 * np.pi * (500 * t + 160 * t ** 2)) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t))
sweep *= np.sin(np.pi * np.clip(t / L, 0, 1)) ** 2
add(sfx, s0 + 0.3, sweep, 0.10)
air = lowpass(rng.standard_normal(int(L * SR)), 12) * np.sin(np.pi * np.clip(t / L, 0, 1))
add(sfx, s0 + 0.3, air, 0.8)

# scene 2: electron pings + lamp rise
s1 = starts[1]
for i in range(26):
    ts = 0.8 + i * 0.17 + rng.random() * 0.06
    f0 = rng.choice([1760, 2093, 2349, 2637])
    add(sfx, s1 + ts, tone(f0, 0.25, decay=14, harm=(1.0, 0.2)), 0.06)
t = np.arange(int(1.4 * SR)) / SR
add(sfx, s1 + 1.33, np.sin(2 * np.pi * (300 * t + 350 * t ** 2)) * np.sin(np.pi * t / 1.4), 0.10)

# scene 3: module "dings" and a rising hum
s2 = starts[2]
for kk in range(1, 5):
    lf = 15 + 95 * kk / 4.99
    add(sfx, s2 + lf / FPS, tone(660 * (1 + 0.12 * kk), 0.7, decay=6, harm=(1.0, 0.4, 0.15)), 0.14)
L = frames[2] / FPS
t = np.arange(int(L * SR)) / SR
hum = np.sin(2 * np.pi * (110 + 6 * t) * t) + 0.4 * np.sin(2 * np.pi * 2 * (110 + 6 * t) * t)
add(sfx, s2, hum * np.minimum(1, t / 1.5) * np.minimum(1, (L - t) / 0.6), 0.05)

# scene 4: 50 Hz mains hum + switching ticks
s3 = starts[3]
L = frames[3] / FPS
t = np.arange(int(L * SR)) / SR
mains = np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 150 * t)
add(sfx, s3, mains * np.minimum(1, t / 1.0) * np.minimum(1, (L - t) / 0.6), 0.10)
tt = 0.5
while tt < L - 0.5:
    m = int(0.02 * SR)
    tk = np.exp(-200 * np.arange(m) / SR) * np.sin(2 * np.pi * 1800 * np.arange(m) / SR)
    add(sfx, s3 + tt, tk, 0.05)
    tt += 4 / FPS

# scene 5: transformer hum + whoosh along the line + window pops
s4 = starts[4]
L = frames[4] / FPS
t = np.arange(int(L * SR)) / SR
tr = np.sin(2 * np.pi * 100 * t) + 0.6 * np.sin(2 * np.pi * 200 * t) + 0.25 * np.sin(2 * np.pi * 300 * t)
add(sfx, s4, tr * np.minimum(1, t / 0.8) * np.minimum(1, (L - t) / 0.6), 0.10)
w = lowpass(rng.standard_normal(int(1.6 * SR)), 30)
tw = np.arange(len(w)) / SR
add(sfx, s4 + 0.9, w * np.sin(np.pi * tw / 1.6) ** 2, 1.4)
for i in range(14):
    add(sfx, s4 + 2.0 + i * 0.13, tone(1200 + 90 * i, 0.15, decay=18, harm=(1.0,)), 0.05)

# scene 6: lamp "ting" and warm resolve chord
s5 = starts[5]
add(sfx, s5 + 40 / FPS, tone(1568, 1.4, decay=3.5, harm=(1.0, 0.5, 0.2)) + tone(2093, 1.4, decay=4.5), 0.12)
for nt in (60, 64, 67, 72):
    add(sfx, s5 + 90 / FPS, tone(hz(nt), 2.8, decay=1.1, harm=(1.0, 0.3), attack=0.05), 0.10)

# ------------------------------------------------------------------ voice
for i in range(len(timing["lines"])):
    with wave.open(os.path.join(ROOT, "out", "narr", f"line{i}.wav"), "rb") as w_:
        x = np.frombuffer(w_.readframes(w_.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.85
    add(voice, starts[i] + timing["lead_s"], x, 1.0)

# ------------------------------------------------------------------ mix
mix = music * 0.55 + sfx * 0.8 + voice * 1.0
mix = mix[: int(total_s * SR)]
fi, fo = int(0.3 * SR), int(1.2 * SR)
mix[:fi] *= np.linspace(0, 1, fi)
mix[-fo:] *= np.linspace(1, 0, fo)
mix = mix / np.max(np.abs(mix)) * 0.9
pcm = (mix * 32767).astype(np.int16)
out = os.path.join(ROOT, "out", "audio.wav")
with wave.open(out, "wb") as w_:
    w_.setnchannels(1)
    w_.setsampwidth(2)
    w_.setframerate(SR)
    w_.writeframes(pcm.tobytes())
print("audio ok", round(len(pcm) / SR, 2), "s")
