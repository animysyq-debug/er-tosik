// Mode 1 (second half) + Mode 2 / Mode 3 templates + title / scare / end.
import { E, layer, blurLayer, veil, clamp, lerp, prog, ease, noise, rng, alpha, mix, glow, circle, linGrad, radGrad } from '/engine/core.js';
import { fg, impact, travel } from '/engine/motion.js';
import { INK, EYE, OCHRE, ROCKRED, PAPER, TUSH, RED, SERIF, PAL, RIM, mouth, sil, redEye, skyGrad, moonDisk, hills, stars, fogBand, snow, embers, smoke, flick, godBeam, proj, redFlash, darken, sepia, grass } from './_zh_core.js';
import { person, horse, dog, deadMare, cradle, yurt, well, profile, bigEye, zhalmauyz, monsterFace, clawHand, shoiyn, samruk } from './_zh_chars.js';
import { steppe, yurtInt, underworld } from './_zh_sets.js';
import { rockBg, glyph, chisel, dotsLine, rockTitle, paperBg, doubleFrame, hatch, inkPath, serif, callout, pageTitle, belgi, hud, nameTag, burnTitle } from './_zh_modes.js';
import { camOf, post, GY, TPL as A, oldHand } from './_tpl_a.js';

export const TPL = {};
TPL.ride = (g, t, info, p) => {   // rider in a snowstorm / gallop
  const v = p.v || 'wide', md = p.mood || 'storm';
  if (v === 'wide') { const cam = camOf(t, info, p, { z: [1.0, 1.04], x: [-30, 30] }), xx = lerp(p.x0 ?? 300, p.x1 ?? 1600, t / info.dur);
    const r = steppe(g, t, cam, { mood: md, snow: 0, snowGround: true, crows: 0, moon: md === 'moon' ? [1500, 200, 50] : null });
    layer(g, cam, 1, g => horse(g, { x: xx, y: r.gy + 8, h: p.h || 110, f: 1, gait: 'gallop', ph: t * 9, tail: 'long', t, rim: r.rim, dir: [0, -1], rider: { kind: 'youth', h: 100 } }));
    layer(g, cam, 1.3, g => snow(g, t, p.snowN ?? 420, 2, 520, 0.85, 1.4));
  } else {   // medium tracking gallop; horse turns head
    const cam = camOf(t, info, p, { z: [1.12, 1.16], x: [0, 0], shake: 3 });
    const r = steppe(g, t, { ...cam, x: cam.x + t * 900 }, { mood: md, snowGround: true, crows: 0, fog: true, grass: true, moon: md === 'moon' ? [1500, 200, 50] : null });
    layer(g, cam, 1, g => horse(g, { x: E.W * 0.47, y: r.gy + 10, h: 420, f: 1, gait: 'gallop', ph: t * 9, tail: 'long', t, rim: r.rim, dir: [0.3, -1], nod: p.turn ? -0.5 * ease.inOut(prog(t, 0.2, 0.8)) : 0, eyeCol: p.eyeGlow ? '#dfe8ff' : undefined, rider: { kind: 'youth', h: 100 } }));
    layer(g, cam, 1.3, g => snow(g, t, 300, 4, 1600, 0.85, 1.6));
  }
  post(g, t, info, p);
};
TPL.brothers = (g, t, info, p) => {
  const v = p.v || 'valley';
  if (v === 'valley') { const cam = camOf(t, info, p, { z: [1.0, 1.12], x: [0, 30] });
    const r = steppe(g, t, cam, { mood: 'fog', moon: [1500, 180, 44], snowGround: true, snow: 90, crows: 1, hy: 0.72 });
    layer(g, cam, 1, g => { for (let i = 0; i < 8; i++) { const x = 420 + i * 150 + (i % 2) * 20, y = r.gy + 10 + (i % 3) * 6; horse(g, { x, y, h: 120, f: i % 2 ? 1 : -1, gait: 'stand', t: 0, rim: r.rim, dir: [0, -1], rider: { kind: 'bro', h: 100, eyes: true, eyeCol: '#e8eef8' } });
        g.fillStyle = 'rgba(230,238,250,.8)'; g.fillRect(x - 8, y - 112, 22, 4); }
      for (let i = 0; i < 6; i++) horse(g, { x: 300 + i * 260, y: r.gy - 30, h: 70, f: 1, gait: 'stand', t: 0, rim: null, eye: false }); });
  } else if (v === 'line') { const cam = camOf(t, info, p, { z: [1.0, 1.05], x: [-40, 40] }), u = t / info.dur;
    const r = steppe(g, t, cam, { mood: 'fire', sun: [1750, 760, 70], snowGround: true, crows: 3, hy: 0.78 });
    layer(g, cam, 1, g => { for (let i = 0; i < 9; i++) { const x = 1500 - i * 150 - u * 120 + 160, y = r.gy + 12;
        if (i === 0) { g.save(); g.globalAlpha = 0.7; g.fillStyle = '#000'; g.beginPath(); g.moveTo(x - 30, y + 2); g.lineTo(x + 30, y + 2); g.lineTo(x - 1300, y + 60); g.lineTo(x - 1340, y + 40); g.fill(); g.restore(); }
        horse(g, { x, y, h: 140, f: -1, gait: 'walk', ph: t * 6 + i, t, rim: r.rim, dir: [1, -0.2], shadow: i === 0, tail: i === 0 ? 'long' : null, rider: { kind: i === 0 ? 'youth' : 'bro', h: 100, eyeCol: i ? '#e8eef8' : undefined } }); } });
  }
  post(g, t, info, p);
};
TPL.aul = (g, t, info, p) => {   // aul at dusk; mother runs out and stops; riders arrive; dogs
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [30, -30] }), md = p.mood || 'fire';
  const r = steppe(g, t, cam, { mood: md, sun: md === 'fire' ? [300, 700, 60] : null, moon: md === 'moon' || md === 'fog' ? [300, 200, 50] : null, yurts: [[380, 300, true], [700, 250, true], [1650, 280, p.lit ?? false]], crows: 3, snowGround: true, hy: 0.78 });
  layer(g, cam, 1, g => {
    if (p.mother) { const run = ease.out(prog(t, 0, 1.4)); person(g, { kind: 'wife', x: lerp(560, 900, run), y: r.gy + 12, h: 260, f: 1, walk: run < 1 ? t * 8 : null, t, rim: r.rim, dir: [-1, -0.3], armF: run >= 1 ? [0.5, -0.6] : undefined }); }
    if (p.riders) for (let i = 0; i < p.riders; i++) horse(g, { x: (p.rx ?? 1250) + i * 85, y: r.gy + 10 + (i % 2) * 6, h: 150, f: -1, gait: p.approach ? 'walk' : 'stand', ph: t * 6 + i, t, rim: r.rim, dir: [-1, -0.3], tail: i === 0 ? 'long' : null, rider: { kind: i === 0 ? 'youth' : 'bro', h: 100, eyeCol: i ? '#e8eef8' : undefined } });
    if (p.dog) { const bark = p.dog.choke != null && t > p.dog.choke; dog(g, { x: p.dog.x ?? 1000, y: r.gy + 12, h: 70, f: 1, pose: bark ? 'flat' : 'stand', t, rim: r.rim, head: bark ? 0 : 1 }); }
    if (p.kenzh) person(g, { kind: 'kenzh', x: p.kenzh.x ?? 470, y: r.gy + 12, h: 280, f: 1, t, rim: r.rim, dir: [-1, -0.3], hunch: p.kenzh.old ? 0.3 : 0, armF: p.kenzh.armF, seed: 9 });
    if (p.tostik) person(g, { kind: 'youth', x: p.tostik.x, y: r.gy + 12, h: 300, f: p.tostik.f ?? -1, t, rim: r.rim, dir: [-1, -0.3], walk: p.tostik.walk ? t * 5 : null, seed: 4, eyeCol: p.tostik.eyeCol });
    if (p.horse) horse(g, { x: p.horse.x, y: r.gy + 12, h: 230, f: p.horse.f ?? -1, gait: 'stand', tail: 'long', t, rim: r.rim, dir: [-1, -0.3], rider: p.horse.rider ? { kind: 'youth', h: 100 } : null });
  });
  if (p.haze) { g.save(); const W2 = E.W; for (let y = 400; y < 900; y += 6) { const o = Math.sin(y * 0.08 + t * 6) * 4; g.drawImage(g.canvas, 0, y * E.PX, W2 * E.PX, 6 * E.PX, o * E.PX / E.PX, y, W2, 6); } g.restore(); }
  post(g, t, info, p);
};
TPL.wellWide = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-30, 30] });
  const r = steppe(g, t, cam, { mood: 'fog', moon: [1500, 230, 46], crows: 2, hy: 0.78, snowGround: true });
  layer(g, cam, 1, g => { well(g, E.W * 0.55, r.gy + 14, 300, r.rim, [0.5, -1]);
    if (p.man !== false) { const lean = ease.inOut(prog(t, 0, 1.5)); person(g, { kind: 'old', x: E.W * 0.55 - 220, y: r.gy + 12, h: 280, f: 1, t, rim: r.rim, dir: [0.5, -1], hunch: 0.6 + lean * 0.6 * (p.lean ?? 1), armF: [1.2 + lean * 0.3, -0.2], seed: 2 }); }
    if (p.tostik) { const k = clamp((t - (p.tostik.at || 0)) / 0.6); person(g, { kind: 'youth', x: p.tostik.x ?? 1600, y: r.gy - 70, h: 230, f: -1, t, rim: r.rim, dir: [-0.5, -1], alpha: k, eyeCol: '#ffffff' }); g.fillStyle = INK; g.beginPath(); g.ellipse(p.tostik.x ?? 1600, r.gy + 10, 300, 80, 0, Math.PI, 0); g.fill(); } });
  fogBand(g, t, 860, 90, '#6F9690', 0.25, 10, 9);
  post(g, t, info, p);
};
TPL.wellPOV = (g, t, info, p) => {   // from inside the well looking up
  const cam = camOf(t, info, p, { z: [1.0, 1.05], x: [0, 0], r: 0.02 }), cx = E.W / 2, cy = E.H * 0.42;
  g.fillStyle = '#020303'; g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 1, g => {
    for (let i = 14; i >= 0; i--) { const rr = 120 + i * i * 9; g.strokeStyle = `rgba(111,150,144,${0.05 + (14 - i) * 0.006})`; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.92, 0, 0, 6.283); g.stroke();
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 + i * 0.3; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92); g.lineTo(cx + Math.cos(a) * (rr + 30), cy + Math.sin(a) * (rr + 30) * 0.92); g.stroke(); } }
    g.save(); g.beginPath(); g.ellipse(cx, cy, 150, 138, 0, 0, 6.283); g.clip(); g.fillStyle = radGrad(g, cx, cy, 0, 160, ['#c8dcd6', '#6F9690', '#1D3B3E']); g.fillRect(cx - 200, cy - 200, 400, 400);
    if (p.face !== false) { sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - 130, cy - 150); g.lineTo(cx - 60, cy - 40); g.lineTo(cx + 70, cy - 40); g.lineTo(cx + 150, cy - 150); g.fill(); g.beginPath(); g.ellipse(cx + 4, cy + 4, 62, 74, 0.1, 0, 6.283); g.fill(); }, '#c8dcd6', [0, -1], 3); circle(g, cx - 20, cy - 2, 4, '#fff'); circle(g, cx + 26, cy - 4, 4, '#fff'); }
    g.restore();
    if (p.face !== false) { const pull = p.grip != null && t > p.grip ? ease.out(prog(t, p.grip, p.grip + 0.3)) * 60 : 0; sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - 34, cy + 50); g.quadraticCurveTo(cx - 20 + noise(t, 2) * 8, cy + 200 + pull, cx - 6 + noise(t * 0.7, 3) * 10, cy + 330 + pull * 1.5); g.lineTo(cx + 14, cy + 330 + pull * 1.5); g.quadraticCurveTo(cx + 26, cy + 200 + pull, cx + 40, cy + 50); g.fill(); }, '#9CC4B8', [0, -1], 3); }
    if (p.hand != null) { const k = ease.out(prog(t, p.hand, p.hand + 1.0)), grip = p.grip != null ? ease.out(prog(t, p.grip, p.grip + 0.25)) : 0, jerk = p.grip != null && t > p.grip ? impact(t, p.grip, { amp: 20 }) : { x: 0, y: 0 };
      clawHand(g, cx - 40 + jerk.x, lerp(E.H + 300, cy + 110, k) + jerk.y, 300, { t, grip, rim: '#9CC4B8', ang: -0.1 }); }
    if (p.rope) { const snap = p.ropeSnap != null && t > p.ropeSnap; g.strokeStyle = '#2a3a38'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 60, cy - 140); g.lineTo(cx + 64 + (snap ? noise(t * 10, 2) * 30 : 0), snap ? cy + 40 + (t - p.ropeSnap) * 900 : E.H); g.stroke(); }
  });
  post(g, t, info, p);
};
TPL.wellEyes = (g, t, info, p) => {   // darkness of the well, two pale/red eyes come closer; face emerges
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [0, 0] }), close = lerp(p.near?.[0] ?? 0.4, p.near?.[1] ?? 1, ease.inOut(t / info.dur));
  g.fillStyle = '#010202'; g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 1, g => { for (let i = 0; i < 5; i++) { const ph = (t * 0.3 + i / 5) % 1; g.strokeStyle = `rgba(150,200,190,${0.18 * (1 - ph)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(E.W / 2, 900, 100 + ph * 700, 20 + ph * 120, 0, 0, 6.283); g.stroke(); }
    if (p.face) { g.save(); g.globalAlpha = 0.35 + 0.4 * close; monsterFace(g, E.W / 2, E.H * 0.52, 300 * close + 150, { kind: 'zhal', t, open: p.talk ? 0.2 + mouth(info.globalT, p.talk[0], p.talk[1]) * 0.9 : 0.15, rim: '#6F9690' }); g.restore(); }
    else { const sp = 60 + 120 * close; redEye(g, E.W / 2 - sp, E.H * 0.45, 5 + 9 * close, t); redEye(g, E.W / 2 + sp, E.H * 0.45, 5 + 9 * close, t); } });
  post(g, t, info, p);
};
TPL.flashback = (g, t, info, p) => {   // sepia flash frames: mare, knife, red smile
  const which = p.which || 'mare';
  sepia(g, x => {
    if (which === 'mare') A.mare(x, t + 2, info, { knife: 0, drift: 4 });
    else if (which === 'knife') A.knife(x, t + 1, info, { z: [1.2, 1.3] });
    else if (which === 'walk') A.walk(x, t + 2, info, { mare: 1400, x0: 900, x1: 1150 });
  }, t, 0.9);
  if (which === 'smile') { g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); sepia(g, x => profile(x, E.W * 0.42, E.H * 0.55, 620, { kind: 'wife', f: 1, t, rim: '#FFB060', dir: [1, -0.3], redMouth: false }), t, 1);
    const m = [E.W * 0.42 + 6.2 * 44, E.H * 0.55 + 6.2 * 31]; g.fillStyle = '#c0141a'; g.beginPath(); g.ellipse(m[0] - 10, m[1], 46, 20, 0.1, 0, 6.283); g.fill(); glow(g, m[0], m[1], 140, '#ff2a1a', 0.5); }
  const fl = (t * 8) % 1 < 0.12; if (fl) redFlash(g, 0.6);
  post(g, t, info, p);
};
TPL.fogTwo = (g, t, info, p) => {   // Tostik and Ernazar face each other in fog
  const cam = camOf(t, info, p, { z: [1.02, 1.1], x: [0, 20] });
  const r = steppe(g, t, cam, { mood: 'fog', moon: [960, 260, 60], hy: 0.8, crows: 0, snowGround: true });
  layer(g, cam, 1, g => { person(g, { kind: 'youth', x: 640, y: r.gy + 12, h: 380, f: 1, t, rim: r.rim, dir: [0, -1], seed: 4, eyeCol: p.redEyes ? 'red' : undefined });
    person(g, { kind: 'old', x: 1280, y: r.gy + 12, h: 320, f: -1, t, rim: r.rim, dir: [0, -1], hunch: 0.85, seed: 1 }); });
  fogBand(g, t, 820, 140, '#6F9690', 0.35, 14, 3);
  if (p.ots) fg(g, cam, g => person(g, { kind: p.ots, x: p.ots === 'old' ? 1700 : 220, y: E.H + 700, h: 1800, f: p.ots === 'old' ? -1 : 1, t, rim: RIM.fog, eyes: false, shadow: false, hunch: p.ots === 'old' ? 0.8 : 0 }), { depth: 1.5, blur: 14 });
  post(g, t, info, p);
};
TPL.chase = (g, t, info, p) => {   // rider flees; long-armed shape on all fours far behind
  const cam = camOf(t, info, p, { z: [1.08, 1.12], shake: 4 }), sx = t * 1100;
  const r = steppe(g, t, { ...cam, x: cam.x + sx }, { mood: 'moon', moon: [1500, 200, 60], snowGround: true, crows: 0 });
  layer(g, cam, 1, g => { horse(g, { x: 1350, y: r.gy + 10, h: 230, f: 1, gait: 'gallop', ph: t * 10, tail: 'long', t, rim: r.rim, dir: [0.5, -1], rider: { kind: 'youth', h: 100 } });
    const cx = 380 + Math.sin(t * 1.3) * 60, ph = t * 11; g.save(); g.translate(cx, r.gy + 6); sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, -90, 110, 40, -0.15, 0, 6.283); g.fill();
      for (let i = 0; i < 4; i++) { const a = Math.sin(ph + i * 1.6) * 0.7, bx = -80 + i * 55; g.lineWidth = 12; g.beginPath(); g.moveTo(bx, -90); g.lineTo(bx + Math.sin(a) * 90, -10); g.lineTo(bx + Math.sin(a) * 90 + 40, 0); g.stroke(); }
      g.beginPath(); g.ellipse(120, -130, 30, 34, 0.3, 0, 6.283); g.fill(); g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(100 + i * 3, -150); g.quadraticCurveTo(60 - i * 8, -140 + noise(t * 4 + i, 3) * 20, -40 - i * 14, -110 + noise(t * 3 + i, 5) * 30); g.stroke(); } }, r.rim, [0.5, -1], 4);
    redEye(g, 136, -134, 4, t); redEye(g, 124, -136, 3.5, t); g.restore(); });
  layer(g, cam, 1.4, g => { snow(g, t, 220, 6, -1400, 0.8, 1.5); g.strokeStyle = 'rgba(220,230,255,.18)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = 200 + i * 60, x = ((i * 377 - t * 2600) % 2600 + 2600) % 2600 - 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 260, y); g.stroke(); } });
  post(g, t, info, p);
};
TPL.hole = (g, t, info, p) => {   // the ground opens; horse and rider plunge
  const cam = camOf(t, info, p, { z: [1.0, 1.15], hits: [0.25], hitAmp: 24, shake: 6 }), k = ease.out(prog(t, 0.2, 1.4)), fall = ease.in(prog(t, 1.0, info.dur));
  const r = steppe(g, t, cam, { mood: 'moon', moon: [1500, 200, 60], snowGround: true, crows: 0 });
  layer(g, cam, 1, g => { g.save(); g.translate(E.W / 2, r.gy + 70); g.fillStyle = '#000'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, rr = 520 * k * (0.8 + 0.25 * noise(i * 0.7, 2)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.18); } g.fill();
    g.strokeStyle = alpha(RIM.moon, 0.5); g.lineWidth = 2; g.stroke(); g.restore();
    if (fall < 1) horse(g, { x: E.W / 2 - 200 + fall * 160, y: r.gy + 40 + fall * 600, h: 200 * (1 - fall * 0.5), f: 1, gait: 'gallop', ph: t * 10, tail: 'long', t, rim: r.rim, rider: { kind: 'youth', h: 100 } });
    const rr = rng(4); for (let i = 0; i < 30; i++) { g.fillStyle = INK; const a = rr() * 6.283, d = 520 * k * rr(); g.fillRect(E.W / 2 + Math.cos(a) * d, r.gy + 70 + Math.sin(a) * d * 0.18 + fall * 400 * rr(), 10, 10); } });
  post(g, t, info, p);
};
TPL.cavern = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-40, 40] });
  const r = underworld(g, t, cam);
  layer(g, cam, 1, g => { for (let i = 0; i < (p.n ?? 9); i++) { const x = 180 + i * 190 + (i % 3) * 30; person(g, { kind: i % 3 === 0 ? 'bald' : i % 3 === 1 ? 'bro' : 'aje', x, y: r.gy + 10 - (i % 2) * 20, h: 220 + (i % 3) * 30, f: i % 2 ? 1 : -1, t, rim: r.rim, dir: [0, -1], eyeCol: i % 4 === 0 ? 'red' : '#999', alpha: 0.95, seed: i }); }
    if (p.tostik) person(g, { kind: 'youth', x: p.tostik, y: r.gy + 12, h: 340, f: 1, t, rim: '#FFB060', dir: [0, -1], seed: 4 }); });
  layer(g, cam, 1.1, g => fogBand(g, t, r.gy - 20, 100, '#8a1a10', 0.35, 10, 4));
  post(g, t, info, p);
};
TPL.throne = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [0, -20], y: [40, 0] });
  const r = underworld(g, t, cam);
  layer(g, cam, 1, g => { shoiyn(g, { x: E.W * (p.gx ?? 0.55), y: r.gy + 30, h: p.gh || 540, t, rim: r.rim, lean: p.lean ? ease.inOut(prog(t, 0, 2)) : 0 });
    if (p.tostik) person(g, { kind: 'youth', x: E.W * 0.2, y: r.gy + 12, h: 260, f: 1, t, rim: '#FFB060', dir: [1, -0.3], seed: 4 });
    if (p.sniff) for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1; g.strokeStyle = `rgba(255,120,80,${0.3 * (1 - ph)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(E.W * 0.5 - ph * 500, 380 + i * 20); g.quadraticCurveTo(E.W * 0.45 - ph * 500, 360 + i * 20 + Math.sin(t * 3 + i) * 20, E.W * 0.4 - ph * 500, 380 + i * 20); g.stroke(); } });
  post(g, t, info, p);
};
TPL.giantFace = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.12], x: [0, 0] });
  blurLayer(g, 12, g => underworld(g, t, { z: 1, x: 0, y: 0 })); veil(g, '#000', 0.35);
  layer(g, cam, 1, g => monsterFace(g, E.W / 2, E.H * 0.55, p.size || 380, { kind: p.kind || 'giant', t, open: p.talk ? 0.1 + mouth(info.globalT, p.talk[0], p.talk[1]) * 0.9 : (p.open ?? 0.3), rim: p.rim || RIM.under }));
  post(g, t, info, p);
};
TPL.chest = (g, t, info, p) => {   // dark water, hidden chest, crack
  const cam = camOf(t, info, p, { z: [1.0, 1.12] }), crack = p.crack != null && t > p.crack;
  g.fillStyle = '#030101'; g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 1, g => { glow(g, E.W / 2, 500, 700, '#8a1a10', 0.4); g.fillStyle = '#0a0304'; g.fillRect(-E.W, 640, E.W * 3, 800);
    for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(255,90,50,${0.15 + 0.1 * Math.sin(t * 2 + i)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(200 + i * 160 + noise(t + i, 2) * 30, 680 + i * 30 % 200); g.lineTo(320 + i * 160 + noise(t + i, 3) * 30, 680 + i * 30 % 200); g.stroke(); }
    const lift = ease.out(prog(t, 0.3, 1.6)); g.save(); g.translate(E.W / 2, 700 - lift * 120);
    sil(g, (g, c) => { g.fillStyle = c; g.fillRect(-200, -130, 400, 200); g.beginPath(); g.ellipse(0, -130, 200, 50, 0, Math.PI, 0); g.fill(); }, '#FF6A3A', [0, -1], 4);
    g.strokeStyle = alpha('#E0482A', 0.7); g.lineWidth = 3; g.strokeRect(-180, -110, 360, 160);
    if (crack) { const k = prog(t, p.crack, p.crack + 0.3); g.strokeStyle = '#FFE1A0'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -170); g.lineTo(20, -100); g.lineTo(-20, -40); g.lineTo(15, 60); g.stroke(); glow(g, 0, -60, 300 * k, '#FF3D2A', 0.8 * (1 - k * 0.5)); }
    g.restore(); });
  post(g, t, info, p);
};
TPL.nest = (g, t, info, p) => {   // eagle nest; chicks; Samruk lands blotting the light
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [0, -20] }), land = ease.out(prog(t, 0, info.dur * 0.7));
  const r = underworld(g, t, cam);
  layer(g, cam, 1, g => { g.fillStyle = INK; g.fillRect(E.W * 0.5 - 40, 600, 80, 600); g.beginPath(); g.ellipse(E.W * 0.5, 600, 420, 90, 0, 0, 6.283); g.fill();
    g.strokeStyle = alpha(r.rim, 0.5); g.lineWidth = 3; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(E.W * 0.5 - 400 + i * 40, 580 + (i % 3) * 10); g.lineTo(E.W * 0.5 - 360 + i * 40, 560 + (i % 2) * 30); g.stroke(); }
    for (let i = 0; i < 3; i++) { const x = E.W * 0.5 - 140 + i * 140, beak = Math.max(0, Math.sin(t * 6 + i * 2)); sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, 530, 40, 46, 0, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(x + 20, 500); g.lineTo(x + 60, 490 - beak * 10); g.lineTo(x + 24, 510); g.lineTo(x + 58, 515 + beak * 10); g.fill(); }, r.rim, [0, -1], 3); }
    samruk(g, E.W * 0.5, lerp(-200, 330, land), lerp(1600, 1300, land), t, r.rim, 1); });
  post(g, t, info, p);
};
TPL.flight = (g, t, info, p) => {   // upward flight through darkness (perspective tunnel)
  const fade = p.toBlack != null ? prog(t, p.toBlack, p.toBlack + 0.15) : 0;
  g.fillStyle = '#020101'; g.fillRect(0, 0, E.W, E.H);
  for (let i = 0; i < 26; i++) { const z = ((i * 40 - t * 260) % 1040 + 1040) % 1040 + 20, s = 900 / z; g.strokeStyle = `rgba(184,54,26,${Math.min(0.5, 2 / s * 0.2 + 0.05)})`; g.lineWidth = Math.max(1, s * 6);
    g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.283, rr = 700 * (1 + 0.15 * noise(k + i, 3)) * s; g.lineTo(E.W / 2 + Math.cos(a) * rr, E.H / 2 + Math.sin(a) * rr); } g.stroke(); }
  glow(g, E.W / 2, E.H / 2, 300, '#B8361A', 0.3);
  const cam = camOf(t, info, p, { z: [1.0, 1.06], shake: 3 });
  layer(g, cam, 1, g => { samruk(g, E.W / 2, E.H * 0.55, 1500, t, '#FF6A3A', 1.4); person(g, { kind: 'youth', x: E.W / 2 + 20, y: E.H * 0.55 - 20, h: 160, f: 1, sit: true, t, rim: '#FFB060', armF: p.knife != null && t > p.knife ? [2.2, -1.6] : [1.6, -0.6], hold: p.knife != null && t > p.knife ? 'knife' : null, shadow: false }); });
  darken(g, fade);
  post(g, t, info, p);
};
TPL.dawn = (g, t, info, p) => {   // burst onto the steppe at dawn
  const cam = camOf(t, info, p, { z: [1.15, 1.0], x: [0, 0], y: [80, 0] }), u = ease.out(prog(t, 0, 1.2));
  const r = steppe(g, t, cam, { mood: 'dawn', sun: [960, 760, 80], crows: 5, hy: 0.78, snowGround: true });
  layer(g, cam, 0.4, g => godBeam(g, 960, 760, 100, 960, -200, 1400, '#FFE1A0', 0.25));
  layer(g, cam, 1, g => { samruk(g, lerp(960, 1300, u), lerp(1100, 380, u), 900, t, r.rim, 1.2); person(g, { kind: 'youth', x: lerp(960, 1300, u) + 10, y: lerp(1100, 380, u) - 14, h: 100, f: 1, sit: true, t, rim: r.rim, shadow: false }); });
  if (t < 0.3) { g.fillStyle = `rgba(255,240,210,${1 - t / 0.3})`; g.fillRect(0, 0, E.W, E.H); }
  post(g, t, info, p);
};
TPL.leg = (g, t, info, p) => {   // Tostik's leg: whole, no scar (dashed red circle)
  const cam = camOf(t, info, p, { z: [1.0, 1.1] });
  blurLayer(g, 10, g => steppe(g, t, { z: 1.3, x: 0, y: 200 }, { mood: 'fog', crows: 0 })); veil(g, '#000', 0.3);
  layer(g, cam, 1, g => { person(g, { kind: 'youth', x: 960, y: E.H - 20, h: 2600, f: 1, t, rim: RIM.fog, dir: [0.5, -1], eyes: false, shadow: false });
    const k = ease.out(prog(t, 0.6, 1.4)); g.save(); g.setLineDash([14, 10]); g.strokeStyle = '#FF3D2A'; g.lineWidth = 4; g.beginPath(); g.ellipse(1010, 860, 190 * k + 1, 120 * k + 1, 0, 0, 6.283 * k); g.stroke(); g.restore();
    if (k > 0.9) { g.save(); g.font = `700 36px "${SERIF}"`; g.fillStyle = '#FF3D2A'; g.textAlign = 'left'; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillText('ТЫРТЫҚ ЖОҚ', 1230, 720); g.restore(); } });
  post(g, t, info, p);
};
// ---------- title / scare / black / end ----------
TPL.title = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.05], hits: [p.slam ?? 0.3], hitAmp: 22 });
  layer(g, cam, 0.5, g => { g.fillStyle = '#120404'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); const r = rng(8); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${60 + r() * 60},${10 + r() * 20},10,${0.2 + r() * 0.3})`; g.fillRect(r() * E.W * 1.4 - E.W * 0.2, r() * E.H * 1.4 - E.H * 0.2, 3 + r() * 9, 1 + r() * 3); }
    glow(g, E.W / 2, E.H * 0.5, 900, '#B8361A', 0.35 * flick(t)); });
  layer(g, cam, 1, g => { burnTitle(g, t, 'ЕР ТӨСТІК', p.sub ?? 'ЖЫЛАМАҒАН БАЛА', p.slam ?? 0.3); embers(g, t, E.W / 2, E.H * 0.75, 50, 3, 1400); });
  post(g, t, info, p);
};
TPL.scare = (g, t, info, p) => {   // jumpscare frame
  g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H);
  const sh = 14 * Math.exp(-t * 6), sc = 1 + 0.12 * Math.exp(-t * 5);
  g.save(); g.translate(E.W / 2 + noise(t * 40, 1) * sh, E.H / 2 + noise(t * 40, 2) * sh); g.scale(sc, sc); g.translate(-E.W / 2, -E.H / 2);
  glow(g, E.W / 2, E.H / 2, 900, '#8a0a08', 0.5);
  if (p.kind === 'hand') { redEye(g, E.W / 2 - 160, E.H * 0.28, 14, t); redEye(g, E.W / 2 + 160, E.H * 0.28, 14, t); clawHand(g, E.W / 2, E.H * 1.02, 620, { t, grip: 0.05, rim: '#e8f2ff', ang: 0.05, dir: [0.4, -1] }); }
  else if (p.kind === 'eyes') { redEye(g, E.W / 2 - 220, E.H * 0.45, 26, t); redEye(g, E.W / 2 + 220, E.H * 0.45, 26, t); }
  else if (p.kind === 'wife') { glow(g, E.W * 0.75, E.H * 0.45, 700, '#ffb080', 0.5); profile(g, E.W * 0.38, E.H * 0.62, 980, { kind: 'wife', f: 1, t, rim: '#ffd0a0', rimW: 9, dir: [1, -0.3], redMouth: true, talk: 1, eye: 'red' }); }
  else monsterFace(g, E.W / 2, E.H * 0.52, p.size || 520, { kind: p.kind || 'zhal', t, open: 0.9 + 0.1 * Math.sin(t * 30), rim: p.rim || '#B8CBEA' });
  g.restore();
  redFlash(g, 0.5 * Math.exp(-t * 4));
  post(g, t, info, p);
};
TPL.black = (g, t, info, p) => { g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); if (p.ember) glow(g, E.W / 2, E.H * 0.6, 200, '#B8361A', 0.15 * flick(t)); post(g, t, info, p); };
TPL.endcard = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.04] });
  layer(g, cam, 0.5, g => { g.fillStyle = '#0a0304'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W / 2, E.H * 0.45, 800, '#B8361A', 0.25 * flick(t)); });
  layer(g, cam, 1, g => { burnTitle(g, t, 'ҮРЕЙ', null, 0.2, { size: 200, y: E.H * 0.36 });
    const k = clamp((t - 1.2) / 0.5); serif(g, 'Жер астынан шыққан — Төстік пе, әлде басқа біреу ме?', E.W / 2, E.H * 0.6, { size: 40, italic: true, col: '#EFE6D2', a: k });
    const k2 = clamp((t - (p.cta ?? 3)) / 0.4); g.save(); g.globalAlpha = k2; g.fillStyle = '#A3161B'; g.fillRect(E.W / 2 - 220, E.H * 0.7, 440, 70); g.restore(); serif(g, 'ТІРКЕЛ  ·  ПІКІРГЕ ЖАЗ', E.W / 2, E.H * 0.7 + 36, { size: 30, weight: 700, spacing: 4, col: '#EFE6D2', a: k2 }); });
  post(g, t, info, p);
};
// ---------- MODE 2: petroglyphs ----------
// p.glyphs: [[name, x, y, s, start, red?]], p.title, p.sub, p.fromFire
TPL.rock = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [0, 30], drift: 4 });
  rockBg(g, cam);
  layer(g, cam, 1, g => {
    if (p.ground !== false) dotsLine(g, 160, 1760, p.groundY ?? 860, OCHRE, prog(t, 0, 1.2));
    for (const [name, x, y, s, st, red] of p.glyphs || []) glyph(g, name, x, y, s * 1.55, prog(t, st ?? 0.1, (st ?? 0.1) + (p.speed ?? 1.2)), red ? ROCKRED : OCHRE, t, x + y, 10);
    if (p.title) rockTitle(g, p.title, p.sub, t, p.titleAt ?? 0.4);
    if (p.labels) for (const [str, x, y, st] of p.labels) { const a = clamp((t - st) / 0.5); g.save(); g.globalAlpha = a; g.font = `400 30px "${SERIF}"`; g.textAlign = 'left'; if ('letterSpacing' in g) g.letterSpacing = '5px'; g.fillStyle = OCHRE; g.fillText(str, x, y); g.restore(); }
    if (p.measure) { const k = prog(t, 0.3, info.dur); for (let i = 0; i < 8; i++) { const a = clamp(k * 8 - i); if (a <= 0) continue; g.globalAlpha = a; chisel(g, [[p.measure[0] - 30, p.measure[1] - i * 50], [p.measure[0] + 30, p.measure[1] - i * 50]], 1, OCHRE, 5, i); } g.globalAlpha = 1; }
  });
  if (p.fromFire) { const k = 1 - prog(t, 0, 0.9); if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, E.W / 2, E.H * 0.8, 1200, '#F39A3E', 0.6 * k * flick(t)); g.restore(); } }
  post(g, t, info, p);
};
// ---------- MODE 3: engraving pages ----------
TPL.paper = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.04], x: [0, -20], drift: 3 }), pg = p.page;
  paperBg(g, false);
  layer(g, cam, 1, g => { (PAGES[pg] || (() => {}))(g, t, info, p); });
  doubleFrame(g);
  post(g, t, info, p);
};
const ink = (g, fn, w = 3) => inkPath(g, g => { g.beginPath(); fn(g); }, w);
const PAGES = {};
PAGES.quote = (g, t, info, p) => {   // «Кемпір бие төстігін жеп, жүкті болды»
  const k = clamp((t - 0.2) / 0.6);
  // engraving: woman + brisket in an oval vignette
  g.save(); g.beginPath(); g.ellipse(E.W / 2, 440, 360, 230, 0, 0, 6.283); g.clip(); hatch(g, g => { g.beginPath(); g.rect(0, 0, E.W, E.H); }, 9, 0.2, '#1D1712', 1, 0.5);
  g.fillStyle = PAPER; g.beginPath(); g.ellipse(E.W / 2, 470, 300, 180, 0, 0, 6.283); g.fill(); g.restore();
  inkPath(g, g => { g.beginPath(); g.ellipse(E.W / 2, 440, 360, 230, 0, 0, 6.283); }, 3);
  person(g, { kind: 'wife', x: E.W / 2 - 80, y: 640, h: 330, f: 1, sit: true, t, rim: null, eyes: false, shadow: false, armF: [1.4, -0.9] });
  g.fillStyle = RED; g.beginPath(); g.ellipse(E.W / 2 + 70, 560, 70, 34, 0.1, 0, 6.283); g.fill(); hatch(g, g => { g.beginPath(); g.ellipse(E.W / 2 + 70, 560, 70, 34, 0.1, 0, 6.283); }, 6, -0.6, '#4a0a0c', 1.4);
  serif(g, '«Кемпір бие ', E.W / 2 - 150, 820, { size: 50, italic: true, align: 'right', a: k }); serif(g, 'төстігін', E.W / 2 - 150, 820, { size: 50, italic: true, align: 'left', col: RED, a: k, weight: 700 });
  serif(g, ' жеп, жүкті болды»', E.W / 2 + 70, 820, { size: 50, italic: true, align: 'left', a: k });
  serif(g, '— ЕРТЕГІДЕН —', E.W / 2, 900, { size: 24, spacing: 8, col: RED, a: clamp((t - 0.8) / 0.5) });
  if (p.q) { const k2 = clamp((t - p.q) / 0.4); serif(g, '?', E.W / 2 + 480, 470, { size: 220, weight: 700, col: RED, a: k2 }); }
};
PAGES.well = (g, t, info, p) => {   // engraving cross-section of the well (diagram)
  pageTitle(g, 'ҚҰДЫҚ', 'қимасы', clamp(t / 0.5));
  const cx = E.W * 0.42, top = 300, bot = 960, k = prog(t, 0.2, 1.6);
  hatch(g, g => { g.beginPath(); g.rect(cx - 420, top, 260, bot - top); g.rect(cx + 160, top, 260, bot - top); }, 8, 0.8);
  hatch(g, g => { g.beginPath(); g.rect(cx - 160, lerp(top, bot, 0.82), 320, 60); }, 5, 0, '#1D1712', 1);
  ink(g, g => { g.moveTo(cx - 160, top - 40); g.lineTo(cx - 160, bot); g.moveTo(cx + 160, top - 40); g.lineTo(cx + 160, bot); g.moveTo(cx - 200, top - 40); g.lineTo(cx + 200, top - 40); g.moveTo(cx - 180, top - 40); g.lineTo(cx - 170, top - 200); g.lineTo(cx + 170, top - 200); g.lineTo(cx + 180, top - 40); });
  ink(g, g => { g.moveTo(cx, top - 200); g.lineTo(cx, lerp(top - 200, 700, k)); }, 1.5);
  // the hand + eyes in red at the bottom
  g.save(); g.globalAlpha = k; g.strokeStyle = RED; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 40, bot - 70); g.lineTo(cx - 30, 760); g.lineTo(cx - 60, 720); g.moveTo(cx - 30, 760); g.lineTo(cx - 10, 715); g.moveTo(cx - 30, 760); g.lineTo(cx + 14, 726); g.stroke();
  circle(g, cx + 50, bot - 120, 9, RED); circle(g, cx + 90, bot - 120, 9, RED); g.restore();
  callout(g, 1, 'шелек', cx, 700, cx + 560, 380, prog(t, 0.8, 1.6));
  callout(g, 2, 'сақалдан ұстаған қол', cx - 30, 760, cx + 560, 560, prog(t, 1.4, 2.2), true);
  callout(g, 3, 'түптегі көздер', cx + 70, bot - 120, cx + 560, 740, prog(t, 2.0, 2.8), true);
  // depth ruler + counter
  ink(g, g => { g.moveTo(cx - 470, top); g.lineTo(cx - 470, bot); for (let i = 0; i <= 8; i++) { g.moveTo(cx - 485, lerp(top, bot, i / 8)); g.lineTo(cx - 455, lerp(top, bot, i / 8)); } }, 2);
  serif(g, '? құлаш', cx - 500, lerp(top, bot, prog(t, 0.4, 2.4)), { size: 34, align: 'right', col: RED, weight: 700 });
};
PAGES.zhal = (g, t, info, p) => {   // creature plate with numbered callouts
  pageTitle(g, 'ЖАЛМАУЫЗ КЕМПІР', 'сипаттамасы', clamp(t / 0.5));
  const cx = E.W * 0.42, base = 980;
  g.save(); g.translate(cx, base); g.scale(5.6, 5.6);
  const body = g => { g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-34, -40, -26, -78, 0, -92); g.bezierCurveTo(18, -96, 30, -84, 28, -70); g.bezierCurveTo(30, -40, 30, -20, 34, 0); g.closePath(); };
  g.fillStyle = RED; body(g); g.fill(); g.restore();
  g.save(); g.translate(cx, base); g.scale(5.6, 5.6); hatch(g, body, 1.4, 0.3, '#3a0608', 0.25); inkPath(g, body, 0.5); g.restore();
  g.save(); g.translate(cx, base); g.scale(5.6, 5.6); g.strokeStyle = TUSH; g.lineWidth = 0.6; for (let i = 0; i < 16; i++) { const x0 = 12 + i * 1.3, y0 = -94 + i * 0.6; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - 6, y0 + 20, x0 - 14, y0 + 40, x0 - 18, y0 + 62 + (i % 4) * 6); g.stroke(); }
  g.fillStyle = TUSH; g.beginPath(); g.ellipse(26, -86, 9, 11, 0.5, 0, 6.283); g.fill(); g.lineWidth = 1; g.beginPath(); g.moveTo(-18, -70); g.lineTo(-24, 2); g.moveTo(-18, -70); g.lineTo(-16, -104); g.stroke(); g.beginPath(); g.ellipse(-16, -112, 7, 8, 0, 0, 6.283); g.stroke();
  g.strokeStyle = RED; g.lineWidth = 1; g.beginPath(); g.moveTo(31, -79); g.quadraticCurveTo(36, -66, 33, -56); g.stroke();
  g.strokeStyle = TUSH; g.lineWidth = 1.2; g.beginPath(); g.moveTo(16, -74); g.lineTo(38, -60); g.lineTo(52, -40); for (let i = 0; i < 4; i++) { g.moveTo(52, -40); g.lineTo(56 + i * 3, -30 + i * 2); } g.stroke(); g.restore();
  circle(g, cx + 30 * 5.6, base - 89 * 5.6, 6, RED);
  callout(g, 1, 'бас сүйекті таяқ', cx - 16 * 5.6, base - 112 * 5.6, 560, 330, prog(t, 0.5, 1.2));
  callout(g, 2, 'жыландай ұзын тіл', cx + 34 * 5.6, base - 62 * 5.6, cx + 520, 430, prog(t, 1.0, 1.7), true);
  callout(g, 3, 'сүйек саусақтар', cx + 54 * 5.6, base - 36 * 5.6, cx + 520, 650, prog(t, 1.5, 2.2));
  callout(g, 4, 'құдық түбінде тұрады', cx + 10, base - 10, cx + 520, 870, prog(t, 2.0, 2.7), true);
};
PAGES.soul = (g, t, info, p) => {   // Shoiynkulak: the soul is kept elsewhere
  pageTitle(g, 'ШОЙЫНҚҰЛАҚ', 'жаны қайда?', clamp(t / 0.5));
  g.save(); g.translate(E.W * 0.3, 960); g.scale(6.5, 6.5); inkPath(g, g => { g.beginPath(); g.moveTo(-34, 0); g.bezierCurveTo(-40, -50, -30, -90, 0, -94); g.bezierCurveTo(30, -90, 40, -50, 34, 0); g.moveTo(15, -104); g.arc(2, -104, 13, 0, 6.283); }, 0.6); hatch(g, g => { g.beginPath(); g.moveTo(-34, 0); g.bezierCurveTo(-40, -50, -30, -90, 0, -94); g.bezierCurveTo(30, -90, 40, -50, 34, 0); g.closePath(); }, 2, 0.8, TUSH, 0.3);
  for (const sx of [-1, 1]) { g.fillStyle = '#5a5048'; g.beginPath(); g.ellipse(2 + sx * 17, -106, 7, 12, sx * 0.3, 0, 6.283); g.fill(); inkPath(g, g => { g.beginPath(); g.ellipse(2 + sx * 17, -106, 7, 12, sx * 0.3, 0, 6.283); }, 0.5); }
  inkPath(g, g => { g.beginPath(); g.arc(0, -55, 9, 0, 6.283); }, 0.5); g.setLineDash([2, 2]); g.restore();
  const k = prog(t, 0.6, 2.0), x0 = E.W * 0.3, y0 = 960 - 55 * 6.5, x1 = E.W * 0.72, y1 = 640;
  g.save(); g.setLineDash([12, 9]); g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, 250, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 120); g.stroke(); g.restore();
  serif(g, 'жаны', x0, y0, { size: 28, italic: true, col: RED });
  if (k > 0.95) { hatch(g, g => { g.beginPath(); g.rect(x1 - 130, y1 - 60, 260, 150); }, 6, 0.7); inkPath(g, g => { g.beginPath(); g.rect(x1 - 130, y1 - 60, 260, 150); g.moveTo(x1 - 130, y1); g.lineTo(x1 + 130, y1); }, 3); circle(g, x1, y1 + 20, 16, RED); }
  callout(g, 1, 'темір құлақ', x0 + 19 * 6.5, 960 - 106 * 6.5, x0 + 420, 300, prog(t, 0.3, 1.0));
  callout(g, 2, 'жан — сандықта', x1 + 130, y1, x1 + 140, y1 + 220, prog(t, 2.0, 2.6), true);
};
PAGES.hero = (g, t, info, p) => {   // documentary: hero on horseback, slow parallax
  pageTitle(g, 'ЕР ТӨСТІК', 'қазақ ертегісі', clamp(t / 0.6));
  const px = -t * 12;
  g.save(); g.translate(px * 0.4, 0); hatch(g, g => { g.beginPath(); g.moveTo(0, 820); for (let x = 0; x <= E.W + 100; x += 40) g.lineTo(x, 780 - Math.abs(noise(x * 0.004, 3)) * 160); g.lineTo(E.W + 100, 1000); g.lineTo(0, 1000); g.closePath(); }, 9, 0.4, TUSH, 1, 0.8); g.restore();
  g.save(); g.translate(E.W * 0.5 + px, 900); g.scale(3.4, 3.4);
  horse(g, { x: 0, y: 0, h: 150, f: 1, gait: 'stand', t: 0, rim: null, eye: false, shadow: false, tail: 'long', rider: { kind: 'youth', h: 100, eyes: false } });
  g.restore();
  g.save(); g.globalCompositeOperation = 'source-atop'; g.restore();
  callout(g, 1, 'Шалқұйрық — сөйлейтін тұлпар', E.W * 0.5 + px - 40, 760, E.W * 0.3, 560, prog(t, 1.0, 1.8));
  callout(g, 2, 'жақсылықтың батыры', E.W * 0.5 + px + 40, 540, E.W * 0.82, 380, prog(t, p.good ?? 4, (p.good ?? 4) + 0.8), true);
  serif(g, 'ЕҢ ҰЗЫН · ЕҢ КӨНЕ', E.W * 0.8, 880, { size: 32, col: RED, weight: 700, spacing: 4, a: clamp((t - 0.5) / 0.4) });
};
PAGES.map = (g, t, info, p) => {   // Kazakh and Kyrgyz lands highlighted
  pageTitle(g, 'ҚАЗАҚ  ·  ҚЫРҒЫЗ', 'сюжеттің таралуы', clamp(t / 0.5));
  const kz = [[420, 380], [700, 300], [1000, 320], [1250, 300], [1420, 420], [1380, 560], [1180, 640], [960, 700], [760, 680], [560, 620], [430, 520]];
  const kg = [[1060, 720], [1220, 690], [1360, 720], [1300, 790], [1120, 800]];
  const poly = (pts) => g => { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(q[0] + noise(q[0], 2) * 6, q[1] + noise(q[1], 3) * 6); g.closePath(); };
  hatch(g, g => { g.beginPath(); g.rect(260, 240, 1400, 640); }, 14, 0.2, TUSH, 0.8, 0.35);
  const k1 = prog(t, 0.3, 1.2), k2 = prog(t, p.kg ?? 1.2, (p.kg ?? 1.2) + 0.8);
  g.save(); g.globalAlpha = k1; g.fillStyle = '#d8c39a'; poly(kz)(g); g.fill(); hatch(g, poly(kz), 6, -0.6, TUSH, 1.2, 0.6); g.restore(); inkPath(g, poly(kz), 3, TUSH, k1);
  g.save(); g.globalAlpha = k2; g.fillStyle = alpha(RED, 0.75); poly(kg)(g); g.fill(); g.restore(); inkPath(g, poly(kg), 3, RED, k2);
  serif(g, 'ҚАЗАҚ ДАЛАСЫ', 900, 480, { size: 40, spacing: 8, a: k1, weight: 700 }); serif(g, '«Эр Төштүк»', 1500, 840, { size: 34, italic: true, col: RED, a: k2 });
  const yr = Math.round(lerp(1800, 1885, prog(t, p.year ?? 3, (p.year ?? 3) + 1.2))); if (t > (p.year ?? 3)) { serif(g, String(yr), 520, 820, { size: 72, weight: 700, col: RED }); serif(g, 'В. Радлов жазып алды', 520, 880, { size: 28, italic: true }); }
};
PAGES.yurt = (g, t, info, p) => {   // engraving of a yurt in an oval, closing question
  g.save(); g.beginPath(); g.ellipse(E.W / 2, 470, 400, 260, 0, 0, 6.283); g.clip(); hatch(g, g => { g.beginPath(); g.rect(0, 0, E.W, E.H); }, 7, 0, TUSH, 1, 0.55); g.restore();
  inkPath(g, g => { g.beginPath(); g.ellipse(E.W / 2, 470, 400, 260, 0, 0, 6.283); }, 3);
  g.fillStyle = PAPER; g.beginPath(); g.moveTo(E.W / 2 - 220, 640); g.lineTo(E.W / 2 - 220, 540); g.quadraticCurveTo(E.W / 2 - 190, 420, E.W / 2, 400); g.quadraticCurveTo(E.W / 2 + 190, 420, E.W / 2 + 220, 540); g.lineTo(E.W / 2 + 220, 640); g.fill();
  inkPath(g, g => { g.beginPath(); g.moveTo(E.W / 2 - 220, 640); g.lineTo(E.W / 2 - 220, 540); g.quadraticCurveTo(E.W / 2 - 190, 420, E.W / 2, 400); g.quadraticCurveTo(E.W / 2 + 190, 420, E.W / 2 + 220, 540); g.lineTo(E.W / 2 + 220, 640); g.moveTo(E.W / 2 - 300, 640); g.lineTo(E.W / 2 + 300, 640); }, 3);
  g.fillStyle = TUSH; g.fillRect(E.W / 2 - 30, 560, 60, 80); g.fillStyle = RED; g.fillRect(E.W / 2 + 60, 590, 22, 50); circle(g, E.W / 2 + 71, 580, 11, RED);
  serif(g, '«Ертегіде жауабы жоқ сұрақ»', E.W / 2, 820, { size: 46, italic: true, a: clamp((t - 0.4) / 0.6) });
  serif(g, '— ZHUMBAQ —', E.W / 2, 890, { size: 22, spacing: 8, col: RED, a: clamp((t - 1) / 0.6) });
};
export { PAGES };
// aerial drift over empty winter pastures; hoof tracks lead away and vanish (perspective camera)
TPL.aerial = (g, t, info, p) => {
  const v = p.v || 1, md = p.mood || 'moon', pal = PAL[md];
  const c = { x: Math.sin(t * 0.2 + v) * 2, y: v === 3 ? 4 : 9, z: t * (v === 2 ? 7 : 4.5) - 10, yaw: (v === 2 ? 0.25 : -0.08) + Math.sin(t * 0.15) * 0.05, pitch: v === 3 ? -0.08 : -0.28, f: 1000 };
  skyGrad(g, pal, 0.5); stars(g, t, 120, 4, 0.35);
  const hz = E.H / 2 - Math.tan(c.pitch) * c.f * -1; g.save(); g.translate(-c.yaw * 1200, hz - E.H * 0.5); moonDisk(g, 1300, 260, 46, t); hills(g, E.H * 0.5 + 10, 60, mix(pal[2], INK, 0.6), 7, 0.002); g.restore();
  g.fillStyle = linGrad(g, 0, hz, 0, E.H, [mix(pal[1], INK, 0.55), mix(pal[2], INK, 0.85)]); g.fillRect(0, hz, E.W, E.H - hz);
  fogBand(g, t, hz, 50, pal[1], 0.3, 6, 3);
  // snow drifts lines
  for (let i = 0; i < 60; i++) { const z = Math.floor(c.z) + i * 1.5, xL = ((i * 37) % 40) - 20; const a = proj(c, xL - 3, 0, z), b = proj(c, xL + 3, 0, z); if (!a || !b) continue; g.strokeStyle = `rgba(200,215,240,${Math.min(0.25, 0.6 / (z - c.z + 1))})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  // hoof tracks: eight lines of prints leading away, fading after z=60
  for (let k = 0; k < 8; k++) for (let i = 0; i < 70; i++) { const z = i * 1.1 + (k % 2) * 0.5, x = -3.5 + k * 1 + Math.sin(z * 0.15 + k) * 0.6 + (i % 2) * 0.25; const q = proj(c, x, 0, z); if (!q) continue;
    const fade = 1 - clamp((z - 40) / 30); if (fade <= 0) continue; g.fillStyle = `rgba(5,8,15,${0.85 * fade})`; g.beginPath(); g.ellipse(q[0], q[1], 0.18 * q[2], 0.1 * q[2], 0, 0, 6.283); g.fill(); }
  if (p.tag) {} snow(g, t, 140, 9, 30, 0.6);
  post(g, t, info, p);
};
