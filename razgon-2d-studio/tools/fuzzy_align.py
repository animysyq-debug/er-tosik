"""tools/fuzzy_align.py — character-level alignment of the exact script onto Whisper word timings.
Whisper misspells Kazakh words (e.g. 'иддер' for 'иттер'), so word-level matching undercounts. Here every
script character is matched to a Whisper character (difflib on normalised letter streams), each script word
takes the times of its matched characters, and unmatched words are interpolated.

  python tools/fuzzy_align.py --project projects/<slug>
"""
import argparse, difflib, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import sentences_from_words, write_timeline

ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); a = ap.parse_args()
P = a.project
ww = json.load(open(os.path.join(P, "timeline", "whisper_words.json"), encoding="utf-8"))
script = open(os.path.join(P, "input", "script.txt"), encoding="utf-8").read()
toks = re.findall(r"\S+", script)
keep = lambda s: re.sub(r"[^\w]", "", s.lower())
# whisper char stream with per-char times
wc, wt = [], []
for w in ww:
    s = keep(w["word"])
    for i, ch in enumerate(s):
        wc.append(ch); wt.append(w["start"] + (w["end"] - w["start"]) * (i + 0.5) / max(1, len(s)))
sc, sw = [], []
for k, tkn in enumerate(toks):
    for ch in keep(tkn):
        sc.append(ch); sw.append(k)
sm = difflib.SequenceMatcher(a=sc, b=wc, autojunk=False)
ctime = [None] * len(sc)
for blk in sm.get_matching_blocks():
    for j in range(blk.size):
        ctime[blk.a + j] = wt[blk.b + j]
times = [None] * len(toks); wordchars = {}
for i, k in enumerate(sw):
    wordchars.setdefault(k, []).append(ctime[i])
good = 0
for k in range(len(toks)):
    cs = wordchars.get(k, [])
    m = [c for c in cs if c is not None]
    if cs and len(m) / len(cs) >= 0.5:
        good += 1
        times[k] = [min(m), max(m)]
# interpolate gaps
n = len(toks); i = 0
while i < n:
    if times[i] is not None: i += 1; continue
    j = i
    while j < n and times[j] is None: j += 1
    t0 = times[i - 1][1] if i > 0 else ww[0]["start"]
    t1 = times[j][0] if j < n else ww[-1]["end"]
    span = max(0.05, t1 - t0) / (j - i)
    for q in range(i, j): times[q] = [t0 + span * (q - i), t0 + span * (q - i + 1)]
    i = j
# widen each word to sensible bounds (char centres -> word edges)
words = []
for k, tkn in enumerate(toks):
    s, e = times[k]
    s = max(0.0, s - 0.06); e = e + 0.06
    if words and s < words[-1]["end"]: s = words[-1]["end"]
    words.append({"word": tkn, "start": round(s, 3), "end": round(max(e, s + 0.08), 3)})
chars_matched = sum(1 for c in ctime if c is not None)
print(f"fuzzy alignment: {good}/{n} words matched ({100*good/n:.0f}%), {100*chars_matched/len(sc):.0f}% of letters")
write_timeline(os.path.join(P, "timeline"), words, sentences_from_words(words), "whisper:medium+script(fuzzy)")
