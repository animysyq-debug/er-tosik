// АЛДАР КӨСЕ — sets. Each set draws in world space through layer(cam, depth) with 2–4 parallax depths.
// set(g, cam, t, o) → returns { ground: y of ground at depth 1, rim, key, pal }
import { E, clamp, lerp, noise, rng, alpha, mix, circle, glow, radGrad, linGrad, layer } from '/engine/core.js';
import { INK, EYE, PAL, RIM, skyGrad, radialSky, moonDisk, hills, stars, fogBand, embers, smoke, crows, grass, flame, godBeam, flick } from './_zh_core.js';
import { TAU, blizzard, gusts, oyu, kilem, kese, oilLamp, lantern, footprints, blobPath } from './_ak_lib.js';
import { figure, cradle } from './_ak_chars.js';

export const GY = 860; // ground line at depth 1 (1080 high stage)
const P2 = { ...PAL,
  bliz: ['#E9EFF7', '#9DB0CC', '#4D6488', '#1E2C48', '#0B1222'],
  white: ['#F7FAFD', '#DCE6F1', '#B4C3D8', '#7D92B2'],
  red: ['#F3B39A', '#B8361A', '#5A0D0C', '#1C0405'],
  thaw: ['#E9E4D8', '#B9B8AE', '#7A7F80', '#3C4448'],
  dusk: ['#F0C9A0', '#B77A6A', '#4E4A6A', '#151A2E'],
};
export const PALS = P2;
const W = E.W, H = E.H;

