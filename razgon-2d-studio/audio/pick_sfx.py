"""audio/pick_sfx.py — choose the better of the candidate SFX files per cue without listening.
Per file: duration, active (non-silent) span, loudness, spectral centroid, flatness, and a 'melody' score
(stable tonal peaks that change pitch over time = music; we want none). Writes <sfxdir>/pick.json:
  {cue: {"file": ..., "start": s, "end": s, "score": .., "why": ..}}  plus a report of rejected cues.
"""
import json, os, subprocess, sys
import numpy as np

D = sys.argv[1]
man = json.load(open(os.path.join(D, "manifest.json"), encoding="utf-8")); man = man.get("files", man) if isinstance(man, dict) else man
SR = 22050
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
# expected character per cue: (low|mid|high|any centroid band, tonal_ok)
LOW = {"heartbeat_slow", "sub_drone", "rumble_earth", "impact_boom", "kobyz_drone", "cave_drone", "metal_groan", "growl_low", "hooves_gallop", "hooves_walk"}
TONAL_OK = {"kobyz_drone", "sub_drone", "riser_dark", "jumpscare_stinger", "metal_groan", "eagle_cry", "wolf_howl", "horse_neigh_close", "sheep_bleat", "dog_bark_single", "dogs_whine", "children_laugh", "child_cry_short", "woman_gasp", "old_woman_whisper", "dawn_birds", "crow_caw", "cradle_creak", "door_creak_latch", "rope_creak_snap", "lantern_squeak", "knife_unsheath"}
def analyse(p):
    x = load(p)
    if len(x) < SR * 0.1: return None
    n = 2048; hop = 1024; fr = [x[i:i + n] for i in range(0, len(x) - n, hop)]
    if not fr: return None
    F = np.abs(np.fft.rfft(np.array(fr) * np.hanning(n), axis=1)) + 1e-9; f = np.fft.rfftfreq(n, 1 / SR)
    rms = np.sqrt((np.array(fr) ** 2).mean(1)); db = 20 * np.log10(rms + 1e-9); peak = db.max()
    act = np.where(db > peak - 30)[0]; a0, a1 = act[0] * hop / SR, (act[-1] * hop + n) / SR
    w = F[act]; cen = float((w * f).sum(1).mean() / w.sum(1).mean()); flat = float(np.exp(np.log(w).mean(1)).mean() / w.mean(1).mean())
    # melody: per active frame dominant peak between 150-2000 Hz, tonal if peak/median > 12; melody = many distinct pitch classes among tonal frames
    band = (f > 120) & (f < 2000); fb = f[band]; wb = w[:, band]; pk = wb.argmax(1); ratio = wb.max(1) / np.median(wb, 1)
    semi = np.round(12 * np.log2(fb[pk] / 440)).astype(int); strong = ratio > 30
    runs, cur, ln = [], None, 0          # sustained notes: >= 5 consecutive frames (~0.23 s) on the same semitone
    for k in range(len(semi)):
        v = semi[k] if strong[k] else None
        if v is not None and cur is not None and abs(v - cur) <= 1: ln += 1
        else:
            if cur is not None and ln >= 5: runs.append(cur)
            cur, ln = v, 1
    if cur is not None and ln >= 5: runs.append(cur)
    changes = sum(1 for i in range(1, len(runs)) if runs[i] != runs[i - 1])
    tonal_frac = float(strong.mean()); melody = len(set(r % 12 for r in runs)) if changes >= 4 else 0
    return dict(dur=len(x) / SR, start=round(max(0, a0 - 0.05), 2), end=round(a1 + 0.1, 2), peak=round(float(peak), 1), cen=round(cen), flat=round(flat, 3), tonal=round(tonal_frac, 2), melody=melody)
by = {}
items = man.items() if isinstance(man, dict) else [(m.get("file"), m) for m in man]
for fname, meta in items:
    cue = meta.get("cue") if isinstance(meta, dict) else None
    if not cue: cue = os.path.basename(fname).split("__")[0]
    by.setdefault(cue, []).append(fname)
pick, rejected = {}, {}
for cue, files in sorted(by.items()):
    best, bs, notes = None, -1e9, []
    for fn in files:
        p = os.path.join(D, fn)
        if not os.path.exists(p): notes.append(f"{fn}: missing"); continue
        a = analyse(p)
        if not a: notes.append(f"{fn}: unreadable/empty"); continue
        s = 0.0; why = []
        if a["peak"] < -45: s -= 50; why.append("near-silent")
        if a["melody"] >= 5 and cue not in TONAL_OK: s -= 40; why.append(f"melodic({a['melody']} pitch classes)")
        if a["melody"] >= 7: s -= 25; why.append("music-like")
        if cue in LOW: s += 10 if a["cen"] < 1200 else -10
        span = a["end"] - a["start"]; s += min(span, 8) * 0.5
        if "voice" in fn.lower() or "music" in fn.lower() or "song" in fn.lower(): s -= 30; why.append("name says music/voice")
        notes.append(f"{fn}: score {s:.1f} {a} {' '.join(why)}")
        if s > bs: best, bs, ba = fn, s, a
    if best and bs > -30: pick[cue] = {"file": best, "start": ba["start"], "end": ba["end"], "score": round(bs, 1), "notes": notes}
    else: rejected[cue] = notes
json.dump({"pick": pick, "rejected": rejected}, open(os.path.join(D, "pick.json"), "w"), ensure_ascii=False, indent=1)
print(f"picked {len(pick)} cues, rejected {len(rejected)}: {sorted(rejected)}")
