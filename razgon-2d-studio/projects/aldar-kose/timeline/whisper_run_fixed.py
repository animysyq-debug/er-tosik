import json,sys,time
from faster_whisper import WhisperModel
model=sys.argv[1]; out=sys.argv[2]
m=WhisperModel(model,device='cpu',compute_type='int8',cpu_threads=4)
prompt=open('input/script.txt').read()[:600]
t0=time.time()
import subprocess,numpy as np
raw=subprocess.run(['ffmpeg','-v','error','-i','input/voiceover_fixed.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
aud=np.frombuffer(raw,np.float32)
segs,info=m.transcribe(aud,language='kk',word_timestamps=True,beam_size=5,initial_prompt=prompt,vad_filter=False,condition_on_previous_text=False)
W=[];S=[]
for s in segs:
    S.append(dict(start=s.start,end=s.end,text=s.text))
    for w in s.words: W.append(dict(word=w.word.strip(),start=round(w.start,3),end=round(w.end,3),p=round(w.probability,3)))
    print(f'{s.start:7.2f} {s.text}',flush=True)
json.dump(dict(words=W,segments=S),open(out,'w'),ensure_ascii=False,indent=0)
print('done',time.time()-t0)