// ---------- reusable pieces ----------
function yurtSil(g, x, y, s, o = {}) {
  const { door = 0, col = INK, rim = '#B8CBEA', smokeT = null, glowCol = '#FFB060' } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  const shape = (c, dx) => { g.fillStyle = c; g.beginPath(); g.moveTo(-120 + dx, 0); g.lineTo(-118 + dx, -70); g.quadraticCurveTo(-60 + dx, -150, dx, -158); g.quadraticCurveTo(60 + dx, -150, 118 + dx, -70); g.lineTo(120 + dx, 0); g.closePath(); g.fill(); g.fillRect(-14 + dx, -172, 28, 16); };
  shape(rim, -3); shape(col, 0);
  g.strokeStyle = alpha(rim, 0.35); g.lineWidth = 2; g.beginPath(); g.moveTo(-118, -70); g.quadraticCurveTo(0, -96, 118, -70); g.stroke(); // roof band
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 30, -70 - Math.abs(i) * -2); g.lineTo(i * 6, -150); g.stroke(); }
  if (door > 0) { glow(g, 0, -30, 200 * door, glowCol, 0.5 * door); g.fillStyle = alpha(mix(glowCol, '#fff', 0.3), door); g.fillRect(-22, -64, 44, 64); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-22, -64, 44, 64); }
  g.restore();
  if (smokeT != null) smoke(g, smokeT, x, y - 172 * s, 260 * s, '#20283a', 0.35);
}
function balbal(g, x, y, s, rim, seed = 1) { // ancient Turkic stone statue: blunt head, hands holding a cup
  g.save(); g.translate(x, y); g.scale(s, s);
  const sh = (c, dx) => { g.fillStyle = c; g.beginPath(); g.moveTo(-26 + dx, 0); g.lineTo(-24 + dx, -110); g.quadraticCurveTo(-26 + dx, -150, dx, -156); g.quadraticCurveTo(26 + dx, -150, 24 + dx, -110); g.lineTo(26 + dx, 0); g.closePath(); g.fill(); };
  sh(rim, -2); sh('#141820', 0);
  g.strokeStyle = alpha(rim, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(-16, -128); g.lineTo(-5, -126); g.moveTo(5, -126); g.lineTo(16, -128); g.moveTo(-8, -110); g.quadraticCurveTo(0, -106, 8, -110); g.moveTo(-18, -80); g.quadraticCurveTo(0, -70, 18, -82); g.moveTo(-6, -82); g.lineTo(-6, -66); g.lineTo(6, -66); g.lineTo(6, -82); g.stroke();
  const r = rng(seed); g.strokeStyle = alpha('#000', 0.6); g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { let xx = (r() - 0.5) * 40, yy = -r() * 150; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + (r() - 0.5) * 16, yy + r() * 20); g.stroke(); }
  g.fillStyle = alpha('#e8eef8', 0.8); g.beginPath(); g.ellipse(0, -154, 22, 5, 0, 0, TAU); g.fill(); // snow cap
  g.restore();
}
function deadTree(g, x, y, s, col, rim, t, seed = 2) {
  g.save(); g.translate(x, y); g.scale(s, s); const r = rng(seed);
  const br = (x0, y0, a, L, w, d) => { const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L + noise(t * 0.6 + d, seed) * d * 0.6;
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * L * 0.3, (y0 + y1) / 2, x1, y1); g.stroke();
    if (d < 5 && w > 1) { br(x1, y1, a - 0.4 - r() * 0.4, L * 0.72, w * 0.62, d + 1); br(x1, y1, a + 0.3 + r() * 0.4, L * 0.68, w * 0.6, d + 1); } };
  g.save(); g.translate(-2, -1); g.globalAlpha = 0.8; br(0, 0, -Math.PI / 2, 120, 16, 0); g.restore(); br(0, 0, -Math.PI / 2, 120, 16, 0);
  g.restore();
}
function skullPole(g, x, y, s, rim, t, seed = 1) { // horse skull on a pole — old steppe ward
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(noise(t * 0.4, seed) * 0.02);
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(2, -210); g.stroke();
  g.fillStyle = mix('#d9d4c4', '#3a3d48', 0.35); g.beginPath(); g.moveTo(-14, -200); g.quadraticCurveTo(-18, -240, 0, -246); g.quadraticCurveTo(18, -240, 14, -200); g.lineTo(9, -150); g.quadraticCurveTo(0, -140, -9, -150); g.closePath(); g.fill();
  g.fillStyle = '#05070c'; g.beginPath(); g.ellipse(-8, -222, 5, 7, 0.3, 0, TAU); g.ellipse(8, -222, 5, 7, -0.3, 0, TAU); g.fill(); g.fillRect(-4, -168, 3, 10); g.fillRect(2, -168, 3, 10);
  g.strokeStyle = '#7a1510'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, -196 + i * 4); g.quadraticCurveTo(10 + noise(t * 2 + i, seed) * 14, -180 + i * 8, 6 + noise(t * 1.5 + i, seed + 2) * 20, -150 + i * 10); g.stroke(); } // red rag strips
  g.restore();
}
function snowGround(g, y, col, rim, seed = 3, amp = 14) {
  g.fillStyle = col; g.beginPath(); g.moveTo(-W * 2, H * 3);
  for (let x = -W * 2; x <= W * 3; x += 30) g.lineTo(x, y + noise(x * 0.004, seed) * amp + noise(x * 0.013, seed + 2) * amp * 0.3);
  g.lineTo(W * 3, H * 3); g.closePath(); g.fill();
  g.strokeStyle = alpha(rim, 0.35); g.lineWidth = 2; g.beginPath(); for (let x = -W * 2; x <= W * 3; x += 30) { const yy = y + noise(x * 0.004, seed) * amp + noise(x * 0.013, seed + 2) * amp * 0.3; x === -W * 2 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
}
function drifts(g, y, t, col, seed = 5) { // wind-carved drifts with blowing snow crests
  const r = rng(seed); for (let i = 0; i < 9; i++) { const x = -W * 0.6 + i * 380 + r() * 120, w = 260 + r() * 220, h = 40 + r() * 60;
    g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, y + 20); g.quadraticCurveTo(x - w * 0.1, y - h, x + w / 2, y + 10); g.closePath(); g.fill();
    g.save(); g.globalAlpha = 0.35; g.fillStyle = '#eef3fb'; for (let k = 0; k < 14; k++) { const ph = (t * 1.3 + k / 14 + i * 0.37) % 1; g.fillRect(x + w * 0.1 + ph * 160, y - h * 0.7 - ph * 30 + noise(k + t, i) * 8, 3, 1.5); } g.restore(); }
}

