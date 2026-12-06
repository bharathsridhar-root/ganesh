# Viṣṇu Sahasranāma: where the text, the audio and the timings came from

## Audio

`vishnu/vishnu-sahasranamam.mp3`, 30 min 30 s, 29.3 MB.

From the Internet Archive item [`VishnuSahasranamamSooryagayathri`](https://archive.org/details/VishnuSahasranamamSooryagayathri):
chanted by Sooryagayathri, produced by Kuldeep M Pai, published there under a
[Public Domain Mark 1.0](http://creativecommons.org/publicdomain/mark/1.0/).
The file is used as downloaded, with no re-encoding.

The recording covers the whole stotram: the opening prelude, the dhyānam, the
thousand names, and the phalaśruti, closing with śrī rāma rāma rāmeti.

## Text and translation

`dl/kri.pdf`, [Swami Krishnananda](https://www.swami-krishnananda.org/vishnu/Sri_Vishnu_Sahasranama_Stotram.pdf)
of the Divine Life Society, Rishikesh: 93 pages, Devanāgarī and IAST and an
English translation per verse. 173 blocks, 170 of them numbered, nothing missing.

The other PDF the project started from, `shivkumar.org`, was rejected: its roman
text is laid out in a custom font encoding (a −1 alphabet shift), which is
fragile to reverse, and the Krishnananda edition needs no reversing at all.

Two traps in the Krishnananda PDF, both handled in `tools/vs_extract.py`:

* **Doubled marks.** The content stream draws a trailing mark cluster twice, so
  the extractor reads `गतिःः` for `गतिः` and `पारिषद्याःाः` for `पारिषद्याः`.
  A Devanāgarī sign never legitimately repeats itself, so an immediately
  repeated run of signs is a duplicate and is collapsed. This corrected 83 lines.
* **Diacritics in the English.** The translation spells names in IAST (Viṣṇu,
  Śiva, Vasiṣṭha), so a line cannot be told from the IAST block by its
  characters: doing that silently swallowed the first clause of most
  translations. The blocks always run Devanāgarī, then IAST ending in `(n)`,
  then English, so the reader is a state machine instead.

Words hyphenated across a line break are rejoined keeping the hyphen, since in
this edition the break almost always falls on a real compound (elephant-faced).

## Timings

Forced alignment, the same pipeline as the Rudram:

1. `tools/vs_align.py` runs the repackaged CTC model (`sushrota_ctc.nemo`,
   AI4Bharat IndicConformer by way of `prathoshap/sushrota-sanskrit-asr`,
   stripped to its CTC head) over the whole MP3 at once, with no seeking, and
   aligns the IAST token list against the frame log-probabilities with
   `ctc-segmentation`.
2. `tools/tighten.py` then pulls each word start onto the nearest onset of
   speech, measuring the noise floor and the speech level from the file itself.

Alignment quality: median per-word score −0.04, with 3.9% of words below −2.
(The Rudram's median was −0.15, so this recording aligns more cleanly: one
voice, studio-recorded, at a steady pace.)

The four sections come from where the verse numbering restarts in the PDF, and
each boundary agrees with what the audio actually contains at that moment.

## Rebuilding

These scripts run in a scratch directory, not in the repository: each reads and
writes beside itself, with the two sources in `dl/`. Set it up as

```
work/
  dl/kri.pdf                 the Krishnananda PDF
  dl/vs.mp3                  a copy of vishnu/vishnu-sahasranamam.mp3
  sushrota_ctc.nemo          the repackaged CTC checkpoint
  asrenv/  venv/             the two virtual environments
```

then copy `vishnu/tools/*.py` in and run

```sh
./asrenv/bin/python -I vs_extract.py    # kri.pdf  -> vs_verses.json
./asrenv/bin/python -I vs_align.py      # + mp3    -> vs_word_timings.json
./asrenv/bin/python -I tighten.py       # pull word starts onto speech onsets
./venv/bin/python   -I vs_build.py      # -> assets/data/vishnu.js
```

`vs_build.py` writes straight to the repository path, so point it at your
checkout. The checkpoint and the two environments are not in the repository;
`rudram/NOTES.md` records how the checkpoint is repackaged and what each
environment holds.

## Checking the timings

`tools/vs_verify.py` cuts a few six-second windows out of the MP3 with ffmpeg,
greedy-decodes each one, and prints it beside the words the timings claim are
sounding there. Cutting each window separately means an error in the alignment
cannot cancel itself out, which is the trap an earlier check on the Rudram fell
into by re-using the same seek that produced the data.

Eight windows across the recording all matched in order. The only differences
are at the window edges, where a word whose span merely overlaps the cut is
listed but only partly audible, so `स्मरणमात्रेण` is heard as `मात्रेण`.
