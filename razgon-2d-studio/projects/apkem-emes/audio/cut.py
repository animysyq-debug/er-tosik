"""Cut the spoken stage directions (audio/cuts.json 'cut') out of picture and sound together, so sync holds.
   python3 audio/cut.py  -> build/video_cut.mp4 (silent), build/mix_cut.wav (-14 LUFS / -1.5 dBTP)"""
import json, os, subprocess
import numpy as np, soundfile as sf
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(P, 'build')
C = json.load(open(os.path.join(P, 'audio', 'cuts.json')))['cut']; DUR = json.load(open(os.path.join(P, 'config.json')))['duration']
keep, t = [], 0.0
for a, b in C: keep.append((t, a)); t = b
keep.append((t, DUR))
def newt(x): return x - sum(min(b, max(a, x)) - a for a, b in C)
if __name__ == '__main__':
    x, sr = sf.read(os.path.join(B, 'mix.wav')); xf = int(0.02 * sr); parts = []
    for a, b in keep:
        y = x[int(a * sr):int(b * sr)].copy(); r = np.linspace(0, 1, xf)[:, None]
        y[:xf] *= r; y[-xf:] *= r[::-1]; parts.append(y)
    pre = os.path.join(B, 'mix_cut_pre.wav'); sf.write(pre, np.concatenate(parts), sr, subtype='PCM_24')
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.8:level=false", '-ar', '48000', os.path.join(B, 'mix_cut.wav')], check=True)
    if os.environ.get('AUDIO_ONLY'): print('audio only'); raise SystemExit
    sel = '+'.join(f'between(t,{a:.3f},{b - 0.001:.3f})' for a, b in keep)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(B, 'video_silent.mp4'), '-vf', f"select='{sel}',setpts=N/24/TB", '-r', '24', '-an',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', os.path.join(B, 'video_cut.mp4')], check=True)
    print('kept', len(keep), 'pieces; new duration', round(newt(DUR), 2))
