# ӘПКЕМ ЕМЕС — shot plan. Each row of the script gets shots with weights; the row's span (to the next row) is split by weight.
# Every shot carries an action (walk / reach / turn / stand / pour / sing); consecutive shots continue it (match cuts).
import json, os
D = os.path.dirname(__file__); ROWS = {r['n']: r for r in json.load(open(f'{D}/rows_timed.json'))}
END = 578.712
def A(who, x, **k): return dict(who=who, x=x, **k)
def room(fr, move, cast, set=None, **k): return dict(tpl='room', fr=fr, move=move, cast=cast, set=set or {}, **k)
def out(kind, fr, move, cast=(), **k): s = k.pop('set', {}); return dict(tpl='out', fr=fr, move=move, cast=list(cast), set=dict(kind=kind, **s), **k)
def cu(who, **k): return dict(tpl='cu', who=who, **k)
def ins(what, **k): return dict(tpl='ins', what=what, **k)
def petro(sc, **k): return dict(tpl='petro', sc=sc, **k)
def page(sc, **k): return dict(tpl='page', sc=sc, **k)
def card(text, **k): return dict(tpl='card', text=text, **k)
NIGHT = dict(night=1, fire=0.5, cups=0)
STORM = dict(night=1, fire=0.45, knock=0.5, cups=0)
DAY = dict(night=0.2, fire=0.8, cups=5, lamp=0)
Q = 'SPK'  # placeholder: speaker's mouth runs over the whole row

