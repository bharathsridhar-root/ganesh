#!/usr/bin/env python3
"""Pull each word's start onto the voice.

CTC segmentation hands back contiguous spans: a word begins exactly where the
previous one ended, so every pause is charged to the word that follows it. In
Vedic chant those pauses run to seconds, and the highlight lands that far ahead
of the voice. For each word, move the start to the first frame inside its span
where the audio is actually loud, and leave the end alone.
"""
import json, subprocess, numpy as np, soundfile as sf

MP3 = "/home/user/ganesh/rudram/sri-rudram-namakam.mp3"
HOP, WIN = 0.010, 0.025
LEAD = 0.08          # keep a breath before the attack

subprocess.run(["ffmpeg","-y","-v","error","-i",MP3,"-ar","16000","-ac","1","full.wav"], check=True)
a, sr = sf.read("full.wav", dtype="float32")
hop, win = int(HOP*sr), int(WIN*sr)
n = (len(a)-win)//hop
fr = np.lib.stride_tricks.as_strided(a, shape=(n,win), strides=(a.strides[0]*hop, a.strides[0]))
db = 20*np.log10(np.sqrt((fr**2).mean(axis=1)) + 1e-9)
floor, peak = np.percentile(db, 5), np.percentile(db, 95)
TH = floor + 0.35*(peak-floor)
print(f"noise floor {floor:.1f} dB, speech {peak:.1f} dB, threshold {TH:.1f} dB")

W = json.load(open("word_timings.json"))
moved = []
for w in W:
    i0, i1 = int(w["s"]/HOP), min(n, int(w["e"]/HOP))
    if i1 - i0 < 3: continue
    loud = np.where(db[i0:i1] >= TH)[0]
    if not len(loud): continue
    new = max(w["s"], (i0 + loud[0])*HOP - LEAD)
    if new < w["e"] - 0.05:
        moved.append(new - w["s"]); w["s"] = round(float(new), 3)
m = np.array(moved)
print(f"moved {len(m)} of {len(W)} word starts later; median {np.median(m):.2f}s, "
      f"p90 {np.percentile(m,90):.2f}s, max {m.max():.2f}s")
json.dump(W, open("word_timings.json","w"), ensure_ascii=False)
gaps = np.array([W[i]["s"]-W[i-1]["e"] for i in range(1,len(W))])
print(f"gap between words now: median {np.median(gaps)*1000:.0f} ms (was 0)")
