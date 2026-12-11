#!/usr/bin/env python3
"""Split a Gītā verse into its pādas.

The dataset is not consistent about this. Chapters 1 to 11 separate the half
verses with blank lines; 12 to 18 run the whole verse together, with no line
break and no space where the daṇḍa falls, and with the speaker's name glued to
the first word: श्री भगवानुवाचऊर्ध्वमूलम्. So the breaks are recomputed from
the daṇḍas for every chapter alike, which gives all eighteen the same shape.
"""
import re

SPEAKER = re.compile(
    r'^\s*((?:श्री\s*)?भगवानुवाच'          # भगवान् + उवाच, run together
    r'|(?:धृतराष्ट्र|सञ्जय|संजय|अर्जुन)\s*उवाच)\s*')
MARKER  = re.compile(r'(।।\s*[\d.]+\s*।।|॥\s*[\d.]+\s*॥)\s*$')

def split_verse(text):
    t = re.sub(r'\s+', ' ', text.replace('\n', ' ')).strip()
    out = []
    m = SPEAKER.match(t)
    if m:
        out.append(m.group(1).strip())
        t = t[m.end():].strip()
    tail = ''
    mk = MARKER.search(t)
    if mk:
        tail = mk.group(1).strip()
        t = t[:mk.start()].strip()
    parts = [p.strip() for p in re.split(r'(?<=।)', t) if p.strip()]
    if tail:
        if parts: parts[-1] = parts[-1] + ' ' + tail
        else:     parts = [tail]
    return out + parts

if __name__ == "__main__":
    import json, collections
    V = json.load(open("gita/g-f824226b"))
    per = collections.Counter()
    for v in V:
        per[v["chapter_number"]] += len(split_verse(v["text"]))
    print("lines per chapter:", [per[i] for i in range(1, 19)])
    for ch, vn in ((1,1), (15,1), (12,1), (18,66), (11,12), (2,47)):
        x = [y for y in V if y["chapter_number"]==ch and y["verse_number"]==vn][0]
        print(f"\n{ch}.{vn}")
        for l in split_verse(x["text"]): print("   ", l)
