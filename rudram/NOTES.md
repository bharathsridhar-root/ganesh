# Sri Rudram Namakam, Tamil

Work in progress. The text is recovered and structured; the audio is not yet in hand.

## The text

`data/rudram-namakam.json` holds 11 anuvakas plus the closing portion
(Tryambakam and the Santi), as 288 lines and 1280 words, with all 1520 Vedic
svara marks and the superscript digits Tamil uses for Sanskrit voiced and
aspirated consonants.

It is rebuilt from the PDF by `tools/build_rudram.py`. Two things are worth
knowing before anyone touches that script:

- **Use PyMuPDF, not pypdf.** pypdf returns the Tamil in *visual* order, writing
  a pre-base vowel sign before its consonant, and it silently drops glyphs: it
  lost 177 vowel signs, turning `ஸம்ஹிதா` into `ஸம்ஹ தா`. PyMuPDF returns
  logical order with those signs intact.
- **PyMuPDF doubles the svara marks**, always the same mark twice, never mixed
  and never more than two. Collapsing a run to one gives 1520 marks, against
  the 1521 pypdf counted independently. That agreement between two extractors
  is the check that the collapse is correct.

vignanam.org itself cannot be fetched from a server: it answers with an AWS WAF
bot challenge, so the PDF is the source.

## The audio, and why it is still missing

Nothing can be synced without a recording. YouTube is not a source we can take
it from, so the audio has to be committed here.

## Why the chant TTS was ruled out

Vagdhenu (github.com/prathoshap/vagdhenu) was considered for generating the
recitation. Its own authors rule it out for this text: the demo page says to
use it "only for non-Vedic chants, and remove all diacritical marks", and the
tech report states "no Vedic svaras (udatta/anudatta)" and that its scope is
"locked to padya (metrical verse); gadya (prose) was dropped". Sri Rudram is
Vedic prose and is built on its svaras. It also needs a CUDA GPU.

## The alignment plan

Su-srota (github.com/prathoshap/sushrota-sanskrit-asr, weights on Hugging Face)
is an AI4Bharat IndicConformer hybrid RNNT+CTC model for recitational Sanskrit.
The CTC head is what matters: with a known reference text, CTC segmentation
yields real per-token timings rather than an interpolation.

Two compatibility fixes are needed, both established:

1. The checkpoint was saved by NeMo 1.19, which names the AI4Bharat
   multi-language tokenizer `multilingual`; NeMo 3.0 dispatches to the very same
   AggregateTokenizer on the name `agg`. Rename it in an override config.
2. Its RNNT head carries the fork's `multisoftmax` argument, which NeMo 3.0's
   RNNTDecoder rejects. The RNNT head is not needed: rebuild as a pure
   EncDecCTCModelBPE from the encoder (`encoder.*`, 115M params) and the CTC
   head (`ctc_decoder.*`, 5632 classes), both present in the checkpoint.

Tamil maps to Devanagari for the model and back again by character position,
using `indic_transliteration`, which is what Vagbodhini does for the same
reason.
