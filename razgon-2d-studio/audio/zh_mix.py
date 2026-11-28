"""audio/zh_mix.py — ZHUMBAQ horror mix: voice FX, melodyless beds/drones, risers, dead silence before scares,
real SFX from <repo>/sfx (manifest.json: file -> description) with synthetic fallbacks, -14 LUFS / -1.5 dBTP master.

  python audio/zh_mix.py --project projects/er-tostik --sfxdir ../sfx [--video build/video_silent.mp4]
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools"))
from dsp import SR, secs, db, place, write_wav, as_stereo, lp, hp, bp, noise, reverb, delay, fade, normalize, stereo, t_axis, sine, expdec
from common import load_audio
import sfx as SFX

ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--sfxdir", default=None); ap.add_argument("--video"); ap.add_argument("--out")
A = ap.parse_args(); P = A.project
cfg = json.load(open(os.path.join(P, "config.json")))
story = json.load(open(os.path.join(P, "story", "shots.json"))); SH = story["shots"]
rows = {r["n"]: r for r in json.load(open(os.path.join(P, "story", "rows_timed.json")))}
DUR = story["duration"]; N = secs(DUR) + secs(0.5)
B = os.path.join(P, "build"); os.makedirs(B, exist_ok=True)
log = []

def ld(path, mono=True):
    x = load_audio(path, SR, mono=mono); return x.astype(np.float32)
def fitlen(x, n):
    if len(x) >= n: return x[:n]
    reps = int(np.ceil(n / max(1, len(x)))); return np.concatenate([x] * reps)[:n] if x.ndim == 1 else np.concatenate([x] * reps, axis=0)[:n]
def st(x): return as_stereo(x).astype(np.float32)
_rv, _dl = reverb, delay
def CN(x): return x if len(x) == N or len(x) < N // 2 else (x[:N] if len(x) > N else np.concatenate([x, np.zeros((N - len(x),) + x.shape[1:], np.float32)]))
reverb = lambda x, *a, **k: CN(_rv(x, *a, **k)); delay = lambda x, *a, **k: CN(_dl(x, *a, **k))

# ---------------- real SFX library ----------------
LIB = []
if A.sfxdir and os.path.exists(os.path.join(A.sfxdir, "manifest.json")):
    man = json.load(open(os.path.join(A.sfxdir, "manifest.json"), encoding="utf-8")); man = man.get("files", man)
    items = man.items() if isinstance(man, dict) else [(m.get("file"), m.get("description", "") + " " + m.get("id", "")) for m in man]
    for f, d in items:
        if isinstance(d, dict): d = " ".join(str(v) for v in d.values())
        p = os.path.join(A.sfxdir, f)
        if f and os.path.exists(p): LIB.append((p, (str(d) + " " + f).lower()))
log.append(f"sfx library: {len(LIB)} files")
CUES = {c["id"]: c for c in json.load(open(os.path.join(P, "..", "..", "..", "story", "sfx_cues.json")))["cues"]} if os.path.exists(os.path.join(P, "..", "..", "..", "story", "sfx_cues.json")) else {}
_cache = {}
PICK = json.load(open(os.path.join(A.sfxdir, "pick.json")))["pick"] if A.sfxdir and os.path.exists(os.path.join(A.sfxdir, "pick.json")) else {}
TRIM = {}
REJ = set(json.load(open(os.path.join(A.sfxdir, "pick.json")))["rejected"]) if PICK else set()
def find(cue_id, words):
    if cue_id in REJ: return None
    if cue_id in PICK:
        pk = PICK[cue_id]; p = os.path.join(A.sfxdir, pk["file"]); TRIM[p] = (pk["start"], pk["end"]); return p
    """best file for a cue: exact cue id in filename/description first, else keyword overlap."""
    if cue_id in _cache: return _cache[cue_id]
    best, score = None, 0
    for p, d in LIB:
        s = 10 if cue_id in d or cue_id.replace("_", " ") in d else 0
        s += sum(1 for w in words if w in d)
        if s > score: best, score = p, s
    need = 10 if any(cue_id in d for _, d in LIB) else max(2, len(words) // 2)
    _cache[cue_id] = best if score >= need else None
    return _cache[cue_id]
used, missing = set(), set()
def real(cue_id, words, mono=False, maxdur=None):
    p = find(cue_id, words)
    if not p: missing.add(cue_id); return None
    used.add((cue_id, os.path.basename(p)))
    x = ld(p, mono=False); x = st(x)
    if p in TRIM: a_, b_ = TRIM[p]; x = x[secs(a_):secs(b_)]
    if len(x) > secs(0.1): x = fade(x, 0.01, min(0.3, len(x) / SR / 4))
    if maxdur: x = x[: secs(maxdur)]
    pk = np.max(np.abs(x)) + 1e-9; return x / pk * 0.7

# ---------------- voice + FX ----------------
vpath = os.path.join(P, cfg["voiceover"])
V = ld(vpath); V = fitlen(np.concatenate([V, np.zeros(secs(1), np.float32)]), N)
def ff(filt, name):
    out = os.path.join(B, name)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vpath, "-af", filt, "-ar", str(SR), "-ac", "1", out], check=True)
    return fitlen(np.concatenate([ld(out), np.zeros(secs(1), np.float32)]), N)
MON = ff("rubberband=pitch=0.76:formant=preserved,acrusher=bits=10:mix=0.25", "v_mon.wav")
GIANT = ff("rubberband=pitch=0.6,lowpass=f=3000", "v_giant.wav")
WHIS = ff("highpass=f=700,acompressor=threshold=-30dB:ratio=6", "v_whis.wav")
def seg_mask(a, b, f=0.06):
    m = np.zeros(N, np.float32); i0, i1 = secs(max(0, a)), secs(b); m[i0:i1] = 1
    k = secs(f); r = np.linspace(0, 1, k, dtype=np.float32)
    if i0 >= k: m[i0 - k:i0] = r
    m[i1:i1 + k] = r[::-1][: len(m[i1:i1 + k])]
    return m
voice = st(V)
def row_span(n, pad=0.12): r = rows[n]; return r["s"] - pad, r["e"] + pad
for n in (58, 61, 63, 65):                      # Жалмауыз: pitched-down growl layer + well echo
    a, b = row_span(n); m = seg_mask(a, b)
    wet = st(MON * m); wet = reverb(wet, 2.2, 0.45); wet = delay(wet, 0.23, 0.35, 0.35)
    voice = voice * (1 - 0.35 * m[:, None]) + wet * 0.95
a, b = row_span(75); m = seg_mask(a, b); voice = voice * (1 - 0.4 * m[:, None]) + reverb(st(GIANT * m), 2.5, 0.4) * 1.0
a, b = row_span(76); m = seg_mask(a, b); voice = voice + reverb(st(V * m), 2.5, 0.5) * 0.35
a, b = row_span(45); m = seg_mask(a, b); voice = voice + delay(reverb(st(WHIS * m), 1.6, 0.6), 0.09, 0.2, 0.5) * 0.8
for n in (95,):                                  # final whisper: intimate verb
    a, b = row_span(n); m = seg_mask(a, b); voice = voice + reverb(st(WHIS * m), 1.2, 0.5) * 0.5
# whispered / echo TEASER before the title: "Маған не берерсің?" (row 58) in the pause after row 7's "айтылмайды."
w = rows[58]["words"]; ta, tb = w[1][1] - 0.05, w[3][2] + 0.1
teaser = st(WHIS[secs(ta):secs(tb)] * 1.0 + MON[secs(ta):secs(tb)] * 0.5); teaser = fade(teaser, 0.05, 0.2)
teaser = delay(reverb(teaser, 2.6, 0.55), 0.31, 0.45, 0.45)
t_teaser = rows[7]["words"][6][2] + 0.12
place(voice, teaser, secs(t_teaser), 0.75)
log.append(f"teaser whisper at {t_teaser:.2f}s")

# ---------------- beds (per shot mood) ----------------
def env_from_shots(fn, fadeT=0.5):
    e = np.zeros(int(DUR * 100) + 60, np.float32)
    for s in SH: e[int(s["start"] * 100):int(s["end"] * 100)] = fn(s)
    k = int(fadeT * 100); ker = np.ones(k, np.float32) / k; e = np.convolve(e, ker, mode="same")
    return np.repeat(e, SR // 100)[:N] if len(e) * (SR // 100) >= N else fitlen(np.repeat(e, SR // 100), N)
mood = lambda s: s["params"].get("mood", "fire"); tpl = lambda s: s["params"]["tpl"]
def bed(cue, words, synth, gain_db):
    x = real(cue, words)
    if x is None: x = synth()
    x = st(x); x = fitlen(x, N) if len(x) >= secs(4) else fitlen(x, N)
    return x * db(gain_db)
WIND = bed("wind_steppe_night", ["wind", "steppe", "night", "cold"], lambda: SFX.make("wind", dur=17), -18)
STORM = bed("wind_storm", ["storm", "blizzard", "howl", "wind"], lambda: hp(SFX.make("wind", dur=13, seed=5), 150) * 1.6, -12)
CAVE = bed("cave_drone", ["cave", "drip", "ambience"], lambda: lp(noise(secs(15), 9, "brown"), 300) * 0.4, -16)
ROOM = st(fitlen(SFX.make("roomtone", dur=9), N)) * db(-22)
def crackle(d):
    n = secs(d); x = lp(noise(n, 3, "brown"), 500) * 0.15; r = np.random.default_rng(4)
    for at in r.uniform(0, d, int(d * 9)):
        k = secs(0.004 + r.random() * 0.02); c = noise(k, int(at * 100)) * np.exp(-np.linspace(0, 6, k)) * (0.3 + r.random()); i = secs(at); x[i:i + k] += c[: len(x[i:i + k])]
    return stereo(hp(x, 120), 0, 0.8)
FIRE = bed("fire_crackle", ["fire", "crackl", "campfire"], lambda: crackle(14), -20)
e_wind = env_from_shots(lambda s: {"moon": 1, "fog": 0.8, "dawn": 0.6, "fire": 0.35, "storm": 0, "under": 0, "rock": 0.25, "paper": 0}.get(mood(s), 0.4) * (0 if tpl(s) in ("yurtInt", "beds", "cradle", "pan", "midwife", "sleepBoy", "fireTwo", "ots", "hands", "mouthCU", "knife") else 1) + (0.3 if tpl(s) in ("beds", "cradle", "sleepBoy") else 0))
e_storm = env_from_shots(lambda s: 1.0 if mood(s) == "storm" else 0)
e_fire = env_from_shots(lambda s: 1.0 if (mood(s) == "fire" and tpl(s) in ("hands", "ots", "fireTwo", "face", "pan", "midwife", "knife", "mouthCU", "beds", "belly")) else 0)
e_cave = env_from_shots(lambda s: 1.0 if mood(s) == "under" else (0.6 if tpl(s) in ("wellPOV", "wellEyes") else 0))
e_room = env_from_shots(lambda s: 1.0 if mood(s) == "paper" else 0)
# ---------------- drones (no melody) ----------------
t = t_axis(N)
def sub_drone():
    f = 41.2; x = 0.55 * np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * (f * 1.006) * t) + 0.25 * np.sin(2 * np.pi * f * 1.5 * t + np.sin(2 * np.pi * 0.05 * t))
    x = x * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * t)) + lp(noise(N, 11, "brown"), 120) * 0.6
    return st(x.astype(np.float32))
def kobyz():
    f0 = 73.42; x = np.zeros(N, np.float32); vib = 1 + 0.004 * np.sin(2 * np.pi * 4.8 * t + 0.6 * np.sin(2 * np.pi * 0.3 * t))
    ph = np.cumsum(2 * np.pi * f0 * vib / SR)
    for h in range(1, 14): x += (np.sin(h * ph) / h ** 1.15 * (1 + 0.3 * np.sin(2 * np.pi * (0.11 + h * 0.013) * t))).astype(np.float32)
    bow = lp(noise(N, 21, "pink"), 4000) * 0.08
    x = bp(x + bow, 90, 2600) + bp(x, 600, 900) * 0.6 + bp(x, 1100, 1500) * 0.3
    return stereo(x.astype(np.float32), 0, 0.6)
SUB = sub_drone(); SUB = SUB / (np.max(np.abs(SUB)) + 1e-9) * db(-14)
KOB = kobyz(); KOB = KOB / (np.max(np.abs(KOB)) + 1e-9) * db(-20)
TENSE = [(72, 104), (110, 127), (150, 157), (186, 193), (219, 238), (252, 292), (300, 352), (380, 432), (463, 487), (527, 546)]
KOBZ = [(43, 72), (186, 200), (252, 292), (366, 381), (443, 488), (527, 545)]
def spans_env(spans, lo, hi, fade_s=3.0):
    e = np.full(int(DUR * 100) + 60, lo, np.float32)
    for a, b in spans: e[int(a * 100):int(b * 100)] = hi
    k = int(fade_s * 100); e = np.convolve(e, np.ones(k) / k, mode="same").astype(np.float32)
    return fitlen(np.repeat(e, SR // 100), N)
e_sub = spans_env(TENSE, 0.45, 1.0); e_kob = spans_env(KOBZ, 0.0, 1.0)

# ---------------- events ----------------
FX = np.zeros((N, 2), np.float32); events = []
def ev(t0, name=None, gain=-8, cue=None, words=None, maxdur=None, **kw):
    x = real(cue, words or [], maxdur=maxdur) if cue else None
    if x is None and name: x = st(SFX.make(name, **kw))
    if x is None: return
    place(FX, x, secs(t0), db(gain)); events.append((round(t0, 2), cue or name))
scares = [s["start"] for s in SH if tpl(s) == "scare"]
SIL = np.ones(N, np.float32)                     # dead silence before scares (beds + drones)
def silence(a, b, f=0.08):
    m = 1 - seg_mask(a, b, f); global SIL; SIL = np.minimum(SIL, m)
for ts in scares:
    ev(ts - 2.6, "riser", -12, cue="riser_dark", words=["riser", "tension", "swell"], maxdur=2.2, dur=2.2)
    silence(ts - 0.42, ts)
    ev(ts, "impact", -3, cue="impact_boom", words=["boom", "impact", "hit"]); ev(ts, "stinger", -6, cue="jumpscare_stinger", words=["scream", "stinger", "jumpscare", "screech"], maxdur=1.5)
for s in SH:                                     # picture events -> hits, cards, transitions, reveals
    p = s["params"]; t0 = s["start"]
    for h in p.get("hits", []):
        if s["start"] + h not in scares: ev(t0 + h, "hit", -10)
    for fl in p.get("flash", []): ev(t0 + fl, "impact", -9, cue="impact_boom", words=["boom", "impact"])
    if p.get("belgi"): ev(t0 + (p["belgi"][2] if len(p["belgi"]) > 2 else 0.15), "hit", -15)
    if p.get("tag"): ev(t0 + (p["tag"][6] if len(p["tag"]) > 6 else 0.2), "swish", -20)
    tin = (s.get("in") or {}).get("type")
    if tin == "page": ev(t0 - 0.1, "swish", -12, cue="paper_rustle", words=["paper", "page", "book"], maxdur=1.2)
    if tin == "ember": ev(t0 - 0.3, "whoosh", -14, dur=0.9)
    if tpl(s) == "rock":
        for g_ in p.get("glyphs", [])[:3]: ev(t0 + (g_[4] if len(g_) > 4 else 0.1) - (p.get("toff") or 0), "swish", -20, cue="stone_scrape", words=["stone", "scrape", "chisel", "rock"], maxdur=1.0)
    if tpl(s) == "title":
        if p.get("slam", 0) >= 0: ev(t0 + p.get("slam", 0.3), "impact", -2, cue="impact_boom", words=["boom", "impact"]); silence(t0 - 0.35, t0 + p.get("slam", 0.3))
    if tpl(s) == "hole": ev(t0 + 0.2, "thunder", -6, cue="rumble_earth", words=["rumble", "earth", "earthquake"])
    if tpl(s) == "chase" or (tpl(s) == "ride"): ev(t0, None, -12, cue="hooves_gallop", words=["gallop", "hooves", "horse"], maxdur=s["end"] - s["start"] + 0.3)
    if tpl(s) == "aerial" and p.get("v", 1) == 1: ev(t0 + 0.5, None, -16, cue="crow_caw", words=["crow", "caw"], maxdur=2)
# heartbeat passages (synth is fine) + cold open breath
for a, b, bpm in [(0.0, 2.2, 52), (85.6, 91.0, 58), (207.0, 213.0, 62), (314.0, 322.0, 74), (341.5, 343.0, 90), (463.0, 469.0, 56), (536.4, 545.5, 50)]:
    ev(a, "heartbeat", -8, cue="heartbeat_slow", words=["heartbeat", "heart", "beat"], maxdur=b - a, dur=b - a, bpm=bpm)
ev(0.15, None, -14, cue="breath_heavy", words=["breath", "breathing"], maxdur=1.8)
# row-specific diegetic sounds (real files when present; animals have no synth fallback)
R = lambda n, k=0: rows[n]["words"][k][1]
SPOT = [
 (R(1), "wet_chewing", ["chew", "eating", "wet"], -16, 3.0, None), (8.3, "wet_chewing", ["chew", "eating"], -14, 3.0, None),
 (11.7, "cradle_creak", ["creak", "cradle", "wood", "rocking"], -10, 1.6, None), (13.5, "cradle_creak", ["creak", "cradle", "wood"], -12, 1.6, None),
 (15.0, "dogs_whine", ["dog", "whin", "whimper"], -12, 3.5, None), (R(5, 3), "felt_creak", ["tent", "flap", "canvas", "creak"], -16, 3, None),
 (R(8, 6), "crow_caw", ["crow", "caw"], -18, 2.5, None), (R(14), "footsteps_snow", ["footstep", "snow", "crunch"], -12, 6, "footstep"),
 (R(14, 2), "lantern_squeak", ["squeak", "metal", "lantern", "handle"], -18, 2, None), (R(15) - 0.2, "knife_unsheath", ["knife", "blade", "sword", "unsheath"], -12, 1.5, "swish"),
 (R(15) + 0.4, "water_drip_deep", ["drip", "drop", "water"], -14, 2, None),
 (R(19), "horses_panic_hooves", ["horse", "panic", "stamp", "hooves"], -10, 4.5, None), (R(19, 2), "horse_neigh_close", ["neigh", "horse", "whinny"], -12, 2.5, None),
 (R(20, 3), "knife_unsheath", ["knife", "blade", "metal"], -16, 1.2, None), (R(22, 4) - 0.1, "breath_heavy", ["breath", "wet"], -18, 2, None),
 (R(23), "dogs_whine", ["dog", "whin", "whimper"], -12, 1.6, None),
 (R(24, 8), "cradle_creak", ["creak", "wood", "cradle"], -12, 2.4, None), (R(25), "wood_crack", ["wood", "crack", "break", "snap"], -8, 1.5, "hit"),
 (R(26), "sheep_bleat", ["sheep", "lamb", "bleat"], -14, 2.5, None), (R(28) + 0.4, "wolf_howl", ["wolf", "howl"], -16, 1.8, None),
 (R(30, 6), "children_laugh", ["child", "laugh", "kids", "play"], -16, 2.8, None), (R(31, 3), "bone_click_crack", ["bone", "click", "crack"], -8, 1.0, "hit"),
 (R(31, 4) + 0.1, "child_cry_short", ["child", "cry", "scream", "pain"], -14, 1.4, None),
 (R(36), "sizzle_pan", ["sizzl", "fry", "pan", "grill"], -16, 6.5, None), (199.6, "sizzle_pan", ["sizzl", "fry", "pan"], -8, 7.0, None), (199.75, "woman_gasp", ["gasp", "woman", "pain"], -12, 1.2, None),
 (R(42), "horses_panic_hooves", ["horse", "panic", "hooves"], -12, 4, None), (R(42, 7), "horse_snort", ["snort", "horse", "breath"], -10, 1.5, None),
 (R(44), "wind_storm", ["storm", "blizzard", "wind"], -10, 1, None),
 (R(47, 3) - 0.1, "hooves_walk", ["horse", "walk", "hooves", "trot"], -16, 3, None), (R(49), "hooves_walk", ["horse", "walk", "hooves"], -14, 4, None),
 (R(50), "dog_bark_single", ["dog", "bark"], -12, 0.6, None),
 (R(53), "breath_heavy", ["breath", "breathing"], -16, 4, None), (R(54), "footsteps_snow", ["footstep", "snow", "crunch"], -14, 3, "footstep"),
 (R(55), "rope_creak_snap", ["rope", "creak", "well", "winch"], -10, 2.5, None), (R(55, 2), "water_drip_deep", ["drip", "drop", "water", "cave"], -12, 2, None),
 (R(57, 4), "breath_heavy", ["gasp", "breath"], -8, 1.5, None), (R(57, 5), "bucket_splash", ["splash", "water", "bucket"], -10, 2.5, None),
 (R(58), "old_woman_whisper", ["whisper", "woman", "creepy"], -18, 3, None), (R(61, 2), "growl_low", ["growl", "monster", "beast"], -12, 2, None),
 (R(63), "old_woman_whisper", ["whisper", "creepy"], -16, 6, None), (R(65, 7), "water_bubble_ripple", ["bubbl", "water", "ripple"], -12, 4, None),
 (R(69, 12), "felt_creak", ["tent", "flap", "canvas"], -16, 2, None), (R(70, 6), "horse_snort", ["snort", "horse"], -14, 1.5, None),
 (R(71), "growl_low", ["growl", "monster", "breath"], -12, 2, None), (R(72, 1), "falling_wind", ["fall", "whoosh", "wind"], -10, 2.5, "whoosh"),
 (R(74, 1), "metal_groan", ["metal", "groan", "creak", "iron"], -10, 2.5, None), (R(75), "breath_heavy", ["breath", "sniff", "heavy"], -12, 2, None),
 (R(77, 12), "wood_crack", ["crack", "break", "snap"], -8, 1, "hit"), (R(78), "wings_huge", ["wing", "flap", "bird"], -10, 3, None), (R(78) + 0.4, "eagle_cry", ["eagle", "hawk", "bird", "cry"], -14, 2, None),
 (R(79, 3) + 0.8, "knife_unsheath", ["knife", "blade"], -12, 1, None),
 (R(80), "dawn_birds", ["bird", "dawn", "lark", "morning"], -16, 8, None), (R(81), "felt_creak", ["tent", "flap", "canvas"], -18, 3, None),
 (R(82), "hooves_walk", ["horse", "walk", "hooves"], -14, 4, None), (R(82) + 0.5, "dog_bark_single", ["dog", "bark"], -14, 2.5, None),
 (R(87, 7), "breath_heavy", ["breath", "breathing"], -18, 4, None), (R(88, 5), "door_creak_latch", ["door", "creak", "latch"], -12, 2.5, None),
 (486.3, "cradle_creak", ["creak", "cradle", "wood"], -10, 1.6, None),
 (R(90), "paper_rustle", ["paper", "page"], -16, 1.5, None), (R(93, 3), "eagle_cry", ["eagle", "hawk"], -18, 2, None),
 (R(95), "cradle_creak", ["creak", "cradle", "wood"], -12, 1.5, None), (554.25, "dog_bark_single", ["dog", "bark"], -12, 0.45, None),
]
for t0, cue, words, g, md, fb in SPOT: ev(t0, fb, g, cue=cue, words=words, maxdur=md)
# dead-silence rows ([ТЫНЫШТЫҚ]) and the cut-off at the very end
silence(rows[57]["s"] - 0.6, rows[57]["s"] - 0.05)
silence(554.75, DUR + 0.5)
# ---------------- mix ----------------
vl = np.abs(V); hop = secs(0.01); fr = np.sqrt(np.add.reduceat(vl ** 2, np.arange(0, N, hop)) / hop); lv = np.clip((20 * np.log10(fr + 1e-9) + 45) / 25, 0, 1)
duck = np.repeat(np.convolve(lv, np.ones(30) / 30, mode="same"), hop)[:N]; duck = fitlen(duck, N)
beds = WIND * e_wind[:, None] + STORM * e_storm[:, None] + FIRE * e_fire[:, None] + CAVE * e_cave[:, None] + ROOM * e_room[:, None]
dr = SUB * e_sub[:, None] + KOB * e_kob[:, None]
amb = (beds + dr) * (1 - 0.45 * duck)[:, None] * SIL[:, None]
mix = voice * db(0) + amb + FX * (1 - 0.25 * duck)[:, None]
mix = np.clip(mix, -1.5, 1.5) / 1.5 * 0.9
pre = os.path.join(B, "mix_pre.wav"); write_wav(pre, mix[: secs(DUR)])
# loudness: two-pass loudnorm to -14 LUFS, TP -1.5
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rfind("{"):r.stderr.rfind("}") + 1])
out = os.path.join(B, "mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.82:level=false", "-ar", "48000", out], check=True)
log.append(f"events: {len(events)}; real sfx used: {len(used)}; cues without a file: {sorted(missing)}")
json.dump({"used": sorted(used), "missing": sorted(missing), "events": events}, open(os.path.join(B, "mix_report.json"), "w"), ensure_ascii=False, indent=1)
print("\n".join(log))
