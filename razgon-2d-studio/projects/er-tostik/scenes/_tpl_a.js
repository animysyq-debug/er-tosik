// Mode 1 templates (shadow theatre). Each: (g, t, info, p) — p = shot.params.
import { E, layer, blurLayer, veil, clamp, lerp, prog, ease, noise, rng, alpha, mix, glow, circle, linGrad, radGrad } from '/engine/core.js';
import { drift, impact, travel, fg, smear } from '/engine/motion.js';
import { INK, EYE, PAL, RIM, env, mouth, blink, sil, redEye, eyeDot, skyGrad, moonDisk, hills, stars, fogBand, snow, embers, smoke, flame, flick, godBeam, proj, redFlash, darken, grass, crows } from './_zh_core.js';
import { person, horse, dog, sheep, deadMare, cradle, yurt, well, profile, bigEye, zhalmauyz, monsterFace, clawHand, shoiyn, samruk, prop } from './_zh_chars.js';
import { steppe, yurtInt, underworld } from './_zh_sets.js';

export const GY = 864;
// camera: p.z:[z0,z1], p.x:[x0,x1], p.y:[y0,y1], p.r roll, p.hits:[t..], p.shake amp
export function camOf(t, info, p, def = {}) {
  const d = info.dur, k = travel(t, 0, d, { accel: 0.15, brake: 0.5 }), z = p.z || def.z || [1, 1.07], x = p.x || def.x || [0, -30], y = p.y || def.y || [0, 0];
  const dr = drift(t, p.drift ?? 7, (info.shot.start * 7) % 13);
  const c = { z: lerp(z[0], z[1], k), x: lerp(x[0], x[1], k) + dr.x, y: lerp(y[0], y[1], k) + dr.y, r: (p.r || 0) + dr.r };
  for (const h of p.hits || []) { const im = impact(t, h, { amp: p.hitAmp || 16 }); c.x += im.x; c.y += im.y; c.r += im.r; }
  if (p.shake) { c.x += noise(t * 14, 1) * p.shake; c.y += noise(t * 13, 2) * p.shake; }
  return c;
}
const lineT = (info, p) => (p.talk ? [p.talk[0], p.talk[1]] : null);
// common overlays: red flash / dark silence / flicker
export function post(g, t, info, p) {
  if (p.flicker) { const f = noise(t * 18, 3); if (f > 0.55) darken(g, (f - 0.55) * p.flicker * 2); }
  for (const fl of p.flash || []) { const k = 1 - (t - fl) / 0.35; if (t >= fl && k > 0) redFlash(g, k); }
  if (p.fadeOut) darken(g, prog(t, info.dur - p.fadeOut, info.dur));
  if (p.fadeIn) darken(g, 1 - prog(t, 0, p.fadeIn));
}

