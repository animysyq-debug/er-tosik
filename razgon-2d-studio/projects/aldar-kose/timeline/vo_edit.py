"""Fix voiceover recording errors without changing wording. Writes input/voiceover_fixed.wav + timeline/vo_edits.json (time map)."""
import subprocess, json, numpy as np
SR = 48000
raw = subprocess.run(['ffmpeg','-v','error','-i','input/voiceover.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True).stdout
X = np.frombuffer(raw, np.float32).copy(); N0 = len(X)
fr = int(0.02 * SR)
def rms_db(a, b):
    seg = X[int(a*SR):int(b*SR)]; n = len(seg) // fr
    return 20*np.log10(np.sqrt((seg[:n*fr].reshape(n, fr)**2).mean(1)) + 1e-9)
def edges(a, b, pad=0.25, thr=5.0):
    """speech onset/offset of the event roughly in [a,b]: frames above (floor+thr) dB"""
    A = a - pad; r = rms_db(A, b + pad); floor = np.percentile(r, 15)
    on = np.where(r > floor + thr)[0]
    if len(on) == 0: return a, b
    return A + on[0]*0.02 - 0.03, A + (on[-1]+1)*0.02 + 0.06
def quietest(a, b):
    r = rms_db(a, b); return a + int(np.argmin(r)) * 0.02 + 0.01
BED = X[int(438.0*SR):int(446.0*SR)].copy()   # pure wind bed from the dead gap (used as fill)
def bed(n, ref_db):
    reps = int(np.ceil(n / len(BED))) + 1; b = np.tile(BED, reps)[:n]
    cur = 20*np.log10(np.sqrt((b**2).mean())+1e-9); return b * 10**((ref_db - cur)/20)
def xf(n): return np.linspace(0, 1, n, dtype=np.float32)
ops = []  # (kind, ...) in ORIGINAL time
log = []
# 1-4) spoken stage direction "Ұзақ пауза" -> bed / silence (same length)
for s, e, mode in [(83.32, 85.05, 'bed'), (602.22, 603.27, 'bed'), (617.50, 619.06, 'zero'), (627.50, 628.95, 'zero')]:
    ops.append(('replace', s, e, mode)); log.append(f'removed spoken stage direction "Ұзақ пауза" {s:.2f}-{e:.2f} s ({mode})')
# 5) move "Екеуі де дұрыс" from after row 37 to the end of row 35
cs, ce = 211.04, 212.22
ins_at = quietest(192.75, 193.15)
ops.append(('move', cs, ce, ins_at, 0.30, 0.40)); log.append(f'moved "Екеуі де дұрыс" ({cs:.2f}-{ce:.2f}) to {ins_at:.2f} (after "Көсе деңіз.")')
# 6) move "Тоқта!" before "Алдар бұрылмады"
ts, te = 305.56, 305.99
ops.append(('overlay_move', ts, te, 297.35)); log.append(f'moved "Тоқта!" ({ts:.2f}-{te:.2f}) to 297.35 (after "...тірі қалады.", before "Алдар бұрылмады.")')
# 7) trim dead gaps
ops.append(('delete', 303.0, 308.5)); log.append('trimmed dead gap 303.00-308.50 (left by the moved "Тоқта!")')
ops.append(('delete', 437.4, 446.6)); log.append('trimmed dead gap 437.40-446.60 (11.5 s of wind only -> 2.3 s)')
ops.append(('delete', 629.0, 630.4)); log.append('trimmed silence 628.75-630.35 (pause before the CTA kept at ~2.3 s)')
# ---- apply: first in-place replacements/overlays (no time change), then build output by segments
Y = X.copy()
for op in ops:
    if op[0] == 'replace':
        _, s, e, mode = op; i0, i1 = int(s*SR), int(e*SR); n = i1 - i0; f = int(0.04*SR)
        if mode == 'bed':
            ref = np.percentile(rms_db(s-1.5, s), 30); fill = bed(n, ref)
        else: fill = np.zeros(n, np.float32)
        w = np.zeros(n, np.float32); w[:f] = 1 - xf(f); w[-f:] = xf(f)   # w = weight of ORIGINAL
        Y[i0:i1] = Y[i0:i1] * w + fill * (1 - w)
    if op[0] == 'overlay_move':
        _, s, e, at = op; clip = X[int(s*SR):int(e*SR)].copy(); n = len(clip); f = int(0.03*SR)
        env = np.ones(n, np.float32); env[:f] = xf(f); env[-f:] = 1 - xf(f)
        j0 = int(at*SR); Y[j0:j0+n] = Y[j0:j0+n] * (1 - env) + clip * env
# timeline segments (orig_start, orig_end) concatenated, plus inserted clips
cuts = sorted([(op[1], op[2]) for op in ops if op[0] == 'delete'] + [(op[1], op[2]) for op in ops if op[0] == 'move'] + [(op[1], op[2]) for op in ops if op[0] == 'overlay_move'])
inserts = [(op[3], op[1], op[2], op[4], op[5]) for op in ops if op[0] == 'move']
pieces = []; t = 0.0; bounds = sorted(set([0.0, N0/SR] + [c for ab in cuts for c in ab] + [i[0] for i in inserts]))
for a, b in zip(bounds, bounds[1:]):
    if any(c0 - 1e-6 <= a and b <= c1 + 1e-6 for c0, c1 in cuts if (c0, c1) not in [(op[1], op[2]) for op in ops if op[0] == 'overlay_move']):
        continue
    pieces.append(('src', a, b))
    for at, s, e, pre, post in inserts:
        if abs(b - at) < 1e-6: pieces.append(('ins', s, e, pre, post))
# overlay_move source spots: replace by bed within the kept audio (they sit inside deleted gap here anyway)
out = []; MAP = []; cur = 0.0; f = int(0.05*SR)
for p in pieces:
    if p[0] == 'src':
        seg = Y[int(p[1]*SR):int(p[2]*SR)]
        MAP.append(dict(o0=p[1], o1=p[2], n0=cur)); out.append(seg); cur += len(seg)/SR
    else:
        _, s, e, pre, post = p; ref = np.percentile(rms_db(s-1, s), 30)
        clip = X[int(s*SR):int(e*SR)].copy(); g = int(0.025*SR); clip[:g] *= xf(g); clip[-g:] *= 1 - xf(g)
        seg = np.concatenate([bed(int(pre*SR), ref), clip, bed(int(post*SR), ref)])
        seg[:int(pre*SR)] += 0; MAP.append(dict(o0=s, o1=e, n0=cur + pre, moved=1)); out.append(seg); cur += len(seg)/SR
# crossfade joins
Z = out[0]
for seg in out[1:]:
    n = min(f, len(Z), len(seg)); Z = np.concatenate([Z[:-n], Z[-n:] * (1 - xf(n)) + seg[:n] * xf(n), seg[n:]])
Z = Z.astype(np.float32)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s24le','input/voiceover_fixed.wav'], input=Z.tobytes(), check=True)
json.dump(dict(map=MAP, log=log, orig=N0/SR, new=len(Z)/SR, ops=[list(map(lambda v: round(v,3) if isinstance(v,float) else v, o)) for o in ops]), open('timeline/vo_edits.json','w'), ensure_ascii=False, indent=1)
print('\n'.join(log)); print(f'orig {N0/SR:.3f} s -> new {len(Z)/SR:.3f} s'); print(json.dumps(MAP)[:1500])
