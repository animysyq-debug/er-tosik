"""Builds story/shots.json from the script rows (timed) + the shot plan below.
Cut syntax: None = row start, 'wN' = word N of the row, 'tX' = absolute time X s.
"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(H)
rows = {r['n']: r for r in json.load(open(os.path.join(H, 'rows_timed.json')))}
DUR = 554.755
F, M, G = 'fire', 'moon', 'fog'
def face(kind, mood=F, bg='yurt', **k): return ('face', dict(kind=kind, mood=mood, bg=bg, **k))
S = lambda tpl, **k: (tpl, k)

PLAN = {
 0: [('t0', *S('black', mood=F, ember=True)), ('t0.9', *S('hands', mood=F, fadeIn=1.0))],
 1: [('w3', *S('hands', mood=F, z=[1.25, 1.4], x=[60, 120])), ('w4', *S('eye', mood=F, w=1700, slit=True, open=[0, 0.5], reflect='#FFB060', rim='#F39A3E')),
     ('t6.6', *S('ots', mood=F, who='wife', chew=True, fireK=0.3, z=[1.0, 1.05])), ('t7.6', *S('door', mood=M, eyesIn=0.4, z=[1.2, 1.3]))],
 2: [(None, *S('ots', mood=F, who='wife', chew=True, fireK=0.25, z=[1.05, 1.15])), ('w1', *face('wife', F, chew=1, redMouth=True, size=700, cx=640, x=[0, -30])), ('w3', *S('mouthCU', mood=F, smile=0.2))],
 3: [('t11.6', *S('cradle', mood=M, rock=1, speed=1.6)), ('t13.4', *S('cradle', mood=M, rock=1, speed=1.6, z=[1.3, 1.4], cx=0))],
 4: [(None, *S('yurt3d', mood=M, snow=60, yaw=[-0.6, -0.2], R=[30, 24])), ('w2', *S('midwife', mood=F, belgi=[1, 'БАЛА ЖЫЛАМАДЫ', 0.2]))],
 5: [(None, *S('yurt3d', mood=M, yaw=[-0.2, 0.15], R=[22, 18], dogEyes=True, flat=1.6)), ('w3', *S('yurt3d', mood=M, yaw=[0.9, 0.7], R=[12, 10], h=2, flat=0, belgi=[2, 'ИТТЕР ҮНСІЗ ҚАЛДЫ', 0.3])),
     ('t23.9', *S('door', mood=M, swing=1, z=[1.0, 1.2]))],
 6: [(None, *S('door', mood=M, z=[1.2, 1.45], swing=0.5)), ('w3', *S('eye', mood=F, w=1500, slit=True, open=[0.1, 1.0], reflect='#FFB060')),
     ('w6', *S('eye', mood=F, w=2600, slit=True, reflect='#FF8A3A', pupil=0.4, hits=[0.2], flash=[0.1]))],
 7: [(None, *S('hill', mood=G, who='youth', moon=[1450, 260, 60], h=320, hx=1100, f=-1, eyeCol='red')), ('w3', *face('youth', G, bg='steppe', eye='red', size=620, f=-1)),
     ('t34.8', *S('black', mood=F)), ('t35.15', *S('wellEyes', mood=G, near=[0.6, 1.0])), ('t35.55', *S('scare', kind='zhal', bars=0)), ('t35.85', *S('black', mood=F)),
     ('t36.05', *S('title', mood=F, slam=0.05)), ('w10', *S('title', mood=F, slam=-5, z=[1.08, 1.14]))],
 8: [(None, *S('aerial', mood=M, tag=['ЕРНАЗАР', 'кәрі шал', 980, 640, 1280, 420, 1.0])), ('w3', *S('beds', mood=M, z=[1.0, 1.05])), ('w6', *S('aerial', mood=M, v=2)), ('w10', *S('brothers', v='line', mood=F, z=[1.0, 1.0])), ('w12', *S('aerial', mood=M, v=3))],
 9: [(None, *S('hill', mood=F, who='old', sun=[1650, 760, 70], h=300, hx=760, hunch=0.6, hold='staff', armF=[0.3, -0.2], tag=['ЕРНАЗАР', 'кәрі шал', 790, 560, 1040, 360, 0.4])),
     ('w2', *face('old', F, bg='steppe', size=600, f=1)), ('w5', *S('hill', mood=F, who='old', sun=[1650, 760, 70], h=300, hx=760, hunch=0.8, hold='staff', armF=[0.3, -0.2], z=[1.35, 1.45], x=[-260, -230]))],
 10: [(None, *S('beds', mood=M, dust=True)), ('w3', *S('beds', mood=M, dust=True, z=[1.5, 1.6], x=[-300, -250]))],
 11: [(None, *S('fireTwo', mood=F)), ('w1', *face('old', F, talk=True, size=600))],
 12: [(None, *face('wife', F, talk=True, size=640, f=-1, tag=['КЕМПІР', 'Ерназардың әйелі', 1100, 470, 760, 300, 0.4])), ('w1', *face('wife', F, talk=True, size=900, f=-1, cx=1180, cy=600, z=[1.0, 1.05]))],
 13: [(None, *S('fireTwo', mood=F, z=[1.0, 1.05])), ('w4', *face('old', F, size=620, f=1, tear=False))],
 14: [(None, *S('walk', mood=M, who='wife', mare=1700, x0=400, x1=900, aul=True, hud=dict(label='ТҮН', clock=[23 * 60 + 40, 23 * 60 + 58]))), ('w5', *S('mare', mood=M, z=[1.0, 1.05])),
      ('w7', *S('walk', mood=M, who='wife', mare=1500, x0=900, x1=1250, z=[1.2, 1.2])), ('w10', *S('walk', mood=M, who='wife', x0=200, x1=700, snow=40, fgGrass=True)), ('w11', *S('sky', mood=M))],
 15: [(None, *S('mare', mood=M, knife=0.2, z=[1.1, 1.2])), ('w3', *face('wife', M, bg='steppe', talk=True, size=640, f=1, redMouth=False))],
 16: [(None, *S('beds', mood=F, fireK=0.2, figure=dict(kind='old', x=420, y=890, h=280, f=1, sit=True, hunch=0.8))), ('w2', *S('ots', mood=F, who='old', fgf=1, fireK=0.5, subj=dict(kind='wife', x=1250, y=894, h=300, f=-1, sit=True))),
      ('w7', *face('wife', F, size=680, f=-1, redMouth=True, eye='white')), ('w9', *S('scare', kind='wife', bars=0)), ('t89.85', *S('mouthCU', mood=F, smile=0.9, flash=[0.05]))],
 17: [(None, *S('paper', mood='paper', page='quote', bars=0, **{'in': {'type': 'page', 'dur': 0.6}})), ('w10', *S('flashback', which='mare', bars=0)),
      ('w12', *S('flashback', which='walk', bars=0)), ('w14', *S('mouthCU', mood=F, smile=0.6, z=[1.2, 1.3]))],
 18: [('t104.6', *S('belly', mood=F, days=9, hud=dict(label='КҮН', count=[1, 9], unit='')))],
 19: [(None, *S('corral', mood=M, belgi=[3, 'ЖЫЛҚЫЛАР ҚАШТЫ', 0.4])), ('w4', *S('corral', mood=M, n=3, z=[1.3, 1.4], x=[-200, -260], shake=4))],
 20: [(None, *S('birth', mood=M, hud=dict(label='ТҮН', clock=[21 * 60, 22 * 60 + 10]))), ('w2', *S('knife', mood=F)), ('w5', *S('knife', mood=F, z=[1.25, 1.4], belgi=[4, 'ПЫШАҚТЫ ТАТ БАСТЫ', 0.5]))],
 21: [(None, *face('aje', F, talk=True, size=620, f=1))],
 22: [(None, *face('wife', F, talk=True, size=640, f=-1)), ('w1', *S('midwife', mood=F, z=[1.2, 1.3])), ('w4', *face('wife', F, talk=True, size=900, f=-1, cx=1150, cy=620, redMouth=True, hits=[0.2]))],
 23: [(None, *S('yurt3d', mood=M, yaw=[-0.4, 0.2], R=[24, 20], stand=0.3, flat=1.6)), ('w3', *face('boy', M, bg='yurt', size=560, f=1, eye='white', tag=['ТӨСТІК', 'бие төстігінен туған', 640, 400, 1000, 260, 0.3]))],
 24: [(None, *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['woman', 520, 760, 2.0, 0.1], ['cradle', 820, 760, 2.0, 0.5], ['man', 1150, 760, 1.6, 0.9], ['man', 1400, 760, 2.6, 1.4]], measure=[1650, 820], **{'in': {'type': 'ember', 'dur': 0.6}})),
      ('w8', *S('cradleTop', mood=M, grip=True, hud=dict(label='КҮН', count=[1, 3]))), ('w10', *S('cradleTop', mood=M, grip=True, z=[1.3, 1.35]))],
 25: [(None, *S('cradleTop', mood='dawn', dawn=True, big=True, cracked=True, belgi=[5, 'БЕСІККЕ СЫЙМАДЫ', 0.5])), ('w3', *S('cradle', mood=M, big=True, baby=True, rock=0.4, hits=[0.3]))],
 26: [(None, *S('lambs', mood=M)), ('w2', *face('old', M, bg='steppe', talk=True, size=600, f=1, breath=True)), ('w4', *S('lambs', mood=M, z=[1.5, 1.6], x=[500, 560], belgi=[6, 'ҚОЗЫЛАР ЖОҒАЛДЫ', 0.2]))],
 27: [(None, *S('sleepBoy', mood=M)), ('w3', *face('boy', M, bg='yurt', size=620, f=1, wool=True, closed=True)), ('w5', *S('sleepBoy', mood=M, z=[1.0, 1.0], x=[-100, -200]))],
 28: [(None, *face('old', M, bg='steppe', talk=True, size=600, f=1, breath=True, snowFg=40))],
 29: [(None, *S('hill', mood=M, who='old', moon=[1450, 220, 50], h=260, hx=700, hunch=0.8, breath=True)), ('w3', *S('sky', mood=M, dim=0.3, tilt=1.4))],
 30: [('t157.2', *S('asyq', mood='dawn', hud=dict(label='АЙ', time='1'))), ('w2', *S('asyq', mood='dawn', z=[1.4, 1.5], x=[-60, -40], tag=['ТӨСТІК', 'бір айлық', 1000, 520, 1300, 330, 0.2])), ('w6', *S('asyq', mood='dawn', z=[1.0, 1.04]))],
 31: [(None, *face('boy', 'dawn', bg='steppe', size=600, f=-1, eye='white')), ('w2', *S('asyqCU', mood='dawn', hitT=0.9, hits=[0.9], flash=[0.9])), ('w7', *S('asyqCU', mood='dawn', hitT=-1, z=[1.3, 1.3]))],
 32: [(None, *face('boy', 'dawn', bg='steppe', talk=True, size=520, f=1, kindKid=True))],
 33: [(None, *S('staff', mood='dawn', tag=['ӘЖЕ', 'ауылдың кәрі әжесі', 860, 560, 560, 380, 0.6])), ('w4', *S('rock', mood='rock', bars=0, glyphs=[['woman', 760, 780, 2.2, 0.0], ['man', 1160, 780, 3.0, 0.2]], speed=0.8))],
 34: [(None, *face('aje', 'dawn', bg='steppe', talk=True, size=640, f=1)), ('w3', *S('staff', mood='dawn', z=[1.2, 1.3])), ('w6', *face('aje', 'dawn', bg='steppe', talk=True, size=900, f=1, cx=620, cy=600))],
 35: [(None, *face('boy', 'dawn', bg='steppe', size=520, f=-1, z=[1.0, 1.2])), ('t188.0', *face('boy', 'dawn', bg='steppe', size=760, f=-1, z=[1.05, 1.25], cx=1250)), ('w1', *face('boy', 'dawn', bg='steppe', size=1000, f=-1, cx=1300, cy=600, eye='red', z=[1.0, 1.1]))],
 36: [(None, *S('pan', mood=F, v='wide', boy=True)), ('w2', *S('pan', mood=F, v='close'))],
 37: [(None, *face('boy', F, talk=True, size=640, f=1, eye='white')), ('t199.55', *S('pan', mood=F, v='close', press=0.1, hits=[0.15], shake=3))],
 38: [(None, *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['sunman', 760, 800, 2.6, 0.1], ['woman', 1180, 800, 2.2, 0.6, True]], **{'in': {'type': 'ember', 'dur': 0.6}})),
      ('w3', *S('pan', mood=F, v='close', press=0, z=[1.1, 1.2])), ('w5', *face('wife', F, size=660, f=-1, tear=True)), ('w9', *S('pan', mood=F, v='close', press=0, z=[1.3, 1.4]))],
 39: [(None, *face('boy', F, talk=True, size=640, f=1, eye='white')), ('w2', *face('boy', F, talk=True, size=950, f=1, cx=700, cy=600)), ('w6', *face('boy', F, talk=True, size=640, f=1, eye='red'))],
 40: [(None, *face('wife', F, talk=True, size=640, f=-1, shiver=3, tear=True)), ('w4', *face('wife', F, talk=True, size=920, f=-1, cx=1200, cy=600, shiver=4))],
 41: [(None, *S('pan', mood=F, v='wide')), ('w3', *S('palm', mood=F, grains=True)), ('w6', *S('palm', mood=F, z=[1.25, 1.35], belgi=[7, 'ҚОЛ КҮЙМЕДІ', 0.4]))],
 42: [(None, *S('corral', mood=M, calm=True, n=4)), ('w7', *S('corral', mood=M, calm=True, n=0, z=[1.6, 1.7], x=[480, 520], tag=['ШАЛҚҰЙРЫҚ', 'сөйлейтін тұлпар', 1150, 600, 1420, 420, 0.1]))],
 43: [(None, *S('eye', mood=M, w=1500, iris='#2a1a0e', reflect='#cfe0ff', figure=True)), ('w6', *S('eye', mood=M, w=2200, iris='#2a1a0e', reflect='#cfe0ff', figure=True, pupil=1.6))],
 44: [('t237.0', *S('ride', mood='storm', v='wide')), ('w3', *S('ride', mood='storm', v='med'))],
 45: [(None, *S('ride', mood='storm', v='med', turn=True, eyeGlow=True)), ('w4', *S('eye', mood='storm', w=1600, iris='#1a1410', reflect='#dfe8ff'))],
 46: [(None, *face('youth', 'storm', bg='steppe', talk=True, size=620, f=1, snowFg=120)), ('w4', *face('youth', 'storm', bg='steppe', talk=True, size=900, f=1, cx=650, cy=600, snowFg=120))],
 47: [(None, *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['rider', 380, 800, 1.6, 0.1], ['rider', 620, 800, 1.3, 0.5], ['rider', 800, 800, 1.3, 0.6], ['rider', 980, 800, 1.3, 0.7], ['rider', 1160, 800, 1.3, 0.8], ['rider', 1340, 800, 1.3, 0.9], ['rider', 1520, 800, 1.3, 1.0]], speed=0.8, **{'in': {'type': 'ember', 'dur': 0.6}})),
      ('w3', *S('brothers', v='valley', tag=['АҒАЛАРЫ', 'сегіз ұл', 900, 740, 1200, 500, 0.4]))],
 48: [(None, *S('brothers', v='valley', z=[1.5, 1.7], x=[0, 40])), ('w3', *face('bro', G, bg='steppe', eye='blank', size=640, f=1, snowFg=40)), ('w6', *face('bro', G, bg='steppe', eye='blank', size=640, f=-1, snowFg=40)), ('w8', *face('bro', G, bg='steppe', eye='blank', size=1000, f=1, cx=640, cy=600, snowFg=40))],
 49: [('t262.6', *S('brothers', v='line')), ('w3', *S('brothers', v='line', z=[1.5, 1.6], x=[480, 520], belgi=[8, 'КӨЛЕҢКЕСІ ЖОҚ', 0.3]))],
 50: [(None, *S('aul', mood=F, mother=True, riders=9, rx=1250, dog=dict(x=1050, choke=2.5))), ('w5', *face('wife', F, bg='steppe', size=620, f=1))],
 51: [('t272.5', *S('aul', mood=F, riders=9, rx=1150, z=[1.3, 1.35], x=[200, 240])), ('w0', *face('wife', F, bg='steppe', talk=True, size=620, f=1, shiver=2))],
 52: [(None, *S('aul', mood=F, tostik=dict(x=1100, f=-1), horse=dict(x=1350), riders=0)), ('w5', *face('youth', F, bg='steppe', talk=True, size=640, f=-1))],
 53: [(None, *S('beds', mood=M, filled=True, hud=dict(label='ТҮН', clock=[2 * 60, 3 * 60 + 30]))), ('w3', *S('beds', mood=M, filled=True, z=[1.6, 1.7], x=[-480, -420])), ('w5', *S('beds', mood=M, filled=True, z=[1.6, 1.7], x=[380, 440])), ('w7', *face('old', M, size=620, f=1, eye='white', tear=True, shiver=2))],
 54: [('t290.9', *S('wellWide', mood=G, man=False, hud=dict(label='ТАҢ', clock=[5 * 60 + 40, 5 * 60 + 50]))), ('w3', *S('walk', mood=G, who='old', hold='staff', x0=300, x1=900)),
      ('w7', *S('paper', mood='paper', page='well', bars=0, **{'in': {'type': 'page', 'dur': 0.6}}))],
 55: [('t301.6', *S('wellWide', mood=G)), ('w2', *S('wellWide', mood=G, z=[1.4, 1.5], x=[-60, -40]))],
 56: [('t304.9', *S('wellPOV', mood=G, rope=True, hand=1.2)), ],
 57: [(None, *S('scare', kind='hand', bars=0)), ('t307.2', *S('wellPOV', mood=G, rope=True, hand=-0.5, grip=0.9, ropeSnap=1.0, hits=[0.9], flash=[0.9])), ('w4', *face('old', G, bg='steppe', size=620, f=1, shiver=6, eye='white', hits=[0.2]))],
 58: [('t309.9', *S('black', mood=G)), ('t310.5', *S('wellEyes', mood=G, near=[0.3, 0.6], tag=['ЖАЛМАУЫЗ КЕМПІР', 'құдық түбінде', 1060, 480, 1350, 300, 0.4, True])), ('w1', *S('wellEyes', mood=G, face=True, talk=True, near=[0.5, 0.8]))],
 59: [(None, *S('paper', mood='paper', page='zhal', bars=0, **{'in': {'type': 'page', 'dur': 0.6}})), ('w5', *face('old', G, bg='steppe', size=640, f=1, shiver=4)), ('w8', *S('rock', mood='rock', bars=0, glyphs=[['man', 700, 800, 2.4, 0.0], ['yurt', 1150, 800, 2.4, 0.3], ['man', 1350, 800, 1.4, 1.0, True]], speed=0.7))],
 60: [(None, *face('old', G, bg='steppe', talk=True, size=640, f=1, shiver=5)), ('w2', *face('old', G, bg='steppe', talk=True, size=950, f=1, cx=650, cy=600, shiver=6))],
 61: [('t325.5', *S('wellEyes', mood=G, face=True, talk=True, near=[0.7, 1.1])), ('w2', *S('wellEyes', mood=G, face=True, talk=True, near=[1.1, 1.5], hits=[0.3]))],
 62: [('t331.2', *S('black', mood=G)), ('t332.3', *face('old', G, bg='steppe', talk=True, size=720, f=1, shiver=3, eye='white'))],
 63: [(None, *S('wellEyes', mood=G, face=True, talk=True, near=[1.0, 1.2])), ('w3', *S('flashback', which='mare', bars=0)), ('w5', *S('flashback', which='knife', bars=0)), ('w8', *S('flashback', which='smile', bars=0)), ('w10', *S('wellEyes', mood=G, face=True, talk=True, near=[1.3, 1.5]))],
 64: [('t341.4', *face('old', G, bg='steppe', talk=True, size=900, f=1, cx=640, cy=600, shiver=8, tear=True))],
 65: [(None, *S('wellPOV', mood=G, hand=-3, grip=-3, face=True)), ('w3', *S('wellEyes', mood=G, face=True, talk=True, near=[1.2, 0.8])), ('w7', *S('wellEyes', mood=G, face=True, talk=True, near=[0.8, 0.5])), ('w10', *S('wellEyes', mood=G, near=[0.5, 0.2]))],
 66: [('t352.2', *S('wellWide', mood=G, lean=0)), ('w3', *S('wellWide', mood=G, lean=0, tostik=dict(x=1600, at=0.4), z=[1.0, 1.0])), ('w6', *S('wellWide', mood=G, lean=0, tostik=dict(x=1600, at=-1), z=[1.8, 1.9], x=[560, 600], hits=[0.1], flash=[0.05]))],
 67: [('t359.6', *S('fogTwo', mood=G)), ('w0', *face('youth', G, bg='steppe', talk=True, size=640, f=1))],
 68: [(None, *S('fogTwo', mood=G, ots='youth', z=[1.2, 1.25], x=[300, 320])), ('w2', *face('old', G, bg='steppe', size=640, f=-1)), ('w4', *S('fogTwo', mood=G, redEyes=True, z=[1.05, 1.1]))],
 69: [(None, *S('aul', mood=G, kenzh=dict(x=470), tag=['КЕНЖЕКЕЙ', 'Төстіктің жары', 470, 600, 760, 380, 0.4])), ('w7', *face('kenzh', G, bg='steppe', size=620, f=1)), ('w12', *S('aul', mood=G, kenzh=dict(x=760, armF=[1.5, -0.2]), tostik=dict(x=980, f=-1), z=[1.4, 1.5], x=[-40, -20]))],
 70: [(None, *face('kenzh', G, bg='steppe', talk=True, size=640, f=1)), ('w6', *face('kenzh', G, bg='steppe', talk=True, size=900, f=1, cx=650, cy=640))],
 71: [(None, *S('chase', mood=M, mb=3)), ('w4', *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['rider', 1200, 800, 2.2, 0.0], ['spirit', 600, 800, 1.6, 0.3, True]], speed=0.6, **{'in': {'type': 'ember', 'dur': 0.5}})), ('w6', *S('chase', mood=M, mb=3, z=[1.3, 1.35]))],
 72: [(None, *S('hole', mood=M)), ('w3', *S('black', mood=M))],
 73: [('t389.6', *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['hole', 960, 560, 2.4, 0.1, True], ['man', 960, 860, 1.4, 0.8]], ground=False, **{'in': {'type': 'ember', 'dur': 0.6}})), ('w5', *S('cavern', mood='under', tostik=300))],
 74: [(None, *S('throne', mood='under', tag=['ШОЙЫНҚҰЛАҚ', 'жер асты иесі', 1060, 330, 1400, 220, 0.6, True])), ('w3', *S('paper', mood='paper', page='soul', bars=0, **{'in': {'type': 'page', 'dur': 0.6}}))],
 75: [(None, *S('throne', mood='under', lean=True, sniff=True, tostik=True)), ('w3', *S('giantFace', mood='under', talk=True))],
 76: [(None, *face('youth', 'under', bg='under', talk=True, size=640, f=-1, rimC='#FF6A3A'))],
 77: [(None, *S('rock', mood='rock', bars=0, fromFire=True, glyphs=[['sunman', 600, 800, 2.4, 0.1], ['spirit', 1300, 800, 2.4, 0.4, True], ['hand', 960, 560, 1.4, 0.8]], **{'in': {'type': 'ember', 'dur': 0.6}})),
      ('w7', *S('chest', mood='under', crack=2.0)), ('w12', *S('giantFace', mood='under', open=1.0, hits=[0.2], flash=[0.1])), ('w16', *face('youth', 'under', bg='under', size=640, f=1, eye='white', rimC='#FF6A3A'))],
 78: [('t419.8', *S('nest', mood='under', tag=['САМҰРЫҚ', 'алып құс', 960, 300, 1300, 160, 1.0])), ('w6', *S('flight', mood='under'))],
 79: [(None, *S('flight', mood='under', z=[1.2, 1.3])), ('w2', *S('flight', mood='under', knife=0.5, toBlack=1.3, z=[1.3, 1.6])), ('t431.0', *S('black', mood='under'))],
 80: [(None, *S('dawn', mood='dawn')), ('w4', *S('leg', mood=G)), ('w10', *S('dawn', mood='dawn', z=[1.0, 1.05], u=1))],
 81: [('t443.0', *S('aul', mood=G, kenzh=dict(x=470, old=True), hud=dict(label='ЖЫЛДАР', count=[1, 7]))), ('w2', *face('kenzh', G, bg='steppe', size=640, f=1))],
 82: [(None, *S('aul', mood='dawn', kenzh=dict(x=470, old=True), riders=1, rx=1500, approach=True, haze=True)), ('w5', *S('aul', mood='dawn', riders=1, rx=1250, z=[1.5, 1.6], x=[400, 420]))],
 83: [(None, *S('yurt3d', mood=G, yaw=[0.4, 0.1], R=[20, 18], stand=0.0, flat=0.6))],
 84: [(None, *face('kenzh', G, bg='steppe', talk=True, size=640, f=1))],
 85: [(None, *S('palm', mood=G)), ('w1', *face('youth', G, bg='steppe', talk=True, size=640, f=-1))],
 86: [(None, *face('kenzh', G, bg='steppe', size=620, f=1)), ('w4', *S('leg', mood=G))],
 87: [(None, *S('beds', mood=M, filled=True, dust=True)), ('w7', *S('beds', mood=M, filled=True, dust=True, z=[1.6, 1.7], x=[-200, -160])), ('w13', *S('beds', mood=M, filled=True, dust=True, z=[2.2, 2.4], x=[-560, -540]))],
 88: [(None, *face('aje', G, bg='steppe', talk=True, size=620, f=-1)), ('w5', *S('aul', mood=G, z=[1.4, 1.5], x=[500, 520], lit=True)), ('w8', *face('aje', G, bg='steppe', talk=True, size=880, f=-1, cx=1250, cy=600))],
 89: [('t486.1', *S('cradle', mood=M, rock=1, speed=1.2, z=[1.0, 1.1]))],
 90: [(None, *S('paper', mood='paper', page='hero', bars=0, good=8.3, **{'in': {'type': 'page', 'dur': 0.7}})), ('w9', *S('paper', mood='paper', page='hero', bars=0, good=2.3, z=[1.08, 1.1], x=[0, 40], y=[40, 40]))],
 91: [(None, *S('paper', mood='paper', page='map', bars=0, kg=0.3, year=3.6))],
 92: [(None, *S('rock', mood='rock', bars=0, glyphs=[['woman', 560, 800, 2.4, 0.1], ['horse', 960, 800, 2.0, 0.6, True], ['cradle', 1360, 800, 2.2, 1.2]], speed=1.0, **{'in': {'type': 'page', 'dur': 0.6}})),
      ('w12', *S('rock', mood='rock', bars=0, glyphs=[['sunman', 960, 820, 3.0, 0.0]], title=None, z=[1.1, 1.2]))],
 93: [(None, *S('rock', mood='rock', bars=0, ground=False, glyphs=[['hole', 960, 900, 1.6, 0.0, True], ['bird', 960, 250, 2.0, 0.4]], speed=0.8)),
      ('w7', *S('rock', mood='rock', bars=0, ground=False, glyphs=[['tree', 960, 560, 3.2, 0.0], ['bird', 960, 150, 1.6, 0.6], ['snake', 820, 960, 1.4, 1.0, True], ['snake', 1100, 960, 1.4, 1.2, True]], labels=[['КӨК ӘЛЕМІ', 1250, 200, 2.6], ['ЖЕР ҮСТІ', 1250, 560, 3.6], ['ЖЕР АСТЫ', 1250, 930, 4.6]], speed=1.0))],
 94: [(None, *S('yurt3d', mood=M, yaw=[0.2, -0.2], R=[30, 26], dogs=0, lit=True)), ('w9', *S('paper', mood='paper', page='yurt', bars=0, **{'in': {'type': 'page', 'dur': 0.6}}))],
 95: [('t534.8', *S('cradle', mood=M, rock=0.2, baby=True, big=True, z=[1.0, 1.15])), ('w2', *face('boy', M, bg='yurt', size=700, f=1, eye='white', wool=True)), ('w5', *S('eye', mood=M, w=1700, slit=True, reflect='#cfe0ff', open=[0, 0.4])), ('w6', *face('boy', M, bg='yurt', size=1000, f=1, eye='white', wool=True, cx=650, cy=620, hits=[0.1]))],
 96: [(None, *S('endcard', mood=F, cta=4)), ],
 97: [('t554.2', *S('black', mood=F))],
}

ADD = {
 13: [('w6', *S('fireTwo', mood=F, z=[1.4, 1.45], x=[-300, -280]))],
 17: [('w4', *S('paper', mood='paper', page='quote', bars=0, toff=3.5, z=[1.12, 1.18], q=1.2))],
 18: [('w3', *S('belly', mood=F, days=9, toff=1.6, z=[1.3, 1.35], hud=dict(label='КҮН', count=[5, 9])))],
 19: [('w7', *S('corral', mood=M, n=5, z=[1.0, 1.0], x=[0, 60], shake=6))],
 20: [('w8', *S('knife', mood=F, z=[1.6, 1.7], toff=2))],
 24: [('w5', *S('rock', mood='rock', bars=0, toff=2.5, z=[1.25, 1.3], x=[250, 300], glyphs=[['woman', 520, 760, 2.0, 0.1], ['cradle', 820, 760, 2.0, 0.5], ['man', 1150, 760, 1.6, 0.9], ['man', 1400, 760, 2.6, 1.4]], measure=[1650, 820]))],
 27: [('w7', *S('hill', mood=M, who='old', moon=[1450, 220, 50], h=260, hx=1300, f=-1, hunch=0.7, yurts=[[700, 360, True]]))],
 29: [('w6', *S('wellWide', mood=G, man=False, z=[1.3, 1.5], flash=[0.05]))],
 30: [('w4', *S('asyq', mood='dawn', z=[1.6, 1.7], x=[60, 80]))],
 31: [('w4', *face('boy', 'dawn', bg='steppe', size=900, f=-1, cx=1250, cy=600, eye='red'))],
 36: [('w5', *S('pan', mood=F, v='close', z=[1.25, 1.3]))],
 40: [('w5', *face('wife', F, talk=True, size=640, f=-1, shiver=4, tear=True, z=[1.15, 1.2]))],
 42: [('w4', *S('corral', mood=M, calm=True, n=4, z=[1.3, 1.35], x=[200, 240]))],
 44: [('w5', *S('ride', mood='storm', v='wide', x0=900, x1=1500, h=170, z=[1.2, 1.2]))],
 50: [('w3', *S('aul', mood=F, mother=True, riders=9, rx=1250, dog=dict(x=1050, choke=0.8), toff=1.4, z=[1.3, 1.35], x=[-80, -60]))],
 52: [('w3', *face('youth', F, bg='steppe', talk=True, size=900, f=-1, cx=1250, cy=600))],
 59: [('w11', *S('wellWide', mood=G, man=False, tostik=dict(x=1300, at=-1), z=[1.2, 1.3], flash=[0.05]))],
 69: [('w9', *face('kenzh', G, bg='steppe', size=880, f=1, cx=640, cy=620))],
 70: [('w3', *S('palm', mood=G))],
 72: [('w5', *S('black', mood=M))],
 73: [('w2', *S('rock', mood='rock', bars=0, toff=1.5, z=[1.3, 1.4], ground=False, glyphs=[['hole', 960, 560, 2.4, 0.1, True], ['man', 960, 860, 1.4, 0.8]])), ('w6', *S('cavern', mood='under', tostik=300, z=[1.4, 1.5], x=[-300, -260]))],
 74: [('w8', *S('paper', mood='paper', page='soul', bars=0, toff=1.8, z=[1.1, 1.15]))],
 75: [('w5', *S('giantFace', mood='under', talk=True, size=560))],
 77: [('w14', *S('throne', mood='under', z=[1.2, 1.3], flicker=1))],
 78: [('w9', *S('flight', mood='under', z=[1.4, 1.5]))],
 80: [('w7', *face('youth', 'dawn', bg='steppe', size=640, f=1)), ('w14', *S('dawn', mood='dawn', z=[1.3, 1.35], x=[300, 330]))],
 81: [('w3', *S('aul', mood=G, kenzh=dict(x=470, old=True), z=[1.5, 1.55], x=[-480, -460]))],
 86: [('w6', *S('leg', mood=G, z=[1.3, 1.35], toff=1.5))],
 87: [('w10', *S('beds', mood=M, filled=True, dust=True, z=[1.3, 1.35], x=[300, 340]))],
 90: [('w4', *S('paper', mood='paper', page='hero', bars=0, good=4.0, toff=2.0, z=[1.04, 1.06], x=[-60, -40], y=[30, 30])), ('w14', *S('paper', mood='paper', page='hero', bars=0, good=0.4, toff=4, z=[1.1, 1.12], x=[100, 120], y=[50, 50]))],
 91: [('w5', *S('paper', mood='paper', page='map', bars=0, kg=-1, year=1.8, toff=2.2, z=[1.1, 1.12], x=[120, 140], y=[40, 40])), ('w8', *S('paper', mood='paper', page='map', bars=0, kg=-1, year=-2, toff=4, z=[1.18, 1.2], x=[-300, -290], y=[110, 110]))],
 92: [('w5', *S('rock', mood='rock', bars=0, toff=2.6, z=[1.2, 1.25], glyphs=[['woman', 560, 800, 2.4, 0.1], ['horse', 960, 800, 2.0, 0.6, True], ['cradle', 1360, 800, 2.2, 1.2]]))],
 93: [('w3', *S('rock', mood='rock', bars=0, ground=False, glyphs=[['bird', 960, 520, 4.0, 0.0], ['man', 960, 470, 1.2, 0.5]], speed=0.8)), ('w13', *S('rock', mood='rock', bars=0, ground=False, toff=2.6, z=[1.15, 1.2], y=[-120, -100], glyphs=[['tree', 960, 560, 3.2, 0.0], ['bird', 960, 150, 1.6, 0.6], ['snake', 820, 960, 1.4, 1.0, True], ['snake', 1100, 960, 1.4, 1.2, True]], labels=[['КӨК ӘЛЕМІ', 1250, 200, -1], ['ЖЕР ҮСТІ', 1250, 560, 0.6], ['ЖЕР АСТЫ', 1250, 930, 1.6]])),
      ('w16', *S('rock', mood='rock', bars=0, ground=False, toff=5, z=[1.0, 1.05], glyphs=[['tree', 960, 560, 3.2, 0.0], ['bird', 960, 150, 1.6, 0.0], ['snake', 820, 960, 1.4, 0.0, True], ['snake', 1100, 960, 1.4, 0.0, True], ['man', 760, 600, 1.2, 0.3]], labels=[['КӨК ӘЛЕМІ', 1250, 200, -1], ['ЖЕР ҮСТІ', 1250, 560, -1], ['ЖЕР АСТЫ', 1250, 930, -1]]))],
 96: [('w3', *S('endcard', mood=F, toff=3, cta=1.0, z=[1.08, 1.12])), ('w15', *S('endcard', mood=F, toff=8, cta=0, z=[1.2, 1.25], y=[80, 90]))],
}
for n, segs in ADD.items(): PLAN[n] = PLAN[n] + segs
# kid profile for row 32 uses boy shape (smaller): handled by template param kind
shots = []
def row_t(n, cut):
    r = rows[n]
    if cut is None: return r['s'] - 0.15
    if cut.startswith('w'): return r['words'][int(cut[1:])][1] - 0.12
    if cut.startswith('t'): return float(cut[1:])
for n in sorted(PLAN):
    for cut, tpl, prm in PLAN[n]:
        t0 = 0.0 if (n == 0 and cut == 't0') else row_t(n if n > 0 else 1, cut) if n > 0 else float(cut[1:])
        prm = dict(prm); prm['tpl'] = tpl
        if prm.get('talk') is True: prm['talk'] = [rows[n]['s'] - 0.05, rows[n]['e'] + 0.08]
        bars = prm.pop('bars', None); tin = prm.pop('in', None); mb = prm.pop('mb', None)
        sh = {'start': round(t0, 3), 'row': n, 'line': (rows[n]['vo'] if n > 0 else ''), 'scene': tpl, 'params': prm}
        if bars is not None: sh['bars'] = bars
        if tin: sh['in'] = tin
        if mb: sh['mb'] = mb
        shots.append(sh)
shots.sort(key=lambda s: s['start'])
for i, s in enumerate(shots):
    s['end'] = round(shots[i + 1]['start'], 3) if i + 1 < len(shots) else DUR
    s['id'] = f's{i + 1:03d}'
bad = [(s['id'], s['row'], round(s['end'] - s['start'], 2)) for s in shots if s['end'] - s['start'] < 0.25]
order = ['id', 'start', 'end', 'row', 'line', 'scene', 'bars', 'in', 'mb', 'params']
shots = [{k: s[k] for k in order if k in s} for s in shots]
json.dump({'title': 'ЕР ТӨСТІК', 'duration': DUR, 'shots': shots, 'music': []}, open(os.path.join(P, 'story', 'shots.json'), 'w'), ensure_ascii=False, indent=1)
d = sorted(s['end'] - s['start'] for s in shots)
print(len(shots), 'shots; median', round(d[len(d) // 2], 2), 's; per min', round(len(shots) / DUR * 60, 1), '; too short:', bad)
long = [(s['id'], s['row'], round(s['end'] - s['start'], 1)) for s in shots if s['end'] - s['start'] > 4.5]
print('long:', long)