// ---------- SETS ----------
// steppe blizzard variants: v = moon|dark|kurgan|tree|skulls|lake|ravine|lantern|red|whiteout|drifts|aul
export function blizzardSet(g, cam, t, o = {}) {
  const v = o.v || 'moon', storm = o.storm ?? 1, red = v === 'red';
  const pal = red ? P2.red : v === 'whiteout' ? P2.white : P2.bliz, rim = red ? '#FF8A6A' : v === 'whiteout' ? '#ffffff' : RIM.storm;
  const key = red ? '#ff6a4a' : '#cfe0ff';
  layer(g, cam, 0.05, (x) => {
    skyGrad(x, pal, v === 'whiteout' ? 1.0 : 0.82, v === 'whiteout');
    if (v === 'moon' || v === 'kurgan' || v === 'skulls' || v === 'lake') { moonDisk(x, W * (o.moonX ?? 0.72), H * (o.moonY ?? 0.24), 46, t); }
    if (red) { glow(x, W * 0.5, H * 0.75, 900, '#ff3a20', 0.35); moonDisk(x, W * 0.66, H * 0.26, 52, t, '#ffb59a'); }
    if (v !== 'whiteout') stars(x, t, 50, 7, 0.4, 0.25 * (1 - storm * 0.7));
  });
  // racing cloud veils
  layer(g, cam, 0.12, (x) => { x.save(); x.globalAlpha = 0.45; for (let i = 0; i < 5; i++) { const xx = ((t * 40 * (1 + i * 0.3) + i * 500) % (W * 2)) - W * 0.5; x.fillStyle = radGrad(x, 0, 0, 0, 1, [[0, alpha(pal[2], 0.8)], [1, alpha(pal[2], 0)]]); x.save(); x.translate(xx, H * (0.15 + i * 0.08)); x.scale(700, 70); x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); x.restore(); } x.restore(); });
  // far ridge
  layer(g, cam, 0.25, (x) => { if (v !== 'whiteout') hills(x, GY - 150, 70, mix(pal[2], pal[1], 0.3), 3, 0.0018);
    if (v === 'aul' || o.aulFar) { for (let i = 0; i < 4; i++) yurtSil(x, W * (0.25 + i * 0.07), GY - 140, 0.22, { door: o.aulGlow ?? 0.7, rim, col: mix(pal[2], INK, 0.5) }); }
    if (v === 'lantern') { const lx = W * (o.lx ?? 0.62); x.save(); glow(x, lx, GY - 175, 120, '#FFC46A', 0.55 * (0.8 + 0.2 * noise(t * 6, 2))); circle(x, lx, GY - 175, 3.5, '#fff1c8'); x.restore(); }
    fogBand(x, t, GY - 130, 90, pal[1], 0.35 * storm, 30, 2); });
  // mid ridge + set dressing
  layer(g, cam, 0.5, (x) => {
    if (v !== 'whiteout') hills(x, GY - 60, 45, mix(pal[3], pal[2], 0.4), 8, 0.0025);
    if (v === 'kurgan') { x.fillStyle = mix(pal[3], INK, 0.3); x.beginPath(); x.ellipse(W * 0.3, GY - 40, 360, 120, 0, Math.PI, TAU); x.fill(); for (let i = 0; i < 4; i++) balbal(x, W * (0.12 + i * 0.13), GY - 30 + (i % 2) * 6, 0.9 - i * 0.08, rim, i + 1); }
    if (v === 'tree') { deadTree(x, W * 0.7, GY - 30, 2.2, mix(pal[3], INK, 0.5), rim, t, 4); crows(x, t, 6, 9, 0.22); }
    if (v === 'skulls') { for (let i = 0; i < 5; i++) skullPole(x, W * (0.1 + i * 0.2), GY - 20 - (i % 2) * 14, 0.9 + (i % 3) * 0.15, rim, t, i); }
    if (v === 'ravine') { x.fillStyle = mix(pal[3], INK, 0.55); for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(W / 2 + sd * W * 1.5, H * 2); x.lineTo(W / 2 + sd * W * 1.5, GY - 320); for (let k = 0; k <= 12; k++) x.lineTo(W / 2 + sd * (W * 1.5 - k * W * 0.095), GY - 320 + k * 26 + noise(k, sd + 3) * 30); x.lineTo(W / 2 + sd * 160, H * 2); x.fill(); } }
    if (v === 'lake') { x.fillStyle = linGrad(x, 0, GY - 30, 0, GY + 60, [alpha('#c9d8ee', 0.55), alpha('#5a7090', 0.3)]); x.beginPath(); x.ellipse(W * 0.5, GY + 10, W * 0.9, 60, 0, 0, TAU); x.fill();
      x.strokeStyle = alpha('#ffffff', 0.35); x.lineWidth = 1.5; const r = rng(4); for (let i = 0; i < 14; i++) { let xx = W * (0.1 + r() * 0.8), yy = GY + (r() - 0.5) * 60; x.beginPath(); x.moveTo(xx, yy); for (let k = 0; k < 4; k++) { xx += (r() - 0.3) * 60; yy += (r() - 0.5) * 12; x.lineTo(xx, yy); } x.stroke(); } }
    if (v === 'drifts') drifts(x, GY - 40, t, mix(pal[2], pal[3], 0.5), 5);
  });
  // ground
  layer(g, cam, 1, (x) => { snowGround(x, GY, mix(pal[3], pal[2], 0.35), rim, o.seed || 3); if (o.tracks) footprints(x, ...o.tracks); if (v !== 'whiteout') grass(x, GY + 6, t, mix(pal[3], INK, 0.6), 9, 18, 18); });
  return { ground: GY, rim, key, pal, fg: (gg, cc) => {
    layer(gg, cc, 1.0, (x) => { gusts(x, t, { a: 0.28 * storm, col: pal[0] }); blizzard(x, t, { n: Math.round(220 * storm), wind: o.wind ?? 1, a: 0.75 }); });
    layer(gg, cc, 1.6, (x) => { blizzard(x, t + 3, { n: Math.round(40 * storm), wind: o.wind ?? 1, a: 0.55, near: 2.2, seed: 9 }); });
  } };
}

