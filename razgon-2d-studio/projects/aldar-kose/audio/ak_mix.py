"""АЛДАР КӨСЕ mix: voice FX, melodyless beds/drones, per-shot foley, scares with dead silence, -14 LUFS / -1.5 dBTP.
   python3 audio/ak_mix.py            (from projects/aldar-kose)  -> build/mix.wav, build/mix_report.json
Real files come from <repo>/sfx_library (Pixabay Content License, see manifest.json); sounds the library lacks
(blizzard, cup clink, fabric tear, ice crackle, cloth rustle, hole whistle, crowd murmur) are synthesized here."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); STUDIO = os.path.abspath(os.path.join(P, '..', '..'))
sys.path.insert(0, os.path.join(STUDIO, 'audio')); sys.path.insert(0, os.path.join(STUDIO, 'tools'))
from dsp import SR, secs, db, place, write_wav, as_stereo, lp, hp, bp, noise, reverb, delay, fade, stereo, t_axis
from common import load_audio
import sfx as SFX
LIBDIR = os.path.abspath(os.path.join(STUDIO, '..', 'sfx_library'))
cfg = json.load(open(os.path.join(P, 'config.json'))); story = json.load(open(os.path.join(P, 'story', 'shots.json'))); SH = story['shots']
rows = {r['n']: r for r in json.load(open(os.path.join(P, 'story', 'rows_timed.json')))}; TM = json.load(open(os.path.join(P, 'story', 'timing.json')))
DUR = story['duration']; N = secs(DUR) + secs(0.5); B = os.path.join(P, 'build'); os.makedirs(B, exist_ok=True)
PICK = json.load(open(os.path.join(LIBDIR, 'pick.json')))['pick']
OVR = json.load(open(os.path.join(HERE, 'ear_picks.json'))) if os.path.exists(os.path.join(HERE, 'ear_picks.json')) else {}
log, used, events = [], set(), []

def ld(p, mono=True): return load_audio(p, SR, mono=mono).astype(np.float32)
def fitlen(x, n):
    if len(x) >= n: return x[:n]
    return np.concatenate([x] * int(np.ceil(n / max(1, len(x)))), axis=0)[:n]
def st(x): return as_stereo(x).astype(np.float32)
def CN(x): return x[:N] if len(x) >= N else np.concatenate([x, np.zeros((N - len(x),) + x.shape[1:], np.float32)])
_cache = {}
BANNED = {'dawn_birds', 'wind_steppe_night'}   # failed the ear check (audio/ear_report.md)
def real(cue, maxdur=None, skip=0.0):
    if cue in BANNED: return None
    """library sound for a cue id (ear-checked pick: audio/ear_picks.json overrides sfx_library/pick.json)."""
    pk = OVR.get(cue) or PICK.get(cue)
    if not pk: return None
    p = os.path.join(LIBDIR, pk['file'])
    if p not in _cache:
        x = st(ld(p, mono=False)); a, b = pk.get('start', 0), pk.get('end', len(x) / SR); x = x[secs(a):secs(b)]
        _cache[p] = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    x = _cache[p][secs(skip):]; used.add((cue, pk['file']))
    if maxdur: x = x[:secs(maxdur)]
    return fade(x, 0.01, min(0.25, len(x) / SR / 4)) if len(x) > secs(0.1) else x

# ---------------- synthesized foley ----------------
R0 = np.random.default_rng(7)
def addat(x, i, y):
    y = y[:max(0, len(x) - i)]; x[i:i + len(y)] += y
def blizzard(d, seed=3):
    n = secs(d); t = t_axis(n); r = np.random.default_rng(seed)
    g = np.interp(t, np.linspace(0, d, int(d * 1.6) + 2), r.uniform(0.35, 1.0, int(d * 1.6) + 2)); g = lp(g.astype(np.float32), 2)
    body = bp(noise(n, seed, 'pink'), 180, 2200) * g * 1.4 + hp(noise(n, seed + 1, 'white'), 3500) * g ** 2 * 0.25
    whistle = sum(bp(noise(n, seed + 20 + k, 'white'), f * 0.97, f * 1.03) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + 0.03 * k) * t + k)) for k, f in enumerate((640, 910, 1270)))
    return stereo((body + whistle * 2.2 * g).astype(np.float32), 0, 0.9, seed)
def clink(seed=1):
    n = secs(1.2); t = t_axis(n); r = np.random.default_rng(seed); x = np.zeros(n, np.float32)
    for f, a, tau in ((2350, 1, 0.35), (3410, 0.6, 0.22), (5120, 0.35, 0.12), (1180, 0.3, 0.5)): x += (a * np.sin(2 * np.pi * f * r.uniform(0.98, 1.02) * t) * np.exp(-t / tau)).astype(np.float32)
    x[:secs(0.004)] += noise(secs(0.004), seed) * 0.8; return stereo(x * 0.5, r.uniform(-0.3, 0.3))
def tear(d=0.9, seed=2):
    n = secs(d); t = t_axis(n); r = np.random.default_rng(seed); x = np.zeros(n, np.float32)
    for at in np.sort(r.uniform(0, d * 0.9, int(d * 90))):
        k = secs(0.002 + r.random() * 0.006); i = secs(at); addat(x, i, noise(k, int(at * 1e4)) * (0.4 + r.random()))
    return stereo(bp(x, 700, 6000) * np.exp(-t / (d * 0.8)) * 1.2)
def crackle_ice(d=1.4, seed=3):
    n = secs(d); r = np.random.default_rng(seed); x = np.zeros(n, np.float32)
    for at in r.uniform(0, d, int(d * 60)):
        k = secs(0.001 + r.random() * 0.003); i = secs(at); addat(x, i, noise(k, int(at * 1e4)) * r.random())
    return stereo(hp(x, 3000) * 1.6)
def rustle(d=0.8, seed=4):
    n = secs(d); t = t_axis(n); e = np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return stereo(bp(noise(n, seed, 'pink'), 400, 5000) * e.astype(np.float32) * 0.9)
def crunch(seed=5):  # one snowy footstep / knee
    n = secs(0.28); t = t_axis(n); r = np.random.default_rng(seed); x = np.zeros(n, np.float32)
    for at in r.uniform(0, 0.16, 40): k = secs(0.002); i = secs(at); addat(x, i, noise(k, int(at * 1e5)) * r.random())
    return stereo(bp(x, 600, 5000) * np.exp(-t / 0.12) * 2 + lp(noise(n, seed, 'brown'), 200) * np.exp(-t / 0.05) * 0.6)
def sizzle(d=2.0, seed=8):
    n = secs(d); t = t_axis(n); return stereo(hp(noise(n, seed, 'white'), 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t)) * 0.5)

# ---------------- voice + FX ----------------
vpath = os.path.join(P, cfg['voiceover']); V = CN(ld(vpath)); voice = st(V)
def ff(filt, name):
    out = os.path.join(B, name)
    if not os.path.exists(out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-af', filt, '-ar', str(SR), '-ac', '1', out], check=True)
    return CN(ld(out))
LOW = ff('rubberband=pitch=0.82:formant=preserved', 'v_low.wav')          # creature double
DEEP = ff('rubberband=pitch=0.62,lowpass=f=2600', 'v_deep.wav')            # finale demon
WHIS = ff('highpass=f=900,acompressor=threshold=-34dB:ratio=8:makeup=6', 'v_whis.wav')
def mask(a, b, f=0.06):
    m = np.zeros(N, np.float32); i0, i1 = secs(max(0, a)), min(N, secs(b)); m[i0:i1] = 1; k = secs(f); r = np.linspace(0, 1, k, dtype=np.float32)
    if i0 >= k: m[i0 - k:i0] = r
    m[i1:i1 + k] = r[::-1][:len(m[i1:i1 + k])]; return m
def span(n, pad=0.1): return rows[n]['s'] - pad, rows[n]['e'] + pad
ALDAR_LINES = (32, 35, 38, 43, 45, 48, 53, 55, 57, 64)
for n in ALDAR_LINES:   # Aldar is not human: a doubled, lowered voice under him and a cold room around him
    m = mask(*span(n)); voice = voice + CN(reverb(st(LOW * m), 1.6, 0.5)) * db(-11) + CN(delay(st(V * m), 0.045, 0.1, 0.5)) * db(-14)
for n in (70, 73):      # the coat whispers: layered ghost whispers, offsets, wide stereo, long verb
    m = mask(*span(n)); w = st(WHIS * m)
    for k, (dt, g, pan) in enumerate(((0.0, -2, -0.6), (0.11, -5, 0.7), (0.23, -7, -0.2), (0.37, -9, 0.4))):
        x = np.zeros_like(w); x[secs(dt):] = w[:len(w) - secs(dt)]; x = x * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
        voice = voice + CN(reverb(x, 2.4, 0.6, seed=k + 3)) * db(g)
    voice = voice + CN(reverb(st(LOW * m), 2.0, 0.5)) * db(-8)
m = mask(*span(99)); voice = voice * (1 - 0.25 * m[:, None]) + CN(reverb(st(DEEP * m), 2.2, 0.45)) * db(-4) + CN(reverb(st(WHIS * m), 1.5, 0.5)) * db(-8)
for n in (72, 97, 100): m = mask(*span(n)); voice = voice + CN(reverb(st(V * m), 2.4, 0.5)) * db(-12)   # cavernous narration at the peaks
# TEASER: the coat's whisper from row 70, «Тоңып келесің бе, аға?..», echoed in the silence before the title slam
w70 = rows[70]['words']; ta, tb = w70[0][1] - 0.05, w70[-1][2] + 0.1
teaser = st(WHIS[secs(ta):secs(tb)] * 1.2 + LOW[secs(ta):secs(tb)] * 0.5); teaser = fade(teaser, 0.05, 0.25)
TITLE_T = next(s['start'] + s['params']['hitAt'] for s in SH if s['params']['tpl'] == 'title')
t_teaser = max(rows[7]['e'] + 0.08, TITLE_T - (tb - ta) - 0.12)
place(voice, CN(delay(reverb(np.concatenate([teaser, np.zeros((secs(2), 2), np.float32)]), 2.6, 0.55), 0.29, 0.45, 0.45))[:len(teaser) + secs(2)], secs(t_teaser), db(-1))
log.append(f'teaser whisper at {t_teaser:.2f}s, title hit {TITLE_T:.2f}s')

# feast walla + laughter built from the narration itself (layered, pitch-shifted, low-passed: no words survive)
def rs(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x).astype(np.float32)
def walla(d, seed=1, layers=9):
    r = np.random.default_rng(seed); n = secs(d); out = np.zeros((n, 2), np.float32)
    for k in range(layers):
        a = r.uniform(45, 600); x = rs(V[secs(a):secs(a + d * 1.3 + 1)], r.uniform(0.8, 1.25))[:n]
        x = lp(hp(x, 250), 1500); pan = r.uniform(-0.8, 0.8); out[:len(x)] += st(x) * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
    return CN(reverb(out, 1.2, 0.35))[:n] * 0.5
LAUGH_SRC = V[secs(184.0):secs(188.0)]
def laughs(d, seed=2, layers=6):
    r = np.random.default_rng(seed); n = secs(d); out = np.zeros((n, 2), np.float32)
    for k in range(layers):
        x = rs(LAUGH_SRC, r.uniform(0.75, 1.3)); off = secs(r.uniform(0, 0.4)); x = x[:n - off]; pan = r.uniform(-0.9, 0.9)
        out[off:off + len(x)] += st(x) * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32) * r.uniform(0.5, 1)
    return out * 0.7
def murmur(d): return walla(d, int(d * 10) % 97)
# ---------------- beds ----------------
def shot_env(fn, fade_s=0.4):
    e = np.zeros(int(DUR * 100) + 60, np.float32)
    for s in SH: e[int(s['start'] * 100):int(s['end'] * 100)] = fn(s)
    k = max(1, int(fade_s * 100)); e = np.convolve(e, np.ones(k) / k, mode='same').astype(np.float32)
    return fitlen(np.repeat(e, SR // 100), N)
P_ = lambda s: s['params']
def setof(s): p = P_(s); return p.get('set') or {'feastDetail': 'feast', 'cradle': 'home', 'tracks': 'yurtExt'}.get(p['tpl'], 'bliz')
def storminess(s):
    p = P_(s); st_ = setof(s)
    if st_ in ('feast', 'home', 'thaw') or p['tpl'] in ('card', 'title'): return 0.0
    k = 1.0 if (p.get('sv') in ('whiteout', 'drifts', 'ravine', 'dark') or (p.get('so') or {}).get('storm', 1) > 1.2 or p.get('storm', 1) > 1.3) else 0.55
    return k
STORM = CN(np.concatenate([blizzard(23, s) for s in (3, 11)])); STORM = fitlen(STORM, N) * db(-15)
WIND = fitlen(lp(np.concatenate([blizzard(17, 41), blizzard(17, 43)]), 1400), N) * db(-19)   # calm night wind (library wind files failed the ear check)
FIRE = fitlen(st(real('fire_crackle')), N) * db(-21)
MUR = fitlen(murmur(19.0), N) * db(-24)
e_storm = shot_env(storminess); e_wind = shot_env(lambda s: 0.0 if setof(s) in ('feast', 'home') else (0.6 if setof(s) == 'thaw' else 1.0))
e_fire = shot_env(lambda s: 1.0 if setof(s) in ('feast', 'home') else (0.7 if P_(s).get('act') == 'pyre' else 0))
e_mur = shot_env(lambda s: 1.0 if setof(s) == 'feast' else 0)
# drones (no melody): a beating sub pair + a bowed-noise band that swells in the tense parts
t = t_axis(N); f = 38.9
SUB = (0.55 * np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.009 * t) + 0.2 * np.sin(2 * np.pi * f * 2.003 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.06 * t))
SUB = st((SUB + lp(noise(N, 11, 'brown'), 110) * 0.5).astype(np.float32)); SUB = SUB / np.max(np.abs(SUB)) * db(-15)
AIR = stereo(bp(noise(N, 21, 'pink'), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.033 * t)).astype(np.float32), 0, 0.8); AIR = AIR / np.max(np.abs(AIR)) * db(-24)
TENSE = [(0, 42), (114, 136), (168, 195), (229, 248), (264, 310), (330, 372), (405, 503), (512, 517), (535, 545), (573, 628.5)]
def spans_env(sp, lo, hi, fd=2.5):
    e = np.full(int(DUR * 100) + 60, lo, np.float32)
    for a, b in sp: e[int(a * 100):int(b * 100)] = hi
    k = int(fd * 100); e = np.convolve(e, np.ones(k) / k, mode='same').astype(np.float32); return fitlen(np.repeat(e, SR // 100), N)
e_sub = spans_env(TENSE, 0.35, 1.0); e_air = spans_env(TENSE, 0.0, 1.0)

# ---------------- events ----------------
FX = np.zeros((N, 2), np.float32)
def ev(t0, x, gain, name):
    if x is None or t0 < 0: return
    place(FX, x, secs(t0), db(gain)); events.append((round(t0, 2), name))
SIL = np.ones(N, np.float32)
def silence(a, b, depth=1.0, f=0.06): global SIL; SIL = np.minimum(SIL, 1 - depth * mask(a, b, f))
def loop(cue, d, skip=0.0):
    x = real(cue, skip=skip)
    return None if x is None else fade(fitlen(x, secs(d)), 0.05, 0.15)
HOOF = {'walk': 'hooves_walk', 'trot': 'hooves_gallop', 'gallop': 'hooves_gallop'}
scare_times = []
for i, s in enumerate(SH):
    p = P_(s); t0, d = s['start'], s['end'] - s['start']; act = p.get('act', ''); tpl = p['tpl']; dd = d + 0.15
    # horse gaits under snow (lowpassed), rider shots, mounting
    if act in ('duoRide', 'saryRide', 'menFind', 'riderLantern', 'aldarMount', 'saryMount') and p.get('gait', 'walk') != 'stand':
        x = loop(HOOF.get(p.get('gait', 'walk'), 'hooves_walk'), dd, skip=(t0 * 1.7) % 5); ev(t0, None if x is None else lp(x, 2500), -15 if act != 'menFind' else -13, 'hooves')
    if act in ('aldarWalk', 'aldarAway', 'aldarCircle', 'saryAlone', 'nextWinter', 'ajeArrive', 'aldarEmerge'):
        x = loop('footsteps_snow', dd, skip=(t0 * 2.3) % 8); ev(t0, x, -17 if act != 'nextWinter' else -12, 'snow steps')
    if act in ('horseStop',): ev(t0 + 0.05, real('horse_neigh_close', 2.0), -11, 'neigh'); ev(t0 + 0.4, real('horse_snort', 1.4), -15, 'snort')
    if act == 'aldarStroke' or p.get('v') == 'strokeNeck': ev(t0 + 0.3, real('horse_snort', 1.2, skip=3.0), -15, 'snort'); ev(t0 + 0.2, rustle(0.9, i), -20, 'fur rustle')
    if act == 'dogRun': ev(t0 + 0.05, real('dog_bark_single', 1.6) if not p.get('stop') else real('dogs_whine', 1.6), -12, 'dog')
    if act in ('coatOff', 'ragsOn', 'furOn', 'saryTear'): ev(t0 + 0.1, rustle(min(1.4, d), i), -13, 'cloth');
    if act == 'saryTear' or p.get('v') == 'tiesTear': ev(t0 + 0.25, tear(0.8, i), -12, 'fabric tear')
    if act == 'saryKneel': ev(t0 + 0.08, crunch(i), -8, 'knees in snow')
    if act == 'pyre': ev(t0, sizzle(dd, i), -16, 'wet hiss'); ev(t0 + 0.2, real('wood_crack', 1.0), -14, 'wood')
    if act == 'wifeHush' or p.get('v') == 'hushMouth': ev(t0 + 0.1, rustle(0.4, i), -12, 'hand clamp')
    if act == 'riderLantern': ev(t0 + 0.2, real('lantern_squeak', min(2.0, d)), -20, 'lantern')
    if act in ('wifeWait', 'boyWake', 'wifeDoor') or (p.get('so') or {}).get('doorWind'): ev(t0 + 0.1, real('felt_creak', min(2.0, dd)), -20, 'felt door')
    if tpl == 'cradle' or (p.get('so') or {}).get('cry'): ev(t0, real('child_cry_short', dd), -13, 'baby'); ev(t0, real('cradle_creak', 1.6), -14, 'cradle')
    if tpl == 'feastDetail' and p.get('v') == 'kese': ev(t0 + 0.25, clink(i), -10, 'kese clink')
    if (act == 'feastFur' and p.get('laugh')) or act == 'crowdLaugh' or p.get('v') == 'laughFaces': ev(t0 + 0.05, laughs(dd, i), -12, 'crowd laughter')
    if tpl == 'hands':
        v = p['v']
        if v == 'reins': ev(t0, real('rope_creak_snap', dd), -18, 'reins creak')
        if v in ('mittStiff', 'tiesFrozen', 'fingersNumb'): ev(t0 + 0.1, crackle_ice(min(1.6, dd), i), -13, 'ice crackle')
        if v in ('grabSleeve', 'sleevePull', 'coatHand'): ev(t0 + 0.08, rustle(0.6, i), -11, 'grab')
        if v == 'woodPile': ev(t0 + 0.1, real('wood_crack', 1.2), -10, 'wood')
        if v == 'fingerCount': [ev(t0 + k / 2.4, rustle(0.2, i + k), -18, 'finger tap') for k in range(int(d * 2.4))]
    if tpl == 'holes':
        v = p['v']; ev(t0, blizzard(dd, i)[:secs(dd)] * 0.9, -19, 'wind through holes')
        if p.get('whisper') or v == 'face': ev(t0 + 0.05, real('old_woman_whisper', dd, skip=(i * 1.3) % 12), -17, 'whisper')
        if v == 'newhole': ev(t0 + 0.1, tear(min(1.5, d), i), -11, 'cloth opening')
        if v in ('frost', 'frostface') and i % 2: ev(t0 + 0.1, crackle_ice(0.9, i), -19, 'frost')
        if v == 'eye': ev(t0 + 0.1, real('bone_click_crack', 0.5), -20, 'eye wet click')
    if tpl == 'scare':
        hit = t0 + p.get('hitAt', 0.05); scare_times.append(hit)
        ev(hit - 2.3, real('riser_dark', 2.2), -13, 'riser'); silence(hit - 0.45, hit)
        ev(hit, real('impact_boom'), -4, 'impact'); ev(hit, real('jumpscare_stinger', 1.4), -7, 'stinger')
        if p['v'] in ('demon', 'coatOpen'): ev(hit + 0.1, real('growl_low', 1.8), -10, 'growl')
    if p.get('red') and tpl != 'scare': ev(t0 + p.get('redAt', 0), st(SFX.make('hit')), -9, 'red hit')
    if tpl == 'card': ev(t0 + 0.12, st(SFX.make('hit')), -8, 'card hit'); ev(t0, real('falling_wind', 0.9), -14, 'whoosh')
    if tpl == 'title': h = t0 + p['hitAt']; silence(h - 0.5, h); ev(h, real('impact_boom'), -2, 'TITLE slam'); ev(h - 0.02, real('jumpscare_stinger', 1.0), -12, 'title stinger')
    tin = (s.get('in') or {}).get('type')
    if tin == 'page': ev(t0 - 0.08, real('paper_rustle', 1.2), -15, 'page turn')
    if tin == 'ember': ev(t0 - 0.25, st(SFX.make('whoosh', dur=0.8)), -17, 'ember')
    if tin == 'whip': ev(t0 - 0.1, st(SFX.make('swish', dur=0.35)), -16, 'whip')
    if tin in ('dip', 'dipWhite'): ev(t0 - 0.3, real('falling_wind', 1.2), -18, 'gust')
    if setof(s) == 'thaw' and i % 4 == 0: ev(t0 + 0.3, real('crow_caw', 2.0, skip=(i % 3) * 2.5), -20, 'crow')
# cold open + heartbeats (synth heartbeat matches tempo; ear-checked separately)
ev(0.05, real('breath_heavy', 1.6), -13, 'cold-open breath')
for a, b, bpm in [(0.0, 3.2, 54), (19.3, 21.0, 60), (24.4, 27.0, 64), (171.8, 183.0, 76), (296.7, 300.7, 88), (429.0, 440.8, 96), (480.8, 499.0, 58), (598.4, 605.0, 70)]:
    ev(a, st(SFX.make('heartbeat', dur=b - a, bpm=bpm)), -9, 'heartbeat')
# [ТЫНЫШТЫҚ] = beds almost gone; and the end
for pz in TM['pauses']:
    if pz['tag'] == 'ТЫНЫШТЫҚ': silence(pz['start'] + 0.05, pz['end'] - 0.05, 0.8, 0.12)
# ---------------- mix ----------------
hop = secs(0.01); fr = np.sqrt(np.add.reduceat(V ** 2, np.arange(0, N, hop)) / hop); lv = np.clip((20 * np.log10(fr + 1e-9) + 42) / 22, 0, 1)
duck = fitlen(np.repeat(np.convolve(lv, np.ones(25) / 25, mode='same'), hop), N).astype(np.float32)
beds = STORM * e_storm[:, None] + WIND * e_wind[:, None] + FIRE * e_fire[:, None] + MUR * e_mur[:, None]
amb = (beds + SUB * e_sub[:, None] + AIR * e_air[:, None]) * (1 - 0.5 * duck)[:, None] * SIL[:, None]
mix = voice + amb + FX * (1 - 0.3 * duck)[:, None]
mix = np.tanh(mix * 0.9) / 0.9
pre = os.path.join(B, 'mix_pre.wav'); write_wav(pre, mix[:secs(DUR)])
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1]); out = os.path.join(B, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.8:level=false", '-ar', '48000', out], check=True)
log.append(f'events {len(events)}, library sounds {len(used)}, scares {len(scare_times)}')
json.dump({'used': sorted(used), 'events': events, 'scares': scare_times, 'title': TITLE_T, 'teaser': t_teaser}, open(os.path.join(B, 'mix_report.json'), 'w'), ensure_ascii=False, indent=0)
print('\n'.join(log))
# samples of every synthesized sound, for the ear check (audio/ear_synth.py)
SD = os.path.join(B, 'synth'); os.makedirs(SD, exist_ok=True)
for name, x in [('blizzard', blizzard(8, 3)), ('night_wind', lp(blizzard(8, 41), 1400)), ('kese_clink', clink(1)), ('fabric_tear', tear(0.9, 2)), ('ice_crackle', crackle_ice(1.4, 3)),
                ('cloth_rustle', rustle(0.8, 4)), ('snow_crunch', crunch(5)), ('feast_walla', walla(6, 3)), ('crowd_laughter', laughs(4, 2)), ('wet_hiss', sizzle(2, 8)),
                ('heartbeat', st(SFX.make('heartbeat', dur=4, bpm=70))), ('hit', st(SFX.make('hit'))), ('whoosh', st(SFX.make('whoosh', dur=0.8))), ('swish', st(SFX.make('swish', dur=0.35)))]:
    write_wav(os.path.join(SD, name + '.wav'), x / (np.max(np.abs(x)) + 1e-9) * 0.7)
