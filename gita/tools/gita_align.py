#!/usr/bin/env python3
"""Force-align each Bhagavad Gītā chapter to its recording.

One file per chapter, so each is aligned on its own and a bad chapter cannot
drag the rest out of step. Each recording opens with a short dedication and
closes with a colophon that are not in the text; ctc-segmentation absorbs both
at the ends, so the alignment is bounded to the chapter's own verses.

Alignment runs against the files that actually ship (96 kbit/s mono CBR), not
the 192 kbit/s originals, so the timings describe the audio the page loads.
"""
import json, os, re, subprocess, sys, glob
import numpy as np, torch, soundfile as sf
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
torch.set_num_threads(4)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gita_lines import split_verse

HERE   = os.path.dirname(os.path.abspath(__file__))
AUDIO  = os.path.join(HERE, "gita", "audio", "cbr")
OUTDIR = os.path.join(HERE, "gita", "data")
CHUNK, OVERLAP = 28.0, 2.0
STRIP = re.compile(r'[।॥०-९0-9–—()\.\-]')
os.makedirs(OUTDIR, exist_ok=True)

import nemo.collections.asr as nemo_asr
m = nemo_asr.models.EncDecCTCModelBPE.restore_from(
        os.path.join(HERE, "sushrota_ctc.nemo"), map_location="cpu").eval()
print("model loaded", flush=True)

from ctc_segmentation import (CtcSegmentationParameters, ctc_segmentation,
                              determine_utterance_segments, prepare_token_list)

def duration(path):
    out = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
                          "-of","default=nw=1:nk=1", path], capture_output=True, text=True)
    return float(out.stdout.strip())

def log_probs(mp3, a, b, tag):
    parts, t = [], a
    while t < b:
        end = min(t + CHUNK, b)
        lo_s, hi_s = max(a, t - OVERLAP), min(b, end + OVERLAP)
        subprocess.run(["ffmpeg","-y","-v","error","-i",mp3,"-ss",f"{lo_s:.3f}","-to",f"{hi_s:.3f}",
                        "-ar","16000","-ac","1", os.path.join(HERE,"gc.wav")], check=True)
        w,_ = sf.read(os.path.join(HERE,"gc.wav"), dtype="float32")
        with torch.no_grad():
            lp,_,_ = m.forward(input_signal=torch.tensor(w).unsqueeze(0),
                               input_signal_length=torch.tensor([len(w)]))
        lp = lp[0].numpy(); fr = (hi_s - lo_s) / lp.shape[0]
        lo = 0 if t <= a else int(round(OVERLAP / fr))
        hi = lp.shape[0] if end >= b else lp.shape[0] - int(round(OVERLAP / fr))
        parts.append(lp[lo:hi]); t = end
        if int(t) % 240 < CHUNK: print(f"   {tag} logits {t-a:5.0f}s / {b-a:.0f}s", flush=True)
    return np.concatenate(parts, 0)

verses = json.load(open(os.path.join(HERE, "gita", "g-f824226b")))
only = [int(x) for x in sys.argv[1:]] or list(range(1, 19))
summary = []
for n in only:
    mp3 = os.path.join(AUDIO, f"{n:02d}.mp3")
    dur = duration(mp3)
    cv = sorted((v for v in verses if v["chapter_number"] == n), key=lambda v: v["verse_order"])
    words = []
    for vi, v in enumerate(cv):
        for li, line in enumerate(split_verse(v["text"])):
            for wi, w in enumerate(line.split()):
                bare = STRIP.sub('', w).strip()
                if bare:
                    words.append((vi, li, wi, w, bare))
    toks, keep = [], []
    for rec in words:
        ids = m.tokenizer.text_to_ids(rec[4], "sa")
        if ids:
            toks.append(np.array(ids, dtype=int)); keep.append(rec)

    lp = log_probs(mp3, 0.0, dur, f"ch{n:02d}")
    FRAME = dur / lp.shape[0]
    cfg = CtcSegmentationParameters()
    cfg.index_duration = FRAME; cfg.blank = lp.shape[1] - 1
    cfg.char_list = [str(i) for i in range(lp.shape[1])]
    gt, utt_begin = prepare_token_list(cfg, toks)
    timings, char_probs, _ = ctc_segmentation(cfg, lp, gt)
    segs = determine_utterance_segments(cfg, utt_begin, char_probs, timings, [k[4] for k in keep])

    out = [dict(v=vi, l=li, w=wi, dv=w, s=round(s,3), e=round(e,3), score=round(float(sc),2))
           for (vi, li, wi, w, bare), (s, e, sc) in zip(keep, segs)]
    json.dump(out, open(os.path.join(OUTDIR, f"timings-{n:02d}.json"), "w"), ensure_ascii=False)
    sc = np.array([w["score"] for w in out])
    summary.append((n, len(out), float(np.median(sc)), float((sc < -2).mean()*100), out[0]["s"], out[-1]["e"], dur))
    print(f"ch{n:02d}: {len(out):5d} words  {out[0]['s']:7.1f} -> {out[-1]['e']:7.1f} of {dur:.0f}s  "
          f"median {np.median(sc):+.2f}  below -2 {(sc<-2).mean()*100:.1f}%", flush=True)

print("\n== summary ==")
for n, c, med, bad, s0, e1, d in summary:
    print(f"  ch{n:02d}  {c:5d} words  median {med:+.2f}  below-2 {bad:4.1f}%  spans {s0:6.1f}-{e1:6.1f} of {d:.0f}s")
