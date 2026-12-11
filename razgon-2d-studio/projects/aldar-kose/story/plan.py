"""АЛДАР КӨСЕ shot planner.
Per script row: an ordered list of shot IDEAS (template + staging). The row's time span is cut into shots by the
pacing rule (hook 0.5–1 s, climax 0.5–1 s, night 1.5–2 s, otherwise 1–2.5 s), with every cut snapped to a word
boundary. When a row needs more shots than it has ideas, an idea is re-staged with a new framing/angle (never
repeated). Writes story/shots.json + story/shotlist.md; FAILS if two shots share subject+framing+set.
Usage: python3 story/plan.py"""
import json, re, sys, collections
T = json.load(open('story/timing.json')); WD = json.load(open('timeline/words.json'))
ROWS = {r['n']: r for r in T['rows']}; PAUSES = T['pauses']; DUR = 628.441

# ---------------- idea constructors ----------------
TIGHT = {'MCU': 'MS', 'CU': 'MS', 'ECU': 'MS'}
def S(set_, act, fr='WS', move='push', sv=None, **k):  # figure scenes stop at MS: close-ups use the face template (QC: zoomed figure heads read as blobs)
    k.pop('foc', None); return dict(tpl='scene', set=set_, sv=sv, act=act, fr=TIGHT.get(fr, fr), move=move, **k)
def F(who, fr='CU', set_='bliz', **k): return dict(tpl='face', who=who, fr=fr, set=set_, **k)
def HO(v, **k): return dict(tpl='holes', v=v, **k)
def HA(v, **k): return dict(tpl='hands', v=v, **k)
def SC(v, **k): return dict(tpl='scare', v=v, **k)
def FD(v, **k): return dict(tpl='feastDetail', v=v, **k)
def TR(v, **k): return dict(tpl='tracks', v=v, **k)
def CR(**k): return dict(tpl='cradle', **k)
def CARD(lines, **k): return dict(tpl='card', lines=lines, **k)

B = 'bliz'
# speakers of dialogue rows (lip sync goes to that character)
SPK = {9: 'sary', 11: 'wife', 13: 'aje', 14: 'sary', 25: 'sary', 32: 'aldar', 34: 'sary', 35: 'aldar', 37: 'sary', 38: 'aldar', 43: 'aldar', 44: 'sary',
       45: 'aldar', 48: 'aldar', 50: 'sary', 52: 'sary', 53: 'aldar', 54: 'sary', 55: 'aldar', 56: 'sary', 64: 'aldar', 85: 'boy', 86: 'wife', 90: 'aje', 92: 'aje', 99: 'aldar'}

