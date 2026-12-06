#!/usr/bin/env python3
"""Repackage the Su-srota hybrid checkpoint as a plain CTC model NeMo 3.0 can load.

Two incompatibilities, both from the model being saved by NeMo 1.19 against the
AI4Bharat IndicConformer fork:
  * its multi-language tokenizer is named "multilingual"; NeMo 3.0 reaches the
    same AggregateTokenizer under the name "agg";
  * its RNNT head carries the fork's `multisoftmax` argument, which NeMo 3.0's
    RNNTDecoder rejects.
The RNNT head is not wanted anyway. Forced alignment needs the CTC head, so this
rewrites the archive as an EncDecCTCModelBPE holding just the encoder and the
CTC head, and re-tars it so NeMo still resolves the tokenizer artifacts itself.
"""
import os, shutil, tarfile, yaml, torch, glob, sys

SRC = glob.glob(os.path.expanduser(
    "hf/hub/models--prathoshap--sushrota-sanskrit-asr/snapshots/*/sushrota_sanskrit_asr_v13b.nemo"))[0]
WORK, OUT = "ctcpack", os.path.abspath("sushrota_ctc.nemo")
shutil.rmtree(WORK, ignore_errors=True); os.makedirs(WORK)
with tarfile.open(SRC) as t:
    t.extractall(WORK)

cfg = yaml.safe_load(open(f"{WORK}/model_config.yaml"))
cfg["tokenizer"]["type"] = "agg"
aux = cfg.pop("aux_ctc")
cfg["decoder"] = aux["decoder"]                       # ConvASRDecoder, 5632 classes
cfg["decoder"].pop("multisoftmax", None)              # fork-only flag NeMo 3.0 rejects
cfg["decoder"].pop("language_masks", None)
cfg["decoding"] = aux.get("decoding", {"strategy": "greedy"})
for k in ("joint", "model_defaults", "loss"):
    cfg.pop(k, None)
cfg["target"] = "nemo.collections.asr.models.ctc_bpe_models.EncDecCTCModelBPE"
yaml.safe_dump(cfg, open(f"{WORK}/model_config.yaml", "w"), allow_unicode=True)

sd = torch.load(f"{WORK}/model_weights.ckpt", map_location="cpu", weights_only=False)
sd = sd.get("state_dict", sd)
new = {}
for k, v in sd.items():
    if k.startswith("decoder.") or k.startswith("joint."):
        continue                                       # the RNNT head, not needed
    new[k.replace("ctc_decoder.", "decoder.", 1) if k.startswith("ctc_decoder.") else k] = v
torch.save(new, f"{WORK}/model_weights.ckpt")
print(f"kept {len(new)} tensors (dropped {len(sd)-len(new)} RNNT ones)")

with tarfile.open(OUT, "w") as t:
    for f in os.listdir(WORK):
        t.add(os.path.join(WORK, f), arcname=f)
print("wrote", OUT, f"({os.path.getsize(OUT)/1e6:.0f} MB)")
