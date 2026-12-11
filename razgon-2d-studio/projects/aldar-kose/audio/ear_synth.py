"""Ear check of the synthesized sounds (build/synth/*.wav) -> appended to audio/ear_report.md"""
import os, json
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from earshot.match import match
D = os.path.join(os.path.dirname(__file__), '..', 'build', 'synth')
Q = {'blizzard': 'a strong wind storm howling', 'night_wind': 'wind blowing', 'kese_clink': 'glasses clinking', 'fabric_tear': 'fabric tearing', 'ice_crackle': 'ice cracking',
     'cloth_rustle': 'clothes rustling', 'snow_crunch': 'a footstep in snow', 'feast_walla': 'a crowd of people talking', 'crowd_laughter': 'people laughing',
     'wet_hiss': 'a hissing sound', 'heartbeat': 'a heartbeat', 'hit': 'a punchy impact hit', 'whoosh': 'a whoosh', 'swish': 'a fast swish'}
rep = ['', '## Synthesized sounds', '', '| Sound | Query | Match | Sounds most like |', '|---|---|---|---|']
for k, q in Q.items():
    r = match(os.path.join(D, k + '.wav'), q, alts=['music with a melody', 'electronic beeps', 'silence'])
    tags = ', '.join(f"{c['term']} ({c['z']:+.1f})" for c in r['closest_vocab'][:3])
    rep.append(f"| {k} | {q} | z {r['z']:+.1f} {r['verdict']} | {tags} |"); print(k, round(r['z'], 1), r['verdict'], tags, flush=True)
open(os.path.join(os.path.dirname(__file__), 'ear_report.md'), 'a').write('\n'.join(rep) + '\n')
