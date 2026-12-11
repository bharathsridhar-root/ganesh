#!/usr/bin/env python3
"""Independent check on a chapter: cut windows out of the audio with ffmpeg,
greedy-decode each separately, and print it beside the words the timings claim
are sounding there. Cutting each window on its own means an alignment error
cannot cancel itself out."""
import json, os, subprocess, re, sys
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
import torch, soundfile as sf
torch.set_num_threads(4)
import nemo.collections.asr as nemo_asr

HERE = os.path.dirname(os.path.abspath(__file__))
m = nemo_asr.models.EncDecCTCModelBPE.restore_from(
        os.path.join(HERE, "sushrota_ctc.nemo"), map_location="cpu").eval()
tok = m.tokenizer
STRIP = re.compile(r'[।॥०-९()]')

def greedy(mp3, a, b):
    subprocess.run(["ffmpeg","-y","-v","error","-i",mp3,"-ss",f"{a:.2f}","-to",f"{b:.2f}",
                    "-ar","16000","-ac","1", os.path.join(HERE,"gv.wav")], check=True)
    w,_ = sf.read(os.path.join(HERE,"gv.wav"), dtype="float32")
    with torch.inference_mode():
        lp,_,_ = m.forward(input_signal=torch.tensor(w)[None],
                           input_signal_length=torch.tensor([len(w)]))
    ids = lp[0].argmax(-1).tolist(); blank = lp.shape[-1]-1
    out, prev = [], None
    for i in ids:
        if i != prev and i != blank: out.append(i)
        prev = i
    try: return tok.ids_to_text(out)
    except Exception: return ''.join(tok.ids_to_tokens(out)).replace('▁',' ').strip()

for ch in [int(x) for x in sys.argv[1:]]:
    mp3 = os.path.join(HERE, "gita", "audio", "cbr", f"{ch:02d}.mp3")
    W = json.load(open(os.path.join(HERE, "gita", "data", f"timings-{ch:02d}.json")))
    span = (W[0]["s"], W[-1]["e"])
    print(f"\n===== chapter {ch}  (text runs {span[0]:.0f}s to {span[1]:.0f}s)")
    for f in (0.1, 0.35, 0.6, 0.85):
        t = span[0] + (span[1]-span[0]) * f
        want = ' '.join(STRIP.sub('', x["dv"]) for x in W if x["s"] < t+7 and x["e"] > t)
        print(f"  {t:7.0f}s timings: {want}")
        print(f"          audio  : {greedy(mp3, t, t+7)}", flush=True)
