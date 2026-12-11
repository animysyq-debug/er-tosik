"""Timing map: caps stretched word ends, finds speech gaps from the mouth envelope, ties every [ҮЗІЛІС]/[ТЫНЫШТЫҚ]
direction to the real gap after its row, writes story/timing.json + story/timing_map.md."""
import json, re, numpy as np
R = json.load(open('story/rows_timed.json')); WD = json.load(open('timeline/words.json'))
v = np.array(json.load(open('timeline/env.json'))['v']); DUR = 628.441
for w in WD:  # a word can't last longer than its letters allow (DP stretched some into the pause)
    w['end'] = round(min(w['end'], w['start'] + 0.11 * len(w['word']) + 0.25), 3)
json.dump(WD, open('timeline/words.json', 'w'), ensure_ascii=False, indent=0)
for r in R:
    ws = [w for w in WD if w['row'] == r['n']]; r['words'] = [[w['word'], w['start'], w['end']] for w in ws]
    if ws: r['s'], r['e'] = ws[0]['start'], ws[-1]['end']
# speech gaps: envelope below 0.08 for >= 0.6 s
on = v > 0.08; gaps = []; i = 0
while i < len(on):
    if not on[i]:
        j = i
        while j < len(on) and not on[j]: j += 1
        if (j - i) >= 60: gaps.append([i / 100, j / 100])
        i = j
    else: i += 1
pauses = []
for r in R:
    if 'e' not in r: continue
    txt = r['vo'] + ' ' + r.get('voice', '') + ' ' + r.get('sfx', '')
    for m in re.finditer(r'\[(ҮЗІЛІС[^\]]*|ТЫНЫШТЫҚ[^\]]*)\]', txt):
        nb = len([t for t in re.sub(r'\[[^\]]*\]', ' ', txt[:m.start()]).replace('—', ' ').split() if re.search(r'\w', t)])
        nb = min(nb, len(r['words']))
        b = r['words'][nb - 1][2] if nb else r['s'] - 0.05
        nearby = [g for g in gaps if g[0] - 0.4 <= b <= g[1] + 0.2]
        if not nb: nearby = [max((g for g in gaps if g[1] <= r['s'] + 0.1), key=lambda g: g[1])]
        if nearby: g0, g1 = nearby[0]
        else:  # short pause between two words: from this word end to the next word start
            nx = [w for w in WD if w['start'] >= b - 0.01]; g0, g1 = b, (nx[0]['start'] if nx else b + 0.5)
        pauses.append(dict(row=r['n'], tag=m.group(1).split()[0], start=round(g0, 2), end=round(g1, 2)))
json.dump(dict(rows=[{k: r.get(k) for k in ('n', 's', 'e', 'section', 'vo', 'visual', 'sfx')} for r in R], gaps=gaps, pauses=pauses), open('story/timing.json', 'w'), ensure_ascii=False, indent=0)
f = lambda t: f'{int(t // 60)}:{t % 60:05.2f}' if t is not None else '—'
L = ['# АЛДАР КӨСЕ: timing map (edited VO, 628.44 s)', '', 'Word timings: `timeline/words.json`. Source: Whisper large-v3 on the original VO, aligned to the script, mapped through the voiceover edits (`timeline/vo_edits.json`) and corrected per segment against Whisper on the edited file (residual median 0 s, 90 % within ±0.2 s).', '',
     '## Pauses ([ҮЗІЛІС] / [ТЫНЫШТЫҚ])', '', '| Row | Mark | Start | End | Length |', '|---|---|---|---|---|']
for p in pauses: L.append(f"| {p['row']} | {p['tag']} | {f(p['start'])} | {f(p['end'])} | {p['end'] - p['start']:.2f} s |")
L += ['', '## Script rows on the real audio', '', '| Row | Start | End | Section | Narration |', '|---|---|---|---|---|']
for r in R: L.append(f"| {r['n']} | {f(r.get('s'))} | {f(r.get('e'))} | {r.get('section', '')} | {re.sub(r'\s+', ' ', r['vo'])[:110]} |")
open('story/timing_map.md', 'w').write('\n'.join(L) + '\n'); print(len(pauses), 'pauses', len(gaps), 'gaps')
for p in pauses: print(p)
