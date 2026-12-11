# Bhagavad Gītā: where the text, the audio and the timings came from

Eighteen chapters, 701 verses, one page each, all on the shared engine.

## Audio

`gita/audio/01.mp3` to `18.mp3`, 3 h 44 m in all, 155 MB.

From the Internet Archive item
[`bhagavad-gita-complete-1-to-18-by-sakhare-maharaj`](https://archive.org/details/bhagavad-gita-complete-1-to-18-by-sakhare-maharaj):
recited by Shri Kisan Sakhare Maharaj for Sadhakashram, published there under a
[Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/).
It is already one file per chapter, which is why the site is laid out that way.

Each recording opens with a short dedication and closes with a colophon that are
not part of the text. Alignment is bounded to the chapter's own verses, so
nothing lights up over either: in chapter 1 the verses run from 28 s to 704 s of
a 744 s file.

The originals are 192 kbit/s stereo, 308 MB in all. They are re-encoded to
96 kbit/s mono for the repository, which halves the size for a single speaking
voice, and the alignment runs against the re-encoded files so the timings
describe the audio the page actually loads. They were already constant bitrate,
so seeking is exact and no offset is needed; `rudram/NOTES.md` explains why that
matters.

## Text and translation

The [gita/gita dataset](https://github.com/gita/gita), released into the public
domain under the Unlicense: Devanāgarī verses, chapter names, and translations
by several hands. The site uses **Swami Sivananda**'s English, which keeps it
consistent with the Krishnananda translation already on the Viṣṇu page, both
from the Divine Life Society.

The Bhagavad-gītā As It Is PDF this started from could not be used. It carries
no Devanāgarī at all: its verses are set in the Bhaktivedanta Book Trust's
legacy diacritic font, where `håñékeço` means *hṛṣīkeśo*, so the Sanskrit would
have had to be recovered by reversing a font encoding. Its translation and
purports are also BBT copyright, and this site is public.

One trap in the dataset, handled in `tools/gita_lines.py`: chapters 1 to 11
separate the half verses with blank lines, while 12 to 18 run the whole verse
together with no line break, no space at the daṇḍa, and the speaker's name
glued to the first word, as in `श्री भगवानुवाचऊर्ध्वमूलम्`. The pādas are
therefore recomputed from the daṇḍas for every chapter alike. Chapter 1 comes
back as exactly the 100 lines the dataset itself marks, which is the check that
the splitter agrees with the source where the source is explicit.

## The three scripts

Devanāgarī as the dataset gives it. Tamil and Roman are transliterated from it
by `vishnu/tools/vs_tamil.py` and `indic_transliteration`, so that each script
has the same words in the same order and every one of them keeps its timing.
`vishnu/NOTES.md` records the corrections the Tamil needs.

## Rebuilding

Set up a scratch directory as `vishnu/NOTES.md` describes, with the dataset
files and `audio/cbr/01.mp3` … `18.mp3` beside the scripts, then

```sh
./asrenv/bin/python -I gita_align.py          # all 18, or pass chapter numbers
./venv/bin/python   gita_build.py             # -> assets/data/gita/NN.js
node tools/build-gita-pages.mjs               # -> gita/NN.html and gita/index.html
```

`gita_probe.py` transcribes a few windows of one chapter so you can see what the
recording actually contains before trusting an alignment.
