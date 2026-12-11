#!/usr/bin/env python3
"""Is this recording a verse-by-verse recitation of the chapter, or something
else? Greedy-decode a few windows and print them beside the chapter's verses."""
import os, subprocess, json, re
os.environ.setdefault("HF_HOME", "/tmp/claude-0/s/302066440891/scratchpad/hf")
import torch, soundfile as sf
torch.set_num_threads(4)
import nemo.collections.asr as nemo_asr

MP3 = "gita/audio/ch01.mp3"
m = nemo_asr.models.EncDecCTCModelBPE.restore_from("sushrota_ctc.nemo", map_location="cpu").eval()
tok = m.tokenizer

def greedy(a, b):
    subprocess.run(["ffmpeg","-y","-v","error","-i",MP3,"-ss",f"{a:.2f}","-to",f"{b:.2f}",
                    "-ar","16000","-ac","1","gp.wav"], check=True)
    w,_ = sf.read("gp.wav", dtype="float32")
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

for t in (5, 120, 360, 600, 730):
    print(f"\n{t:5d}s : {greedy(t, t+8)}", flush=True)
