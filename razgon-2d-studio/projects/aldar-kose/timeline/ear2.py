import json
from earshot import api
V='input/voiceover.mp3'
print([x for x in dir(__import__('earshot.match',fromlist=['x'])) if not x.startswith('_')][:20])
from earshot.match import match
for a,b in [(127.3,134.1),(639.0,641.5),(394.5,409.5),(437,447),(184,188)]:
    r=match(V,"a man humming a melody",alts=["wind blowing","a man speaking","silence with background noise"],start=a,end=b)
    print(a,b,json.dumps(r,ensure_ascii=False)[:500],flush=True)
