"""Align script words onto Whisper word timings (fuzzy DP), write words.json, rows_timed.json, vo_check.md."""
import json, re, sys, subprocess, numpy as np
from rapidfuzz.fuzz import ratio
W = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'timeline/whisper_large.json'))['words']
rows = json.load(open('story/script_rows.json'))
TR = str.maketrans({'ә':'а','ғ':'г','қ':'к','ң':'н','ө':'о','ұ':'у','ү':'у','һ':'х','і':'и','ы':'и','й':'и','ё':'е','э':'е'})
def nrm(w): return re.sub(r'[^a-zа-яё0-9әғқңөұүһі]', '', w.lower()).translate(TR)
# script tokens with row index (speech only: strip [..] directions and dashes)
S = []
for r in rows:
    v = re.sub(r'\[[^\]]*\]', ' ', r['vo']).replace('—', ' ')
    for tok in v.split():
        if nrm(tok): S.append(dict(word=tok, row=r['n']))
A = [nrm(s['word']) for s in S]; B = [nrm(w['word']) for w in W]
# also allow a script word to match 2 merged whisper words / whisper word matching 2 script words (Kazakh agglutination splits)
n, m = len(A), len(B); GAP = -0.45
D = np.zeros((n + 1, m + 1)); T = np.zeros((n + 1, m + 1), np.int8)
D[1:, 0] = GAP * np.arange(1, n + 1); D[0, 1:] = GAP * np.arange(1, m + 1); T[1:, 0] = 1; T[0, 1:] = 2
sim = lambda a, b: (ratio(a, b) / 100.0) * 2 - 0.9
for i in range(1, n + 1):
    for j in range(1, m + 1):
        c = [D[i-1, j-1] + sim(A[i-1], B[j-1]), D[i-1, j] + GAP, D[i, j-1] + GAP]
        if j >= 2: c.append(D[i-1, j-2] + sim(A[i-1], B[j-2] + B[j-1]) + 0.1)
        if i >= 2: c.append(D[i-2, j-1] + sim(A[i-2] + A[i-1], B[j-1]) + 0.1)
        k = int(np.argmax(c)); D[i, j] = c[k]; T[i, j] = k
i, j = n, m; pairs = []
while i > 0 or j > 0:
    k = T[i, j]
    if i > 0 and j > 0 and k == 0: pairs.append((i-1, [j-1])); i -= 1; j -= 1
    elif k == 3: pairs.append((i-1, [j-2, j-1])); i -= 1; j -= 2
    elif k == 4: pairs.append((i-2, [j-1], 'a')); pairs.append((i-1, [j-1], 'b')); i -= 2; j -= 1
    elif i > 0 and (k == 1 or j == 0): pairs.append((i-1, None)); i -= 1
    else: pairs.append((None, [j-1])); j -= 1
pairs.reverse()
extra = []  # whisper words with no script word
for p in pairs:
    si, wj = p[0], p[1]
    if si is None: extra.append(wj[0]); continue
    if wj is None: continue
    ws = [W[x] for x in wj]; st, en = ws[0]['start'], ws[-1]['end']
    if len(p) == 3: mid = (st + en) / 2; st, en = (st, mid) if p[2] == 'a' else (mid, en)
    S[si].update(start=st, end=en, heard=' '.join(w['word'] for w in ws), sim=round(ratio(A[si], ''.join(B[x] for x in wj)) / 100, 2), p=min(w['p'] for w in ws))
# interpolate missing
for k, s in enumerate(S):
    if 'start' not in s:
        a = next((S[q]['end'] for q in range(k - 1, -1, -1) if 'start' in S[q]), 0)
        b = next((S[q]['start'] for q in range(k + 1, len(S)) if 'start' in S[q]), a + 0.5)
        s.update(start=a, end=min(b, a + 0.4), heard='', sim=0, p=0, interp=1)
# monotonic fix
for k in range(1, len(S)):
    if S[k]['start'] < S[k-1]['start']: S[k]['start'] = S[k-1]['end']
    if S[k]['end'] < S[k]['start']: S[k]['end'] = S[k]['start'] + 0.1
json.dump([dict(word=s['word'], start=round(s['start'], 3), end=round(s['end'], 3), row=s['row']) for s in S], open('timeline/words.json', 'w'), ensure_ascii=False, indent=0)
RT = []
for r in rows:
    ws = [s for s in S if s['row'] == r['n']]
    d = dict(r); d['words'] = [[s['word'], round(s['start'], 3), round(s['end'], 3)] for s in ws]
    if ws: d['s'] = ws[0]['start']; d['e'] = ws[-1]['end']
    RT.append(d)
# rows without speech (silence rows) get the gap
for k, d in enumerate(RT):
    if 's' not in d:
        d['s'] = RT[k-1]['e'] + 0.3 if k else 0; d['e'] = next((x['s'] for x in RT[k+1:] if 's' in x), 644.18) - 0.1
json.dump(RT, open('story/rows_timed.json', 'w'), ensure_ascii=False, indent=1)
good = sum(1 for s in S if s.get('sim', 0) >= 0.6)
print(f'script words {len(S)}, matched>=0.6: {good} ({100*good/len(S):.0f}%), interp {sum(1 for s in S if s.get("interp"))}, extra whisper words {len(extra)}')
json.dump(dict(S=S, extra=[W[x] for x in extra]), open('timeline/align_debug.json', 'w'), ensure_ascii=False)