P = {
 1: [(1.0, out('yard', 'EWS', 'creep', set=dict(storm=1.2, lit=0.5), at=[700, 900, 500])), (1.4, ins('knock', hits=[0.15, 0.4, 0.65, 0.85]))],
 2: [(1.2, room('WS', 'push', [A('dauren', 760, pose='lie', poseAt=[0.35, 'sit'], f=1, fear=0.6)], dict(STORM, beds=1, fire=0.25), focus=0)),
     (1.0, cu('dauren', fear=0.4, fearTo=1, turn=-0.35, kx=-1, bgx=400, set=STORM)),
     (0.8, ins('window')), (1.0, room('FS', 'pushHard', [], dict(STORM, knock=1), at=[620, 900, 420]))],
 3: [(1.0, room('FS', 'panL', [A('dauren', 900, walk=[900, 520, 0, 0.8], run=1, f=-1, fear=0.8)], STORM, focus=0)),
     (1.1, ins('hook', knock=0.6, reach=0.75)),
     (1.0, cu('dauren', fear=0.6, fearTo=1, turn=-0.5, kx=-1, bgx=420, set=STORM, move='hold', look=0.6))],
 4: [(1.0, room('MS', 'hold', [A('dauren', 520, f=-1, turnAt=0.35, fear=0.9)], STORM, focus=0)),
     (1.4, room('WS', 'push', [A('aigerim', 1520, pose='sit', f=-1)], dict(STORM, fireOpen=1, fire=0.9), focus=0)),
     (1.0, cu('aigerim', turn=-0.3, kx=1, bgx=1500, set=dict(STORM, fireOpen=1), move='push')),
     (1.0, cu('aigerim', r=330, sy=0.47, turn=-0.25, kx=1, bgx=1500, set=dict(STORM, fireOpen=1), move='hold', no=1))],
 5: [(1.0, cu('aigerim', r=330, sy=0.47, turn=-0.15, kx=1, bgx=1500, set=dict(STORM, fireOpen=1), move='crash', spk=Q))],
 6: [(1.0, out('doorOut', 'MS', 'push', [A('aigerim', 960, f=-1, face=False, wind=1)], set=dict(gap=0.1), focus=0)),
     (0.9, room('MS', 'pull', [A('aigerim', 1520, pose='sit', f=-1)], dict(STORM, fireOpen=1), focus=0)),
     (1.2, room('WS', 'pull', [A('dauren', 900, f=-1, turnAt=0.5, fear=1)], dict(STORM, knock=0.8, fireOpen=1), at=[920, 900, 400]))],
 7: [(1.2, room('MS', 'creep', [A('daurenOld', 900, f=1, face=None)], dict(night=1, fire=0.4, bulb=0.7, cups=0), focus=0)),
     (1.0, cu('daurenOld', turn=0.35, kx=-1, bgx=880, set=dict(night=1, fire=0.4, bulb=0.7), move='push')),
     (1.0, card('ЖЕТІ КҮН БҰРЫН', kind='aul', storm=0.6))],
 8: [(1.1, out('aul', 'EWS', 'crane', set=dict(storm=0.3), at=[960, 900, 400])),
     (1.2, room('WS', 'panR', [A('father', 1300, f=-1), A('mother', 1080, f=1, pose='sit'), A('aje', 1180, pose='sit', f=-1), A('dauren', 700, f=1, walk=[620, 760, 0, 0.6])], dict(DAY, night=1, lamp=1), at=[1050, 900, 420])),
     (1.1, room('MS', 'push', [A('aigerim', 500, walk=[420, 800, 0, 0.7], f=1, armF=[0.1, -0.4])], dict(DAY, night=1, lamp=1), focus=0))],
 9: [(1.0, room('MS', 'panL', [A('father', 1250, f=-1, armF=[-0.9, -0.5]), A('aigerim', 1000, walk=[1000, 340, 0.2, 1], f=-1)], dict(NIGHT, cups=5, lamp=1, win=1.2), focus=0)),
     (1.1, out('yard', 'WS', 'panR', [A('aigerim', 700, walk=[700, 1380, 0, 1], f=1, wind=1)], set=dict(storm=1, barnOpen=0.3), focus=0)),
     (1.0, out('yard', 'EWS', 'creep', [A('aigerim', 1420, walk=[1420, 1520, 0, 0.6], f=1, face=False, wind=1)], set=dict(storm=1.3, barnOpen=1), thing=dict(x=1850, h=420, k=0.25), at=[1100, 900, 500])),
     (1.0, ins('clock', m0=0, m1=10)), (0.9, ins('clock', m0=10, m1=20, move='pull')),
     (1.0, room('MS', 'push', [A('father', 300, f=-1, reach=[0.2, 0.7], reachA=-2.4), A('mother', 880, f=-1, fear=0.5)], dict(NIGHT, cups=5, lamp=1), focus=0)),
     (1.2, room('FS', 'hold', [A('aigerim', 300, walk=[300, 520, 0.35, 1], f=1, face=None, wind=0.6), A('father', 600, f=-1)], dict(NIGHT, cups=5, lamp=1), anim=dict(doorOpen=[0, 0.3, 0, 0.8]), focus=0)),
     (1.0, cu('aigerim', turn=0.15, kx=-1, rim='#cfe0ff', lit=0.55, bgx=420, set=dict(NIGHT, doorOpen=0.6), move='push')),
     (1.1, ins('threshold')),
     (1.2, room('MS', 'panR', [A('aigerim', 220, walk=[220, 560, 0, 0.7], f=1), A('aje', 760, pose='sit', f=-1, armF=[-1.2, -0.6], nod=1)], dict(night=0, fire=0.6, cups=0), focus=0))],
 10: [(1.1, room('WS', 'panR', [A('dauren', 700, walk=[700, 1150, 0, 0.8], f=1), A('aigerim', 1580, f=1)], dict(night=0.3, fire=0.9, cups=0), at=[1300, 900, 420])),
      (1.0, room('MS', 'push', [A('aigerim', 1560, f=1, reach=[0.2, 0.6], reachA=-1.4)], dict(night=0.3, fire=0.9), focus=0)),
      (1.1, ins('fire', cupPour=1)), (1.1, ins('fire', spoon=1, flareAt=2.4)),
      (1.0, cu('aigerim', turn=0.55, kx=1, key='#F39A3E', bgx=1600, set=dict(night=0.3, fireOpen=1), move='push', spk=Q, look=-0.2)),
      (1.4, page('fat'))],
 11: [(1.0, ins('cups', n=5, hand=1)),
      (1.0, room('WS', 'push', [A('aigerim', 1180, walk=[1180, 900, 0.1, 0.8], f=-1, reach=[0.7, 1])], dict(night=0.3, fire=0.8, cups=6, lamp=1), focus=0)),
      (1.2, ins('cups', n=6, sixAt=0.15, bread=1, breadAt=0.6)),
      (0.8, room('MS', 'push', [A('dauren', 640, f=1, fear=0.3)], dict(night=0.3, cups=6, bread=1, lamp=1), focus=0))],
 12: [(1.0, cu('dauren', turn=0.3, kx=-1, bgx=900, set=dict(night=0.3, cups=6, bread=1), spk=Q, two=dict(who='aigerim', sx=0.78, sy=0.48, r=190, turn=-0.4, kx=-1), sx=0.33))],
 13: [(1.0, cu('aigerim', turn=-0.3, kx=-1, bgx=1100, set=dict(night=0.3, cups=6, bread=1), spk=Q, move='push')), (1.0, page('cups'))],
 14: [(1.1, room('WS', 'hold', [A('dauren', 740, pose='lie', poseAt=[0.3, 'sit'], f=1)], dict(NIGHT, beds=1, fire=0.2), focus=0, dark=0.15)),
      (0.9, room('WS', 'push', [], dict(NIGHT, beds=1, fire=0.35), at=[1250, 900, 260], dark=0.1)),
      (1.1, room('WS', 'panR', [A('dauren', 600, walk=[600, 740, 0, 1], f=1)], dict(NIGHT, beds=1, fire=0.3), focus=0)),
      (1.2, room('MS', 'creep', [A('aigerim', 880, f=1, face=False, sway=0.1, armF=[0.9, -0.7], armB=[0.6, -0.6])], dict(NIGHT, fire=0.3, win=1.1), focus=0)),
      (1.0, ins('window', move='pull')),
      (1.2, cu('aigerim', turn=0.75, kx=-1, rim='#cfe0ff', key='#8fb0dc', lit=0.55, bgx=880, set=NIGHT, move='push', spk=Q)),
      (1.3, room('WS', 'pull', [A('aigerim', 880, f=1, face=False, sway=0.12, armF=[0.9, -0.7], armB=[0.6, -0.6]), A('dauren', 420, f=1, fear=0.6)], dict(NIGHT, fire=0.3), at=[700, 900, 420])),
      (1.0, out('yard', 'EWS', 'crane', set=dict(storm=1, lit=0.4), at=[700, 900, 500])),
      (1.1, cu('aigerim', r=330, sy=0.47, turn=0.6, kx=-1, rim='#cfe0ff', key='#8fb0dc', lit=0.5, bgx=880, set=NIGHT, move='hold', spk=Q, blink=1))],
 15: [(1.0, room('MS', 'push', [A('aigerim', 880, f=1, face=False)], dict(NIGHT, fire=0.3), focus=0))],
 16: [(1.0, cu('aigerim', turn=0.85, kx=-1, rim='#cfe0ff', key='#8fb0dc', lit=0.45, bgx=880, set=NIGHT, move='hold', spk=Q))],
 17: [(1.0, cu('dauren', turn=-0.3, kx=1, bgx=600, set=dict(NIGHT, fire=0.15), fear=0.8, tear=1, lit=0.45, move='push', dark=0.2))],
 18: [(1.0, room('MS', 'push', [A('dauren', 900, f=1, armF=[0.6, -0.4]), A('mother', 1150, f=-1, pose='sit')], DAY, at=[1020, 900, 400])),
      (1.0, cu('mother', turn=-0.3, kx=1, bgx=1150, set=DAY, spk=['mother', 200.4, 202.3], move='push')),
      (1.0, cu('father', turn=-0.4, kx=1, bgx=1250, set=DAY, spk=['father', 202.6, 203.7], angry=1, move='crash'))],
 19: [(1.0, cu('dauren', turn=0.3, kx=-1, bgx=900, set=DAY, look=0.5)),
      (1.0, ins('tape')), (1.1, ins('mirror', **{'pass': 1})),
      (1.0, room('MS', 'push', [A('aigerim', 1500, pose='kneel', f=1, reach=[0.3, 0.6], reachA=-1.2)], dict(NIGHT, fire=1, fireOpen=1), focus=0)),
      (1.0, room('WS', 'pull', [A('father', 1300, f=-1, armF=[-1.0, -0.6]), A('mother', 1080, f=1, pose='sit'), A('aje', 1200, pose='sit', f=-1), A('aigerim', 960, pose='sit', f=1), A('dauren', 820, pose='sit', f=1)], dict(DAY, lamp=1), spk=['father', 213.1, 216.0], at=[1080, 900, 400])),
      (1.0, cu('aigerim', turn=-0.35, kx=-1, bgx=1100, set=DAY, move='push'))],
 20: [(1.0, cu('aigerim', r=330, sy=0.47, turn=-0.25, kx=-1, bgx=1100, set=DAY, move='hold', spk=Q))],
 21: [(1.1, room('WS', 'hold', [A('father', 1300, f=-1), A('mother', 1080, f=1, pose='sit'), A('aje', 1200, pose='sit', f=-1), A('aigerim', 960, pose='sit', f=1), A('dauren', 820, pose='sit', f=1)], dict(DAY, lamp=1), at=[1080, 900, 400])),
      (0.8, cu('father', turn=-0.35, kx=1, bgx=1250, set=DAY, fear=0.4, move='push')),
      (1.3, room('FS', 'panL', [A('father', 1300, walk=[1300, 330, 0.15, 0.85], f=-1), A('mother', 1080, f=1, pose='sit')], dict(DAY, lamp=1), anim=dict(doorOpen=[0.8, 0.95, 0, 0.7]), at=[820, 900, 420])),
      (1.0, room('MS', 'push', [A('mother', 1120, f=1, reach=[0.2, 0.5], reachA=-1.0)], dict(DAY, cups=3), focus=0)),
      (1.4, cu('aje', turn=0.35, kx=1, bgx=1180, set=DAY, move='push', two=dict(who='aigerim', sx=0.78, sy=0.5, r=170, turn=-0.3, kx=1, lit=0.6), sx=0.34))],
 22: [(1.1, room('MS', 'push', [A('dauren', 1100, f=1, reach=[0.2, 0.6], reachA=-2.6)], dict(NIGHT, fire=0.3, tape=True), focus=0)),
      (1.1, room('MS', 'creep', [A('dauren', 640, pose='kneel', f=-1, armF=[-1.4, -0.3])], dict(NIGHT, fire=0.3), focus=0, dark=0.1)),
      (1.2, ins('tape', rec=1, gap=1)),
      (1.0, room('MS', 'push', [A('dauren', 1150, pose='sit', f=1)], dict(DAY, tape=False), focus=0)),
      (1.4, ins('tape', play=1, wave=1)),
      (1.0, cu('dauren', turn=0.3, kx=-1, bgx=1200, set=DAY, fear=0.2, fearTo=1, move='push')),
      (1.0, out('doorOut', 'WS', 'creep', [], set=dict(gap=0, storm=1.3), thing=dict(x=1300, h=520, k=0.35), at=[900, 900, 500])),
      (1.0, cu('dauren', r=330, sy=0.47, turn=0.15, kx=-1, bgx=1200, set=DAY, fear=1, tear=1, move='crash'))],
 23: [(1.1, room('MS', 'push', [A('aje', 1180, pose='sit', f=-1), A('dauren', 1000, pose='sit', f=1)], dict(DAY, tape=True), at=[1090, 900, 270])),
      (0.9, cu('aje', turn=-0.3, kx=1, bgx=1150, set=DAY, move='hold')),
      (1.5, room('WS', 'panL', [A('aje', 1180, pose='sit', poseAt=[0.15, 'stand'], walk=[1180, 700, 0.3, 1], f=-1), A('dauren', 1400, walk=[1400, 950, 0.45, 1], f=-1)], dict(NIGHT, fire=0.3), at=[1000, 900, 420]))],
 24: [(1.0, room('WS', 'push', [A('aigerim', 880, f=1, face=False, sway=0.1, armF=[0.9, -0.7]), A('aje', 400, walk=[300, 560, 0, 0.6], f=1), A('dauren', 200, f=1)], dict(NIGHT, fire=0.3), at=[680, 900, 420]))],
 25: [(1.1, cu('aje', turn=0.4, kx=-1, bgx=600, set=NIGHT, spk=Q, move='push')),
      (1.0, room('MS', 'creep', [A('aigerim', 880, f=1, face=False), A('aje', 560, f=1, armF=[0.6, -0.5])], dict(NIGHT, fire=0.3), at=[720, 900, 380], spk=Q)),
      (1.0, cu('aje', r=330, sy=0.47, turn=0.35, kx=-1, bgx=600, set=NIGHT, spk=Q, tear=1, move='hold'))],
 26: [(1.0, cu('aje', turn=0.3, kx=-1, bgx=600, set=NIGHT, fear=0.3, fearTo=0.8, spk=['aje', 305.3, 305.8], move='crash'))],
 28: [(0.9, room('MS', 'hold', [A('aigerim', 880, f=1, face=False)], dict(NIGHT, fire=0.3), focus=0)),
      (1.1, cu('aigerim', turn=-0.2, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, move='pull')),
      (1.0, cu('aigerim', r=330, sy=0.47, turn=-0.12, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, move='push'))],
 29: [(1.0, cu('aigerim', turn=-0.2, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, spk=Q, move='push', two=dict(who='aje', sx=0.24, sy=0.5, r=180, turn=0.35, kx=-1, fear=0.6), sx=0.66))],
 30: [(1.0, cu('aje', turn=0.3, kx=-1, bgx=600, set=NIGHT, tear=1, move='push')),
      (1.1, out('dawn', 'WS', 'panR', [A('ulzhan', 700, walk=[700, 1100, 0, 1], f=1), A('kulpashGirl', 620, walk=[620, 1010, 0, 1], f=1)], set=dict(storm=0), at=[900, 900, 420]))],
 31: [(1.1, room('MS', 'creep', [A('dauren', 900, pose='sit', f=1), A('aje', 1150, pose='sit', f=-1)], dict(NIGHT, fire=0.5), at=[1020, 900, 270], spk=['aje', 331, 365])),
      (1.4, petro('ulzhan')),
      (1.0, out('aul', 'WS', 'push', [A('ulzhan', 900, walk=[900, 1300, 0, 1], f=1, wind=1)], set=dict(storm=1.3), focus=0)),
      (1.3, petro('voice')),
      (1.0, ins('knock', hits=[0.2, 0.5, 0.8])),
      (1.3, petro('thing')),
      (1.1, page('thing')),
      (1.2, ins('stone'))],
 32: [(1.0, cu('aigerim', turn=-0.25, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, spk=Q, move='push')),
      (1.1, out('yard', 'WS', 'push', [A('aigerim', 1250, f=1, fear=0.8), A('ulzhan', 1700, walk=[1700, 1380, 0, 0.7], f=-1, armF=[-1.0, -0.4])], set=dict(storm=1, barnOpen=1), at=[1450, 900, 420])),
      (1.0, out('qystau', 'WS', 'panR', [A('ulzhan', 800, walk=[800, 1000, 0, 1], f=1, wind=1), A('aigerim', 700, walk=[700, 900, 0, 1], f=1, wind=1)], set=dict(storm=1), at=[900, 900, 420])),
      (1.0, cu('aigerim', r=330, sy=0.47, turn=-0.15, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, spk=Q, move='hold'))],
 33: [(1.0, cu('aje', turn=0.35, kx=-1, bgx=600, set=NIGHT, spk=Q, fear=0.8, move='push'))],
 34: [(1.0, cu('aigerim', turn=-0.38, pan=-14, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, spk=Q, move='push')),
      (0.9, out('cellar', 'WS', 'creep', [A('aigerim', 1180, pose='lie', f=1, face=False)], at=[1000, 900, 330])),
      (1.0, cu('aigerim', r=330, sy=0.47, turn=-0.15, kx=-1, eye='old', rim='#9fd6e6', lit=0.6, bgx=880, set=NIGHT, spk=Q, move='crash'))],
 35: [(1.0, card('ЖЕТІНШІ ТҮН', kind='yard', storm=1.5)), (1.0, out('yard', 'EWS', 'push', set=dict(storm=1.6, lit=0.6), at=[700, 900, 500], shake=0.3)), (0.9, ins('knock', hits=[0.15, 0.4, 0.65, 0.9], hard=1.5))],
 36: [(1.0, out('doorOut', 'MS', 'push', [A('aigerim', 960, f=-1, face=False, wind=1, armF=[-1.6, -0.3])], set=dict(gap=0.1, storm=1.4), focus=0)),
      (1.0, room('WS', 'hold', [A('father', 1100, f=-1, fear=0.6), A('mother', 950, f=-1, fear=0.9), A('aje', 1250, f=-1), A('dauren', 760, f=-1, fear=1), A('aigerim', 1520, pose='sit', f=-1, eye='old')], dict(STORM, knock=1, fireOpen=1), at=[1000, 900, 420]))],
 37: [(0.9, cu('mother', turn=-0.3, kx=1, bgx=900, set=STORM, fear=1, tear=1, spk=['mother', 406.9, 408.6], move='crash')),
      (1.0, room('FS', 'panL', [A('father', 1100, walk=[1100, 560, 0, 0.8], run=1, f=-1), A('mother', 950, f=-1, fear=1)], dict(STORM, knock=1), at=[800, 900, 420])),
      (1.0, cu('mother', r=300, sy=0.46, turn=-0.25, kx=1, bgx=900, set=STORM, fear=1, tear=1, move='push'))],
 38: [(1.0, room('MS', 'hold', [A('father', 640, f=-1), A('aje', 800, walk=[800, 520, 0, 0.6], f=-1, armF=[0.9, -0.5])], dict(STORM, knock=1), at=[580, 900, 420]))],
 39: [(1.1, cu('aje', turn=0.35, kx=-1, bgx=520, set=STORM, spk=Q, move='push', two=dict(who='father', sx=0.76, sy=0.48, r=200, turn=-0.35, kx=-1, fear=0.5), sx=0.34)),
      (1.0, petro('house')),
      (1.0, cu('aje', r=330, sy=0.47, turn=0.3, kx=-1, bgx=520, set=STORM, spk=Q, move='hold'))],
 40: [(0.9, ins('knock', hits=[0.1, 0.25, 0.4, 0.55, 0.7, 0.85], hard=2)),
      (1.0, cu('mother', turn=0.4, kx=-1, bgx=500, set=STORM, fear=1, look=0.8, move='push')),
      (0.9, cu('father', turn=0.4, kx=-1, bgx=500, set=STORM, fear=0.8, look=0.8, move='push')),
      (1.1, ins('window', eyes=1)),
      (1.0, room('WS', 'hold', [A('dauren', 760, f=-1, fear=1)], dict(STORM, knock=1.4), at=[560, 900, 420], shake=0.6)),
      (1.3, cu('dauren', r=330, sy=0.47, turn=-0.2, kx=1, bgx=500, set=STORM, fear=1, tear=1, move='crash', red=4.8))],
 41: [(1.0, ins('hook', knock=1, reach=0.8)),
      (1.1, room('MS', 'push', [A('aigerim', 1520, pose='sit', poseAt=[0.3, 'stand'], f=-1, eye='old')], dict(STORM, knock=1, fireOpen=1), focus=0))],
 42: [(1.0, cu('aigerim', turn=-0.2, kx=1, eye='old', rim='#9fd6e6', lit=0.7, bgx=1400, set=STORM, spk=Q, move='push', two=dict(who='dauren', sx=0.25, sy=0.52, r=170, turn=0.4, kx=1, fear=1, tear=1), sx=0.66))],
 43: [(1.0, room('MS', 'hold', [A('aigerim', 900, f=-1, turnAt=0.4, eye='old'), A('aje', 1150, f=-1)], dict(STORM, knock=0.6), at=[1020, 900, 420]))],
 44: [(1.0, cu('aigerim', turn=0.3, kx=-1, eye='old', rim='#9fd6e6', lit=0.7, bgx=1000, set=STORM, spk=Q, move='push', two=dict(who='aje', sx=0.76, sy=0.5, r=190, turn=-0.35, kx=-1, tear=1), sx=0.34))],
 45: [(0.9, ins('hook', open=1, reach=0.9, snow=1)),
      (1.2, room('FS', 'push', [A('aigerim', 700, walk=[700, 330, 0.25, 1], f=-1, eye='old')], dict(STORM, knock=0), anim=dict(doorOpen=[0, 0.35, 0, 0.9]), at=[480, 900, 420])),
      (1.2, out('doorOut', 'WS', 'pull', [A('aigerim', 900, walk=[900, 1500, 0.1, 1], f=1, face=False, wind=1)], set=dict(gap=0.8, storm=1.3), thing=dict(x=1750, h=560, k=0.45), at=[1100, 900, 450])),
      (1.0, room('WS', 'hold', [A('father', 760, f=-1), A('mother', 950, f=-1, tear=1), A('aje', 620, f=-1, tear=1), A('dauren', 1100, f=-1, tear=1)], dict(STORM, knock=0), anim=dict(doorOpen=[0, 0.35, 0.9, 0]), at=[700, 900, 420])),
      (1.4, out('yard', 'EWS', 'crane', [A('aigerim', 1300, walk=[1300, 1900, 0, 1], f=1, face=False, wind=1, s=0.5)], set=dict(storm=1.2, lit=0.8), at=[1200, 900, 500])),
      (1.2, cu('aje', turn=0.4, kx=-1, bgx=500, set=STORM, tear=1, move='push', blink=1)),
      (1.1, cu('dauren', turn=-0.3, kx=1, bgx=500, set=STORM, tear=1, fear=0.5, move='push', look=-0.6)),
      (1.4, out('yard', 'EWS', 'pull', set=dict(storm=0.6, lit=0.7), at=[1100, 900, 500], fadeOutDark=1))],
 46: [(1.0, room('WS', 'hold', [A('father', 760, f=-1), A('mother', 950, f=-1), A('aje', 620, f=-1), A('dauren', 1100, f=-1)], dict(NIGHT, fire=0.3), at=[700, 900, 420], dark=0.2))],
 47: [(1.0, out('yard', 'WS', 'crane', set=dict(storm=0, lit=0.3), at=[800, 900, 450])),
      (1.0, ins('track')),
      (1.0, out('yard', 'WS', 'panR', [A('father', 600, walk=[600, 1500, 0, 1], run=1, f=1)], focus=0)),
      (1.0, out('qystau', 'WS', 'push', [A('father', 500, walk=[500, 900, 0, 0.8], f=1)], at=[880, 900, 420])),
      (1.1, out('cellar', 'WS', 'push', [A('aigerim', 1250, pose='lie', f=1, face=False), A('father', 700, walk=[640, 800, 0, 0.5], f=1, poseAt=[0.6, 'kneel'])], at=[980, 900, 380])),
      (1.3, cu('aigerim', turn=0.25, kx=-1, key='#F6D9B0', rim='#F6D9B0', lit=0.8, out=dict(kind='cellar'), spk=['aigerim', 507, 510], move='push')),
      (0.9, cu('father', turn=-0.3, kx=1, key='#F6D9B0', rim='#F6D9B0', out=dict(kind='cellar'), tear=1, move='push')),
      (0.9, cu('aigerim', r=300, sy=0.46, turn=0.2, kx=-1, key='#F6D9B0', rim='#F6D9B0', lit=0.8, out=dict(kind='cellar'), look=0.4, move='hold')),
      (1.4, out('cellar', 'WS', 'creep', [A('aigerim', 1250, pose='lie', f=1, face=False), A('ulzhan', 820, pose='kneel', f=1, reach=[0.2, 0.7], reachA=-1.0)], at=[920, 900, 360], dark=0.15)),
      (1.2, cu('ulzhan', turn=0.3, kx=-1, rim='#9fd6e6', out=dict(kind='cellar'), spk=['ulzhan', 519, 523.5], move='push'))],
 48: [(1.1, ins('track', kind='qystau', toX=1500)), (1.1, out('grave', 'EWS', 'push', set=dict(stoneX=1180), at=[1100, 900, 450])), (1.2, ins('stone', tracks=1))],
 49: [(1.1, room('MS', 'push', [A('daurenOld', 1540, f=1, reach=[0.25, 0.6], reachA=-1.3), A('daughter', 1300, f=1)], dict(NIGHT, fire=0.9, fireOpen=1, bulb=0.7), at=[1420, 900, 420])),
      (0.9, ins('fire', spoon=1, flareAt=2.2)),
      (1.0, ins('cups', n=6, sixAt=0.1, bread=1, breadAt=0.45, hand=1)),
      (1.1, page('ritual'))],
 50: [(1.0, ins('cup', dawn=1)), (1.0, ins('cup', dawn=1, lifted=1))],
 51: [(1.0, ins('cup', dawn=1, lifted=1, empty=1, move='hold', dark=0.1))],
 52: [(1.0, cu('daughter', turn=0.3, kx=-1, bgx=880, set=dict(NIGHT, bulb=0.7), move='push'))],
 53: [(1.0, out('yard', 'EWS', 'creep', set=dict(storm=1, lit=0.8), thing=dict(x=1900, h=460, k=0.4), at=[900, 900, 500])),
      (1.0, ins('window', eyes=0.7, move='pull')), (1.6, card('ҮРЕЙ'))],
}
TITLE_AT = (48.4, 52.0)

