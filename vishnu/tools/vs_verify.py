#!/usr/bin/env python3
"""Independent check: greedy-decode the audio at a few moments and compare with
what the timings say should be sounding there. The timings came from a
whole-file decode plus ctc-segmentation; this cuts each window separately and
reads the model's own best guess, so an error in the alignment cannot cancel."""
import json, os, subprocess, re
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
import numpy as np, torch, soundfile as sf
torch.set_num_threads(4)
import nemo.collections.asr as nemo_asr

PROBES = [60.0, 120.8, 450.8, 700.0, 900.8, 1200.0, 1500.8, 1750.8]
W = json.load(open("vs_word_timings.json"))
STRIP = re.compile(r'[।॥०-९()]')

m = nemo_asr.models.EncDecCTCModelBPE.restore_from("sushrota_ctc.nemo", map_location="cpu").eval()
tok = m.tokenizer

def greedy(a, b):
    subprocess.run(["ffmpeg","-y","-v","error","-i","dl/vs.mp3","-ss",f"{a:.3f}","-to",f"{b:.3f}",
                    "-ar","16000","-ac","1","vf.wav"], check=True)
    w, _ = sf.read("vf.wav", dtype="float32")
    with torch.inference_mode():
        lp, _, _ = m.forward(input_signal=torch.tensor(w)[None],
                             input_signal_length=torch.tensor([len(w)]))
    ids = lp[0].argmax(-1).tolist()
    blank = lp.shape[-1] - 1
    out, prev = [], None
    for i in ids:
        if i != prev and i != blank: out.append(i)
        prev = i
    try:    return tok.ids_to_text(out)
    except Exception: return ''.join(tok.ids_to_tokens(out)).replace('▁', ' ').strip()

for t in PROBES:
    a, b = t, t + 6.0
    want = ' '.join(STRIP.sub('', x["dv"]) for x in W if x["s"] < b and x["e"] > a)
    print(f"\n{t:7.1f}s  timings : {want}\n         audio   : {greedy(a, b)}", flush=True)
