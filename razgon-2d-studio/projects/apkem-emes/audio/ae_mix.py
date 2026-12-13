"""ӘПКЕМ ЕМЕС mix: voice FX (the door voice, Ulzhan inside Aigerim, the tape), beds (blizzard through the walls, pech fire,
drones), per-shot foley read from story/shots.json, scares with dead silence, -14 LUFS / -1.5 dBTP.
   python3 audio/ae_mix.py   (from projects/apkem-emes) -> build/mix.wav, build/mix_report.json
Library sounds: <repo>/sfx_library (Pixabay Content License). Knocks, hook, clock, tape, lullaby hum, pour, wooden steps: synthesized here."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); STUDIO = os.path.abspath(os.path.join(P, '..', '..'))
sys.path.insert(0, os.path.join(STUDIO, 'audio')); sys.path.insert(0, os.path.join(STUDIO, 'tools'))
from dsp import SR, secs, db, place, write_wav, as_stereo, lp, hp, bp, noise, reverb, delay, fade, stereo, t_axis, expdec, midi_hz
from common import load_audio
import sfx as SFX
LIBDIR = os.path.abspath(os.path.join(STUDIO, '..', 'sfx_library')); MADE = os.path.join(STUDIO, 'projects', 'aldar-kose', 'audio', 'made')
cfg = json.load(open(os.path.join(P, 'config.json'))); SH = json.load(open(os.path.join(P, 'story', 'shots.json')))['shots']
rows = {r['n']: r for r in json.load(open(os.path.join(P, 'story', 'rows_timed.json')))}
DUR = cfg['duration']; N = secs(DUR) + secs(0.5); B = os.path.join(P, 'build'); os.makedirs(B, exist_ok=True)
PICK = json.load(open(os.path.join(LIBDIR, 'pick.json')))['pick']; BANNED = {'dawn_birds', 'wind_steppe_night'}
log, used, events = [], set(), []
def ld(p, mono=True): return load_audio(p, SR, mono=mono).astype(np.float32)
def fitlen(x, n): return x[:n] if len(x) >= n else np.concatenate([x] * int(np.ceil(n / max(1, len(x)))), axis=0)[:n]
def st(x): return as_stereo(x).astype(np.float32)
def CN(x): return x[:N] if len(x) >= N else np.concatenate([x, np.zeros((N - len(x),) + x.shape[1:], np.float32)])
_c = {}
def real(cue, maxdur=None, skip=0.0):
    pk = PICK.get(cue)
    if cue in BANNED or not pk: return None
    p = os.path.join(LIBDIR, pk['file'])
    if p not in _c:
        x = st(ld(p, mono=False)); x = x[secs(pk.get('start', 0)):secs(pk.get('end', len(x) / SR))]; _c[p] = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    x = _c[p][secs(skip):]; used.add((cue, pk['file']))
    if maxdur: x = x[:secs(maxdur)]
    return fade(x, 0.01, min(0.25, len(x) / SR / 4)) if len(x) > secs(0.1) else x
def made(name, g=0.7): x = st(ld(os.path.join(MADE, name + '.wav'), mono=False)); return x / (np.max(np.abs(x)) + 1e-9) * g

# ---------------- synthesized foley ----------------
def blizzard(d, seed=3):
    n = secs(d); t = t_axis(n); r = np.random.default_rng(seed)
    g = lp(np.interp(t, np.linspace(0, d, int(d * 1.6) + 2), r.uniform(0.35, 1.0, int(d * 1.6) + 2)).astype(np.float32), 2)
    body = bp(noise(n, seed, 'pink'), 180, 2200) * g * 1.4 + hp(noise(n, seed + 1, 'white'), 3500) * g ** 2 * 0.25
    wh = sum(bp(noise(n, seed + 20 + k, 'white'), f * 0.97, f * 1.03) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + 0.03 * k) * t + k)) for k, f in enumerate((640, 910, 1270)))
    return stereo((body + wh * 2.2 * g).astype(np.float32), 0, 0.9, seed)
def knock(seed=1, hard=1.0):  # a knuckle on a thick wooden door: thump + knock body + a short rattle of the frame
    n = secs(0.35); t = t_axis(n); r = np.random.default_rng(seed); f = r.uniform(92, 120)
    th = np.sin(2 * np.pi * f * t) * expdec(n, 0.05) * 1.2 + bp(noise(n, seed, 'white'), 300, 1600) * expdec(n, 0.012) * (1.6 + hard)
    rat = bp(noise(n, seed + 3, 'white'), 2500, 6000) * expdec(n, 0.06) * 0.15 * hard
    return st(fade((th + rat).astype(np.float32), 0.001, 0.05)) * min(1.6, 0.8 + 0.4 * hard)
def metal(seed=2, d=0.9):  # the iron hook rattling in its eye
    n = secs(d); t = t_axis(n); r = np.random.default_rng(seed)
    x = sum(np.sin(2 * np.pi * f * t) * expdec(n, 0.12 + 0.1 * r.random()) * r.uniform(0.2, 0.5) for f in r.uniform(1800, 5200, 6))
    clicks = np.zeros(n, np.float32)
    for k in range(4): i = secs(r.uniform(0, d * 0.6)); clicks[i:i + 60] += r.uniform(0.4, 1.0)
    return st(fade((x * 0.6 + hp(clicks, 2000) * 0.8).astype(np.float32), 0.001, 0.1))
def tick(seed=0):
    n = secs(0.06); return st(bp(noise(n, seed, 'white'), 2200, 5200) * expdec(n, 0.006) * 1.4)
def clock(d):
    x = np.zeros((secs(d), 2), np.float32)
    for k in range(int(d * 2)): place(x, tick(k) * (1 if k % 2 else 0.7), secs(k * 0.5), 1.0)
    return x
def tape(d, motor=True):
    n = secs(d); t = t_axis(n); hiss = hp(noise(n, 5, 'white'), 4500) * 0.08
    mot = (bp(noise(n, 6, 'pink'), 80, 260) * 0.25 + np.sin(2 * np.pi * 50 * t) * 0.03) if motor else 0
    return stereo((hiss + mot).astype(np.float32), 0, 0.3)
def click(seed=3):
    n = secs(0.12); return st((bp(noise(n, seed, 'white'), 900, 4000) * expdec(n, 0.01) * 1.5 + np.sin(2 * np.pi * 180 * t_axis(n)) * expdec(n, 0.02) * 0.6).astype(np.float32))
def pour(d):
    n = secs(d); t = t_axis(n); g = np.clip(t / 0.15, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
    x = bp(noise(n, 8, 'white'), 600, 2400) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t + np.sin(2 * np.pi * 3.1 * t)))) * g
    return stereo(x.astype(np.float32), 0.1, 0.2)
def wstep(seed=1):  # a socked/felt-boot step on a wooden floor
    n = secs(0.18); return st((np.sin(2 * np.pi * 70 * t_axis(n)) * expdec(n, 0.03) * 0.8 + lp(noise(n, seed, 'pink'), 600) * expdec(n, 0.02) * 0.6).astype(np.float32))
def steps(d, rate=1.9, seed=1, kind='wood'):
    x = np.zeros((secs(d) + secs(0.5), 2), np.float32)
    for k in range(int(d * rate)): place(x, wstep(seed + k) if kind == 'wood' else (real('footsteps_snow', 0.4, skip=(seed + k) % 7 + 0.5) if real('footsteps_snow') is not None else wstep(k)), secs(k / rate), 0.9)
    return x[:secs(d)]
def lullaby(d, seed=0):  # a hummed, old, minor-pentatonic cradle tune (no words): sine + harmonics, vibrato, formant band
    mel = [57, 60, 62, 60, 57, 55, 57, 0, 57, 60, 64, 62, 60, 57, 55, 0, 52, 55, 57, 55, 52, 50, 52, 0]
    beat = 0.62; n = secs(d); out = np.zeros(n, np.float32); i = 0; k = 0
    while i < n:
        m = mel[k % len(mel)]; L = secs(beat * (1.6 if k % 8 == 6 else 1.0))
        if m:
            tt = t_axis(L); f = midi_hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.1 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
            v = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.minimum(1, tt / 0.12) * np.minimum(1, (L / SR - tt) / 0.2)
            out[i:i + L] += v[:max(0, min(L, n - i))].astype(np.float32)
        i += L; k += 1
    out = bp(out, 180, 1400) * 0.5
    return stereo(out, 0, 0.2)

# ---------------- voice + FX ----------------
vpath = os.path.join(P, cfg['voiceover']); V = CN(ld(vpath)); voice = st(V)
def ff(filt, name):
    out = os.path.join(B, name)
    if not os.path.exists(out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-af', filt, '-ar', str(SR), '-ac', '1', out], check=True)
    return CN(ld(out))
LOW = ff('rubberband=pitch=0.82:formant=preserved', 'v_low.wav'); OLD = ff('rubberband=pitch=0.93,highpass=f=300,lowpass=f=3800', 'v_old.wav')
WHIS = ff('highpass=f=900,acompressor=threshold=-34dB:ratio=8:makeup=6', 'v_whis.wav')
TAPE = ff('highpass=f=450,lowpass=f=2800,acrusher=bits=10:mix=0.3,volume=1.4', 'v_tape.wav')
def mask(a, b, f=0.06):
    m = np.zeros(N, np.float32); i0, i1 = secs(max(0, a)), min(N, secs(b)); m[i0:i1] = 1; k = secs(f); r = np.linspace(0, 1, k, dtype=np.float32)
    if i0 >= k: m[i0 - k:i0] = r
    m[i1:i1 + k] = r[::-1][:len(m[i1:i1 + k])]; return m
def span(n, pad=0.1): return (0.0 if n == 1 else rows[n]['s']) - pad, rows[n]['e'] + pad
for n in (1, 36):   # the voice behind the door: muffled through wood, a low double under it, a cold yard around it
    m = mask(*span(n)); dry = V * m; voice = voice - st(dry) * 0.55 + CN(reverb(st(lp(dry, 1800)), 2.2, 0.55)) * db(-2) + CN(reverb(st(LOW * m), 2.6, 0.6)) * db(-12)
for n in (5, 16, 20, 29, 32, 34, 42, 44):   # Ulzhan speaking through Aigerim: an older double and air
    m = mask(*span(n)); voice = voice + CN(reverb(st(OLD * m), 1.6, 0.5)) * db(-12) + CN(reverb(st(WHIS * m), 2.0, 0.6)) * db(-17)
w22 = rows[22]['words']; q = [w for w in w22 if w[0].startswith('«Дәурен')]; qa = q[0][1] - 0.05 if q else 262.0
qb = next((w[2] for w in w22 if 'аш' in w[0] and w[1] >= qa), qa + 2.0) + 0.2
qa, qb = 261.40, 263.28   # «Дәурен... аш...» as heard (the aligner put it on the spoken direction before it)
m = mask(qa, qb); voice = voice * (1 - m[:, None]) + CN(reverb(st(TAPE * m), 1.2, 0.35)) * db(-1); log.append(f'tape voice {qa:.2f}-{qb:.2f}')
m = mask(*span(40)); voice = voice + CN(delay(st(LOW * m), 0.07, 0.2, 0.5)) * db(-13)   # the voice that keeps changing
for n in (31, 47): m = mask(*span(n)); voice = voice + CN(reverb(st(V * m), 1.8, 0.4)) * db(-16)   # the legend / the morning told from far

CUTS = json.load(open(os.path.join(HERE, 'cuts.json')))   # spoken stage directions / doubled takes: muted here, cut from picture+sound in cut.py
for a_, b_ in CUTS['mute']: m = mask(a_, b_, 0.03); voice = voice * (1 - m[:, None])
# ---------------- beds ----------------
P_ = lambda s: s['params']
def shot_env(fn, fade_s=0.4):
    e = np.zeros(int(DUR * 100) + 60, np.float32)
    for s in SH: e[int(s['start'] * 100):int(s['end'] * 100)] = fn(s)
    k = max(1, int(fade_s * 100)); e = np.convolve(e, np.ones(k) / k, mode='same').astype(np.float32)
    return fitlen(np.repeat(e, SR // 100), N)
def outside_storm(s):
    p = P_(s); so = p.get('set') or {}
    if p['tpl'] == 'out': return 0 if so.get('kind') in ('cellar', 'dawn', 'qystau', 'grave') and so.get('storm', 0) == 0 else (1.0 if so.get('storm', 1) >= 1 else 0.6 * so.get('storm', 1))
    if p['tpl'] == 'ins' and p['what'] in ('window', 'knock', 'hook'): return 0.75
    if p['tpl'] == 'card': return 0.8
    return 0
def inside_storm(s):
    p = P_(s); so = p.get('set') or {}
    if p['tpl'] in ('room', 'cu', 'title') and not p.get('out') and so.get('night', 1) > 0.5: return 1.0 if so.get('knock') or so.get('win', 1) > 1 else 0.6
    return 0
def firey(s):
    p = P_(s); so = p.get('set') or {}
    if p['tpl'] == 'ins' and p['what'] == 'fire': return 1.3
    if p['tpl'] in ('room', 'cu') and not p.get('out'): return 0.6 * so.get('fire', 0.5) + (0.4 if so.get('fireOpen') else 0)
    return 0
STORM = fitlen(np.concatenate([blizzard(23, s) for s in (3, 11)]), N) * db(-14)
INWIND = fitlen(lp(np.concatenate([blizzard(19, 41), blizzard(19, 43)]), 700), N) * db(-17)
FIRE = fitlen(st(real('fire_crackle')), N) * db(-22)
e_st, e_in, e_fi = shot_env(outside_storm), shot_env(inside_storm), shot_env(firey)
t = t_axis(N); f = 41.2
SUB = (0.55 * np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.011 * t) + 0.2 * np.sin(2 * np.pi * f * 2.003 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.05 * t))
SUB = st((SUB + lp(noise(N, 11, 'brown'), 110) * 0.5).astype(np.float32)); SUB = SUB / np.max(np.abs(SUB)) * db(-15)
AIR = stereo(bp(noise(N, 21, 'pink'), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.033 * t)).astype(np.float32), 0, 0.8); AIR = AIR / np.max(np.abs(AIR)) * db(-24)
KOB = fitlen(st(real('kobyz_drone')), N) * db(-21)
TENSE = [(0, 48.4), (147, 193), (242, 274), (286, 330), (396, 482), (558, 566)]
def spans_env(sp, lo, hi, fd=2.5):
    e = np.full(int(DUR * 100) + 60, lo, np.float32)
    for a, b in sp: e[int(a * 100):int(b * 100)] = hi
    k = int(fd * 100); e = np.convolve(e, np.ones(k) / k, mode='same').astype(np.float32); return fitlen(np.repeat(e, SR // 100), N)
e_sub = spans_env(TENSE, 0.35, 1.0); e_air = spans_env(TENSE, 0.0, 1.0); e_kob = spans_env([(330, 367), (415, 425), (537, 553)], 0.0, 1.0, 3)

# ---------------- events ----------------
FX = np.zeros((N, 2), np.float32); HIT = np.zeros((N, 2), np.float32); SIL = np.ones(N, np.float32); scares = []
def ev(t0, x, gain, name, hard=False):
    if x is None or t0 < 0: return
    place(HIT if hard else FX, x, secs(t0), db(gain)); events.append((round(t0, 2), name))
def silence(a, b, depth=1.0, f=0.06): global SIL; SIL = np.minimum(SIL, 1 - depth * mask(a, b, f))
def scare(h, big=True):
    scares.append(round(h, 2)); ev(h - 2.2, real('riser_dark', 2.1), -14, 'riser'); silence(h - 0.5, h - 0.05, f=0.03)
    ev(h, real('impact_boom'), 0 if big else -5, 'impact', True); ev(h, st(SFX.make('hit')), -1 if big else -6, 'hit transient', True)
    if big: ev(h, real('jumpscare_stinger', 1.3), -6, 'stinger', True)
for i, s in enumerate(SH):
    p = P_(s); t0, d = s['start'], s['end'] - s['start']; tpl = p['tpl']; so = p.get('set') or {}; dd = d + 0.1
    for a in p.get('cast', []):   # steps under every walk, wood inside, snow outside
        if a.get('walk'):
            x0, x1, k0, k1 = (a['walk'] + [0, 1])[:4]; kind = 'snow' if tpl == 'out' and so.get('kind') != 'cellar' else 'wood'
            ev(t0 + k0 * d, steps((k1 - k0) * d, 2.6 if a.get('run') else 1.8, i, kind), -16 if kind == 'wood' else -15, f'{kind} steps')
        if a.get('poseAt'): ev(t0 + a['poseAt'][0] * d, st(lp(noise(secs(0.5), i, 'pink'), 1500) * expdec(secs(0.5), 0.12)), -20, 'cloth move')
        if a.get('reach') and tpl == 'room': ev(t0 + a['reach'][0] * d, st(bp(noise(secs(0.4), i + 2, 'pink'), 400, 3000) * expdec(secs(0.4), 0.1)), -22, 'sleeve')
    if so.get('knock') and tpl in ('room', 'cu', 'title'):
        k = so['knock']; r = np.random.default_rng(i); tt = t0 + 0.2
        while tt < s['end'] - 0.1: ev(tt, knock(int(tt * 10), k), -14 + 4 * min(1, k), 'knock'); tt += r.uniform(0.55, 1.1) / max(0.6, k)
    if p.get('anim', {}).get('doorOpen'):
        a, b, v0, v1 = p['anim']['doorOpen']; ev(t0 + a * d, real('door_creak_latch', 2.0), -12, 'door' + (' open' if v1 > v0 else ' close'))
        if v1 > v0: ev(t0 + a * d, blizzard(max(0.5, (1 - a) * d), i), -16, 'gust in')
    if tpl == 'ins':
        w = p['what']
        if w == 'knock':
            for h in p.get('hits', [0.2, 0.45, 0.7]): ev(t0 + h * d, knock(int(h * 100) + i, p.get('hard', 1)), -8 + 2 * min(1.5, p.get('hard', 1)), 'knock (insert)')
        if w == 'hook':
            ev(t0 + 0.2, metal(i), -14, 'hook rattle')
            if p.get('knock'): [ev(t0 + 0.3 + k * 0.62, knock(i + k, p['knock']), -11, 'knock (hook)') for k in range(int(d / 0.62))]
            if p.get('open'): ev(t0 + d * 0.35, metal(i + 7, 0.5), -9, 'hook lifted'); ev(t0 + d * 0.5, real('door_creak_latch', 1.5), -11, 'latch')
        if w == 'cups':
            for k in range(p.get('n', 6)): ev(t0 + 0.3 + k * min(0.5, d / 8), made('kese_clink'), -14, 'kese')
        if w == 'fire':
            if p.get('cupPour'): ev(t0 + d * 0.35, pour(d * 0.5), -12, 'tea into fire'); ev(t0 + d * 0.55, real('sizzle_pan', 1.5), -14, 'hiss')
            if p.get('spoon'): ev(t0 + p.get('flareAt', 2) - 0.1, real('sizzle_pan', 2.0, skip=0.4), -9, 'fat sizzle'); ev(t0 + p.get('flareAt', 2), real('whoosh_soft', 1.2), -12, 'flare')
        if w == 'clock': ev(t0, clock(dd), -16, 'clock')
        if w == 'tape':
            ev(t0 + 0.15, click(i), -10, 'tape key')
            if p.get('play') or p.get('rec'): ev(t0 + 0.2, tape(d), -16, 'tape motor/hiss')
            if p.get('wave'): ev(t0 + 0.2, blizzard(d, 77), -15, 'wind on the tape')
        if w == 'threshold': ev(t0 + d * 0.3, steps(0.9, 2.2, i, 'snow'), -10, 'boot over the threshold')
        if w == 'mirror': ev(t0 + 0.4, steps(d - 0.4, 1.7, i), -16, 'steps past mirror')
        if w == 'track': ev(t0, steps(d, 1.2, i, 'snow'), -20, 'track')
        if w == 'cup' and p.get('lifted'): ev(t0 + 0.3, made('cloth_rustle', 0.6), -18, 'bread lifted')
    if tpl == 'out' and so.get('kind') == 'cellar': ev(t0 + 0.3, real('water_drip_deep', dd), -18, 'drip')
    if tpl == 'out' and so.get('kind') in ('dawn', 'qystau', 'grave') and i % 2: ev(t0 + 0.5, real('crow_caw', 2.0, skip=(i % 3) * 2.5), -22, 'crow')
    if tpl == 'petro': ev(t0, real('stone_scrape', 1.6), -16, 'petroglyph scrape')
    if tpl == 'page': ev(t0 - 0.08, real('paper_rustle', 1.2), -13, 'page turn')
    if tpl == 'card': ev(t0 + 0.1, st(SFX.make('hit')), -9, 'card hit'); ev(t0, real('falling_wind', 1.0), -14, 'whoosh')
    if tpl == 'title': h = t0 + p['hitAt']; silence(h - 0.6, h - 0.05, f=0.03); ev(h, real('impact_boom'), 1, 'TITLE slam', True); ev(h, st(SFX.make('hit')), 2, 'title transient', True); ev(h - 0.02, real('jumpscare_stinger', 1.0), -10, 'title stinger')
    if tpl == 'cu' and p.get('move') == 'crash' and s['row'] != 18: scare(t0 + 0.3 * d + 0.1, big=s['row'] in (5, 22, 40))
    if p.get('red') is not None and tpl != 'cu': scare(t0 + p['red'], True)
    if tpl == 'ins' and p['what'] == 'window' and p.get('eyes'): scare(t0 + d * 0.3, big=s['row'] == 40)
    if p.get('thing') and tpl == 'out': ev(t0 + 0.4, real('growl_low', 1.8), -18, 'thing breath')
# the lullaby: in the night kitchen (row 14-16), on the tape as wind, and walking away into the storm (row 45)
L1 = lullaby(rows[15]['e'] - rows[14]['s'] + 2); ev(rows[14]['s'] + 3.0, CN(reverb(L1, 1.8, 0.45))[:len(L1)], -21, 'lullaby (kitchen)')
r45 = rows[45]; La = lullaby(26, 1); dist = np.linspace(1, 0, len(La)) ** 1.6; La = lp(La, 1800) * dist[:, None]
ev(r45['s'] + 6.0, CN(reverb(La, 2.8, 0.7))[:len(La)], -19, 'lullaby (into the storm)')
L3 = lullaby(10, 2); ev(rows[24]['s'] - 1, CN(reverb(L3, 1.8, 0.45))[:len(L3)], -22, 'lullaby (again)')
for a, b in [(17.0, 26.6), (433.0, 439.0), (403.0, 406.8)]: ev(a, fitlen(made('heart', 0.9), secs(b - a)), -11, 'heartbeat')
ev(0.05, real('breath_heavy', 1.6), -16, 'cold-open breath')
silence(rows[46]['s'] - 0.3, rows[46]['e'] + 0.4, 0.75, 0.6)   # «Есікті енді ешкім қаққан жоқ» – the storm is gone
silence(rows[51]['s'] - 0.4, rows[51]['e'] + 0.3, 0.8, 0.2)    # «Былтыр... кесе бос екен»

# ---------------- mix ----------------
hop = secs(0.01); fr = np.sqrt(np.add.reduceat(V ** 2, np.arange(0, N, hop)) / hop); lv = np.clip((20 * np.log10(fr + 1e-9) + 42) / 22, 0, 1)
duck = fitlen(np.repeat(np.convolve(lv, np.ones(25) / 25, mode='same'), hop), N).astype(np.float32)
beds = STORM * e_st[:, None] + INWIND * e_in[:, None] + FIRE * e_fi[:, None] + KOB * e_kob[:, None]
amb = (beds + SUB * e_sub[:, None] + AIR * e_air[:, None]) * (1 - 0.5 * duck)[:, None] * SIL[:, None]
mix = voice * (0.55 + 0.45 * SIL)[:, None] + amb + FX * ((1 - 0.3 * duck) * SIL)[:, None] + HIT
mix = np.tanh(mix * 0.9) / 0.9
pre = os.path.join(B, 'mix_pre.wav'); write_wav(pre, mix[:secs(DUR)])
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1]); out = os.path.join(B, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.8:level=false", '-ar', '48000', out], check=True)
TITLE = next(s['start'] + s['params']['hitAt'] for s in SH if s['params']['tpl'] == 'title')
log.append(f'events {len(events)}, library sounds {len(used)}, scares {scares}, title {TITLE:.2f}')
json.dump({'used': sorted(used), 'events': events, 'scares': scares, 'title': TITLE}, open(os.path.join(B, 'mix_report.json'), 'w'), ensure_ascii=False, indent=0)
print('\n'.join(log))
