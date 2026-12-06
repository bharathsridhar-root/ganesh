#!/usr/bin/env python3
"""Force-align Vishnu Sahasranama to the Sooryagayathri recording.

The text is already Devanagari, which is what the acoustic model reads, so no
transliteration is needed here. Alignment is CTC segmentation per section, each
starting where the last one ended, which keeps the trellis small and stops a
local error running away.
"""
import json, os, re, subprocess
import numpy as np, torch, soundfile as sf
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
torch.set_num_threads(4)

MP3, SPAN, CHUNK, OVERLAP = "dl/vs.mp3", (0.0, 1830.0), 28.0, 2.0
SECTIONS = [(0, 24, "Pūrva bhāga"), (24, 31, "Dhyānam"),
            (31, 139, "The thousand names"), (139, 173, "Phalaśruti")]
STRIP = re.compile(r'[।॥०-९0-9–—\-–—()]')

import nemo.collections.asr as nemo_asr
m = nemo_asr.models.EncDecCTCModelBPE.restore_from("sushrota_ctc.nemo", map_location="cpu").eval()
print("model loaded", flush=True)

def log_probs(a, b):
    parts, t = [], a
    while t < b:
        end = min(t + CHUNK, b)
        lo_s, hi_s = max(a, t - OVERLAP), min(b, end + OVERLAP)
        subprocess.run(["ffmpeg","-y","-v","error","-i",MP3,"-ss",f"{lo_s:.3f}","-to",f"{hi_s:.3f}",
                        "-ar","16000","-ac","1","vc.wav"], check=True)
        w,_ = sf.read("vc.wav", dtype="float32")
        with torch.no_grad():
            lp,_,_ = m.forward(input_signal=torch.tensor(w).unsqueeze(0),
                               input_signal_length=torch.tensor([len(w)]))
        lp = lp[0].numpy(); fr = (hi_s - lo_s) / lp.shape[0]
        lo = 0 if t <= a else int(round(OVERLAP / fr))
        hi = lp.shape[0] if end >= b else lp.shape[0] - int(round(OVERLAP / fr))
        parts.append(lp[lo:hi]); t = end
        if int(t) % 300 < CHUNK: print(f"   logits {t-a:5.0f}s / {b-a:.0f}s", flush=True)
    return np.concatenate(parts, 0)

V = json.load(open("vs_verses.json"))
lp = log_probs(*SPAN)
FRAME = (SPAN[1] - SPAN[0]) / lp.shape[0]
print(f"log-probs {lp.shape}, frame {FRAME*1000:.2f} ms", flush=True)

from ctc_segmentation import (CtcSegmentationParameters, ctc_segmentation,
                              determine_utterance_segments, prepare_token_list)
cursor, out = 0.0, []
for (lo_b, hi_b, name) in SECTIONS:
    words = []
    for vi in range(lo_b, hi_b):
        for li, line in enumerate(V[vi]["dv"]):
            for wi, w in enumerate(line.split()):
                bare = STRIP.sub('', w).strip()
                if bare:
                    words.append((vi, li, wi, w, bare))
    toks, keep = [], []
    for rec in words:
        ids = m.tokenizer.text_to_ids(rec[4], "sa")
        if ids: toks.append(np.array(ids, dtype=int)); keep.append(rec)
    guess = sum(len(t) for t in toks) * 0.30
    lo = max(0, int(cursor / FRAME))
    hi = min(lp.shape[0], int((cursor + guess * 2.2 + 120) / FRAME))
    cfg = CtcSegmentationParameters()
    cfg.index_duration = FRAME; cfg.blank = lp.shape[1] - 1
    cfg.char_list = [str(i) for i in range(lp.shape[1])]
    gt, utt_begin = prepare_token_list(cfg, toks)
    timings, char_probs, _ = ctc_segmentation(cfg, lp[lo:hi], gt)
    segs = determine_utterance_segments(cfg, utt_begin, char_probs, timings, [k[4] for k in keep])
    base = SPAN[0] + lo * FRAME
    for (vi, li, wi, w, bare), (s, e, sc) in zip(keep, segs):
        out.append(dict(v=vi, l=li, w=wi, dv=w, s=round(base+s,3), e=round(base+e,3), score=round(float(sc),2)))
    print(f"{name:>20}: {len(keep):>5} words  {out[len(out)-len(keep)]['s']:7.1f}s -> {out[-1]['e']:7.1f}s", flush=True)
    cursor = max(0.0, out[-1]["e"] - SPAN[0] - 2.0)

json.dump(out, open("vs_word_timings.json","w"), ensure_ascii=False)
sc = np.array([w["score"] for w in out])
print(f"\n{len(out)} words; score median {np.median(sc):.2f}, below -2: {(sc<-2).sum()} ({(sc<-2).mean()*100:.1f}%)")