shots, n = [], 0
rows = sorted(ROWS)
for i, rn in enumerate(rows):
    s = 0.0 if rn == 1 else ROWS[rn]['s']
    e = ROWS[rows[i + 1]]['s'] if i + 1 < len(rows) else END
    if rn == 6: e = TITLE_AT[0]
    if rn in (26, 27): continue
    if rn == 25: e = 303.3
    spec = P.get(rn)
    if rn == 26 or spec is None: continue
    tot = sum(w for w, _ in spec); t0 = s
    for j, (w, p) in enumerate(spec):
        t1 = e if j == len(spec) - 1 else round(t0 + (e - s) * w / tot, 2)
        p = dict(p)
        if p.get('spk') == Q:
            who = p.get('who') or next((a['who'] for a in p.get('cast', [])), 'aigerim')
            p['spk'] = [who, ROWS[rn]['s'], ROWS[rn]['e']]
        n += 1; shots.append(dict(id=f's{n:03d}', row=rn, start=round(t0, 2), end=round(t1, 2), params=p)); t0 = t1
    if rn == 6:
        n += 1; shots.append(dict(id=f's{n:03d}', row='title', start=TITLE_AT[0], end=TITLE_AT[1], params=dict(tpl='title', hitAt=0.7)))
# rows 26+27 are one shot (303.3–306.3)
for sh in shots:
    if sh['row'] == 28 and sh['start'] == ROWS[28]['s']: pass
