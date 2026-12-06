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

## The audio

`sri-rudram-namakam.mp3`, 32 min 22 s. It holds more than this PDF: a Ganapati
invocation and nyasa, then a short passage closing in Santi; the **Namakam from
2:03 to 22:00**; then the **whole Chamakam** to 32:22. Only the Namakam is
aligned and shown, because only the Namakam is in the Tamil PDF.

## On the reported three-second lag

Measured against the recording, the timings are right. Decoding the whole file
with no seeking and transcribing each aligned span back returns the expected
line at 122s, 809s and 1224s, and those spans shifted three seconds later
return the *following* line instead. Word starts also already sit on speech
onsets: pulling them onto the voice with `tighten.py` moved the median word by
0.00s. The blank boxes where the svara marks should have been made it hard to
see which word was lit, which is the likeliest explanation; worth retrying at
0.0s now that they render.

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

## Why the Rudram needed a +3 s nudge, and why it no longer does

The timings were right all along. The audio was a variable bitrate MP3, and a
browser asked to seek in a VBR file estimates the byte position from the time,
which lands in the wrong frame. The clock the page reads therefore ran ahead of
the sound coming out of the speakers.

Measured by capturing the playing audio through Web Audio and correlating its
envelope against what ffmpeg reads from the same file at the same moment:

| seek to | audio actually playing | error |
|---|---|---|
| 200 s | 197.10 s | -2.90 s |
| 700 s | 698.18 s | -1.82 s |
| 1200 s | 1199.34 s | -0.66 s |

So a fixed +3 s nudge was about right at the start of the recitation and about
2.3 s too much by the end, which is why it never quite settled.

Re-encoding to 128 kbit/s constant bitrate makes the time-to-byte mapping linear
and the seek exact. The same measurement afterwards: -0.00 s, +0.02 s, +0.06 s,
which is a couple of MP3 frames. The Viṣṇu recording was already constant
bitrate and measured 0.00 s throughout, which is what pointed at the cause.

Anyone who had saved the +3 s nudge would now be three seconds late, so the
engine drops a saved offset once when the audio era changes (`AUDIO_ERA`).
