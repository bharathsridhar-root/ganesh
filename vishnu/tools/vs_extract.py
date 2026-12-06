#!/usr/bin/env python3
"""Extract Vishnu Sahasranama from the Swami Krishnananda PDF.

Each verse is a Devanagari block ending in a Devanagari numeral, then an IAST
block whose last line ends "(n)", then the English translation. Two traps:

  * the PDF's content stream draws a trailing mark cluster twice, so PyMuPDF
    reports गतिःः for गतिः and पारिषद्याःाः for पारिषद्याः. A Devanagari sign
    never legitimately repeats itself, so an immediately repeated run of signs
    is a duplicate and is collapsed.
  * the English uses IAST diacritics for names (Viṣṇu, Śiva), so a line cannot
    be classified by its characters. The blocks always run dv, then ia ending
    in "(n)", then English, so the reader is a state machine instead.
"""
import fitz, json, re

DEVA  = re.compile(r'[ऀ-ॿ]')
SIGN  = r'[ऀ-ःऺ-ॏ॑-ॗॢॣ]'
DUP   = [re.compile('(' + SIGN + '{%d})\\1' % n) for n in (3, 2, 1)]
NUM_IA = re.compile(r'\((\d+)\)\s*$')
DEHYPH = re.compile(r'([A-Za-zāīūṛṝḷḹṃṁḥṅñṭḍṇśṣ])- ([a-zāīūṛṝḷḹṃṁḥṅñṭḍṇśṣ])')
SKIP  = re.compile(r'^(www\.|Sri Vishnu|\d+$|SRI VISHNU|Website:|Audio of Swami|CONTENTS)')

def undouble(s):
    for rx in DUP:
        prev = None
        while prev != s:
            prev, s = s, rx.sub(r'\1', s)
    return s

d = fitz.open("dl/kri.pdf")
lines, fixed = [], 0
for p in d:
    for raw in (x.strip() for x in p.get_text().split('\n')):
        if not raw or SKIP.match(raw):
            continue
        l = undouble(raw)
        if l != raw:
            fixed += 1
        lines.append(l)

verses = []
cur = {"dv": [], "ia": [], "en": [], "n": None}
state = "dv"          # dv -> ia -> en -> (next dv starts a new block)

def flush():
    if cur["dv"] or cur["ia"]:
        verses.append({"n": cur["n"], "dv": list(cur["dv"]), "ia": list(cur["ia"]),
                       "en": DEHYPH.sub(r'\1-\2', ' '.join(cur["en"])).strip()})
    cur.update(dv=[], ia=[], en=[], n=None)

for l in lines:
    if DEVA.search(l):
        if state != "dv":
            flush(); state = "dv"
        cur["dv"].append(l)
    elif state == "dv":
        state = "ia"
        cur["ia"].append(l)
        m = NUM_IA.search(l)
        if m: cur["n"] = int(m.group(1)); state = "en"
    elif state == "ia":
        cur["ia"].append(l)
        m = NUM_IA.search(l)
        if m: cur["n"] = int(m.group(1)); state = "en"
    else:
        cur["en"].append(l)
flush()

json.dump(verses, open("vs_verses.json", "w"), ensure_ascii=False, indent=1)
numbered = [v for v in verses if v["n"]]
ns = {v["n"] for v in numbered}
print(f"{len(verses)} blocks, {len(numbered)} numbered, 1-{max(ns)}, "
      f"missing {sorted(set(range(1, max(ns)+1)) - ns)[:12]}")
print(f"undoubled {fixed} lines; verses with no English: {sum(1 for v in verses if not v['en'])}")
for i in (1, 2, 3):
    v = verses[i]
    print(f"\n[{v['n']}] {v['dv'][0]}\n    {v['ia'][0]}\n    EN {v['en'][:150]}")