idx = next(i for i, sh in enumerate(shots) if sh['row'] == 28)
shots.insert(idx, dict(id='s26x', row=26, start=303.3, end=ROWS[28]['s'], params=dict(P[26][0][1])))
shots.sort(key=lambda x: x['start'])
for i, sh in enumerate(shots): sh['id'] = f's{i + 1:03d}'
# continuity check: no gaps or overlaps, no shot under 1.4 s
for a, b in zip(shots, shots[1:]):
    assert abs(a['end'] - b['start']) < 0.02, (a['id'], a['end'], b['start'])
short = [(s['id'], round(s['end'] - s['start'], 2)) for s in shots if s['end'] - s['start'] < 1.4]
json.dump(dict(duration=END, shots=shots), open(f'{D}/shots.json', 'w'), ensure_ascii=False, indent=0)
with open(f'{D}/shotlist.md', 'w') as f:
    f.write('# ӘПКЕМ ЕМЕС — shot list\n\n| # | row | start | dur | tpl | what |\n|---|---|---|---|---|---|\n')
    for s in shots:
        p = s['params']; what = p.get('what') or p.get('sc') or p.get('who') or p.get('text') or ','.join(a['who'] for a in p.get('cast', [])) or p.get('set', {}).get('kind', '')
        f.write(f"| {s['id']} | {s['row']} | {s['start']:.2f} | {s['end'] - s['start']:.2f} | {p['tpl']} {p.get('fr', '')} {p.get('move', '')} | {what} |\n")
reg = {}
for s in shots:
    p = s['params']; key = json.dumps({k: v for k, v in p.items() if k not in ('spk',)}, sort_keys=True, ensure_ascii=False)
    reg.setdefault(key, []).append(s['id'])
dups = [v for v in reg.values() if len(v) > 1]
json.dump(dict(count=len(shots), duplicates=dups, short=short), open(f'{D}/registry.json', 'w'), ensure_ascii=False, indent=1)
durs = [s['end'] - s['start'] for s in shots]
print(len(shots), 'shots; avg', round(sum(durs) / len(durs), 2), 'min', round(min(durs), 2), 'max', round(max(durs), 2), 'short', short, 'dups', dups)
