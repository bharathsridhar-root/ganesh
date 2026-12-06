#!/usr/bin/env python3
"""Pull the English translation out of the saiveda RCCS PDF, per anuvaka.

That PDF gives, for each verse: Devanagari (in a custom-encoded font, so it
extracts as nonsense and is not used), IAST, the RCCS roman scheme, and an
English translation. The Tamil edition we display numbers only at anuvaka ends,
so there is no verse-level key to join on; the translation is therefore kept
per anuvaka, which is the finest grain both sources agree on.
"""
import fitz, json, re, sys

SRC = "/root/.claude/uploads/4d1508c3-baba-5e1f-9ecd-a09dd47b8d1d/da2ed20f-rudram-namakam-chamakam.pdf"
HEAD = re.compile(r'^(Namakam|Chamakam)\s*[-–—]\s*Anuv[aā]ka\s+(\d+)')
BARE = re.compile(r'^Anuv[aā]ka\s+(\d+)\s*$')
ASCII_OK = re.compile(r'^[A-Za-z0-9 ,.;:!?()‘’“”‐-—…/%&+\'-]+$')
COMMON = {'the','of','to','and','a','in','is','are','my','who','for','with','that','this',
          'you','your','we','us','all','be','by','on','from','as','it','his','her','their',
          'o','oh','me','not','may','let','him','lord','salutations','those','which','he'}
SKIP = re.compile(r'(saiveda|Prasanthi|Coloured Coding|^\d+$|^Namakam|^Chamakam|^Anuv)')

def english(l):
    if SKIP.search(l) or not ASCII_OK.match(l):
        return False
    ws = [w.strip('.,;:!?()').lower() for w in l.split()]
    return len(ws) >= 4 and sum(1 for w in ws if w in COMMON) >= 2

doc = fitz.open(SRC)
part, anu, out = "Namakam", None, {}
for page in doc:
    for l in (x.strip() for x in page.get_text().split('\n')):
        if not l:
            continue
        m = HEAD.match(l)
        if m:
            part, anu = m.group(1), int(m.group(2)); continue
        m = BARE.match(l)
        if m:
            anu = int(m.group(1)); continue
        if anu and english(l):
            out.setdefault((part, anu), []).append(l)

res = {}
for (p, a), ls in out.items():
    # the PDF wraps mid-sentence, so rejoin and split on sentence ends
    txt = re.sub(r'\s+', ' ', ' '.join(ls)).strip()
    res.setdefault(p, {})[a] = txt

json.dump(res, open("english.json", "w"), ensure_ascii=False, indent=1)
for p in res:
    print(f"{p}: anuvakas {sorted(res[p])}")
    for a in sorted(res[p])[:2]:
        print(f"   {a}: {res[p][a][:150]}...")
print("total chars:", sum(len(v) for p in res for v in res[p].values()))
