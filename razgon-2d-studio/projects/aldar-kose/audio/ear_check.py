"""Listen to every library candidate with earshot: CLAP match against the cue's description (vs. distractors) +
describe top tags. Writes audio/ear_picks.json (the better candidate per cue) and audio/ear_report.md."""
import json, os, sys, re
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from earshot.match import match
from earshot.api import describe
LIB = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', 'sfx_library'))
pick = json.load(open(os.path.join(LIB, 'pick.json')))['pick']
Q = {'wind_steppe_night': 'cold wind blowing over an open plain at night', 'fire_crackle': 'a wood fire crackling', 'dawn_birds': 'birds chirping in the morning',
     'hooves_walk': 'a horse walking, hooves', 'hooves_gallop': 'a horse trotting or galloping, hooves', 'footsteps_snow': 'footsteps crunching in snow',
     'horse_neigh_close': 'a horse neighing', 'horse_snort': 'a horse snorting', 'dog_bark_single': 'a dog barking', 'dogs_whine': 'a dog whining',
     'wood_crack': 'wood cracking', 'lantern_squeak': 'a squeaking metal handle swinging', 'felt_creak': 'a tent flap creaking in the wind',
     'child_cry_short': 'a baby crying', 'cradle_creak': 'a wooden cradle creaking', 'rope_creak_snap': 'leather or rope creaking under tension',
     'old_woman_whisper': 'a creepy whisper', 'bone_click_crack': 'a bone cracking', 'riser_dark': 'a dark rising tension sound effect',
     'impact_boom': 'a deep cinematic boom impact', 'jumpscare_stinger': 'a horror jump scare stinger', 'growl_low': 'a low monster growl',
     'falling_wind': 'a whoosh of wind', 'paper_rustle': 'paper rustling', 'crow_caw': 'a crow cawing', 'breath_heavy': 'heavy breathing'}
ALTS = ['music with a melody', 'people talking', 'electronic beeps']
cands = {}
for f in os.listdir(LIB):
    m = re.match(r'(.+)__\d+\.mp3$', f)
    if m and m.group(1) in Q: cands.setdefault(m.group(1), []).append(f)
out, rep = {}, ['# Earshot check of every library sound used', '', '| Cue | File | Match vs description | Top tags | Chosen |', '|---|---|---|---|---|']
for cue, files in sorted(cands.items()):
    best = None
    for f in sorted(files):
        p = os.path.join(LIB, f); pk = pick.get(cue, {}); a = pk.get('start', 0) if pk.get('file') == f else 0
        try:
            r = match(p, Q[cue], alts=ALTS, start=a, end=a + 10); z = r['z']; verdict = r['verdict']; pv = r['p_vs_alts']
            tags = ', '.join(f"{c['term']} ({c['z']:+.1f})" for c in r['closest_vocab'][:3])
        except Exception as e: z, verdict, pv, tags = -9, 'error', 0, str(e)[:60]
        rec = (z, f, a); best = rec if best is None or rec[0] > best[0] else best
        rep.append(f'| {cue} | {f} | z {z:+.1f} {verdict}, p vs distractors {pv:.2f} | {tags} | |'); print(cue, f, z, verdict, tags, flush=True)
    z, f, a = best; pk = pick.get(cue, {})
    out[cue] = dict(file=f, start=pk['start'] if pk.get('file') == f else 0, end=pk['end'] if pk.get('file') == f else min(10.0, a + 10), ear=z)
    rep.append(f'| {cue} | **{f}** | | | chosen |')
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'ear_picks.json'), 'w'), indent=1)
open(os.path.join(os.path.dirname(__file__), 'ear_report.md'), 'w').write('\n'.join(rep) + '\n')