// feast yurt interior (той): warm fire, kerege lattice, uyks to shanyraq, hanging fox coat, guests, dastarkhan
export function feastSet(g, cam, t, o = {}) {
  const rim = RIM.fire, fl = flick(t, 3);
  layer(g, cam, 0.15, (x) => {
    skyGrad(x, PAL.fire, 0.9);
    // roof poles (уық) converging to the shanyraq
    x.strokeStyle = mix('#4A0D0C', INK, 0.4); x.lineWidth = 10; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(W / 2 + i * 120, H * 0.42); x.lineTo(W / 2 + i * 14, -60); x.stroke(); }
    x.fillStyle = INK; x.beginPath(); x.ellipse(W / 2, -40, 200, 60, 0, 0, TAU); x.fill(); x.fillStyle = alpha('#0b1222', 0.9); x.beginPath(); x.ellipse(W / 2, -40, 150, 40, 0, 0, TAU); x.fill();
  });
  layer(g, cam, 0.3, (x) => { // kerege lattice wall with tus kiiz hangings
    x.strokeStyle = alpha(INK, 0.85); x.lineWidth = 5; for (let i = -40; i < 40; i++) { x.beginPath(); x.moveTo(W / 2 + i * 50, H * 0.42); x.lineTo(W / 2 + i * 50 + 260, GY - 40); x.moveTo(W / 2 + i * 50 + 260, H * 0.42); x.lineTo(W / 2 + i * 50, GY - 40); x.stroke(); }
    for (let i = 0; i < 4; i++) kilem(x, W * (-0.1 + i * 0.36), H * 0.44, 380, 230, { base: '#5a1410', border: '#C8732E', light: 0.55 * fl });
    // place of honour: the fox-fur coat hanging (төр)
    if (o.furHang !== false) { const fx = W * (o.furX ?? 0.5); x.save(); x.translate(fx, H * 0.46); glow(x, 0, 120, 260, '#F39A3E', 0.25 * fl);
      x.fillStyle = mix('#8a3a12', INK, 0.25); x.beginPath(); x.moveTo(-60, 0); x.lineTo(60, 0); x.lineTo(110, 300); x.lineTo(-110, 300); x.closePath(); x.fill();
      x.strokeStyle = alpha('#ffcf90', 0.5); x.lineWidth = 1.5; const r = rng(2); for (let i = 0; i < 160; i++) { const yy = r() * 300, xx = (r() - 0.5) * (120 + yy * 0.65); x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (r() - 0.5) * 6, yy + 10 + r() * 8); x.stroke(); }
      x.fillStyle = mix('#d98a40', INK, 0.1); x.beginPath(); x.ellipse(0, 6, 80, 22, 0, 0, TAU); x.fill(); x.fillStyle = INK; x.fillRect(-90, -10, 180, 8); x.restore(); }
  });
  // central hearth + guests in a ring behind the dastarkhan
  layer(g, cam, 0.65, (x) => {
    flame(x, W * 0.5, GY - 20, 1.6, t, 2); embers(x, t, W * 0.5, GY - 60, 30, 5, 120);
    for (let i = 0; i < (o.guests ?? 7); i++) { const gx = W * (0.08 + i * 0.14), sz = 300 + (i % 3) * 20, laugh = o.laugh ? Math.max(0, Math.sin(t * 9 + i)) : 0;
      figure(x, { kind: i % 3 === 1 ? 'wife' : 'guest', x: gx, y: GY + 10, h: sz, f: gx < W / 2 ? 1 : -1, t: t + i, kneel: 1, rim, lit: 0.15, mouth: laugh * 0.8, armF: [0.9 + laugh * 0.3, -1.2], seed: i, yaw: (gx < W / 2 ? 0.5 : -0.5) }); }
  });
  layer(g, cam, 1, (x) => { // dastarkhan cloth with kese bowls, bread
    x.fillStyle = mix('#7a1510', INK, 0.3); x.fillRect(-W, GY + 10, W * 3, 50); x.fillStyle = INK; x.fillRect(-W, GY + 60, W * 3, H);
    for (let i = 0; i < 12; i++) kese(x, W * (-0.05 + i * 0.1), GY + 20, 1.3, '#F39A3E', i % 3 === 0 ? 0.7 : 0, t + i);
    for (let i = 0; i < 6; i++) { x.fillStyle = mix('#c98a4a', INK, 0.4); x.beginPath(); x.ellipse(W * (0.03 + i * 0.18), GY + 34, 40, 12, 0, 0, TAU); x.fill(); }
  });
  return { ground: GY, rim, key: '#FFB060', pal: PAL.fire, fg: (gg, cc) => layer(gg, cc, 1.5, (x) => { smoke(x, t, W * 0.5, GY - 80, 500, '#2a0a06', 0.25); }) };
}