// ---------- hands unwrapping brisket (ECU) ----------
function oldHand(g, x, y, s, ang, curl, rim, f = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s * f, s);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-26, 200); g.lineTo(-22, 30); g.quadraticCurveTo(0, 10, 24, 30); g.lineTo(30, 200); g.fill();
    g.beginPath(); g.ellipse(0, 0, 30, 36, 0, 0, 6.283); g.fill();
    for (let i = 0; i < 4; i++) { const bx = -20 + i * 13, a = -0.12 + i * 0.08; g.lineWidth = 11 - i; g.beginPath(); g.moveTo(bx, -24);
      const j = [bx + Math.sin(a) * 30, -24 - Math.cos(a) * 30]; g.lineTo(...j); g.lineTo(j[0] + Math.sin(a + curl) * 24, j[1] - Math.cos(a + curl) * 24); g.stroke(); }
    g.lineWidth = 12; g.beginPath(); g.moveTo(26, 4); g.lineTo(46, -14); g.lineTo(52, -34 + curl * 10); g.stroke(); }, rim, [0.6, -1], 4 / s);
  g.strokeStyle = alpha(rim, 0.35); g.lineWidth = 1.4 / s; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-18, 40 + i * 14); g.quadraticCurveTo(0, 36 + i * 14, 18, 40 + i * 14); g.stroke(); }
  g.restore();
}
export const TPL = {};
TPL.hands = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.12], x: [20, -20] }), fl = flick(t);
  g.fillStyle = INK; g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 0.3, g => { glow(g, 420, 900, 900, '#B8361A', 0.55 * fl); glow(g, 420, 980, 320, '#F39A3E', 0.5 * fl); });
  layer(g, cam, 1, g => {
    const open = ease.inOut(prog(t, 0.2, info.dur * 0.8)), cx = E.W * 0.52, cy = 640; g.translate(cx, cy - 120); g.scale(1.55, 1.55); g.translate(-cx, -cy);
    // cloth (dark felt) with ornament edge
    g.fillStyle = '#1a0806'; g.beginPath(); g.ellipse(cx, cy + 40, 420, 120, 0, 0, 6.283); g.fill();
    g.strokeStyle = alpha('#B8361A', 0.6); g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy + 40, 390, 104, 0, 0, 6.283); g.stroke();
    // brisket: glistening raw meat
    g.save(); g.fillStyle = radGrad(g, cx - 40, cy - 10, 10, 260, ['#a8282a', '#6a0e12', '#2a0406']); g.beginPath(); g.moveTo(cx - 230, cy + 40); g.bezierCurveTo(cx - 200, cy - 80, cx + 180, cy - 90, cx + 240, cy + 20); g.bezierCurveTo(cx + 140, cy + 90, cx - 140, cy + 100, cx - 230, cy + 40); g.fill();
    g.strokeStyle = 'rgba(240,220,200,.55)'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx - 180 + i * 80, cy - 30 + (i % 2) * 20); g.quadraticCurveTo(cx - 140 + i * 80, cy + 10, cx - 170 + i * 80, cy + 60); g.stroke(); }
    for (let i = 0; i < 9; i++) { const sx = cx - 160 + i * 42, sy = cy - 30 + Math.sin(i * 2.3) * 30, a = 0.4 + 0.6 * Math.max(0, noise(t * 3 + i, 5)); glow(g, sx, sy, 16, '#ffe0c0', a * 0.8 * fl); }
    g.restore();
    // cloth flaps closing over it (opening with time)
    g.fillStyle = '#140504'; for (const sx of [-1, 1]) { g.save(); g.translate(cx + sx * 40, cy + 40); g.rotate(sx * lerp(0.1, 1.3, open)); g.beginPath(); g.moveTo(0, 0); g.lineTo(sx * 300, -90); g.lineTo(sx * 320, 60); g.closePath(); g.fill(); g.strokeStyle = alpha('#B8361A', 0.5); g.stroke(); g.restore(); }
    oldHand(g, cx - 330 + open * 60, cy + 190, 1.7, 0.5 - open * 0.3, 0.6 + 0.3 * Math.sin(t * 2), RIM.fire);
    oldHand(g, cx + 330 - open * 60, cy + 200, 1.7, -0.5 + open * 0.3, 0.6 + 0.3 * Math.sin(t * 2 + 1), RIM.fire, -1);
  });
  fg(g, cam, g => { embers(g, t, 300, 1000, 30, 3, 500); glow(g, 1700, 950, 200, '#F39A3E', 0.4 * fl); }, { depth: 1.8, blur: 14 });
  post(g, t, info, p);
};
TPL.ots = (g, t, info, p) => {   // over-the-shoulder: big blurred silhouette fg (who) + subject scene
  const cam = camOf(t, info, p, { z: [1.02, 1.1], x: [-20, 30] });
  const md = p.mood || 'fire';
  const r = yurtInt(g, t, cam, { mood: md, fireK: p.fireK ?? 0.35, beam: md === 'moon', fireX: p.fireX ?? E.W * 0.62 });
  layer(g, cam, 1, g => { if (p.subj) person(g, { ...p.subj, t, rim: r.rim, dir: [1, -0.4] }); });
  // shoulder: chewing bob
  const chew = p.chew ? Math.abs(Math.sin(t * 5.5)) * 6 : 0;
  fg(g, cam, g => { person(g, { kind: p.who || 'wife', x: p.fgx ?? 420, y: E.H + 520, h: 1500, f: p.fgf ?? 1, t, rim: r.rim, dir: [1, -0.3], eyes: false, hunch: 0.4 + chew * 0.01, shadow: false }); }, { depth: 1.5, blur: p.blur ?? 5 });
  post(g, t, info, p);
};
TPL.cradle = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [0, 20] });
  const r = yurtInt(g, t, cam, { mood: 'moon', fireK: 0, beam: true, beamX: -120, rug: true });
  layer(g, cam, 1, g => { cradle(g, E.W * 0.5 + (p.cx || 0), GY + 40, p.big ? 380 : 260, Math.sin(t * (p.speed || 1.8)) * 0.13 * (p.rock ?? 1), RIM.moon, [0.4, -1], !!p.baby, t); });
  layer(g, cam, 1.1, g => { const r2 = rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(220,230,255,.5)'; g.fillRect(800 + r2() * 500 + noise(t * 0.3 + i, 1) * 40, 200 + r2() * 600 + noise(t * 0.2 + i, 2) * 40, 2, 2); } });
  post(g, t, info, p);
};
// 3D orbit around a lonely yurt with a ring of dogs
TPL.yurt3d = (g, t, info, p) => {
  const md = p.mood || 'moon', pal = PAL[md], rim = RIM[md], u = t / info.dur;
  const yaw = lerp(p.yaw?.[0] ?? -0.5, p.yaw?.[1] ?? 0.3, ease.inOut(u)), R = lerp(p.R?.[0] ?? 26, p.R?.[1] ?? 18, ease.inOut(u)), hgt = p.h ?? 5;
  const c = { x: Math.sin(yaw) * -R, y: hgt, z: -Math.cos(yaw) * R, yaw, pitch: -0.12, f: 1000 };
  // sky + far hills shift with yaw
  skyGrad(g, pal, 0.62); stars(g, t, 160, 7, 0.5);
  g.save(); g.translate(-yaw * 900, 0); moonDisk(g, E.W * 0.7, E.H * 0.2, 50, t); hills(g, E.H * 0.6, 90, mix(pal[2], INK, 0.6), 3, 0.002); hills(g, E.H * 0.63, 50, mix(pal[2], INK, 0.85), 6, 0.003); g.restore();
  fogBand(g, t, E.H * 0.6, 60, pal[1], 0.25, 8, 2);
  const hz = proj(c, 0, 0, 400)[1]; g.fillStyle = linGrad(g, 0, hz, 0, E.H, [mix(pal[2], INK, 0.75), INK]); g.fillRect(0, hz, E.W, E.H);
  // objects: yurt at origin (door facing -z), dogs ring
  const items = [{ k: 'yurt', x: 0, z: 0 }];
  const n = p.dogs ?? 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; items.push({ k: 'dog', x: Math.sin(a) * 7.5, z: -Math.cos(a) * 7.5, a, i }); }
  for (const it of items) { const q = proj(c, it.x, 0, it.z); it.q = q; it.d = q ? -q[2] : 0; }
  items.sort((a, b) => a.d - b.d);
  const stand = p.stand ? clamp((t - p.stand) / 0.3) : 0, flat = p.flat != null ? clamp((t - p.flat) / 0.4) : 0;
  for (const it of items) { if (!it.q) continue; const [sx, sy, s] = it.q;
    if (it.k === 'yurt') { const dq = proj(c, 0, 0, -3), front = Math.cos(yaw) > 0; yurt(g, sx, sy, s * 8, { lit: front || p.lit, rim, t, door: Math.sin(-yaw) * 0.35, litK: Math.cos(yaw) }); smoke(g, t, sx, sy - s * 5, 300, '#0a1020', 0.4, 3); }
    else { const toDoor = proj(c, 0, 0, -4); const f = toDoor && toDoor[0] > sx ? 1 : -1; dog(g, { x: sx, y: sy, h: s * 1.9 * (stand > 0 && flat < 1 ? 1.5 : 1), f, pose: flat > 0.5 ? 'flat' : stand > 0.5 ? 'stand' : 'lie', head: 1, t, rim, eyes: p.dogEyes ? '#fff' : null }); } }
  grass(g, E.H * 0.95, t, INK, 4, 9, 40);
  if (p.snow) snow(g, t, p.snow, 3, 50);
  post(g, t, info, p);
};
TPL.door = (g, t, info, p) => {   // close on the yurt door flap moving slightly from inside
  const cam = camOf(t, info, p, { z: [1.0, 1.16] }), md = p.mood || 'moon', rim = RIM[md];
  layer(g, cam, 0.2, g => { skyGrad(g, PAL[md], 0.3); stars(g, t, 60, 9, 0.2); });
  layer(g, cam, 1, g => {
    const cx = E.W / 2, top = 150, w = 760; g.fillStyle = INK; g.beginPath(); g.moveTo(cx - 1100, E.H); g.lineTo(cx - 1100, 260); g.quadraticCurveTo(cx, 40, cx + 1100, 260); g.lineTo(cx + 1100, E.H); g.fill();
    g.strokeStyle = alpha(rim, 0.6); g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 1100, 258); g.quadraticCurveTo(cx, 38, cx + 1100, 258); g.stroke();
    // door frame + felt flap
    const sw = Math.sin(t * 1.3) * 18 + noise(t * 2, 4) * 10 + (p.swing || 0) * Math.sin(t * 4) * 30;
    const lk = 0.6 + 0.4 * flick(t); g.fillStyle = linGrad(g, cx, top + 200, cx, E.H, ['#F39A3E', '#B8361A']); g.globalAlpha = lk; g.fillRect(cx - w / 2 + 10, top + 180, w - 20, E.H); g.globalAlpha = 1;
    glow(g, cx + w / 2 - 40 + sw, 700, 300, '#F39A3E', 0.5 * lk);
    g.fillStyle = '#0e0605'; g.beginPath(); g.moveTo(cx - w / 2 + 10, top + 180); g.lineTo(cx + w / 2 - 50 + sw * 0.4, top + 180); g.quadraticCurveTo(cx + w / 2 - 40 + sw, 600, cx + w / 2 - 70 + sw * 1.6, E.H); g.lineTo(cx - w / 2 + 10, E.H); g.fill();
    g.strokeStyle = alpha('#B8361A', 0.55); g.lineWidth = 4; for (let i = 0; i < 4; i++) { const yy = top + 300 + i * 160; g.beginPath(); for (let x = cx - w / 2 + 60; x < cx + w / 2 - 120; x += 60) { g.moveTo(x, yy); g.bezierCurveTo(x + 10, yy - 30, x + 40, yy - 30, x + 30, yy - 8); } g.stroke(); }
    g.fillStyle = INK; g.fillRect(cx - w / 2 - 30, top + 160, 40, E.H); g.fillRect(cx + w / 2 - 10, top + 160, 40, E.H); g.fillRect(cx - w / 2 - 30, top + 150, w + 40, 40);
    if (p.eyesIn) { const k = clamp((t - p.eyesIn) / 0.4); redEye(g, cx + w / 2 - 60 + sw * 1.2, 560, 5, t, k); redEye(g, cx + w / 2 - 30 + sw * 1.2, 562, 5, t, k); }
  });
  layer(g, cam, 1.3, g => snow(g, t, 80, 4, 30, 0.6));
  post(g, t, info, p);
};
TPL.eye = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.18], x: [0, 0] });
  layer(g, cam, 1, g => { bigEye(g, E.W / 2, E.H / 2, p.w || 1300, { open: p.open ? ease.out(prog(t, p.open[0], p.open[1])) : 1, slit: p.slit, red: p.red, reflect: p.reflect || '#FFB060', iris: p.iris, t, rim: p.rim, pupil: p.pupil ? lerp(1, p.pupil, prog(t, 0.2, info.dur)) : 1 });
    if (p.figure) { const k = prog(t, 0, info.dur); g.save(); g.translate(E.W / 2 + 80, E.H / 2 - 20); g.scale(1 + k * 0.8, 1 + k * 0.8); person(g, { kind: 'boy', x: 0, y: 60, h: 120, f: -1, walk: t * 6, t, rim: '#FFB060', dir: [0, -1] }); g.restore(); } });
  post(g, t, info, p);
};
TPL.hill = (g, t, info, p) => {   // a lone figure on a hill
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [-40, 40] }), md = p.mood || 'fire';
  const r = steppe(g, t, cam, { mood: md, sun: p.sun, moon: p.moon, crescent: p.crescent, stars: p.stars, snow: p.snow, crows: p.crows ?? 3, fog: true, yurts: p.yurts, hy: 0.78 });
  layer(g, cam, 1, g => {
    g.fillStyle = INK; g.beginPath(); g.ellipse(p.hx ?? E.W * 0.42, r.gy + 40, 520, 120, 0, Math.PI, 0); g.fill();
    if (p.who) person(g, { kind: p.who, x: p.hx ?? E.W * 0.42, y: r.gy - 76, h: p.h || 300, f: p.f ?? 1, t, rim: r.rim, dir: p.dir || [1, -0.3], hold: p.hold, armF: p.armF, hunch: p.hunch, eyeCol: p.eyeCol, seed: 2 });
    if (p.second) person(g, { ...p.second, t, rim: r.rim, dir: p.dir || [1, -0.3] });
    if (p.breath) { for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; g.fillStyle = `rgba(220,230,255,${0.25 * (1 - ph)})`; g.beginPath(); g.arc((p.hx ?? E.W * 0.42) + 40 + ph * 80, r.gy - 76 - 270 + ph * -20, 10 + ph * 30, 0, 6.283); g.fill(); } }
  });
  post(g, t, info, p);
};
TPL.beds = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-60, 40] });
  const r = yurtInt(g, t, cam, { mood: p.mood || 'moon', fireK: p.fireK ?? 0, beam: true, beds: 0, rug: false });
  layer(g, cam, 0.85, g => { for (let i = 0; i < 8; i++) { const bx = 160 + i * 230, by = GY - 30 + (i % 2) * 40;
      g.fillStyle = '#0d0607'; g.fillRect(bx - 95, by - 40, 190, 50); g.fillStyle = alpha(r.rim, 0.45); g.fillRect(bx - 95, by - 42, 190, 3);
      if (p.dust) { g.fillStyle = 'rgba(200,200,210,.12)'; g.fillRect(bx - 90, by - 38, 180, 10); }
      if (p.filled) { sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(bx + 10, by - 52, 80, 18, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(bx - 70, by - 62, 16, 0, 6.283); g.fill(); }, r.rim, [0, -1], 2.5);
        const open = p.blinkless ? 1 : 1; circle(g, bx - 64, by - 66, 2.6, '#e8eef8'); glow(g, bx - 64, by - 66, 12, '#cfe0ff', 0.4 * open); }
      if (!p.filled) { g.fillStyle = '#160a0a'; g.fillRect(bx - 80, by - 52, 160, 14); }
    } });
  layer(g, cam, 1.2, g => { const r2 = rng(5); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(220,230,255,.45)'; g.fillRect(r2() * E.W + noise(t * 0.2 + i, 1) * 60, r2() * E.H + noise(t * 0.15 + i, 2) * 60, 2, 2); } });
  if (p.figure) layer(g, cam, 1, g => person(g, { ...p.figure, t, rim: r.rim, dir: [0.6, -1] }));
  post(g, t, info, p);
};
TPL.fireTwo = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [-20, 30] });
  const r = yurtInt(g, t, cam, { mood: 'fire', fireK: p.fireK ?? 0.8, fireX: E.W * 0.5 });
  layer(g, cam, 1, g => {
    person(g, { kind: 'old', x: E.W * 0.28, y: GY + 30, h: 300, f: 1, sit: true, t, rim: r.rim, dir: [1, -0.2], seed: 1, hunch: 0.7, armF: [0.9, -0.8] });
    person(g, { kind: 'wife', x: E.W * 0.72, y: GY + 30, h: 290, f: p.wifeTurn != null && t > p.wifeTurn ? 1 : -1, sit: true, t, rim: r.rim, dir: [-1, -0.2], seed: 3, armF: [0.7, -0.6], redMouth: p.redMouth });
  });
  fg(g, cam, g => { g.fillStyle = INK; g.fillRect(-200, 980, 700, 300); circle(g, 1500, 1120, 260, INK); }, { depth: 1.7, blur: 14 });
  post(g, t, info, p);
};
// generic big profile close-up
TPL.face = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [0, -20] }), md = p.mood || 'fire', rim = p.rimC || RIM[md];
  blurLayer(g, 10, g => {
    if (p.bg === 'yurt') yurtInt(g, t, { z: 1, x: 0, y: 0 }, { mood: md === 'moon' ? 'moon' : 'fire', fireK: p.fireK ?? 0.7, fireX: p.f === -1 ? E.W * 0.25 : E.W * 0.75, beam: md === 'moon' });
    else if (p.bg === 'under') underworld(g, t, { z: 1, x: 0, y: 0 });
    else steppe(g, t, { z: 1, x: 0, y: 0 }, { mood: md, moon: md === 'moon' || md === 'fog' ? [p.f === -1 ? 400 : 1450, 300, 70] : null, sun: md === 'fire' ? [p.f === -1 ? 400 : 1500, 640, 60] : null, hy: 0.78, snow: p.snow });
  });
  veil(g, '#000', 0.25);
  const size = p.size || 560, f = p.f || 1, cx = p.cx ?? (f === 1 ? E.W * 0.36 : E.W * 0.64), cy = p.cy ?? E.H * 0.5;
  const tk = p.talk ? mouth(info.globalT, p.talk[0], p.talk[1]) : 0;
  const shiver = p.shiver ? noise(t * 30, 2) * p.shiver : 0;
  layer(g, cam, 1, g => profile(g, cx + shiver, cy, size, { kind: p.kind || 'old', f, talk: tk, t, rim, dir: [f, -0.35], eye: p.eye, redMouth: p.redMouth, hair: p.hair, tear: p.tear, wool: p.wool, blink: p.closed ? true : undefined }));
  if (p.fgOts) fg(g, cam, g => profile(g, p.fgOts.x, E.H * 0.62, 900, { kind: p.fgOts.kind, f: -f, t, rim, dir: [-f, -0.3], eye: 'none' }), { depth: 1.5, blur: 16 });
  if (p.snowFg) layer(g, cam, 1.3, g => snow(g, t, p.snowFg, 6, 140, 0.8, 1.6));
  if (p.breath && tk > 0.1) { g.fillStyle = `rgba(220,230,255,${0.2 * tk})`; g.beginPath(); g.arc(cx + f * size * 0.62, cy + size * 0.32, 40 + tk * 40, 0, 6.283); g.fill(); }
  post(g, t, info, p);
};
TPL.walk = (g, t, info, p) => {   // figure walks across steppe (with lantern), optional dead mare target
  const md = p.mood || 'moon', x0 = p.x0 ?? 300, x1 = p.x1 ?? 1100, xx = lerp(x0, x1, t / info.dur);
  const cam = camOf(t, info, p, { z: [1.05, 1.05], x: [(x0 - E.W / 2) * 0.6, (x1 - E.W / 2) * 0.6] });
  const r = steppe(g, t, cam, { mood: md, moon: [1300, 220, 60], snowGround: true, crows: 2, yurtsFar: p.aul ? [[200, 160, true], [420, 130, true]] : null, snow: p.snow });
  layer(g, cam, 1, g => {
    if (p.mare) deadMare(g, p.mare, r.gy + 10, 140, r.rim, t);
    person(g, { kind: p.who || 'wife', x: xx, y: r.gy + 8, h: p.h || 260, f: x1 > x0 ? 1 : -1, walk: t * 5.4, t, rim: r.rim, dir: [0.6, -1], hold: p.hold || 'lantern', armF: p.hold === 'lantern' || !p.hold ? [-0.25 + Math.sin(t * 2.7) * 0.12, -0.1] : undefined });
  });
  if (p.fgGrass) fg(g, cam, g => grass(g, E.H + 30, t, INK, 3, 5, 120), { depth: 1.8, blur: 12 });
  post(g, t, info, p);
};
TPL.mare = (g, t, info, p) => {   // low angle on the dead mare's head, eye open, frost; knife glint
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [30, -30] });
  layer(g, cam, 0.2, g => { skyGrad(g, PAL.moon, 0.7); moonDisk(g, 1450, 250, 70, t); stars(g, t, 80, 2, 0.5); });
  layer(g, cam, 1, g => { g.fillStyle = INK; g.fillRect(-500, 760, E.W + 1000, 800);
    g.save(); g.translate(E.W * 0.42, 790); g.scale(4.5, 4.5); deadMare(g, -40, 0, 50, RIM.moon, t, false); g.restore();
    // eye with frost lashes
    const ex = E.W * 0.42 + 4.5 * 1.25 * (74 - 40), ey = 790 + 4.5 * 1.25 * -2; circle(g, ex, ey, 22, '#c8d4e8'); circle(g, ex + 4, ey, 9, '#05080f'); glow(g, ex, ey, 70, '#cfe0ff', 0.3);
    g.strokeStyle = '#e8f0ff'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.2; g.beginPath(); g.moveTo(ex + Math.cos(a) * 22, ey + Math.sin(a) * 22); g.lineTo(ex + Math.cos(a) * 34, ey + Math.sin(a) * 34); g.stroke(); }
  });
  if (p.knife != null) { const k = ease.out(prog(t, p.knife, p.knife + 0.4)); layer(g, cam, 1.2, g => { g.save(); g.translate(lerp(1700, 1250, k), lerp(-100, 330, k)); g.rotate(0.9); g.fillStyle = INK; g.fillRect(-20, -160, 40, 140); g.beginPath(); g.moveTo(-16, -20); g.lineTo(16, -20); g.lineTo(4, 300); g.closePath(); g.fill();
      g.strokeStyle = '#e8f0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, -16); g.lineTo(4, 296); g.stroke(); const gl = Math.max(0, Math.sin((t - p.knife) * 5)); glow(g, 8, 120, 120 * gl, '#ffffff', 0.8 * gl); g.restore(); }); }
  layer(g, cam, 1.3, g => snow(g, t, 50, 8, 20, 0.5));
  post(g, t, info, p);
};
TPL.mouthCU = (g, t, info, p) => {   // ECU: red mouth, teeth, horse hair
  const cam = camOf(t, info, p, { z: [1.0, 1.12], x: [0, 0] }), fl = flick(t);
  g.fillStyle = INK; g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 1, g => { const cx = E.W / 2, cy = E.H / 2 + 20, sm = p.smile ?? 0.6;
    glow(g, cx - 300, cy + 200, 900, '#B8361A', 0.35 * fl);
    g.fillStyle = '#1a0806'; g.beginPath(); g.ellipse(cx, cy, 700, 380, 0, 0, 6.283); g.fill();
    g.fillStyle = '#4a0608'; g.beginPath(); g.moveTo(cx - 520, cy - 20 * sm); g.bezierCurveTo(cx - 200, cy - 150, cx + 200, cy - 150, cx + 520, cy - 20 * sm - 60 * sm); g.bezierCurveTo(cx + 200, cy + 190, cx - 200, cy + 190, cx - 520, cy - 20 * sm); g.fill();
    g.fillStyle = '#120202'; g.beginPath(); g.moveTo(cx - 440, cy - 10); g.bezierCurveTo(cx - 150, cy - 70, cx + 150, cy - 70, cx + 440, cy - 50 * sm); g.bezierCurveTo(cx + 150, cy + 80, cx - 150, cy + 80, cx - 440, cy - 10); g.fill();
    for (let i = 0; i < 8; i++) { if (i === 5) continue; const x = cx - 300 + i * 85 + (i % 2) * 6, top = cy - 52 + Math.abs(i - 3.5) * 6, h = 40 + ((i * 7) % 5) * 9; g.fillStyle = i % 3 ? '#9a8a5a' : '#7a6a40'; g.beginPath(); g.moveTo(x - 32, top); g.lineTo(x + 30, top + 4); g.lineTo(x + 22, top + h); g.lineTo(x - 26, top + h - 8); g.fill(); }
    g.fillStyle = '#5a0408'; for (let i = 0; i < 4; i++) { const dx = cx - 280 + i * 190, len = 40 + ((t * 30 + i * 37) % 120); g.fillRect(dx, cy + 60, 7, len); g.beginPath(); g.arc(dx + 3.5, cy + 60 + len, 7, 0, 6.283); g.fill(); }
    g.fillStyle = alpha('#ff9a7a', 0.5 * fl); for (let i = 0; i < 6; i++) g.fillRect(cx - 360 + i * 130, cy - 120 + Math.sin(i) * 10, 50, 5);
    // the hair
    g.strokeStyle = '#efe6d6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 120, cy - 20); g.bezierCurveTo(cx - 30, cy + 30, cx + 140, cy - 40, cx + 360 + noise(t, 3) * 20, cy + 260); g.stroke(); });
  post(g, t, info, p);
};
TPL.belly = (g, t, info, p) => {   // shadow play on the felt wall: days rush, belly grows
  const cam = camOf(t, info, p, { z: [1.0, 1.05], x: [0, 0] }), days = p.days || 9, u = t / info.dur, day = u * days;
  const lx = E.W / 2 + Math.cos(day * Math.PI * 2) * 900, dayK = 0.5 + 0.5 * Math.sin(day * Math.PI * 2);
  layer(g, cam, 0.5, g => { g.fillStyle = INK; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    g.fillStyle = radGrad(g, lx, 500, 0, 1300, [mix('#5B78A4', '#FFE1A0', dayK), mix('#1A2846', '#B8361A', dayK), '#140305']); g.fillRect(-E.W, 80, E.W * 3, 900);
    g.strokeStyle = alpha(INK, 0.9); g.lineWidth = 8; g.beginPath(); for (let x = -E.W; x < E.W * 2; x += 80) { g.moveTo(x, 140); g.lineTo(x + 700, 840); g.moveTo(x + 700, 140); g.lineTo(x, 840); } g.stroke(); });
  layer(g, cam, 0.8, g => { const sx = E.W / 2 - (lx - E.W / 2) * 0.25, grow = 1 + 0.55 * u;
    g.save(); g.globalAlpha = 0.92; g.translate(sx, 900); g.scale(2.3, 2.3); person(g, { kind: 'wife', x: 0, y: 0, h: 300, f: 1, sit: true, t, rim: null, eyes: false, shadow: false });
    g.fillStyle = INK; g.beginPath(); g.ellipse(22, -60, 22 * grow, 26 * grow, 0, 0, 6.283); g.fill(); g.restore(); });
  layer(g, cam, 1, g => { g.fillStyle = INK; g.fillRect(-E.W, 900, E.W * 3, 400); });
  post(g, t, info, p);
};
TPL.corral = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [40, -40] });
  const r = steppe(g, t, cam, { mood: 'moon', moon: [1500, 200, 55], snowGround: true, yurts: p.yurt !== false ? [[1650, 300, true]] : null, crows: 0 });
  layer(g, cam, 1, g => {
    g.strokeStyle = INK; g.lineWidth = 10; for (let x = -200; x < 1500; x += 140) { g.beginPath(); g.moveTo(x, r.gy + 10); g.lineTo(x + 6, r.gy - 130); g.stroke(); } g.lineWidth = 7; g.beginPath(); g.moveTo(-200, r.gy - 110); g.lineTo(1500, r.gy - 100); g.moveTo(-200, r.gy - 60); g.lineTo(1500, r.gy - 56); g.stroke();
    const n = p.n ?? 5; for (let i = 0; i < n; i++) { const back = Math.min(1, t * 0.2) * 60; horse(g, { x: 200 + i * 230 - back * (1 + i * 0.1), y: r.gy + 4 + (i % 2) * 14, h: 190, f: 1, gait: 'panic', t: t + i * 0.7, rim: r.rim, dir: [1, -0.5] }); }
    if (p.calm) horse(g, { x: 1150, y: r.gy + 30, h: 230, f: -1, gait: 'stand', tail: 'long', t, rim: r.rim, dir: [1, -0.5], eyeCol: '#dfe8ff' });
  });
  layer(g, cam, 1.3, g => snow(g, t, 60, 5, 30, 0.6));
  post(g, t, info, p);
};
TPL.birth = (g, t, info, p) => {   // birth night: glowing yurt, women whispering, knife at threshold
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-30, 20] });
  const r = steppe(g, t, cam, { mood: 'moon', moon: [400, 200, 50], snowGround: true, crows: 0, snow: 40 });
  layer(g, cam, 1, g => { yurt(g, E.W * 0.55, r.gy + 8, 620, { lit: true, rim: r.rim, t, litK: 1.3 }); glow(g, E.W * 0.55, r.gy - 150, 600, '#F39A3E', 0.35 * flick(t));
    person(g, { kind: 'aje', x: E.W * 0.2, y: r.gy + 10, h: 250, f: 1, t, rim: '#FFB060', dir: [1, -0.2], seed: 1, armF: [0.6, -1.2] });
    person(g, { kind: 'aje', x: E.W * 0.28, y: r.gy + 14, h: 240, f: -1, t: t + 1, rim: '#FFB060', dir: [1, -0.2], seed: 2, hunch: 0.9 });
    person(g, { kind: 'wife', x: E.W * 0.82, y: r.gy + 12, h: 255, f: -1, t: t + 2, rim: '#FFB060', dir: [-1, -0.2], seed: 4, armF: [0.9, -0.2], hold: 'knife' }); });
  post(g, t, info, p);
};
TPL.knife = (g, t, info, p) => {   // insert: knife on the threshold rusting
  const cam = camOf(t, info, p, { z: [1.05, 1.18], x: [0, 30] }), u = prog(t, 0.2, info.dur);
  layer(g, cam, 0.5, g => { g.fillStyle = '#0d0505'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W * 0.75, 200, 900, '#F39A3E', 0.35 * flick(t)); g.fillStyle = '#1e0c08'; g.fillRect(-E.W, 560, E.W * 3, 60); g.strokeStyle = alpha('#B8361A', 0.5); g.lineWidth = 3; g.strokeRect(-E.W, 560, E.W * 3, 60); });
  layer(g, cam, 1, g => { g.save(); g.translate(E.W * 0.5, 700); g.rotate(-0.12);
    g.fillStyle = INK; g.fillRect(-520, -34, 260, 68); g.strokeStyle = alpha('#FFB060', 0.6); g.lineWidth = 3; g.strokeRect(-520, -34, 260, 68);
    g.fillStyle = '#2a2c30'; g.beginPath(); g.moveTo(-260, -40); g.lineTo(520, -10); g.lineTo(560, 6); g.lineTo(-260, 40); g.closePath(); g.fill();
    g.strokeStyle = '#d8e0ea'; g.lineWidth = 3; g.beginPath(); g.moveTo(-250, -38); g.lineTo(540, -6); g.stroke();
    const r = rng(9); for (let i = 0; i < 70; i++) { const x = -250 + r() * 800, y = (r() - 0.5) * 60, s = 8 + r() * 30; if (r() < u * 1.15) { g.fillStyle = r() < 0.5 ? 'rgba(122,48,18,.85)' : 'rgba(80,28,10,.9)'; g.beginPath(); g.ellipse(x, y, s * u, s * 0.6 * u, r(), 0, 6.283); g.fill(); } }
    g.restore(); });
  post(g, t, info, p);
};
TPL.midwife = (g, t, info, p) => {   // hands lift the baby; it does not cry; looks around
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [0, -20], y: [20, -20] }), lift = ease.out(prog(t, 0, 1.2));
  yurtInt(g, t, { z: 1.05, x: 0, y: 0 }, { mood: 'fire', fireK: 0.9, fireX: E.W * 0.75 }); veil(g, '#000', 0.25);
  layer(g, cam, 1, g => { const cx = E.W * 0.48, cy = 620 - lift * 120;
    sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, 230, 120, -0.08, 0, 6.283); g.fill(); g.beginPath(); g.arc(cx + 230, cy - 50, 100, 0, 6.283); g.fill(); }, RIM.fire, [1, -0.6], 5);
    g.strokeStyle = alpha('#B8361A', 0.55); g.lineWidth = 5; for (const dx of [-90, 60]) { g.beginPath(); g.moveTo(cx + dx - 30, cy - 110); g.lineTo(cx + dx + 30, cy + 110); g.stroke(); }
    const look = noise(t * 0.8, 3) * 14; circle(g, cx + 262 + look, cy - 70, 9, '#fff'); circle(g, cx + 210 + look, cy - 74, 8, '#fff');
    oldHand(g, cx - 120, cy + 300, 2.6, -0.15, 0.9, RIM.fire); oldHand(g, cx + 170, cy + 310, 2.6, 0.2, 0.9, RIM.fire, -1); });
  post(g, t, info, p);
};
TPL.cradleTop = (g, t, info, p) => {   // top-down cradle; hands grip bars; cracked
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [0, 0], r: 0 }), rock = Math.sin(t * 2) * 0.03;
  g.fillStyle = '#0a0606'; g.fillRect(0, 0, E.W, E.H);
  const lightC = p.dawn ? '#F6D9B0' : '#cfe0ff'; glow(g, E.W * 0.4, E.H * 0.3, 900, lightC, 0.25);
  layer(g, cam, 1, g => { g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(rock + 0.04); const big = p.big ? 1.35 : 1;
    g.fillStyle = '#1a0c08'; g.fillRect(-520, -280, 1040, 560); g.strokeStyle = alpha(lightC, 0.5); g.lineWidth = 4; g.strokeRect(-520, -280, 1040, 560);
    sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(-40, 0, 340 * big, 150 * big, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(300 * big, 0, 110 * big, 0, 6.283); g.fill(); }, lightC, [-0.5, -1], 5);
    circle(g, 330 * big, -40, 9, '#fff'); circle(g, 330 * big, 40, 9, '#fff');
    // bars across
    for (let i = 0; i < 7; i++) { const x = -420 + i * 140, cracked = p.cracked && (i === 2 || i === 4 || i === 5); g.fillStyle = INK; g.fillRect(x - 14, -300, 28, 600); g.fillStyle = alpha(lightC, 0.45); g.fillRect(x - 14, -300, 4, 600);
      if (cracked) { g.strokeStyle = '#e8d8b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 14, -40); g.lineTo(x, -10); g.lineTo(x - 6, 20); g.lineTo(x + 14, 50); g.stroke(); } }
    if (p.grip) for (const [x, y] of [[-140, -150], [0, 150]]) { const k = 0.6 + 0.4 * Math.sin(t * 3); sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 34, 26, 0, 0, 6.283); g.fill(); for (let f = 0; f < 4; f++) { g.beginPath(); g.ellipse(x - 20 + f * 13, y - 22 * (y < 0 ? -1 : 1) * k, 7, 14, 0, 0, 6.283); g.fill(); } }, lightC, [-0.5, -1], 3); }
    g.restore(); });
  post(g, t, info, p);
};
TPL.lambs = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.07], x: [-30, 30] });
  const r = steppe(g, t, cam, { mood: 'moon', moon: [1450, 200, 50], snowGround: true, crows: 0 });
  layer(g, cam, 1, g => { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); for (let x = 600; x < 1700; x += 90) { g.moveTo(x, r.gy + 10); g.lineTo(x + 4, r.gy - 90); } g.moveTo(600, r.gy - 70); g.lineTo(1700, r.gy - 66); g.stroke();
    for (let i = 0; i < 4; i++) sheep(g, 820 + i * 170, r.gy + 4 + (i % 2) * 8, 60, i % 2 ? 1 : -1, INK, r.rim, t);
    g.fillStyle = '#e8e2d6'; for (let i = 0; i < 7; i++) circle(g, 1520 + (i % 4) * 7, r.gy + 2 - Math.floor(i / 4) * 6, 5, '#e2dccf');
    const count = Math.floor(t * 1.5) % 4; person(g, { kind: 'old', x: 420, y: r.gy + 8, h: 270, f: 1, sit: true, t, rim: r.rim, dir: [1, -0.4], armF: [1.4 + 0.15 * Math.sin(t * 3), -0.3], hunch: 0.9 }); });
  post(g, t, info, p);
};
TPL.sleepBoy = (g, t, info, p) => {
  const cam = camOf(t, info, p, { z: [1.0, 1.1], x: [0, 30] });
  const r = yurtInt(g, t, cam, { mood: 'moon', fireK: 0.15, beam: true, beamX: 200 });
  layer(g, cam, 1, g => { const bx = E.W * 0.5, by = GY - 10, br = Math.sin(t * 1.4) * 3;
    sil(g, (g, c) => { g.fillStyle = c; g.fillRect(bx - 420, by - 40, 840, 60); g.beginPath(); g.ellipse(bx - 20, by - 70 - br * 0.3, 300, 46 + br, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(bx + 300, by - 92, 40, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(bx + 290, by - 128, 38, 20, 0, Math.PI, 0); g.fill(); }, r.rim, [0.5, -1], 4);
    g.fillStyle = '#e8e2d6'; for (let i = 0; i < 5; i++) circle(g, bx + 342 + (i % 3) * 5, by - 82 + Math.floor(i / 3) * 5, 4.5, '#e6dfd0');
    person(g, { kind: 'old', x: E.W * 0.15, y: GY + 20, h: 330, f: 1, t, rim: r.rim, dir: [1, -0.4], hunch: 0.6, seed: 2 }); });
  post(g, t, info, p);
};
TPL.sky = (g, t, info, p) => {   // hold on stars; one dims; optional tilt to the well
  const tilt = p.tilt ? ease.inOut(prog(t, p.tilt, info.dur)) : 0, cam = { z: 1.02, x: 0, y: -260 + tilt * 520 };
  layer(g, cam, 0.6, g => { skyGrad(g, PAL.moon, 1.2); stars(g, t, 260, 12, 1.0); const k = p.dim != null ? 1 - clamp((t - p.dim) / 1.2) : 1; glow(g, 1150, 160, 40, '#ffffff', 0.9 * k); circle(g, 1150, 160, 4 * k, '#fff'); });
  layer(g, cam, 1, g => { hills(g, 980, 60, INK, 3); g.fillStyle = INK; g.fillRect(-E.W, 980, E.W * 3, 1400); well(g, E.W * 0.55, 1000, 320, RIM.fog); });
  post(g, t, info, p);
};
TPL.asyq = (g, t, info, p) => {   // children playing asyq on frozen ground; Tostik towering
  const cam = camOf(t, info, p, { z: [1.0, 1.06], x: [20, -20] });
  const r = steppe(g, t, cam, { mood: 'dawn', sun: [1500, 560, 50], snowGround: true, crows: 3, yurtsFar: [[300, 180, false], [520, 150, false]] });
  layer(g, cam, 1, g => { const kids = [[560, 1], [760, -1], [1240, -1]]; kids.forEach(([x, f], i) => person(g, { kind: 'kid', x, y: r.gy + 10, h: 200, f, t: t + i, rim: r.rim, dir: [1, -0.4], seed: i, sit: i === 1, armF: i === 1 ? [1.3 + Math.sin(t * 3) * 0.2, -0.2] : undefined, alpha: 1 }));
    person(g, { kind: 'boy', x: 1000, y: r.gy + 10, h: 340, f: -1, t, rim: r.rim, dir: [1, -0.4], seed: 5, armF: [0.4 + 0.5 * Math.max(0, Math.sin(t * 2)), -0.6] });
    for (let i = 0; i < 6; i++) { g.fillStyle = '#e8dcc0'; g.fillRect(820 + i * 30, r.gy + 2, 12, 8); } });
  post(g, t, info, p);
};
TPL.asyqCU = (g, t, info, p) => {   // the saqa hits; the asyq cracks in half
  const cam = camOf(t, info, p, { z: [1.05, 1.15], x: [0, 0] }), hit = p.hitT ?? 0.6, k = ease.in(prog(t, 0, hit)), after = prog(t, hit, hit + 0.5);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a2836', '#101018']); g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 1, g => { g.fillStyle = '#0a0a12'; g.fillRect(-E.W, 700, E.W * 3, 600); g.strokeStyle = 'rgba(200,210,240,.15)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 180, 720); g.lineTo(i * 180 + 90, 1080); g.stroke(); }
    const bone = (x, y, s, rot, col) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col; g.strokeStyle = 'rgba(220,230,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-60, -30); g.bezierCurveTo(-70, -60, -20, -50, 0, -36); g.bezierCurveTo(20, -50, 70, -60, 60, -30); g.bezierCurveTo(76, 0, 60, 30, 40, 34); g.bezierCurveTo(10, 50, -10, 50, -40, 34); g.bezierCurveTo(-60, 30, -76, 0, -60, -30); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 10, 40, 16, 0, 0, 6.283); g.fill(); g.restore(); };
    const tx = 1050; if (after <= 0) bone(tx, 700, 2.2, 0, '#a89a80'); else { bone(tx - after * 220, 700 - Math.sin(after * 3) * 80, 2.0, -after * 2, '#a89a80'); g.save(); g.beginPath(); g.rect(tx, 0, 900, 2000); g.clip(); bone(tx + after * 260, 700 - Math.sin(after * 3) * 120, 2.0, after * 3, '#9a8c72'); g.restore();
      for (let i = 0; i < 14; i++) { const a = i * 0.45; g.fillStyle = '#e8dcc0'; g.fillRect(tx + Math.cos(a) * after * 400, 700 + Math.sin(a) * after * 260 - after * 100, 8, 8); } }
    if (after <= 0.2) bone(lerp(200, tx - 140, k), 690 - Math.sin(k * Math.PI) * 160, 2.2, k * 6, '#5a140e'); else bone(tx - 160 - after * 60, 700, 2.2, 0.4, '#5a140e'); });
  post(g, t, info, p);
};
TPL.staff = (g, t, info, p) => {   // Әже steps between, pointing staff at Tostik
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-20, 20] });
  const r = steppe(g, t, cam, { mood: 'dawn', sun: [1500, 560, 50], snowGround: true, crows: 4 });
  const step = ease.out(prog(t, 0, 1.0));
  layer(g, cam, 1, g => { person(g, { kind: 'kid', x: 360, y: r.gy + 10, h: 200, f: -1, t, rim: r.rim, dir: [1, -0.4], walk: t * 4, seed: 2 });
    person(g, { kind: 'boy', x: 1350, y: r.gy + 10, h: 340, f: -1, t, rim: r.rim, dir: [1, -0.4], seed: 5 });
    person(g, { kind: 'aje', x: lerp(600, 860, step), y: r.gy + 10, h: 270, f: 1, t, rim: r.rim, dir: [1, -0.4], walk: step < 1 ? t * 5 : null, armF: [lerp(0.2, 1.55, step), -0.05], hold: 'staff', seed: 7 }); });
  fg(g, cam, g => { g.fillStyle = INK; g.beginPath(); g.ellipse(1800, 1100, 420, 200, 0, 0, 6.283); g.fill(); }, { depth: 1.7, blur: 12 });
  post(g, t, info, p);
};
TPL.pan = (g, t, info, p) => {   // mother roasting wheat in the qazan; steam; hand shadow
  const cam = camOf(t, info, p, { z: [1.0, 1.08], x: [-20, 20] }), v = p.v || 'wide';
  if (v === 'wide') { const r = yurtInt(g, t, cam, { mood: 'fire', fireK: 1, fireX: E.W * 0.55 });
    layer(g, cam, 1, g => { qazan(g, E.W * 0.55, GY - 10, 1, t, p.press); person(g, { kind: 'wife', x: E.W * 0.75, y: GY + 30, h: 300, f: -1, sit: true, t, rim: r.rim, dir: [-1, -0.3], armF: [1.3, -0.4], seed: 3 });
      if (p.boy) person(g, { kind: 'boy', x: lerp(E.W * 0.15, E.W * 0.32, ease.out(prog(t, 0, 1.5))), y: GY + 30, h: 340, f: 1, t, rim: r.rim, dir: [1, -0.3], walk: t < 1.5 ? t * 5 : null, seed: 5 }); }); }
  else { g.fillStyle = INK; g.fillRect(0, 0, E.W, E.H); layer(g, cam, 1, g => { glow(g, E.W / 2, 1100, 1100, '#F39A3E', 0.6 * flick(t)); qazan(g, E.W / 2, 1060, 3.2, t, p.press); }); }
  post(g, t, info, p);
};
function qazan(g, x, y, s, t, press) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = INK; g.beginPath(); g.moveTo(-130, -80); g.quadraticCurveTo(-130, 40, 0, 50); g.quadraticCurveTo(130, 40, 130, -80); g.closePath(); g.fill();
  g.strokeStyle = '#F39A3E'; g.lineWidth = 3; g.beginPath(); g.moveTo(-130, -80); g.quadraticCurveTo(-128, 30, 0, 48); g.stroke();
  g.fillStyle = '#5a2a0c'; g.beginPath(); g.ellipse(0, -80, 130, 20, 0, 0, 6.283); g.fill();
  const r = rng(4); for (let i = 0; i < 60; i++) { const xx = (r() - 0.5) * 230, jump = Math.max(0, Math.sin(t * 9 + i * 1.7)) * 8; g.fillStyle = r() < 0.5 ? '#d8a050' : '#a86a28'; g.beginPath(); g.ellipse(xx, -80 + (r() - 0.5) * 22 - jump, 4.5, 2.4, r() * 3, 0, 6.283); g.fill(); }
  for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i / 6) % 1; const sx = -80 + i * 32 + noise(t + i, 2) * 20, sy = -100 - ph * 200, sr = 14 + ph * 34; g.fillStyle = radGrad(g, sx, sy, 0, sr, [`rgba(240,230,220,${0.14 * Math.sin(ph * Math.PI)})`, 'rgba(240,230,220,0)']); g.beginPath(); g.arc(sx, sy, sr, 0, 6.283); g.fill(); }
  if (press != null && t > press) { const k = ease.out(prog(t, press, press + 0.4)); g.save(); g.globalAlpha = 0.85; g.fillStyle = INK; g.beginPath(); g.ellipse(30, -80 - 60 * (1 - k), 60, 18, 0, 0, 6.283); g.fill(); g.fillRect(-10, -400 - 60 * (1 - k), 90, 320); g.restore(); glow(g, 30, -82, 80, '#ffd0a0', 0.4 * k); }
  g.restore();
}
TPL.palm = (g, t, info, p) => {   // palm up: unburned / empty
  const cam = camOf(t, info, p, { z: [1.0, 1.1] }), md = p.mood || 'fire';
  g.fillStyle = INK; g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.3, E.H * 0.9, 900, md === 'fire' ? '#B8361A' : '#5B78A4', 0.5);
  layer(g, cam, 1, g => { const open = ease.out(prog(t, 0.1, 1.0)), cx = E.W / 2, cy = E.H * 0.6, rim = RIM[md];
    sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx, cy, 190, 150, 0, 0, 6.283); g.fill(); g.fillRect(cx - 120, cy + 60, 240, 600);
      for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.32; g.lineWidth = 58 - i * 4; g.beginPath(); g.moveTo(cx - 120 + i * 80, cy - 100); g.lineTo(cx - 120 + i * 80 + Math.sin(a) * 150 * open, cy - 100 - Math.cos(a) * 170 * (0.4 + 0.6 * open)); g.stroke(); }
      g.lineWidth = 60; g.beginPath(); g.moveTo(cx + 170, cy); g.lineTo(cx + 300, cy - 90 * open); g.stroke(); }, rim, [0.2, -1], 6);
    g.strokeStyle = alpha(rim, 0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 140, cy - 30); g.quadraticCurveTo(cx, cy + 10, cx + 150, cy - 50); g.moveTo(cx - 120, cy + 40); g.quadraticCurveTo(cx, cy + 20, cx + 100, cy + 70); g.stroke();
    if (p.grains) { const r = rng(2); for (let i = 0; i < 12; i++) { const fall = prog(t, 0.2 + r() * 0.8, 2.5) * 700; g.fillStyle = '#d8a050'; g.beginPath(); g.ellipse(cx - 120 + r() * 240, cy - 40 + r() * 60 + fall, 6, 3, r() * 3, 0, 6.283); g.fill(); } } });
  post(g, t, info, p);
};
export { qazan, oldHand };
