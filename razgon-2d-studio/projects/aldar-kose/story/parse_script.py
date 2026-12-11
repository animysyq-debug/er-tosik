import json,re,sys
raw=open('../../../input/aldar-kose/script_doc.txt',encoding='utf8').read()
xml=json.JSONDecoder(strict=False).raw_decode(raw)[0]['data']['xml']
L=[l.strip() for l in xml.split('\n')]
i=L.index('Сценарий'); rows=[]; sec=None
while i<len(L):
    l=L[i]
    m=re.match(r'^(\d)\. (.+)$',l)
    if m: sec=l; i+=1; continue
    if re.fullmatch(r'\d{1,3}',l) and i+5<len(L) and re.fullmatch(r'\d+:\d\d',L[i+1]):
        rows.append(dict(n=int(l),t=L[i+1],visual=L[i+2],vo=L[i+3],voice=L[i+4],sfx=L[i+5],section=sec)); i+=6; continue
    if l=='Ескерту': break
    i+=1
json.dump(rows,open('story/script_rows.json','w'),ensure_ascii=False,indent=1)
txt=[]
for r in rows:
    v=re.sub(r'\[[^\]]*\]','',r['vo']).replace('—',' ').strip()
    if v: txt.append(v)
open('input/script.txt','w').write('\n'.join(txt)+'\n')
print(len(rows), sum(len(t.split()) for t in txt))
