#!/usr/bin/env python3
"""Tamil script for the Viṣṇu Sahasranāma.

The Tamil editions available as PDFs cannot be used directly. prapatti.com has
clean Unicode and the right text, but sets it with no spaces between words and
extracts in visual order, so there is no way to line its words up with the word
timings. The ganeshatemple edition does have spaces, but its font carries no
usable character map and the extraction drops glyphs.

So the Tamil is transliterated from the Devanāgarī, which is already split into
the words the timings were measured against. indic_transliteration's TAMIL_SUP
needs three corrections afterwards:

  * it writes the superscript consonant marker between the consonant and its
    vowel sign (த ⁴ ி), which breaks the grapheme cluster so the vowel sign
    renders on its own. It belongs after the whole cluster (த ி ⁴).
  * it marks anusvāra as ம் followed by a superscript two. Tamil-script
    Sanskrit writes a plain ம், as prapatti does.
  * it writes visarga as ஃ. prapatti and the Rudram edition both use a colon,
    so that is what the site uses throughout.

It also spells avagraha as (அ) and the verse numbers in Tamil digits, neither of
which a reader expects; avagraha becomes an apostrophe and the numbers Arabic.
prapatti's own avagraha is U+0CBD, a Kannada letter a Tamil font has no glyph
for, which is the blank-box problem over again, so it is not copied. The daṇḍas
come back as । and ॥ to match the Devanāgarī and prapatti alike, except for a
full stop between digits, which is the dot of a verse number like ॥1.2॥.

It also spells avagraha as (அ) and the verse numbers in Tamil digits, neither of
which a reader expects; avagraha becomes an apostrophe and the numbers Arabic.
prapatti's own avagraha is U+0CBD, a Kannada letter that a Tamil font has no
glyph for, which is the blank-box problem all over again, so it is not copied.
The daṇḍas come back as । and ॥ to match the Devanāgarī and prapatti alike.

The result is checked against prapatti letter by letter in vs_tamil_check().
"""
import re
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate as tr

SUP   = '²³¹⁰⁴⁵⁶⁷⁸⁹'
SIGN  = 'ா-்ௗ'
SWAP  = re.compile('([' + SUP + '])([' + SIGN + '])')
ANUSV = re.compile('ம்²')
TAMIL_DIGITS = {0x0be6 + i: str(i) for i in range(10)}
DANDA = re.compile(r'(?<![0-9])\.(?![0-9])')          # ம் + superscript two

def to_tamil(dv):
    t = tr(dv, sanscript.DEVANAGARI, sanscript.TAMIL_SUP)
    prev = None
    while prev != t:                               # the marker can sit before
        prev, t = t, SWAP.sub(r'\2\1', t)          # more than one sign
    t = ANUSV.sub('ம்', t)
    t = t.replace('ஃ', ':').replace('(அ)', "'")
    t = t.translate(TAMIL_DIGITS)
    t = t.replace('..', '\u0965')
    return DANDA.sub('\u0964', t)   # not the dot inside a verse number

if __name__ == "__main__":
    import json
    V = json.load(open("vs_verses.json"))
    for vi in (1, 2, 3, 31, 140):
        for l in V[vi]["dv"]:
            print(f"  {to_tamil(l)}")
        print()