// home yurt (Сарыбай's): dimmer, embers, cradle, moonbeam from shanyraq, door felt
export function homeSet(g, cam, t, o = {}) {
  const night = o.night ?? 1, fire = o.fire ?? 0.5, rim = mix(RIM.fire, RIM.moon, night * 0.6);
  layer(g, cam, 0.15, (x) => { skyGrad(x, night > 0.5 ? ['#E7B988', '#9a4a2a', '#3a1612', '#120506'] : PAL.fire, 0.9);
    x.strokeStyle = alpha(INK, 0.9); x.lineWidth = 9; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(W / 2 + i * 120, H * 0.42); x.lineTo(W / 2 + i * 14, -60); x.stroke(); }
    if (night > 0.3) godBeam(x, W * 0.5, -40, 160, W * (o.beamX ?? 0.46), GY, 420, '#cfe0ff', 0.28 * night); });
  layer(g, cam, 0.35, (x) => { x.strokeStyle = alpha(INK, 0.85); x.lineWidth = 5; for (let i = -40; i < 40; i++) { x.beginPath(); x.moveTo(W / 2 + i * 56, H * 0.44); x.lineTo(W / 2 + i * 56 + 280, GY - 30); x.moveTo(W / 2 + i * 56 + 280, H * 0.44); x.lineTo(W / 2 + i * 56, GY - 30); x.stroke(); }
    kilem(x, W * 0.62, H * 0.46, 420, 260, { base: '#3a0c0a', border: '#C8732E', light: 0.45 });
    if (o.door !== false) { const dx = W * (o.doorX ?? 0.18); x.fillStyle = '#120404'; x.fillRect(dx - 80, H * 0.46, 160, GY - H * 0.46); x.strokeStyle = alpha(rim, 0.6); x.lineWidth = 3; x.strokeRect(dx - 80, H * 0.46, 160, GY - H * 0.46);
      const sway = (o.doorWind || 0) * noise(t * 2, 4) * 18; x.fillStyle = mix('#3a1a10', INK, 0.4); x.beginPath(); x.moveTo(dx - 76, H * 0.47); x.lineTo(dx + 76, H * 0.47); x.lineTo(dx + 76 + sway, GY - 32); x.lineTo(dx - 76 + sway, GY - 32); x.fill(); oyu(x, dx + sway * 0.5, H * 0.62, 2, alpha('#C8732E', 0.6), 3);
      if (o.doorGap) { x.fillStyle = alpha('#cfe0ff', 0.6 * o.doorGap); x.fillRect(dx + 60, H * 0.47, 10 * o.doorGap, GY - H * 0.47 - 32); } } });
  layer(g, cam, 0.7, (x) => { const k = fire; if (k > 0) { glow(x, W * 0.5, GY - 10, 500, '#F39A3E', 0.4 * k * flick(t, 5)); x.fillStyle = alpha('#ff6a2a', 0.8 * k); for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(W * 0.5 + (i - 4) * 14, GY - 4, 9, 5, 0, 0, TAU); x.fill(); } embers(x, t, W * 0.5, GY - 10, 12, 3, 60); }
    if (o.cradle) cradle(x, W * (o.cradleX ?? 0.75), GY - 10, 1.3, t, { baby: 1, rim, cry: o.cry || 0, fast: o.cry, rock: o.rock ?? 0.1 }); });
  layer(g, cam, 1, (x) => { x.fillStyle = mix('#2a0c08', INK, 0.4); x.fillRect(-W, GY, W * 3, H); kilem(x, W * 0.2, GY + 8, 900, 110, { base: '#4a100c', light: 0.5 }); });
  return { ground: GY, rim, key: night > 0.5 ? '#cfe0ff' : '#FFB060', pal: PAL.fire, fg: (gg, cc) => {} };
}

