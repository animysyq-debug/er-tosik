"""Fill noise-gate dropouts (digital silence inside the baked-in wind bed) with matched bed tone; keep intentional silences; de-click."""
import subprocess, numpy as np, json
SR = 48000
X = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','input/voiceover_fixed.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32).copy()
O = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','input/voiceover.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32)
BED = O[int(438.0*SR):int(446.0*SR)]
KEEP = [(0, 0.6), (19.3, 21.1), (24.5, 26.8), (106.2, 108.0), (497.7, 500.0), (574.2, 576.5), (601.6, 605.0), (626.3, 700)]   # intentional silences
z = np.abs(X) < 1e-6; e = np.flatnonzero(np.diff(np.r_[0, z.astype(int), 0])); spans = [(a, b) for a, b in zip(e[::2], e[1::2]) if (b - a) > 0.03 * SR]
filled = []; f = int(0.06 * SR)
for a, b in spans:
    ta, tb = a / SR, b / SR
    if any(k0 <= ta and tb <= k1 for k0, k1 in KEEP): continue
    A, B = max(0, a - f), min(len(X), b + f); n = B - A
    ref = X[max(0, a - int(0.6*SR)):a]; lvl = np.sqrt(np.mean(ref[np.abs(ref) > 1e-6]**2)) if np.any(np.abs(ref) > 1e-6) else 0.05
    lvl = min(lvl, 0.12)
    off = int((ta * 7919) % (len(BED) - n - 1)) if len(BED) > n + 1 else 0
    fill = np.tile(BED, n // len(BED) + 2)[off:off + n]; fill = fill / (np.sqrt(np.mean(fill**2)) + 1e-9) * lvl * 0.9
    w = np.zeros(n, np.float32); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f); w[f:-f] = 1   # weight of fill
    X[A:B] = X[A:B] * (1 - w) + fill * w; filled.append((round(ta, 2), round(tb, 2)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','adeclick=w=55:o=75:t=8','-c:a','pcm_s24le','input/voiceover_clean.wav'], input=X.tobytes(), check=True)
json.dump(dict(filled=filled, kept=KEEP), open('timeline/vo_clean.json', 'w'))
print('filled gate dropouts:', len(filled))
Y = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','input/voiceover_clean.wav','-f','f32le','-'],capture_output=True).stdout, np.float32)
d = np.abs(np.diff(Y)); win = int(0.01*SR); n = len(d)//win; dm = d[:n*win].reshape(n, win); loc = np.median(dm, 1) + 1e-6
print('click candidates after:', int(np.sum((dm.max(1) > loc*40) & (dm.max(1) > 0.08))), 'duration', len(Y)/SR)
