"""Original-VO word times (align.py on whisper_large) -> edited VO time, using vo_edits MAP corrected per segment
by the median offset measured against Whisper on the edited file (crossfades shortened each join)."""
import json, numpy as np
E=json.load(open('timeline/vo_edits.json')); M=E.get('MAP') or E.get('map')
W=json.load(open('timeline/words.json')); F=json.load(open('timeline/align_debug_fixed.json'))['S']
def seg(t):
    for k,s in enumerate(M):
        if s['o0']<=t<=s['o1']: return k
corr={}
for k,s in enumerate(M):
    d=[s['n0']+w['start']-s['o0']-f['start'] for w,f in zip(W,F) if seg(w['start'])==k and f.get('sim',0)>=0.85]
    corr[k]=float(np.median(d)) if len(d)>=3 else None
for k in corr:
    if corr[k] is None: corr[k]=corr.get(k-1) or 0
print({k:round(v,3) for k,v in corr.items()})
def mp(t):
    k=seg(t)
    if k is None: return None
    s=M[k]; return s['n0']+t-s['o0']-corr[k]
out=[]
for w in W:
    a,b=mp(w['start']),mp(w['end'])
    if a is None and b is None: continue
    if a is None: a=b-0.3
    if b is None: b=a+0.3
    out.append(dict(word=w['word'],start=round(a,3),end=round(b,3),row=w['row']))
# fixes: "Тоқта!" row 50 was moved by overlay to 297.35 (orig); "Пікірге жаз." is missing in the recording
for o in out:
    if o['row']==50: o['start'],o['end']=mp(297.35),mp(297.35)+0.45
ek={'Екеуі':(193.85,194.2),'де':(194.2,194.4),'дұрыс.':(194.4,195.0)}  # the moved clip (measured on the envelope)
for o in out:
    if o['row']==35 and o['word'] in ek: o['start'],o['end']=ek[o['word']]
    if o['end']<o['start']: o['end']=round(o['start']+0.11*len(o['word'])+0.1,3)
out=[o for o in out if not (o['row']==101 and o['word'] in ('Пікірге','жаз.'))]
out.sort(key=lambda o:o['start'])
json.dump(out,open('timeline/words.json','w'),ensure_ascii=False,indent=0)
rows=json.load(open('story/script_rows.json')); RT=[]
for r in rows:
    ws=[o for o in out if o['row']==r['n']]; d=dict(r); d['words']=[[o['word'],o['start'],o['end']] for o in ws]
    if ws: d['s']=ws[0]['start']; d['e']=ws[-1]['end']
    RT.append(d)
json.dump(RT,open('story/rows_timed.json','w'),ensure_ascii=False,indent=0)
d=[o['start']-f['start'] for o,f in zip(out,F) if f.get('sim',0)>=0.85]
print('residual',np.percentile(d,[5,50,95]), len(out))