// aul at night (exterior), cold moon, glowing doors, dog, smoke
export function aulSet(g, cam, t, o = {}) {
  const rim = RIM.moon, pal = o.dawn ? PAL.dawn : PAL.moon;
  layer(g, cam, 0.05, (x) => { skyGrad(x, pal, 0.8); moonDisk(x, W * (o.moonX ?? 0.8), H * 0.2, 50, t); stars(x, t, 120, 4, 0.55, 0.8); });
  layer(g, cam, 0.25, (x) => { hills(x, GY - 140, 60, mix(pal[2], pal[1], 0.3), 2, 0.002); fogBand(x, t, GY - 120, 80, pal[1], 0.3, 8, 3); });
  layer(g, cam, 0.55, (x) => { for (let i = 0; i < 6; i++) yurtSil(x, W * (-0.1 + i * 0.24), GY - 50 + (i % 2) * 10, 0.7 + (i % 3) * 0.1, { door: i === (o.lit ?? 2) ? 0.9 : i % 2 ? 0.4 : 0, rim, smokeT: i % 2 ? null : t + i }); });
  layer(g, cam, 1, (x) => { snowGround(x, GY, mix(pal[3], pal[2], 0.3), rim, 6, 8); if (o.tracks) footprints(x, ...o.tracks); });
  return { ground: GY, rim, key: '#cfe0ff', pal, fg: (gg, cc) => layer(gg, cc, 1.0, (x) => snowFall(x, t, 0.6)) };
}
export function snowFall(g, t, a = 0.7) { const r = rng(17); g.save(); g.fillStyle = '#eef3fb'; for (let i = 0; i < 140; i++) { const sp = 30 + r() * 60, x = ((r() * W * 1.4 + Math.sin(t * 0.7 + i) * 30 + t * 10) % (W * 1.4)) - W * 0.2, y = (r() * H + t * sp) % (H + 20) - 10; g.globalAlpha = a * (0.3 + r() * 0.7); g.beginPath(); g.arc(x, y, 1 + r() * 2.2, 0, TAU); g.fill(); } g.restore(); }

// yurt exterior close: door felt, lattice of the wall, snow, footprints circling
export function yurtExtSet(g, cam, t, o = {}) {
  const rim = RIM.moon, pal = o.dawn ? PAL.dawn : PAL.moon;
  layer(g, cam, 0.05, (x) => { skyGrad(x, pal, 0.85); if (!o.dawn) moonDisk(x, W * 0.15, H * 0.18, 44, t); stars(x, t, 80, 5, 0.4, 0.6); });
  layer(g, cam, 0.3, (x) => { hills(x, GY - 120, 50, mix(pal[2], pal[1], 0.4), 5, 0.002); });
  layer(g, cam, 0.7, (x) => { yurtSil(x, W * (o.yx ?? 0.55), GY, 2.6, { door: o.door ?? 0.25, rim, smokeT: t, glowCol: '#FFB060' }); });
  layer(g, cam, 1, (x) => { snowGround(x, GY, mix(pal[3], pal[2], 0.25), rim, 8, 6); if (o.ring) { const k = o.ring; x.save(); x.fillStyle = 'rgba(20,30,50,.6)'; for (let i = 0; i < 40 * k; i++) { const a = i / 40 * TAU, xx = W * (o.yx ?? 0.55) + Math.cos(a) * 420, yy = GY + 30 + Math.sin(a) * 60; x.beginPath(); x.ellipse(xx, yy, 12, 5, a + 1.57, 0, TAU); x.fill(); } x.restore(); } });
  return { ground: GY, rim, key: '#cfe0ff', pal, fg: (gg, cc) => layer(gg, cc, 1, (x) => snowFall(x, t, 0.4)) };
}

