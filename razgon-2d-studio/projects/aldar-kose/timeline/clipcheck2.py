import subprocess, numpy as np, json
from faster_whisper import WhisperModel
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
raw = subprocess.run(['ffmpeg','-v','error','-i','input/voiceover_fixed.wav','-ac','1','-ar','16000','-f','f32le','-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
for s, e in [(80.0,87.0),(584.0,592.5),(600.0,616.0)]:
    seg = a[int(s*16000):int(e*16000)]
    rms = 20*np.log10(np.sqrt(np.mean(seg.reshape(-1,1600)[:len(seg)//1600]**2, axis=1))+1e-9)
    out, _ = m.transcribe(seg, language='kk', beam_size=5, word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    txt = ' | '.join(f"{w.start+s:.2f}:{w.word}" for x in out for w in x.words)
    print(f'[{s}-{e}] rms/100ms: {" ".join(str(int(v)) for v in rms)}\n   -> {txt}', flush=True)
