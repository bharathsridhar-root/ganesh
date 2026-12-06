#!/usr/bin/env python3
"""Force-align the Tamil Sri Rudram Namakam text to the recitation.

The text is Tamil-script Sanskrit; the acoustic model is Devanagari Sanskrit.
So each word is transliterated Tamil -> Devanagari (TAMIL_SUP, which reads the
superscript digits Tamil uses for voiced and aspirated consonants) with the
Vedic svara marks stripped, because the model was trained with them dropped.
The svaras stay in the displayed text; they are only removed for the model.

Alignment is CTC segmentation over the model's CTC head, one anuvaka at a time
inside a window that starts where the previous anuvaka ended. Doing it per
anuvaka keeps the trellis small and stops a local error propagating.

Output: per-word and per-line start/end times.
"""
import json, os, re, subprocess, sys, unicodedata
import numpy as np, torch, soundfile as sf
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
torch.set_num_threads(4)

MP3   = "/home/user/ganesh/rudram/sri-rudram-namakam.mp3"
TEXT  = "/home/user/ganesh/rudram/data/rudram-namakam.json"
SPAN  = (118.0, 1330.0)        # Namakam only: the recording also holds the
                               # opening invocations and the whole Chamakam
CHUNK, OVERLAP = 28.0, 2.0
SVARA = '॒॑᳚'

from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate

def deva(tamil):
    t = ''.join(c for c in tamil if c not in SVARA)
    t = re.sub(r'[।॥௦-௯०-९0-9··|]', '', t).strip()
    if not t:
        return ''
    d = transliterate(t, sanscript.TAMIL_SUP, sanscript.DEVANAGARI)
    d = d.replace('ऩ', 'न').replace('ऱ', 'र').replace('ऴ', 'ळ')
    return unicodedata.normalize('NFC', d).strip()

import nemo.collections.asr as nemo_asr
m = nemo_asr.models.EncDecCTCModelBPE.restore_from("sushrota_ctc.nemo", map_location="cpu").eval()
print("model loaded", flush=True)

def log_probs(a, b):
    """CTC log-probs for [a,b) of the recording, computed in overlapping chunks
    because a Conformer cannot attend over twenty minutes at once."""
    parts, t = [], a
    while t < b:
        end = min(t + CHUNK, b)
        subprocess.run(["ffmpeg","-y","-v","error","-i",MP3,"-ss",f"{max(a,t-OVERLAP):.3f}",
                        "-to",f"{min(b,end+OVERLAP):.3f}","-ar","16000","-ac","1","c.wav"], check=True)
        w,_ = sf.read("c.wav", dtype="float32")
        with torch.no_grad():
            lp,_,_ = m.forward(input_signal=torch.tensor(w).unsqueeze(0),
                               input_signal_length=torch.tensor([len(w)]))
        lp = lp[0].numpy()
        fr = (min(b,end+OVERLAP) - max(a,t-OVERLAP)) / lp.shape[0]
        lo = 0 if t <= a else int(round(OVERLAP / fr))
        hi = lp.shape[0] if end >= b else lp.shape[0] - int(round(OVERLAP / fr))
        parts.append(lp[lo:hi]); t = end
        print(f"   logits {t-a:6.0f}s / {b-a:.0f}s", flush=True)
    return np.concatenate(parts, 0)

doc = json.load(open(TEXT))
lp = log_probs(*SPAN)
FRAME = (SPAN[1] - SPAN[0]) / lp.shape[0]
print(f"log-probs {lp.shape}, frame {FRAME*1000:.1f} ms", flush=True)

from ctc_segmentation import (CtcSegmentationParameters, ctc_segmentation,
                              determine_utterance_segments, prepare_token_list)

cursor, out = 0.0, []
for a in doc["anuvakas"]:
    words = [(l["id"], i, w) for l in a["lines"] for i, w in enumerate(l["words"])]
    toks, keep = [], []
    for wid, i, w in words:
        d = deva(w)
        ids = m.tokenizer.text_to_ids(d, "sa") if d else []
        if ids:
            toks.append(np.array(ids, dtype=int)); keep.append((wid, i, w, d))
    # a window generous enough to hold the anuvaka wherever it really starts
    guess = sum(len(t) for t in toks) * 0.42
    lo = max(0, int(cursor / FRAME))
    hi = min(lp.shape[0], int((cursor + guess * 2.0 + 90) / FRAME))
    cfg = CtcSegmentationParameters()
    cfg.index_duration = FRAME
    cfg.blank = lp.shape[1] - 1
    cfg.char_list = [str(i) for i in range(lp.shape[1])]
    gt, utt_begin = prepare_token_list(cfg, toks)
    timings, char_probs, _ = ctc_segmentation(cfg, lp[lo:hi], gt)
    segs = determine_utterance_segments(cfg, utt_begin, char_probs, timings,
                                        [k[3] for k in keep])
    base = SPAN[0] + lo * FRAME
    for (wid, i, w, d), (s, e, sc) in zip(keep, segs):
        out.append(dict(line=wid, w=i, ta=w, dev=d,
                        s=round(base + s, 3), e=round(base + e, 3), score=round(float(sc), 2)))
    last = out[-1]["e"]
    print(f"anuvaka {a['n']:>2}: {len(keep):>4} words  "
          f"{out[len(out)-len(keep)]['s']:7.1f}s -> {last:7.1f}s", flush=True)
    cursor = max(0.0, last - SPAN[0] - 2.0)

json.dump(out, open("word_timings.json", "w"), ensure_ascii=False)
print(f"\nwrote word_timings.json: {len(out)} words", flush=True)
