"""Ear check of the sounds made by `earshot make` (audio/made/*.wav) -> appended to audio/ear_report.md"""
import os
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from earshot.match import match
D = os.path.join(os.path.dirname(__file__), 'made')
Q = {'snow_step': 'a footstep in snow', 'kese_clink': 'glasses clinking', 'cloth_rustle': 'clothes rustling', 'cloth_tear': 'fabric tearing', 'ice_crack': 'ice cracking',
     'crowd_laugh': 'people laughing', 'whoosh': 'a whoosh', 'swish': 'a fast swish', 'heart': 'a heartbeat', 'teeth': 'teeth chattering', 'gasp': 'a gasp', 'leather': 'leather creaking', 'wind': 'a strong wind storm howling'}
rep = ['', '## Sounds made with `earshot make` (used in the mix)', '', '| Sound | Query | Match | Sounds most like |', '|---|---|---|---|']
for k, q in Q.items():
    r = match(os.path.join(D, k + '.wav'), q, alts=['music with a melody', 'electronic beeps', 'people talking'])
    tags = ', '.join(f"{c['term']} ({c['z']:+.1f})" for c in r['closest_vocab'][:3])
    rep.append(f"| {k} | {q} | z {r['z']:+.1f} {r['verdict']} | {tags} |"); print(k, round(r['z'], 1), r['verdict'], tags[:70], flush=True)
open(os.path.join(os.path.dirname(__file__), 'ear_report.md'), 'a').write('\n'.join(rep) + '\n')