// spring thaw steppe: grey melting snow, puddles, dead grass, low sun haze
export function thawSet(g, cam, t, o = {}) {
  const pal = P2.thaw, rim = '#F2EEE4';
  layer(g, cam, 0.05, (x) => { skyGrad(x, pal, 0.9); glow(x, W * 0.3, H * 0.3, 500, '#fff6e0', 0.3); crows(x, t, o.crows ?? 3, 2, 0.15); });
  layer(g, cam, 0.25, (x) => { hills(x, GY - 120, 50, mix(pal[2], pal[1], 0.5), 11, 0.0016); fogBand(x, t, GY - 100, 80, pal[0], 0.4, 5, 2); });
  layer(g, cam, 0.6, (x) => { hills(x, GY - 40, 30, mix(pal[3], pal[2], 0.4), 13, 0.003); });
  layer(g, cam, 1, (x) => { snowGround(x, GY, mix('#5d5c55', pal[2], 0.3), rim, 12, 6);
    const r = rng(6); for (let i = 0; i < 26; i++) { const xx = -W * 0.5 + r() * W * 2, yy = GY + 20 + r() * 200, w = 40 + r() * 160; x.fillStyle = alpha('#d9dde0', 0.55 + r() * 0.3); x.beginPath(); x.ellipse(xx, yy, w, w * 0.18, 0, 0, TAU); x.fill(); } // snow patches
    for (let i = 0; i < 10; i++) { const xx = -W * 0.2 + r() * W * 1.4, yy = GY + 40 + r() * 180, w = 50 + r() * 120; x.fillStyle = alpha('#9fb0bd', 0.5); x.beginPath(); x.ellipse(xx, yy, w, w * 0.12, 0, 0, TAU); x.fill();
      const ph = (t * 0.6 + i * 0.3) % 1; x.strokeStyle = alpha('#ffffff', 0.4 * (1 - ph)); x.lineWidth = 1.2; x.beginPath(); x.ellipse(xx + w * 0.2, yy, w * 0.3 * ph, w * 0.04 * ph, 0, 0, TAU); x.stroke(); } // puddle ripples (meltwater drips)
    grass(x, GY + 4, t, mix('#3a3a30', INK, 0.4), 4, 9, 22); });
  return { ground: GY, rim, key: '#fff6e0', pal, fg: (gg, cc) => {} };
}

// white void (snow blindness) — only blowing snow and the figure; never black
export function voidSet(g, cam, t, o = {}) {
  const pal = o.red ? P2.red : P2.white, rim = '#ffffff';
  layer(g, cam, 0.05, (x) => { skyGrad(x, pal, 1.0, true); });
  layer(g, cam, 0.4, (x) => { fogBand(x, t, H * 0.6, 220, pal[0], 0.6, 40, 1); });
  layer(g, cam, 1, (x) => { snowGround(x, GY, mix(pal[1], pal[2], 0.4), rim, 14, 4); if (o.tracks) footprints(x, ...o.tracks); });
  return { ground: GY, rim: '#B4C3D8', key: '#ffffff', pal, fg: (gg, cc) => layer(gg, cc, 1, (x) => { gusts(x, t, { a: 0.45, col: '#ffffff' }); blizzard(x, t, { n: 180, a: 0.6, col: '#ffffff' }); }) };
}

export const SETS = { bliz: blizzardSet, feast: feastSet, home: homeSet, aul: aulSet, yurtExt: yurtExtSet, thaw: thawSet, void: voidSet };
export { yurtSil, balbal, deadTree, skullPole, snowGround };
