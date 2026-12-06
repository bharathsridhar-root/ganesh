# The recite-along engine

`assets/js/engine.js` mounts one sacred text against one recording. It knows
nothing about Rudram or Gaṇeśa: a text supplies its sections, lines and words,
and the engine draws the page, keeps the highlight on the voice, and handles
script switching, scrolling, the sync nudge, repeat and speed.

```js
Engine.mount({ data: window.TEXT_RUDRAM });
```

## Adding a text

Three files, and no change to the engine.

**1. `assets/data/<text>.js`** — the text, as a global:

```js
(function (root) {
  var T = {
    id: "my-text",                      // namespaces this text's saved settings
    title:    { ta: "…", dv: "…" },     // one entry per script id
    subtitle: "Kṛṣṇa Yajurveda",
    audio:    "path/to/recitation.mp3",
    note:     "Anything the reader should know about the recording.",
    scripts:  [{ id: "ta", name: "தமிழ்", en: "Tamil" },
               { id: "dv", name: "देवनागरी", en: "Devanāgarī" }],
    sections: [{
      id: "a1",
      label: { ta: "1", dv: "1" },      // what goes on the jump rail
      title: { ta: "அனுவாகம் 1", dv: "अनुवाक 1" },
      sub:   "Anuvāka 1",
      en:    "The English meaning of this section, if there is one.",
      lines: [{
        id: "a1.1",
        t: [122.45, 129.6],             // line span, or null
        en: "The meaning of this verse, if the edition gives one per verse.",
        w: [{ ta: "ஓம்", dv: "ओम्", t: [122.45, 123.1] },
            { ta: "॥",  dv: "॥",  t: null }]   // punctuation: shown, never lit
      }]
    }]
  };
  root.TEXT_MYTEXT = T;
})(typeof window !== 'undefined' ? window : globalThis);
```

Only `w[].<script>` and `audio` are required. Anything with `t: null` is shown
but never highlighted, which is how punctuation and unaligned passages behave.

A meaning can hang off either level. `section.en` prints a panel under the
section heading, which is what the Rudram does because its Tamil edition only
numbers at anuvāka ends. `line.en` prints a panel under that line and closes
the verse card there, which is what the Viṣṇu Sahasranāma does because the
Krishnananda edition translates verse by verse. Use whichever the source
gives you; a text can use both.

**2. `<text>.html`** — copy `rudram.html`. The engine looks up a fixed set of
element ids (`text`, `rail`, `audio`, `player`, `seek`, `seekFill`, `seekHead`,
`seekMarks`, `tNow`, `tAll`, `nowLine`, `btnPlay`, `btnPrev`, `btnNext`,
`btnBegin`, `btnRead`, `btnLoop`, `btnFollow`, `btnResume`, `rate`, `sheet`,
`btnHelp`, `btnCloseSheet`, `sFs`, `sBigger`, `sSmaller`, `sTheme`,
`btnEarlier`, `btnLater`, `btnOffset`), plus the optional `scriptPick`,
`btnMeaning` and `title`. Give each script its own reading face with
`body[data-script="xx"] .body { font-family: … }`.

**3. A card on `index.html`.**

## Vedic svara marks

Udātta (U+0951), anudātta (U+0952) and the double svarita (U+1CDA) are
Devanāgarī-block marks. A Tamil or Roman font has no glyph for them, so the
browser prints a blank box, which is what the first Rudram page did.

The engine strips each mark out of the text and puts its class on the grapheme
it belonged to; CSS then strokes it (`.g.sv-up`, `.g.sv-dn`, `.g.sv-up2`).
Nothing in the rendered text is a svara codepoint, so no font can fail to draw
one, and the marks appear in every script. Grapheme boundaries come from
`Intl.Segmenter`; without it the marks stay inline and simply render as before.

## Getting word timings

For the Rudram these are measured, not estimated. See `rudram/NOTES.md` and
`rudram/tools/`:

| step | tool |
| --- | --- |
| text out of the PDF | `build_rudram.py` (PyMuPDF, not pypdf) |
| repackage the ASR model | `make_ctc.py` |
| forced-align words to audio | `align_rudram.py` |
| pull word starts onto the voice | `tighten.py` |
| English per anuvāka | `extract_en.py` |
| the same, for a PDF with Devanāgarī, IAST and English per verse | `vishnu/tools/vs_extract.py` |
| assemble the data file | `build_data.py` |

Where no acoustic model exists for a text, line-level taps plus
syllable-proportional word spans are the fallback; `sync.html` records the taps
and `tools/align.py --taps` turns them into timings.

## Keys

`Space` play · `←` `→` line · `S` script · `M` meaning · `L` repeat ·
`F` follow · `,` `.` sync nudge · `+` `−` size · `T` theme