# ---------------- the shot ideas, row by row ----------------
I = {
 # ===== 1. HOOK =====
 1: [S('thaw', 'sitter', 'EWS', 'creep', foc='body', snowCover=0.3, mode='petro'), S('thaw', 'sitter', 'WS', 'push', ang='high', snowCover=0.3, dx=-200),
     HO('frost', n=5, seed=3, move='panL'), S('thaw', 'sitter', 'FS', 'orbitL', snowCover=0.3, f=-1)],
 2: [S(B, 'sitter', 'MWS', 'push', sv='whiteout', ang='low', snowCover=0.5), HO('wind', n=4, seed=11, size=0.9), S(B, 'sitter', 'FS', 'crane', sv='kurgan', foc='body', yaw=-0.6),
     HO('sky', n=3, seed=12, size=1.2, move='push'), S(B, 'sitter', 'MS', 'creep', sv='tree', foc='head', yaw=0.9)],
 3: [F('aldar', 'ECU', sv='whiteout', yaw=0.9, lit=0.35, smile=1, frost=1, snowFace=1, noBlink=True, dark=0.15), F('aldar', 'CU', sv='kurgan', yaw0=1, yaw1=0.7, lit=0.25, smile=1, frost=1, snowFace=1),
     HO('frostface', n=1, size=2.2, seed=14), F('aldar', 'MCU', sv='skulls', yaw=0.8, lit=0.2, smile=1, frost=1, snowFace=1, coat='rags', flicker=1)],
 4: [HO('frost', n=9, seed=21, move='panR'), HO('eye', n=3, seed=22, size=1.1, red=0.5, redAt=0.25), HO('wind', n=12, seed=23, size=0.6, move='pull'),
     dict(tpl='feastDetail', v='furPole', move='push'), HO('fingers', n=4, seed=24), S('void', 'aldarStop', 'FS', 'pushHard', sv='white', foc='body', eyes=1),
     S(B, 'emptyRoad', 'EWS', 'panL', sv='lake'), HO('face', n=4, seed=25, whisper=1), HO('sky', n=6, seed=26, size=0.7, move='tiltD'), S(B, 'sitter', 'CU', 'push', sv='moon', foc='head', yaw=0.2, lit=0.05)],
 5: [S(B, 'aldarFar', 'EWS', 'creep', sv='dark', storm=1.3), S(B, 'aldarWalk', 'FS', 'panR', sv='moon', sing=1, lit=0.05), F('aldar', 'ECU', sv='dark', yaw=0.2, lit=0.2, smile=1, sing=1, flicker=1),
     HO('mix', n=6, seed=31, stagger=0.08), SC('eyes', n=30, red=0), CARD([['ТОҚТАМА', '#FF3D2A', 150]], tmode='slam', c0='#2a3248', c1='#05070c', glitch=0.6), SC('claws', red=0.9)],
 6: [S(B, 'aldarWalk', 'WS', 'panL', sv='skulls', f=-1, sing=1), HO('wind', n=7, seed=41, size=0.7, move='panL'), S(B, 'aldarWalk', 'MS', 'handheld', sv='tree', foc='head', sing=1, yaw=0.5),
     F('aldar', 'CU', sv='skulls', yaw0=-0.6, yaw1=0, lit=0.4, smile=1, sing=1, eyes='red', red=0.6, redAt=0.6), SC('demon', hitAt=0.05), S(B, 'aldarEmerge', 'MWS', 'pushHard', sv='whiteout')],
 7: [S('void', 'aldarArms', 'FS', 'pull', sv='red', eyes=1, mode='engr'), S('feast', 'crowdLaugh', 'WS', 'push', so={'laugh': 1}, mode='engr'),
     FD('laughFaces', move='pull', mode='engr'), HO('eye', n=1, size=2.6, seed=71, move='pushHard'), SC('coatOpen', hitAt=0.15), HO('face', n=3, seed=72, whisper=1, lunge=0.3, scream=1)],
 # ===== 2. NIGHT FALLS =====
 8: [S('feast', 'crowdLaugh', 'EWS', 'crane', so={'laugh': 1}), FD('furPole', move='tiltD'), S('feast', 'feastFur', 'WS', 'panR', laugh=1), FD('kese')],
 9: [S('feast', 'feastFur', 'MS', 'push', foc='head'), F('sary', 'CU', 'feast', yaw=0.4, lit=0.9, smile=0.6, flush=1, key='#FFB060'), FD('furPole', move='panL'), S('feast', 'feastFur', 'MWS', 'orbitR', ang='low', foc='hand')],
 10: [FD('laughFaces'), FD('eyesGlint', move='panR'), FD('ajeCorner', move='push'), F('aje', 'CU', 'feast', yaw=-0.4, lit=0.6, key='#FFB060', look=[-0.6, 0], mode='engr')],
 11: [S('home', 'wifeDoor', 'FS', 'push', so={'night': 0, 'fire': 0.4, 'door': True, 'doorX': 0.3}, mode='engr'), F('wife', 'CU', 'home', yaw=0.4, lit=0.6, key='#e8dcc0', fear=0.4, mode='engr'),
      S(B, 'emptyRoad', 'EWS', 'tiltD', sv='dark', storm=1.4, mode='engr'), F('wife', 'MCU', 'home', yaw0=0.6, yaw1=0, lit=0.55, key='#e8dcc0', mode='engr')],
 12: [S('feast', 'feastFur', 'MWS', 'pull', stand=1, laugh=1, dx=100), FD('kese', move='crash'), S('feast', 'feastFur', 'FS', 'panL', stand=1, laugh=1, f=-1)],
 13: [S('feast', 'ajeGrab', 'MWS', 'push', foc='hand'), HA('grabSleeve', set='feast', key='#FFB060'), F('aje', 'ECU', 'feast', yaw=0.3, lit=0.7, key='#FFB060'), S('feast', 'ajeGrab', 'MS', 'creep', foc='head'),
      F('aje', 'CU', 'feast', yaw0=0.5, yaw1=0.1, lit=0.6, key='#FFB060', flicker=0.6)],
 14: [F('sary', 'MCU', 'feast', yaw=-0.5, lit=0.8, smile=0.5, key='#FFB060', coat='fur'), HA('sleevePull', set='feast', key='#FFB060'), S('aul', 'saryMount', 'WS', 'panR'), S('aul', 'saryMount', 'MS', 'push', foc='horseHead')],
 # (row 14 → 15 gap holds the first "Ұзақ пауза" cut-out: the aul at night)
 15: [S('aul', 'saryRide', 'EWS', 'pull', speed=110), S(B, 'saryRide', 'WS', 'panR', sv='aul', speed=80), S('aul', 'saryRide', 'FS', 'orbitL', foc='head', look=-0.9)],
 16: [S(B, 'dogRun', 'WS', 'panR', sv='aul', f=1), S(B, 'dogRun', 'FS', 'push', sv='aul', f=1, dx=-200), S('aul', 'saryRide', 'MWS', 'handheld', ang='low', speed=90, dx=300)],
 17: [S(B, 'dogRun', 'FS', 'push', sv='aul', stop=1, stopAt=0.1, dx=-100), S(B, 'dogRun', 'CU', 'pushHard', sv='aul', foc='head', stop=1, stopAt=0.0)],
 18: [CR(cry=1, mother=1), S('home', 'wifeWait', 'WS', 'push', so={'night': 1, 'fire': 0.5, 'cradle': True, 'cry': 1, 'doorWind': 1}), CR(cry=1, big=1, move='crash'), F('wife', 'CU', 'home', yaw=-0.8, lit=0.5, look=[-1, 0], fear=0.8, key='#FFB060')],
 19: [S(B, 'saryRide', 'EWS', 'creep', sv='dark', speed=40), S(B, 'dogRun', 'WS', 'pull', sv='kurgan', stop=1, stopAt=0), S(B, 'saryRide', 'FS', 'pull', sv='moon', foc='body', f=-1, ang='high'), S(B, 'saryRide', 'WS', 'push', sv='kurgan', dx=-200)],
 # ===== 3. THE BLIZZARD =====
 20: [S(B, 'saryRide', 'WS', 'shake', sv='whiteout', storm=2, headUp=-0.6, shake=12), S(B, 'saryRide', 'MS', 'handheld', sv='ravine', storm=1.8, foc='horseHead', headUp=-0.7), S(B, 'emptyRoad', 'EWS', 'tiltU', sv='dark', storm=2), S(B, 'saryRide', 'FS', 'crash', sv='drifts', storm=1.8, gait='walk')],
 21: [HA('reins', set=B, sv='whiteout'), F('sary', 'MCU', sv='whiteout', yaw=0.6, lit=0.5, frost=0.5, coat='fur', breath=1, fear=0.5), HA('mittStiff', set=B, sv='dark'), FD('furPole', move='pull', mode='engr')],
 22: [S(B, 'horseStop', 'MWS', 'crash', sv='drifts', foc='horseHead'), S(B, 'horseStop', 'WS', 'hold', sv='ravine', storm=1.5)],
 23: [F('sary', 'CU', sv='ravine', yaw0=0.7, yaw1=-0.2, lit=0.5, frost=0.6, breath=1, fear=0.6), F('sary', 'ECU', sv='dark', yaw=-0.3, lit=0.45, frost=0.6, look=[-1, 0])],
 24: [S(B, 'emptyRoad', 'WS', 'creep', sv='whiteout', storm=1.6), HO('sky', n=2, seed=241, size=1.6, move='creep'), S(B, 'emptyRoad', 'FS', 'push', sv='lantern', storm=1.2, lx=0.7), S(B, 'horseStop', 'MS', 'creep', sv='whiteout', foc='head'),
      F('sary', 'MCU', sv='lantern', yaw=0.3, lit=0.4, frost=0.7, breath=1, fear=0.8, coat='fur'), HA('mittStiff', set=B, sv='lantern', move='creep'), S(B, 'saryRide', 'EWS', 'creep', sv='lake', gait='stand')],
 25: [F('sary', 'MCU', sv='drifts', yaw=0, lit=0.5, frost=0.7, fear=1, breath=1, coat='fur', kick=0.05), S(B, 'horseStop', 'FS', 'pushHard', sv='lake', rear=1), S(B, 'emptyRoad', 'MWS', 'panR', sv='skulls', storm=1.5)],
 26: [S(B, 'aldarEmerge', 'WS', 'creep', sv='whiteout', f=-1), S(B, 'aldarEmerge', 'FS', 'push', sv='dark', f=-1, dx=200), S(B, 'aldarWalk', 'MS', 'pull', sv='whiteout', f=-1, foc='head', sing=1)],
 27: [S(B, 'aldarWalk', 'MWS', 'panL', sv='ravine', f=-1, sing=0.5), HO('wind', n=8, seed=271, move='panR'), HO('frost', n=6, seed=272, size=0.9), S(B, 'aldarWalk', 'FS', 'orbitR', sv='drifts', f=-1, ang='low')],
 28: [F('aldar', 'CU', sv='whiteout', yaw0=-0.7, yaw1=0, lit=0.7, key='#d8e4ff', smile=0.6, snowFace=1), F('aldar', 'ECU', sv='dark', yaw=0.1, lit=0.6, smile=0.5, snowFace=1, mode='engr'), F('aldar', 'MCU', sv='kurgan', yaw=-0.4, lit=0.5, snowFace=1, coat='rags')],
 29: [F('aldar', 'ECUm', sv='whiteout', yaw=0.6, lit=0.7, snowFace=1, smile=0.7, noBlink=True), F('aldar', 'ECU', sv='lake', yaw=0.6, lit=0.75, snowFace=1, frost=1, noBlink=True)],
 30: [F('aldar', 'CU', sv='moon', yaw=0.3, lit=0.6, smile=1, sing=1, snowFace=1, breath=0), S(B, 'aldarWalk', 'FS', 'panR', sv='kurgan', f=-1, sing=1, foc='head'), S(B, 'duoRide', 'WS', 'push', sv='moon', sing=1, gait='walk')],
 31: [S(B, 'duoRide', 'WS', 'panR', sv='drifts', gait='trot', speed=120), S(B, 'duoRide', 'MWS', 'handheld', sv='ravine', gait='trot', foc='horseHead'), S(B, 'duoRide', 'FS', 'orbitR', sv='kurgan', gait='trot', foc='body', ang='low'), S(B, 'duoRide', 'EWS', 'crane', sv='lake', gait='trot', speed=90)],
 32: [S(B, 'duoRide', 'MS', 'push', sv='moon', foc='head', aldarLook=0.9), F('aldar', 'CU', sv='moon', yaw0=0.2, yaw1=-0.8, lit=0.6, smile=1)],
 33: [F('sary', 'CU', sv='drifts', yaw=0.2, lit=0.4, frost=0.8, fear=1, breath=1, noBlink=True), F('sary', 'ECU', sv='ravine', yaw=-0.2, lit=0.4, frost=0.8, fear=1, look=[0.8, 0]), HA('reins', set=B, sv='ravine', tremble=8),
      S('home', 'wifeDoor', 'MS', 'creep', foc='head', so={'night': 0, 'fire': 0.4, 'doorX': 0.3}, mode='engr'), F('wife', 'ECU', 'home', yaw=0.1, lit=0.6, key='#e8dcc0', mode='engr'), F('sary', 'MCU', sv='kurgan', yaw=0.5, lit=0.35, frost=0.9, fear=1, coat='fur', breath=1)],
 # ===== 4. ON THE ROAD =====
 34: [S(B, 'duoRide', 'MWS', 'push', sv='kurgan', gait='walk', foc='body'), F('sary', 'MCU', sv='moon', yaw=0.8, lit=0.55, frost=0.8, fear=0.8, coat='fur')],
 35: [F('aldar', 'MCU', sv='kurgan', yaw=-0.7, lit=0.55, smile=1, coat='rags'), S(B, 'duoRide', 'MS', 'orbitL', sv='lake', foc='head', gait='walk'), F('aldar', 'CU', sv='skulls', yaw=-0.5, lit=0.6, smile=1, eyes='void'), S(B, 'duoRide', 'WS', 'panR', sv='tree', gait='walk')],
 36: [HO('warm', n=5, seed=361, mode='engr'), S(B, 'duoRide', 'WS', 'crane', sv='aul', gait='walk', mode='petro', so={'v': 'whiteout'}), F('sary', 'CU', sv='kurgan', yaw=0.5, lit=0.5, frostGrow=1, fear=0.5, hand=1, handAt=0.2), S('feast', 'crowdLaugh', 'MWS', 'panL', so={'laugh': 1}, mode='engr'),
      S(B, 'duoRide', 'FS', 'pull', sv='drifts', gait='walk', foc='body'), F('sary', 'ECU', sv='moon', yaw=0.4, lit=0.5, frost=1)],
 37: [F('sary', 'MCU', sv='skulls', yaw=0.7, lit=0.5, frost=0.9, fear=0.6, coat='fur', breath=1), S(B, 'duoRide', 'MS', 'creep', sv='skulls', foc='body', gait='walk'), HO('wind', n=5, seed=371, size=1.1, move='crane')],
 38: [S(B, 'aldarArms', 'FS', 'push', sv='whiteout'), HO('wind', n=10, seed=381, size=0.6, move='panR'), S(B, 'aldarArms', 'MWS', 'orbitL', sv='moon', ang='low'), F('aldar', 'CU', sv='whiteout', yaw=-0.3, lit=0.6, smile=1, mouth=0.2), S(B, 'aldarArms', 'WS', 'pull', sv='kurgan')],
 39: [F('sary', 'ECU', sv='moon', yaw=0.2, lit=0.55, frost=0.8, look=[0.6, 0.1]), FD('furPole', move='push', mode='petro'), S('feast', 'crowdLaugh', 'WS', 'pull', so={'laugh': 1}, mode='petro')],
 40: [F('aldar', 'ECU', sv='dark', yaw=0, lit=0.5, eyes='void', noBlink=True), F('aldar', 'CU', sv='whiteout', yaw=0.2, lit=0.55, eyes='void', smile=0.7), S(B, 'aldarStop', 'FS', 'creep', sv='dark', foc='body', eyes=1),
      HO('eye', n=2, seed=401, size=1.4, move='creep'), F('aldar', 'MCU', sv='skulls', yaw=-0.2, lit=0.45, eyes='red', red=0.5, redAt=1.2, coat='rags', holeEyes=1)],
 41: [HA('mittStiff', set=B, sv='ravine'), HA('fingersNumb', set=B), F('sary', 'MCU', sv='ravine', yaw=0.4, lit=0.45, frostGrow=1, coat='fur', breath=1), HO('frost', n=4, seed=411, size=1.2, move='push'), S(B, 'duoRide', 'FS', 'creep', sv='ravine', gait='stand', foc='head')],
 42: [S(B, 'aldarCircle', 'WS', 'crane', sv='kurgan', ang='high'), S(B, 'aldarCircle', 'MWS', 'orbitR', sv='skulls', a0=1.5), S(B, 'aldarCircle', 'MS', 'handheld', sv='moon', foc='horseHead', a0=3)],
 43: [S(B, 'aldarStroke', 'MS', 'push', sv='moon', foc='hand'), HA('strokeNeck', set=B, sv='moon'), F('aldar', 'CU', sv='kurgan', yaw=-0.6, lit=0.55, smile=1)],
 44: [F('sary', 'CU', sv='lake', yaw=0.6, lit=0.5, frost=0.9, fear=1, breath=1, tear=1), S(B, 'aldarStroke', 'FS', 'creep', sv='lake', foc='body')],
 45: [S(B, 'aldarLean', 'MS', 'push', sv='skulls', foc='head'), F('aldar', 'ECU', sv='dark', yaw=-0.8, lit=0.45, smile=0.8, dark=0.2), HO('warm', n=3, seed=451, size=1.3, move='push'), F('sary', 'CU', sv='skulls', yaw=0.8, lit=0.5, frost=0.9, fear=1)],
 46: [HO('dark', n=1, size=2.4, seed=461, move='pushHard'), HO('eye', n=1, size=2.8, seed=462, move='creep', flicker=1), HO('face', n=1, size=2.6, seed=463, move='creep', whisper=1), F('sary', 'ECU', sv='dark', yaw=0.2, lit=0.5, look=[0.4, 0.5], frost=1)],
 47: [F('sary', 'MCU', sv='ravine', yaw0=0.5, yaw1=-0.5, lit=0.5, frost=1, coat='fur'), F('sary', 'CU', sv='lake', yaw0=-0.4, yaw1=0.4, lit=0.5, frost=1, kick=0.6), S(B, 'duoRide', 'MWS', 'pull', sv='whiteout', gait='stand')],
 48: [S(B, 'aldarAway', 'FS', 'push', sv='moon', f=-1), F('aldar', 'MCU', sv='moon', yaw=-0.7, lit=0.55, smile=1, coat='rags'), S(B, 'aldarAway', 'WS', 'creep', sv='dark', f=-1, yaw=-1)],
 49: [S(B, 'aldarAway', 'EWS', 'creep', sv='whiteout', f=-1, mode='petro'), S(B, 'horseStop', 'FS', 'creep', sv='dark', foc='body'), F('sary', 'CU', sv='dark', yaw=-0.5, lit=0.4, frost=1, fear=0.8, breath=1), S(B, 'aldarAway', 'MWS', 'pull', sv='skulls', f=-1)],
 50: [F('sary', 'ECU', sv='dark', yaw=0, lit=0.5, frost=1, fear=0.5, kick=0.0), S(B, 'aldarStop', 'FS', 'crash', sv='whiteout', f=-1, yaw=-1, kick=0.0, red=0.4, redAt=0)],
 # ===== 5. THE EXCHANGE =====
 51: [S(B, 'aldarStop', 'MS', 'creep', sv='whiteout', foc='head', f=-1, yaw=-1), S(B, 'aldarStop', 'WS', 'push', sv='kurgan', f=-1, yaw=-1), F('aldar', 'ECU', sv='whiteout', yaw=-1, lit=0.4, smile=1), S(B, 'aldarStop', 'MWS', 'orbitL', sv='moon', f=-1, yaw=-1, ang='low')],
 52: [F('sary', 'MCU', sv='kurgan', yaw=0.3, lit=0.6, frost=1, angry=1, coat='fur'), S(B, 'standoff', 'WS', 'push', sv='kurgan')],
 53: [S(B, 'aldarTurn', 'MS', 'creep', sv='moon', foc='head'), F('aldar', 'CU', sv='moon', yaw0=-1, yaw1=-0.3, lit=0.65, smile=0.8), S(B, 'standoff', 'MWS', 'orbitR', sv='moon', foc='head')],
 54: [HA('tiesTear', set=B, sv='skulls'), S(B, 'saryTear', 'MS', 'handheld', sv='skulls', foc='body'), F('sary', 'CU', sv='skulls', yaw=0.2, lit=0.6, frost=1, fear=0.8, mouth=0.4)],
 55: [F('aldar', 'MCU', sv='lake', yaw=-0.4, lit=0.6, smile=0.7, look=[0.6, 0.2, -0.8], coat='rags'), S(B, 'standoff', 'FS', 'panL', sv='lake', offer=1), S(B, 'horseStop', 'MS', 'push', sv='lake', foc='horseHead')],
 56: [F('sary', 'MCU', sv='drifts', yaw=0.4, lit=0.6, frost=1, fear=1, coat='fur', tear=1), S(B, 'horseStop', 'FS', 'pushHard', sv='drifts', rear=1)],
 57: [F('aldar', 'ECUm', sv='dark', yaw=0, lit=0.6, smile=1.2, mouth=0.15), S(B, 'standoff', 'WS', 'crane', sv='dark', offer=1, coatOut=1, mode='engr'), HA('grabSleeve', set=B, sv='dark', mode='engr'), F('aldar', 'CU', sv='kurgan', yaw=0.4, lit=0.5, smile=1.2, eyes='red', redAt=2.5, red=0.5)],
 58: [S(B, 'coatOff', 'FS', 'creep', sv='dark'), HO('eye', n=4, seed=581, size=0.9, move='creep'), S(B, 'coatOff', 'MS', 'push', sv='moon', foc='head'), F('sary', 'CU', sv='dark', yaw=0.8, lit=0.45, look=[-1, 0.3], fear=1, noBlink=True)],
 59: [S(B, 'furOn', 'FS', 'pull', sv='moon'), F('aldar', 'MCU', sv='moon', yaw=0.3, lit=0.65, smile=1, coat='fur', key='#ffd9a0'), FD('furPole', move='creep', mode='engr')],
 60: [S(B, 'ragsOn', 'FS', 'push', sv='kurgan'), HA('coatHand', set=B, sv='kurgan')],
 61: [F('sary', 'CU', sv='kurgan', yaw=0.4, lit=0.6, frost=0.6, smile=0.3, coat='rags', breath=1), S(B, 'ragsOn', 'MS', 'creep', sv='moon', foc='head', yaw=0.6)],
 62: [HO('warm', n=4, seed=621, size=1.2, move='push'), HO('warm', n=1, size=2.6, seed=622, move='creep'), F('sary', 'MCU', sv='moon', yaw=0.2, lit=0.6, frost=0.5, smile=0.2, coat='rags', holeEyes=1), HO('face', n=2, seed=623, size=1.4, whisper=0, flicker=0.4)],
 63: [S(B, 'aldarMount', 'WS', 'push', sv='kurgan'), S(B, 'aldarMount', 'MS', 'creep', sv='kurgan', foc='horseHead'), S(B, 'aldarMount', 'FS', 'orbitL', sv='moon', ang='low')],
 64: [S(B, 'aldarMount', 'MS', 'push', sv='moon', foc='head', yaw=-0.6), F('aldar', 'CU', sv='moon', yaw=-0.5, lit=0.6, smile=1, coat='fur', key='#ffd9a0', look=[0, 0.5]), F('sary', 'MCU', sv='moon', yaw=0.5, lit=0.5, look=[0, -0.5], coat='rags', fear=0.7),
      S(B, 'aldarMount', 'WS', 'pull', sv='moon', gait='walk', sing=1), S(B, 'aldarMount', 'EWS', 'creep', sv='dark', gait='walk', sing=1), S(B, 'saryAlone', 'MWS', 'push', sv='moon', f=1, lit=0.12), HO('face', n=3, seed=641, whisper=1, move='panR'),
      S(B, 'riderLantern', 'FS', 'panR', sv='moon', near=1), S(B, 'aldarMount', 'FS', 'tiltU', sv='lake', gait='walk', sing=1, mode='petro'), HO('sky', n=4, seed=642, size=0.9, move='panL'), F('sary', 'ECU', sv='dark', yaw=0.3, lit=0.45, look=[0.9, 0], frost=0.6),
      S(B, 'riderLantern', 'WS', 'creep', sv='ravine'), S(B, 'aldarMount', 'MWS', 'handheld', sv='skulls', gait='walk', sing=1), S(B, 'saryAlone', 'WS', 'creep', sv='lake', f=-1), HO('wind', n=6, seed=643, size=0.8, move='push'),
      S(B, 'aldarMount', 'WS', 'crane', sv='tree', gait='walk', sing=1, mode='engr'), F('sary', 'CU', sv='ravine', yaw0=0.6, yaw1=0, lit=0.45, fear=0.8, frost=0.7)],
 65: [S(B, 'riderLantern', 'EWS', 'creep', sv='dark'), F('sary', 'CU', sv='dark', yaw=0.6, lit=0.45, fear=1, frost=0.8, look=[1, 0]), HO('face', n=1, size=2.2, seed=651, whisper=1, move='push'), S(B, 'aldarMount', 'MS', 'pull', sv='whiteout', gait='walk', sing=1, foc='head')],
 # ===== 6. THE RAGGED COAT =====
 66: [S('void', 'saryAlone', 'EWS', 'crane', sv='white', mode='petro'), S('void', 'saryAlone', 'FS', 'push', sv='white'), S(B, 'saryAlone', 'WS', 'panL', sv='whiteout')],
 67: [F('sary', 'MCU', sv='whiteout', yaw=0.6, lit=0.5, frostGrow=1.2, breath=1, breathPer=1.2, coat='rags'), F('sary', 'ECU', sv='whiteout', yaw=0.5, lit=0.5, frost=1, breath=1, breathPer=1.0)],
 68: [S(B, 'saryAlone', 'MS', 'handheld', sv='whiteout', foc='body', storm=2), HO('wind', n=2, seed=681, size=1.6, move='panR'), HO('wind', n=6, seed=682, size=0.8, move='panL'), HO('sky', n=3, seed=683, size=1.2, move='crash'),
      S('void', 'saryAlone', 'MWS', 'push', sv='white', storm=2, foc='body'), HO('wind', n=11, seed=684, size=0.55, move='push')],
 69: [F('sary', 'ECU', sv='whiteout', yaw=1, lit=0.5, frost=1), HO('face', n=3, seed=691, whisper=1, whisperText='тоңып...'), HO('mix', n=5, seed=692, stagger=0.1, whisper=1)],
 70: [F('sary', 'CU', sv='dark', yaw=0.2, lit=0.45, frost=1, fear=1, noBlink=True), HO('face', n=1, size=2.4, seed=701, whisper=1, flicker=1)],
 71: [S(B, 'saryAlone', 'FS', 'whip', sv='dark', f=-1, foc='body', storm=1.6), S(B, 'emptyRoad', 'WS', 'panL', sv='whiteout', storm=1.8), S(B, 'saryAlone', 'MS', 'orbitR', sv='skulls', foc='head', f=1), SC('eyes', n=18, red=0.4, bg='#0b0f18'),
      HO('face', n=5, seed=711, whisper=1, stagger=0.1), F('sary', 'CU', sv='skulls', yaw0=-0.8, yaw1=0.8, turnDur=0.5, lit=0.45, fear=1, frost=1)],
 72: [HO('face', n=1, size=2.3, seed=721, who0=0, whisper=1), HO('face', n=1, size=2.3, seed=722, who0=1, whisper=1, move='panL'), HO('face', n=1, size=2.3, seed=723, who0=2, whisper=1, move='pull'),
      HO('face', n=4, seed=724, whisper=1, stagger=0.1), HO('mix', n=7, seed=725, whisper=1), F('ghostOld', 'CU', sv='dark', yaw=0.3, lit=0.7, mouth=0.4, flicker=1), F('ghostYoung', 'CU', sv='dark', yaw=-0.3, lit=0.7, mouth=0.4),
      F('ghostWoman', 'CU', sv='dark', yaw=0.1, lit=0.7, mouth=0.4, glitch=0.5), HO('face', n=9, seed=726, whisper=1, size=0.7)],
 73: [HO('face', n=6, seed=731, whisper=1, lunge=0.1, whisperText='тоқта деме'), SC('ghost', who='ghostWoman', scream=0.6, red=0.6), HO('mix', n=10, seed=732, whisper=1, size=0.8), SC('ghost', who='ghostOld', scream=0.8, claws=1, red=0.8)],
 74: [S(B, 'saryTear', 'MWS', 'handheld', sv='whiteout', storm=1.7), HA('tiesFrozen', set=B), S(B, 'saryTear', 'FS', 'crash', sv='dark', fingers=1), HA('tiesTear', set=B, sv='whiteout', tremble=9), F('sary', 'MCU', sv='whiteout', yaw=0.1, lit=0.5, frost=1, fear=1, coat='rags', holeEyes=1),
      S(B, 'saryTear', 'MS', 'push', sv='ravine', foc='head', eyes=1), HA('tiesFrozen', set=B, move='crash')],
 75: [HA('fingersNumb', set=B, move='push'), HA('fingersNumb', set=B, move='pull', seed=9), HA('coatHand', set=B, sv='dark'), S(B, 'saryTear', 'WS', 'creep', sv='dark', eyes=1), HO('fingers', n=5, seed=751), S('void', 'aldarArms', 'MWS', 'push', sv='red', eyes=1)],
 76: [S(B, 'emptyRoad', 'EWS', 'push', sv='lantern', storm=1.2, lx=0.75), S(B, 'saryAlone', 'WS', 'panR', sv='lantern', f=1, lx=0.85), F('sary', 'CU', sv='lantern', yaw=0.5, lit=0.55, frost=1, key='#FFC46A', look=[1, 0])],
 77: [S(B, 'saryAlone', 'MWS', 'creep', sv='lantern', f=1, lx=0.8), S(B, 'saryAlone', 'FS', 'pull', sv='drifts', so={'v': 'lantern', 'lx': 0.9}, f=1), S(B, 'saryAlone', 'EWS', 'crane', sv='lantern', f=1, lx=0.6, mode='petro')],
 78: [S(B, 'riderLantern', 'WS', 'push', sv='dark', near=0), S(B, 'riderLantern', 'MS', 'push', sv='moon', near=1, foc='head'), F('aldar', 'MCU', sv='lantern', yaw=-0.3, lit=0.65, smile=1, sing=1, coat='fur', key='#FFC46A'), S(B, 'riderLantern', 'FS', 'orbitL', sv='lantern', near=1)],
 79: [S(B, 'saryKneel', 'FS', 'crash', sv='whiteout', foc='body'), S(B, 'saryKneel', 'WS', 'crane', sv='dark', ang='high'), F('sary', 'MCU', sv='whiteout', yaw=0.3, lit=0.5, frost=1, coat='rags', tear=1, dy=60)],
 80: [F('sary', 'CU', sv='dark', yaw=0.95, lit=0.45, frost=1, sing=0.6), S(B, 'saryKneel', 'MS', 'creep', sv='moon', foc='head', humming=1), F('sary', 'ECU', sv='whiteout', yaw=0.9, lit=0.5, frost=1, sing=0.7), HO('face', n=3, seed=801, whisper=1, move='panR'),
      F('aldar', 'CU', sv='lantern', yaw=-0.3, lit=0.6, smile=1, sing=1, coat='fur', key='#FFC46A', mode='engr'), S(B, 'saryKneel', 'FS', 'orbitR', sv='skulls', humming=1)],
 81: [HO('frost', n=7, seed=811, frostCreep=1, move='creep'), HO('newhole', n=1, size=1.0, seed=812, move='push'), S(B, 'saryKneel', 'MS', 'push', sv='whiteout', foc='body', newHole=1), HO('newhole', n=1, size=1.0, seed=813, move='pushHard', red=0.4, redAt=1.2),
      F('sary', 'MCU', sv='whiteout', yaw=0.2, lit=0.4, frost=1, coat='rags', holeEyes=1, noBlink=True), SC('coatOpen', hitAt=0.1, red=0.6)],
 82: [S(B, 'saryKneel', 'WS', 'creep', sv='whiteout', snowCover=0.4), S(B, 'saryKneel', 'FS', 'pull', sv='dark', snowCover=0.7, storm=1.8), S(B, 'sitter', 'EWS', 'crane', sv='whiteout', snowCover=1)],
 # ===== 7. SPRING =====
 83: [S('home', 'wifeWait', 'WS', 'creep', so={'night': 0.7, 'fire': 0.1}), S('home', 'wifeWait', 'MS', 'push', foc='head', so={'night': 0.8, 'fire': 0.05}), F('wife', 'CU', 'home', yaw=0.4, lit=0.4, key='#cfe0ff', tear=1)],
 84: [S('home', 'boyWake', 'MS', 'push', foc='head', so={'night': 1, 'fire': 0.05, 'doorX': 0.12}), F('boy', 'CU', 'home', yaw0=0, yaw1=-0.8, lit=0.5, key='#cfe0ff', look=[0, 0, -1])],
 85: [F('boy', 'MCU', 'home', yaw=-0.6, lit=0.5, key='#cfe0ff', fear=0.4), S('home', 'emptyRoad', 'MS', 'push', so={'night': 1, 'fire': 0, 'doorX': 0.5, 'doorGap': 1, 'doorWind': 1}), S('yurtExt', 'aldarWalk', 'WS', 'creep', sv=None, sing=1, f=-1, lit=0.0)],
 86: [S('home', 'wifeHush', 'MS', 'crash', foc='head'), HA('hushMouth', set='home')],
 87: [TR('ring', move='crane'), S('yurtExt', 'emptyRoad', 'WS', 'crane', so={'ring': 1, 'dawn': 1}), TR('ring', move='push', seed=9), S('yurtExt', 'emptyRoad', 'FS', 'panR', so={'ring': 1, 'dawn': 1, 'yx': 0.3})],
 88: [S('thaw', 'menFind', 'WS', 'panR'), S('thaw', 'menFind', 'EWS', 'crane', mode='engr'), S('thaw', 'sitter', 'MS', 'push', foc='body', lit=0.15), S('thaw', 'menFind', 'FS', 'pull', foc='head')],
 89: [S('thaw', 'wifeKneel', 'MWS', 'push'), F('wife', 'CU', 'thaw', yaw=0.5, lit=0.75, key='#f2eee4', tear=1, fear=0.6), S('thaw', 'wifeKneel', 'MS', 'creep', foc='hand'), HO('frost', n=8, seed=891, key='#f2eee4', move='panR', mode='engr')],
 90: [S('thaw', 'ajeArrive', 'FS', 'push', foc='body'), F('aje', 'MCU', 'thaw', yaw=-0.5, lit=0.75, key='#f2eee4')],
 91: [HA('fingerCount', set='thaw', key='#f2eee4'), HO('frost', n=12, seed=911, size=0.6, key='#f2eee4', move='panL', stagger=0.12), HA('fingerCount', set='thaw', key='#f2eee4', move='pull', seed=7)],
 92: [F('aje', 'CU', 'thaw', yaw=-0.3, lit=0.7, key='#f2eee4'), S('thaw', 'ajeArrive', 'MS', 'creep', foc='head'), S(B, 'aldarFar', 'EWS', 'creep', sv='whiteout', mode='engr'), S(B, 'aldarWalk', 'FS', 'panR', sv='kurgan', mode='engr'),
      F('aje', 'ECU', 'thaw', yaw=-0.2, lit=0.7, key='#f2eee4'), F('ghostOld', 'MCU', sv='dark', yaw=0.2, lit=0.6, mode='engr'), S('thaw', 'wifeKneel', 'WS', 'pull'), F('aje', 'MCU', 'thaw', yaw0=-0.6, yaw1=0, lit=0.7, key='#f2eee4', mode='engr')],
 93: [HA('woodPile', set='thaw'), S('thaw', 'pyre', 'WS', 'push'), S('thaw', 'pyre', 'MS', 'creep', foc='head', eyes=1)],
 94: [S('thaw', 'ashEmpty', 'WS', 'crane'), TR('line', move='panR', dawn=1), S('thaw', 'ashEmpty', 'MS', 'panR', foc='head'), S('thaw', 'emptyRoad', 'EWS', 'push', so={'crows': 6})],
 95: [S('thaw', 'emptyRoad', 'EWS', 'crane', mode='petro', so={'crows': 2}), S('aul', 'aldarMount', 'WS', 'panR', gait='walk', mode='engr'), S('aul', 'aldarMount', 'MS', 'push', foc='head', gait='walk', mode='engr'), S('thaw', 'emptyRoad', 'WS', 'pull', so={'crows': 9})],
 # ===== 8. FINALE =====
 96: [S('thaw', 'sitter', 'FS', 'pushHard', foc='head', f=-1, yaw=0, lit=0.05), S(B, 'sitter', 'MS', 'push', sv='dark', foc='head', f=-1, yaw=-0.1), HO('frostface', n=1, size=2.2, seed=961), S('thaw', 'sitter', 'WS', 'creep', yaw=0, mode='petro')],
 97: [HO('frostface', n=6, seed=971, size=0.9), HO('frostface', n=3, seed=972, size=1.3, move='panL'), HO('face', n=8, seed=973, size=0.75, whisper=1), HO('frostface', n=11, seed=974, size=0.6, move='pull'),
      HO('mix', n=8, seed=975, whisper=1), HO('face', n=1, size=2.5, seed=976, who0=2, whisper=1), HO('frostface', n=1, size=2.4, seed=977, move='pushHard'), HO('face', n=5, seed=978, whisper=1, lunge=0.2)],
 98: [S(B, 'nextWinter', 'WS', 'push', sv='whiteout', storm=1.6), S(B, 'nextWinter', 'MWS', 'creep', sv='skulls'), HO('wind', n=15, seed=981, size=0.5, move='push'), S(B, 'nextWinter', 'FS', 'pushHard', sv='moon'), S(B, 'nextWinter', 'MS', 'push', sv='dark', foc='head')],
 99: [F('aldar', 'CU', sv='whiteout', yaw=0, lit=0.7, smile=1.3, noBlink=True), F('aldar', 'ECU', sv='dark', yaw=0, lit=0.6, smile=1.3, eyes='red', red=0.7, redAt=0.1), SC('demon', hitAt=0.05, chatter=1), F('aldar', 'ECUm', sv='dark', yaw=0, lit=0.65, smile=1.4)],
 100: [CARD([['ТОҚТАМА', '#FF3D2A', 150]], c0='#1e2638', c1='#04060a'), HO('mix', n=9, seed=1001, whisper=1), SC('eyes', n=40, red=0, bg='#0a0d14'), CARD([['ТОҚТА', None, 120], ['ДЕМЕ', '#FF3D2A', 150]], c0='#20293d'),
       SC('coatOpen', hitAt=0.05, red=0.8), HO('newhole', n=1, size=1.2, seed=1002, move='pushHard'), CARD([['КЕЛЕСІ ТЕСІК —', None, 96], ['СЕНІКІ', '#FF3D2A', 160]], c0='#2a1010', c1='#050203', glitch=0.5),
       SC('claws', red=0.9), HO('eye', n=1, size=3, seed=1003, move='crash', red=0.5)],
 101: [CARD([['ҮРЕЙ', '#e9f2fb', 220]], icon='eye', c0='#1b2335'), CARD([['ТОҚТА', '#FF3D2A', 150], ['ДЕР МЕ ЕДІҢ?', None, 100]], c0='#1e2638'), S(B, 'sitter', 'EWS', 'creep', sv='whiteout', snowCover=1, mode='engr'),
       CARD([['ПІКІРГЕ', None, 110], ['ЖАЗ', '#FF3D2A', 140]], icon='eye', c0='#1e2638', nocap=1)],
}
# the 21-s humming passage between rows 64 and 65 and the opening of 65 reuse row 64's idea list (it has 18 ideas)

