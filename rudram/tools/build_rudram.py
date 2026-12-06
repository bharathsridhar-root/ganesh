#!/usr/bin/env python3
"""Turn the Vaidika Vignanam PDF into structured Sri Rudram Namakam data.

PyMuPDF already yields logical-order Tamil, so the only repair needed is the
doubled Vedic svara marks it emits (always the same mark twice, never mixed,
never more than two -- collapsing them gives 1520 marks against pypdf's
independent count of 1521, which is the cross-check that this is right).
"""
import fitz, json, re, sys, unicodedata

SV = '॒॑᳚'
FOOTER = re.compile(r'\d+/\d+/\d+,.*?vignanam\.org\S*\s*\d+/\d+', re.S)

def clean(t):
    t = FOOTER.sub('', t)
    t = re.sub('([' + SV + '])\\1+', lambda m: m.group(1), t)   # collapse doubling
    t = t.replace(' ', ' ')
    t = re.sub(r'[ \t]+', ' ', t)
    return unicodedata.normalize('NFC', t)

doc = fitz.open(sys.argv[1])
text = clean(''.join(p.get_text() for p in doc))
lines = [l.strip() for l in text.split('\n') if l.strip()]

# Everything before the first verse is front matter; anuvakas close with "॥ n ॥".
head, body = lines[:3], lines[3:]
anuvakas, cur, n = [], [], 0
END = re.compile(r'॥\s*([\d௦-௯०-९௦-௯]+)\s*॥\s*$')
for l in body:
    cur.append(l)
    if END.search(l):
        n += 1
        anuvakas.append({'n': n, 'lines': cur})
        cur = []
if cur:
    anuvakas.append({'n': n + 1, 'lines': cur})

out = {'title': head[0], 'source': head[1:], 'anuvakas': []}
for a in anuvakas:
    ls = []
    for i, l in enumerate(a['lines']):
        words = [w for w in l.split(' ') if w]
        ls.append({'id': f"a{a['n']}.{i+1}", 'ta': l, 'words': words})
    out['anuvakas'].append({'n': a['n'], 'lines': ls})

json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
tot_l = sum(len(a['lines']) for a in out['anuvakas'])
tot_w = sum(len(l['words']) for a in out['anuvakas'] for l in a['lines'])
print(f"title   : {out['title']}")
print(f"anuvakas: {len(out['anuvakas'])}   lines: {tot_l}   words: {tot_w}")
for a in out['anuvakas']:
    print(f"   anuvaka {a['n']:>2}: {len(a['lines']):>3} lines, "
          f"{sum(len(l['words']) for l in a['lines']):>4} words")
print(f"svara marks: {sum(text.count(c) for c in SV)}")