# ---------------- pacing ----------------
CLIMAX = set(range(68, 76)) | set(range(79, 83)) | set(range(96, 101))
DAY = set(range(8, 15)) | set(range(83, 96)) - {84, 85, 86}
def target(row, t):
    if t < 65.0: return 0.78
    if row in CLIMAX: return 0.85
    if row in DAY: return 2.0
    return 1.75
LIMITS = lambda row, t: (0.5, 1.05) if (t < 65 or row in CLIMAX) else (1.0, 2.5)

starts = sorted(set(round(w['start'], 3) for w in WD))
def snap(t, lo, hi):
    c = [s for s in starts if lo <= s - 0.06 <= hi]
    return min(c, key=lambda s: abs(s - 0.06 - t)) - 0.06 if c else t

# row spans: from (first word - lead) to the next row's start; row 1 from 0; last to the end
order = [n for n in sorted(ROWS) if ROWS[n].get('s') is not None]
span = {}
for k, n in enumerate(order):
    a = 0.0 if k == 0 else ROWS[n]['s'] - 0.12
    b = DUR if k == len(order) - 1 else ROWS[order[k + 1]]['s'] - 0.12
    span[n] = [a, b]

SV = ['moon', 'dark', 'kurgan', 'tree', 'skulls', 'lake', 'ravine', 'lantern', 'whiteout', 'drifts']
FR_LADDER = ['WS', 'MS', 'FS', 'MWS', 'EWS']
ANGS = ['low', 'high', 'dutch', 'eye', 'roll']
MOVES = ['push', 'pull', 'panL', 'panR', 'creep', 'orbitL', 'orbitR', 'crane', 'tiltU', 'tiltD', 'handheld']
def key(p):
    tpl = p['tpl']
    if tpl == 'scene': subj = p['act'] + ':' + p.get('foc', 'body'); st = p['set'] + ':' + str(p.get('sv') or '') ; fr = p['fr']
    elif tpl == 'face': subj = 'face:' + p['who']; st = p['set'] + ':' + str(p.get('sv') or ''); fr = p['fr']
    elif tpl == 'holes': subj = 'holes:' + p['v']; st = 'coat'; fr = f"INS{p.get('n', 1)}x{p.get('size', 1)}"
    elif tpl == 'hands': subj = 'hands:' + p['v']; st = p.get('set', B) + ':' + str(p.get('sv') or ''); fr = 'INS'
    elif tpl == 'scare': subj = 'scare:' + p['v'] + ':' + p.get('who', ''); st = 'dark'; fr = 'ECU'
    elif tpl == 'card': subj = 'card:' + '/'.join(l[0] for l in p['lines']); st = 'card'; fr = 'TXT'
    else: subj = tpl + ':' + str(p.get('v', '')); st = tpl; fr = 'INS'
    return subj, fr, st + ('|' + p['mode'] if p.get('mode') else '') + ('|' + p.get('ang', '') if p.get('ang') else '') + ('|' + p['move'] if 'move' in p and tpl in ('hands', 'feastDetail', 'tracks', 'cradle') else '') + ('|s' + str(p['seed']) if p.get('seed') and tpl in ('hands', 'tracks', 'scare') else '')
USED = {}
def restage(p, n):
    """Re-stage an idea so it is a new shot: new framing (scene/face), new hole layout, new move/angle."""
    q = dict(p); q['seed'] = (p.get('seed') or 1) * 7 + n * 13
    if q['tpl'] == 'scene':
        fr = FR_LADDER[(FR_LADDER.index(p['fr']) + n * 2) % len(FR_LADDER)] if p['fr'] in FR_LADDER else 'MS'; q['fr'] = fr
        q['ang'] = ANGS[n % len(ANGS)]
    elif q['tpl'] == 'face':
        q['fr'] = ['CU', 'ECU', 'MCU', 'ECUm'][(['CU', 'ECU', 'MCU', 'ECUm'].index(p['fr']) + n) % 4]; q['yaw'] = -(p.get('yaw') or 0.3)
        if q['set'] == B and n >= 2: q['sv'] = SV[(SV.index(p.get('sv') or 'moon') + 1 + n // 4) % len(SV)]
    elif q['tpl'] == 'holes': q['n'] = p.get('n', 1) + n * 2; q['size'] = round(p.get('size', 1) * (0.85 ** n), 2)
    else: q['ang'] = ANGS[n % len(ANGS)]
    q['move'] = MOVES[(MOVES.index(p.get('move', 'push')) + 3 * n + 1) % len(MOVES)] if p.get('move', 'push') in MOVES else 'push'
    return q

ENGR = {11, 33, 36, 39, 57, 88, 89, 92, 94, 95}
PETRO = {1, 15, 19, 20, 24, 26, 31, 42, 49, 66, 76, 77, 82, 87}
def modeify(p, n):
    if p.get('mode') or p['tpl'] in ('scare', 'card', 'title'): return p
    if n in ENGR: p = dict(p, mode='engr')
    if n in PETRO and p['tpl'] in ('scene', 'holes', 'tracks', 'hands'):
        p = dict(p, mode='petro')
        if p.get('set') == B and p.get('sv') in (None, 'dark', 'moon', 'lantern'): p['sv'] = 'whiteout'
    return p
shots = []; problems = []
for n in order:
    a, b = span[n]; ideas = I.get(n) or I[max(k for k in I if k < n)]
    # cut points
    cuts = [a]; t = a
    while True:
        lo, hi = LIMITS(n, t); tg = target(n, t)
        if b - t <= hi: break
        rem = b - t; k = max(1, round(rem / tg)); step = min(max(rem / k, lo), hi)
        c = snap(t + step, t + lo, min(t + hi, b - lo)); c = min(max(c, t + lo), b - lo) if b - t >= 2 * lo else b; cuts.append(round(c, 3)); t = c
        if t >= b - 1e-6: cuts.pop(); break
    cuts.append(round(b, 3))
    nsh = len(cuts) - 1
    for i in range(nsh):
        base = modeify(ideas[i % len(ideas)], n); p = dict(base); rnd = i // len(ideas)
        if rnd: p = restage(base, rnd)
        k = key(p); tries = 0
        while k in USED and tries < 60:
            tries += 1; p = restage(base, rnd + tries); k = key(p)
        if k in USED: problems.append((n, i, k, USED[k]))
        sid = f's{len(shots) + 1:03d}'; USED[k] = sid
        if n in SPK: p['spk'] = [SPK[n], ROWS[n]['s'], ROWS[n]['e']]
        p = {kk: vv for kk, vv in p.items() if vv is not None}
        shots.append(dict(id=sid, start=cuts[i], end=cuts[i + 1], row=n, params=p, key=list(k)))

# ---------------- the title: whisper teaser in the silence after row 7, then the slam ----------------
TITLE_HIT = 41.15; t_end = ROWS[8]['s'] - 0.12
keep = [s_ for s_ in shots if not (s_['end'] > TITLE_HIT - 0.05 and s_['start'] < t_end)]
ins = [s_ for s_ in shots if s_['end'] > TITLE_HIT - 0.05 and s_['start'] < t_end]
t0 = ins[0]['start']; prev = [s_ for s_ in keep if s_['end'] <= t0 + 1e-6]
title = dict(id='title', start=t0, end=round(t_end, 3), row=7, params=dict(tpl='title', sub='ҮРЕЙ', hitAt=round(TITLE_HIT - t0, 3), nocap=1), key=['title', 'TXT', 'card'])
shots = prev + [title] + [s_ for s_ in keep if s_['start'] >= t_end - 1e-6]
for i, s_ in enumerate(shots): s_['id'] = f's{i + 1:03d}'
# ---------------- transitions (hard cut by default) ----------------
SECTION_START = {8: 'dip', 20: 'whip', 34: 'fade', 51: 'dip', 66: 'dipWhite', 83: 'fade', 96: 'dip'}
for k, s in enumerate(shots):
    if k == 0: continue
    prev = shots[k - 1]; p = s['params']
    if s['row'] != prev['row'] and s['row'] in SECTION_START: s['in'] = {'type': SECTION_START[s['row']], 'dur': 0.5}
    elif p['tpl'] == 'scare' or p.get('red'): s['in'] = {'type': 'smash', 'dur': 0.3}
    elif p.get('mode') != prev['params'].get('mode') and (p.get('mode') == 'engr' or prev['params'].get('mode') == 'engr'): s['in'] = {'type': 'page', 'dur': 0.55}
    elif p.get('mode') == 'petro' and prev['params'].get('mode') != 'petro': s['in'] = {'type': 'ember', 'dur': 0.5}
    elif p.get('move') in ('whip', 'crash') or p.get('kick') is not None: s['in'] = {'type': 'whip', 'dur': 0.25, 'dir': 1 if k % 2 else -1}
    elif p['tpl'] == 'title': s['in'] = {'type': 'flash', 'dur': 0.3}

# ---------------- QC feedback: lift the shadows of shots the luma check found too dark (build/luma.json) ----------------
import os
if os.path.exists('build/luma.json'):
    LU = json.load(open('build/luma.json'))
    for s_ in shots:
        l = LU.get(s_['id'])
        if l and l[0] < 26: s_['params']['lift'] = round(min(0.45, (26 - l[0]) / 26 * 0.7), 2)
# ---------------- checks ----------------
lens = [s['end'] - s['start'] for s in shots]
cov = abs(shots[0]['start']) < 1e-6 and abs(shots[-1]['end'] - DUR) < 1e-3 and all(abs(shots[i]['end'] - shots[i + 1]['start']) < 1e-6 for i in range(len(shots) - 1))
dupe = collections.Counter(tuple(s['key']) for s in shots); dupes = [k for k, v in dupe.items() if v > 1]
modes = collections.Counter(s['params'].get('mode', 'shadow') for s in shots); secs = collections.Counter()
for s in shots: secs[s['params'].get('mode', 'shadow')] += s['end'] - s['start']
hook = [l for s, l in zip(shots, lens) if s['start'] < 65]; rest = [l for s, l in zip(shots, lens) if s['start'] >= 65]
print(f"{len(shots)} shots | coverage ok: {cov} | hook {len(hook)} shots avg {sum(hook) / len(hook):.2f}s (min {min(hook):.2f} max {max(hook):.2f}) | rest avg {sum(rest) / len(rest):.2f}s (min {min(rest):.2f} max {max(rest):.2f})")
print('mode share by time:', {k: f'{v / DUR:.0%}' for k, v in secs.items()})
if dupes or problems or not cov:
    print('FAIL: duplicate subject+framing+set:', dupes[:10], problems[:10]); sys.exit(1)
json.dump(dict(duration=DUR, shots=[{k: v for k, v in s.items() if k != 'key'} for s in shots]), open('story/shots.json', 'w'), ensure_ascii=False, indent=0)
json.dump([dict(id=s['id'], start=s['start'], end=s['end'], row=s['row'], set=s['key'][2], subject=s['key'][0], framing=s['key'][1], angle=s['params'].get('ang', 'eye'), action=s['params'].get('act') or s['params'].get('v') or s['params']['tpl']) for s in shots],
          open('story/registry.json', 'w'), ensure_ascii=False, indent=0)

# ---------------- human shot list (the user's table) ----------------
def f(t): return f'{int(t // 60)}:{t % 60:05.2f}'
NAMES = {'scene': 'сахна', 'face': 'бет (жақын)', 'holes': 'тон тесіктері (макро)', 'hands': 'қол (инсерт)', 'scare': 'скример', 'title': 'тақырып', 'card': 'жазу картасы', 'tracks': 'із (жоғарыдан)', 'feastDetail': 'той деталі', 'cradle': 'бесік'}
def what(p):
    t = p['tpl']; d = NAMES.get(t, t)
    if t == 'scene': d = f"{p['act']} · {p['set']}{'/' + p['sv'] if p.get('sv') else ''}"
    elif t == 'face': d = f"{p['who']} бет · {p['set']}"
    elif t in ('holes', 'hands', 'scare', 'feastDetail', 'tracks'): d += f" · {p.get('v', '')}"
    if p.get('mode') == 'petro': d += ' · ПЕТРОГЛИФ'
    if p.get('mode') == 'engr': d += ' · ГРАВЮРА'
    return d
def cam(p): return f"{p.get('fr', 'INS')} · {p.get('ang', 'eye')} · {p.get('move', 'push')}"
def ontext(p):
    if p['tpl'] == 'card': return ' / '.join(l[0] for l in p['lines'])
    if p['tpl'] == 'title': return 'АЛДАР КӨСЕ'
    return '—'
def sfx(s):  # filled in by audio/sfx_plan.py later (times are exact); the planner names the hit
    p = s['params']; out = []
    if p['tpl'] == 'scare': out.append(f"stinger+sub @{s['start']:.2f}")
    if p.get('red'): out.append(f"red hit @{s['start'] + p.get('redAt', 0):.2f}")
    if p['tpl'] == 'title': out.append(f"title slam @{s['start'] + 0.12:.2f}")
    return ', '.join(out) or 'амбиент'
ROWW = {n: ' '.join(w['word'] for w in WD if w['row'] == n) for n in ROWS}
L = ['# АЛДАР КӨСЕ: shot list', '', f'{len(shots)} shots, 0:00–{f(DUR)}. Hook (0:00–1:05): {len(hook)} shots, avg {sum(hook) / len(hook):.2f} s. Rest: avg {sum(rest) / len(rest):.2f} s.',
     'No two shots share subject + framing + set (checked by `story/plan.py`, which fails the build otherwise). Mode share by time: ' + ', '.join(f'{k} {v / DUR:.0%}' for k, v in secs.items()) + '.', '',
     '| Кадр | Басы–Соңы | Сахна № | Не көрінеді | Қозғалыс/камера | Кіру переходы | Экрандағы мәтін | SFX (нақты уақытымен) | Сөздер | Статус |', '|---|---|---|---|---|---|---|---|---|---|']
for s in shots:
    ws = ' '.join(w['word'] for w in WD if w['start'] < s['end'] and w['end'] > s['start'])
    L.append(f"| {s['id']} | {f(s['start'])}–{f(s['end'])} | {s['row']} | {what(s['params'])} | {cam(s['params'])} | {(s.get('in') or {}).get('type', 'cut')} | {ontext(s['params'])} | {sfx(s)} | {ws[:60]} | planned |")
open('story/shotlist.md', 'w').write('\n'.join(L) + '\n')
print('wrote story/shots.json, story/registry.json, story/shotlist.md')
