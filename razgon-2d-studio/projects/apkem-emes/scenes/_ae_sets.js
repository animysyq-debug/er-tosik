// ӘПКЕМ ЕМЕС — sets. One fixed room (door + hook + threshold | mirror | window | carpet + shelf | table | pech) and the outside.
// Mode 1 (shadow theatre): objects are ink silhouettes with a rim; the light lives in the backdrop gradients.
import { E, clamp, lerp, noise, rng, alpha, mix, circle, glow, radGrad, linGrad, layer } from '/engine/core.js';
import { INK, PAL, RIM, sil, skyGrad, hills, stars, moonDisk, fogBand, snow, smoke, flame } from './_zh_core.js';
import { TAU, blizzard, gusts, kilem, footprints } from './_ak_lib.js';

export const W = E.W, H = E.H, GY = 900;
// room landmarks (world x, at the character plane) — used by the blocking in the templates
export const R = { door: 320, hook: [418, 640], mirror: 585, win: 880, carpet: 1240, table: 1170, pech: 1650, fireDoor: [1610, 735], tor: 1520 };
const flick = (t, s = 1) => 0.86 + 0.14 * noise(t * 6, s) + 0.06 * Math.sin(t * 23 + s);

function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

// ---------------- the room ----------------
// o: {night 0..1, fire 0..1, win (blizzard 0..1), cups 0..6, bread, lamp, knock 0..1, doorOpen 0..1, winEyes 0..1, beds, tape, day}
export function room(g, cam, t, o = {}) {
  const night = o.night ?? 1, fire = (o.fire ?? 0.8) * flick(t, 2), win = o.win ?? 1, rim = mix(RIM.fire, RIM.moon, o.coldRim ?? 0.15);
  const knock = o.knock || 0, kx = knock * (noise(t * 40, 1) * 6 + Math.max(0, Math.sin(t * 9)) * 5);
  // back wall: warm pech glow (right) against the cold window (centre) and the dark door corner (left)
  layer(g, cam, 0.85, (x) => {
    x.fillStyle = night > 0.5 ? '#0b0405' : '#2a2a31'; x.fillRect(-W, -H, W * 3, H * 3);
    const warm = night > 0.5 ? PAL.fire : ['#E9D8C0', '#A99C93', '#4F4B55', '#16151b'];
    x.fillStyle = radGrad(x, R.fireDoor[0], R.fireDoor[1] - 60, 0, 1500, [alpha(warm[0], 0.95 * (0.35 + 0.65 * fire)), alpha(warm[1], 0.8 * (0.3 + 0.7 * fire)), alpha(warm[2], 0.55), alpha(warm[3], 0.6), 'rgba(0,0,0,0)']);
    x.fillRect(-W, -H, W * 3, H * 3);
    // window light pool + beam to the floor
    const wc = night > 0.5 ? '#8fb0dc' : '#dfe8f2';
    x.fillStyle = radGrad(x, R.win, 430, 0, 520, [alpha(wc, 0.55), alpha(wc, 0.15), 'rgba(0,0,0,0)']); x.fillRect(-W, -H, W * 3, H * 3);
    x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = linGrad(x, 0, 560, 0, GY, [[0, alpha(wc, 0.16)], [1, alpha(wc, 0.0)]]);
    x.beginPath(); x.moveTo(R.win - 120, 560); x.lineTo(R.win + 120, 560); x.lineTo(R.win + 330, GY); x.lineTo(R.win - 40, GY); x.closePath(); x.fill(); x.restore();
    // ceiling beams
    x.fillStyle = INK; x.fillRect(-W, -H, W * 3, H + 120); for (let i = -4; i < 16; i++) x.fillRect(i * 210 - 40, 110, 36, 40);
  });
  layer(g, cam, 1, (x) => {
    sil(x, (y, c) => {
      y.fillStyle = c;
      // door + frame + threshold (табалдырық)
      y.fillRect(R.door - 118, 360, 16, GY - 360); y.fillRect(R.door + 102, 360, 16, GY - 360); y.fillRect(R.door - 118, 346, 236, 18);
      y.save(); y.translate(R.door - 102 + kx * 0.4, 364); y.transform(1 - (o.doorOpen || 0) * 0.75, 0, 0, 1, 0, 0); y.fillRect(0, 0, 204, GY - 378); y.restore();
      roundRect(y, R.door - 130, GY - 16, 260, 22, 6); y.fill();
      // hook (ілгек) on the frame
      y.lineWidth = 6; y.strokeStyle = c; y.beginPath(); y.arc(R.hook[0] + 10, R.hook[1] - 14, 7, 0, TAU); y.stroke();
      y.beginPath(); y.moveTo(R.hook[0] - 22 + kx * 0.4, R.hook[1] + (o.hookOpen ? -30 : 0)); y.lineTo(R.hook[0] + 8, R.hook[1] - 8); y.stroke();
      // mirror
      y.beginPath(); y.ellipse(R.mirror, 470, 54, 76, 0, 0, TAU); y.fill(); y.fillRect(R.mirror - 70, 556, 140, 14);
      // window frame (cross) + sill
      y.fillRect(R.win - 150, 290, 300, 14); y.fillRect(R.win - 150, 560, 300, 18); y.fillRect(R.win - 150, 290, 14, 280); y.fillRect(R.win + 136, 290, 14, 280);
      y.fillRect(R.win - 6, 290, 12, 280); y.fillRect(R.win - 150, 420, 300, 10);
      // shelf + tape recorder
      y.fillRect(R.carpet - 210, 270, 300, 10); if (o.tape !== false) { roundRect(y, R.carpet - 170, 214, 150, 56, 6); y.fill(); y.fillRect(R.carpet - 120, 200, 70, 6); }
      // pech (oven): a block with a chimney, a bench on the left
      y.fillRect(R.pech - 160, 320, 330, GY - 320); y.fillRect(R.pech - 60, -200, 120, 530); y.fillRect(R.pech - 260, GY - 150, 110, 150);
      // low table (дастарқан) + cups
      roundRect(y, R.table - 250, GY - 64, 500, 22, 8); y.fill(); y.fillRect(R.table - 210, GY - 46, 18, 46); y.fillRect(R.table + 192, GY - 46, 18, 46);
      const n = o.cups ?? 0; for (let i = 0; i < n; i++) { const cx = R.table - 210 + i * 84 + (i === 5 ? -560 + 84 * 5 * 0 : 0); const px = i === 5 ? R.table - 236 : R.table - 150 + i * 72;
        y.beginPath(); y.moveTo(px - 16, GY - 92); y.lineTo(px + 16, GY - 92); y.quadraticCurveTo(px + 13, GY - 64, px, GY - 64); y.quadraticCurveTo(px - 13, GY - 64, px - 16, GY - 92); y.fill();
        if (i === 5 && o.bread) { y.beginPath(); y.ellipse(px, GY - 95, 26, 8, 0, 0, TAU); y.fill(); } }
      // living detail: a wall clock with a swinging pendulum, coats and a тымақ on pegs by the door, a kettle on the pech, a curtain, the lamp cord, a chest with folded blankets (жүк)
      const sw = Math.sin(t * 2.6) * 0.32; roundRect(y, 1362, 120, 70, 104, 10); y.fill(); y.lineWidth = 4; y.beginPath(); y.moveTo(1397, 222); y.lineTo(1397 + Math.sin(sw) * 96, 222 + Math.cos(sw) * 96); y.stroke(); y.beginPath(); y.arc(1397 + Math.sin(sw) * 100, 222 + Math.cos(sw) * 100, 11, 0, TAU); y.fill();
      y.fillRect(110, 420, 130, 8); for (const [cx, L, ph] of [[140, 250, 0], [200, 210, 1.7]]) { const a = 0.025 * Math.sin(t * 1.1 + ph) + kx * 0.004; y.save(); y.translate(cx, 428); y.rotate(a); y.beginPath(); y.moveTo(-14, 0); y.lineTo(14, 0); y.lineTo(36, 40); y.lineTo(30, L); y.lineTo(-30, L); y.lineTo(-36, 40); y.closePath(); y.fill(); y.restore(); }
      y.beginPath(); y.ellipse(170, 400, 30, 22, 0, 0, TAU); y.fill(); y.fillRect(138, 398, 64, 10);
      y.beginPath(); y.ellipse(1585, 292, 38, 28, 0, 0, TAU); y.fill(); y.fillRect(1565, 254, 40, 10); y.lineWidth = 9; y.beginPath(); y.moveTo(1618, 288); y.quadraticCurveTo(1650, 280, 1660, 258); y.stroke(); y.lineWidth = 5; y.beginPath(); y.arc(1585, 266, 26, Math.PI, 0); y.stroke();
      { const cs = noise(t * 0.7, 4) * 10 + kx; y.beginPath(); y.moveTo(R.win - 172, 284); y.lineTo(R.win - 118, 284); for (let i = 0; i <= 8; i++) { const yy = 284 + i * 36; y.lineTo(R.win - 118 + Math.sin(i * 1.3 + t * 1.2) * 6 + cs * (i / 8), yy); } y.lineTo(R.win - 182 + cs, 580); y.closePath(); y.fill(); }
      y.lineWidth = 3; const ca = Math.sin(t * 0.9) * 0.05; y.beginPath(); y.moveTo(1150, 150); y.lineTo(1150 + Math.sin(ca) * 190, 150 + Math.cos(ca) * 190); y.stroke(); y.beginPath(); y.arc(1150 + Math.sin(ca) * 200, 150 + Math.cos(ca) * 200, 14, 0, TAU); y.fill();
      roundRect(y, 1880, GY - 150, 260, 150, 10); y.fill(); for (let i = 0; i < 5; i++) { roundRect(y, 1890 - i * 3, GY - 186 - i * 34, 246 + i * 6, 32, 12); y.fill(); }
      if (o.beds) { roundRect(y, 560, GY - 40, 520, 40, 16); y.fill(); roundRect(y, 1180, GY - 40, 300, 40, 16); y.fill(); }
    }, rim, [0.6, -0.8], 3);
    // window glass: the blizzard outside (cold light), frost on the corners, the thing's eyes
    x.save(); x.beginPath(); x.rect(R.win - 136, 304, 272, 256); x.clip();
    x.fillStyle = linGrad(x, 0, 300, 0, 560, night > 0.5 ? [[0, '#24365a'], [1, '#6f8fbe']] : [[0, '#c9d6e4'], [1, '#eef3f8']]); x.fillRect(R.win - 140, 300, 290, 270);
    if (o.winEyes) { const k = o.winEyes; x.fillStyle = alpha('#05080f', 0.75 * k); x.beginPath(); x.ellipse(R.win + 40, 470, 60, 180, 0, 0, TAU); x.fill(); for (const d of [-14, 14]) { glow(x, R.win + 40 + d, 400, 40, '#FF3D2A', 0.6 * k); circle(x, R.win + 40 + d, 400, 5, alpha('#ffd0b0', k)); } }
    x.globalAlpha = win; snow(x, t, 70, 4, 260, 0.9, 0.7); x.globalAlpha = 1;
    x.fillStyle = radGrad(x, R.win, 432, 80, 200, ['rgba(0,0,0,0)', alpha('#e9f2fb', 0.55)]); x.fillRect(R.win - 140, 300, 290, 270);
    x.fillStyle = INK; x.fillRect(R.win - 6, 290, 12, 280); x.fillRect(R.win - 150, 420, 300, 10);
    x.restore();
    { const ca = Math.sin(t * 0.9) * 0.05, bx = 1150 + Math.sin(ca) * 200, by = 150 + Math.cos(ca) * 200; const on = o.bulb ?? (night > 0.5 ? 0.35 : 0) ; if (on > 0) { glow(x, bx, by, 300, '#FFC680', on * flick(t, 9)); circle(x, bx, by + 4, 9, alpha('#ffe2a8', on * 1.6)); } }
    x.strokeStyle = alpha('#e8dccb', 0.16 * (o.fire ?? 0.8)); x.lineWidth = 5; for (let i = 0; i < 3; i++) { x.beginPath(); for (let k = 0; k < 16; k++) { const yy = 230 - k * 12, xx = 1660 + i * 8 + Math.sin(k * 0.45 + t * 2.2 + i * 2) * (4 + k * 1.1); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    // pech fire door glow + light spill on the floor
    const fd = R.fireDoor; x.fillStyle = alpha('#2a0604', 1); x.fillRect(fd[0] - 44, fd[1] - 34, 88, 68);
    x.fillStyle = radGrad(x, fd[0], fd[1], 0, 46, [alpha('#FFE1A0', 0.95 * fire), alpha('#F39A3E', 0.85 * fire), alpha('#B8361A', 0.6 * fire)]); x.fillRect(fd[0] - 40, fd[1] - 30, 80, 60);
    if (o.fireOpen) { flame(x, fd[0], fd[1] + 26, 0.9 + fire * 0.3, t, 3); }
    glow(x, fd[0], fd[1] + 100, 380, '#F39A3E', 0.35 * fire);
    if (o.lamp) { glow(x, R.table + 120, GY - 120, 260, '#FFB060', 0.5 * flick(t, 7)); x.fillStyle = INK; x.fillRect(R.table + 112, GY - 112, 16, 48); x.fillStyle = '#ffd890'; x.beginPath(); x.ellipse(R.table + 120, GY - 126, 6, 12, 0, 0, TAU); x.fill(); }
    // door gap light (cold), snow dust from the frame when knocked
    if (knock > 0 || o.doorOpen) { x.fillStyle = alpha('#cfe0ff', 0.25 + 0.4 * (o.doorOpen || 0) + 0.2 * knock); x.fillRect(R.door + 100, 370, 4 + 140 * (o.doorOpen || 0), GY - 386);
      if (knock > 0) { const r = rng(Math.floor(t * 8)); x.fillStyle = alpha('#e9f2fb', 0.6 * knock); for (let i = 0; i < 30; i++) circle(x, R.door - 100 + r() * 210, 360 + r() * 30 + ((t * 120 + i * 37) % 300), 1.5 + r() * 2); } }
    // floor
    x.fillStyle = linGrad(x, 0, GY, 0, GY + 200, [[0, '#120607'], [1, '#050203']]); x.fillRect(-W, GY + 4, W * 3, H);
    if (o.carpet !== false) kilem(x, R.carpet, 430, 300, 220, { base: '#3a0c0a', border: '#C8732E', light: 0.35 * (0.4 + fire * 0.6) });
  });
  return { ground: GY, rim, key: '#FFB060', fg: (gg, cc) => { if (o.fgPost === false) return; layer(gg, cc, 1.35, (x) => { x.fillStyle = '#030102'; x.fillRect(-260, -H, 70, H * 3); x.fillRect(2300, -H, 90, H * 3);
    x.strokeStyle = '#030102'; x.lineWidth = 4; for (let i = 0; i < 6; i++) { const hx = 1980 + i * 26, L = 120 + (i % 3) * 30, a = Math.sin(t * 0.8 + i) * 0.04; x.beginPath(); x.moveTo(hx, 40); x.lineTo(hx + Math.sin(a) * L, 40 + L); x.stroke(); x.beginPath(); x.ellipse(hx + Math.sin(a) * L, 40 + L, 9, 22, a, 0, TAU); x.fillStyle = '#030102'; x.fill(); } }); } };
}

// ---------------- outside ----------------
function house(x, cx, gy, s, lit, rim, t) {
  sil(x, (y, c) => { y.fillStyle = c; y.fillRect(cx - 150 * s, gy - 170 * s, 300 * s, 170 * s); y.beginPath(); y.moveTo(cx - 170 * s, gy - 168 * s); y.lineTo(cx, gy - 250 * s); y.lineTo(cx + 170 * s, gy - 168 * s); y.fill(); y.fillRect(cx + 60 * s, gy - 280 * s, 26 * s, 70 * s); }, rim, [0, -1], 2.5);
  if (lit) { x.fillStyle = alpha('#FFB060', 0.9 * lit); x.fillRect(cx - 80 * s, gy - 120 * s, 56 * s, 50 * s); glow(x, cx - 52 * s, gy - 95 * s, 120 * s, '#F39A3E', 0.5 * lit); x.fillStyle = INK; x.fillRect(cx - 54 * s, gy - 120 * s, 5 * s, 50 * s); }
  smoke(x, t, cx + 73 * s, gy - 280 * s, 200 * s, '#0a0d16', 0.3, 3);
}
function barn(x, cx, gy, s, rim, doorOpen = 0) {
  sil(x, (y, c) => { y.fillStyle = c; y.fillRect(cx - 190 * s, gy - 130 * s, 380 * s, 130 * s); y.beginPath(); y.moveTo(cx - 205 * s, gy - 128 * s); y.lineTo(cx + 205 * s, gy - 150 * s); y.lineTo(cx + 205 * s, gy - 120 * s); y.fill();
    for (let i = 0; i < 9; i++) y.fillRect(cx + 220 * s + i * 40 * s, gy - 70 * s, 8 * s, 70 * s); y.fillRect(cx + 220 * s, gy - 56 * s, 360 * s, 7 * s); }, rim, [0, -1], 2);
  if (doorOpen) { x.fillStyle = alpha('#05070c', 1); x.fillRect(cx - 40 * s, gy - 100 * s, 80 * s, 100 * s); }
}
// o.kind: yard | doorOut | dawn | qystau | cellar | grave | aul
export function outside(g, cam, t, o = {}) {
  const kind = o.kind || 'yard', storm = o.storm ?? (kind === 'dawn' || kind === 'qystau' || kind === 'grave' || kind === 'cellar' ? 0 : 1);
  const pal = kind === 'grave' ? PAL.fog : storm > 0.5 ? PAL.storm : PAL.dawn, rim = kind === 'grave' ? RIM.fog : storm > 0.5 ? RIM.storm : RIM.dawn;
  if (kind === 'cellar') {
    layer(g, cam, 0.9, (x) => { x.fillStyle = '#07090c'; x.fillRect(-W, -H, W * 3, H * 3);
      x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = linGrad(x, 0, 0, 0, GY, [[0, alpha('#F6D9B0', 0.55)], [1, alpha('#F6D9B0', 0.05)]]); x.beginPath(); x.moveTo(820, -40); x.lineTo(1000, -40); x.lineTo(1240, GY); x.lineTo(760, GY); x.closePath(); x.fill(); x.restore();
      sil(x, (y, c) => { y.fillStyle = c; for (let i = 0; i < 7; i++) y.fillRect(820 - 120 + i * 44, 80 + i * 110, 230, 16); y.fillRect(-W, GY, W * 3, H); for (let i = 0; i < 12; i++) y.fillRect(i * 180 - 200 + (i % 3) * 30, 0, 150, 40 + (i % 4) * 20); }, '#F6D9B0', [0.4, -1], 2.5); });
    return { ground: GY, rim: '#F6D9B0', key: '#F6D9B0', fg: () => {} };
  }
  layer(g, cam, 0.05, (x) => { skyGrad(x, pal, 0.85); if (kind === 'dawn' || kind === 'qystau') { glow(x, W * 0.7, GY - 120, 700, '#FFE1C0', 0.5); } else if (kind === 'grave') { moonDisk(x, W * 0.75, H * 0.2, 46, t, '#d7efe8'); } else { glow(x, W * 0.62, H * 0.25, 600, '#cfe0ff', 0.25); } });
  layer(g, cam, 0.25, (x) => { hills(x, GY - 120, 50, mix(pal[2], pal[1], 0.35), 4, 0.002); fogBand(x, t, GY - 110, 110, pal[1], kind === 'grave' ? 0.55 : 0.3, 8, 3); });
  layer(g, cam, 0.6, (x) => { if (kind === 'aul' || kind === 'yard') for (let i = 0; i < 5; i++) house(x, -300 + i * 620 + (i % 2) * 80, GY - 70, 0.45 + (i % 3) * 0.05, i % 2 ? 0.6 : 0.2, rim, t); });
  layer(g, cam, 1, (x) => {
    x.fillStyle = linGrad(x, 0, GY - 10, 0, GY + 220, [[0, mix(pal[1], '#ffffff', storm > 0.5 ? 0.2 : 0.45)], [1, mix(pal[2], INK, 0.4)]]); x.fillRect(-W, GY - 6, W * 3, H);
    if (kind === 'yard') { house(x, 560, GY, 1.25, o.lit ?? 0.9, rim, t); barn(x, 1500, GY, 1.1, rim, o.barnOpen); }
    if (kind === 'doorOut') { sil(x, (y, c) => { y.fillStyle = c; y.fillRect(-200, 120, 1000, GY - 120); y.fillRect(800, 120, 40, GY - 120); }, rim, [1, -0.4], 3);
      x.fillStyle = alpha('#FFB060', 0.25 + 0.5 * (o.gap ?? 0.3)); x.fillRect(760, 330, 10 + 80 * (o.gap ?? 0), GY - 330); glow(x, 770, GY - 200, 300, '#F39A3E', 0.3 * (o.gap ?? 0.3)); }
    if (kind === 'qystau') sil(x, (y, c) => { y.fillStyle = c; y.beginPath(); y.moveTo(500, GY); y.lineTo(520, GY - 210); y.lineTo(600, GY - 230); y.lineTo(640, GY - 150); y.lineTo(760, GY - 160); y.lineTo(800, GY); y.fill();
      y.beginPath(); y.moveTo(1100, GY); y.lineTo(1120, GY - 180); y.lineTo(1190, GY - 130); y.lineTo(1330, GY - 170); y.lineTo(1350, GY); y.fill(); y.fillRect(880, GY - 14, 160, 20); }, rim, [1, -0.6], 3);
    if (kind === 'grave') sil(x, (y, c) => { y.fillStyle = c; const r = rng(5); for (let i = 0; i < 9; i++) { const sx = 160 + i * 200 + r() * 60, hh = 60 + r() * 90; y.fillRect(sx, GY - hh, 30 + r() * 30, hh); if (i % 3 === 0) { y.beginPath(); y.moveTo(sx - 10, GY - hh); y.lineTo(sx + 25, GY - hh - 40); y.lineTo(sx + 60, GY - hh); y.fill(); } }
      roundRect(y, (o.stoneX ?? 1180) - 55, GY - 190, 110, 196, 18); y.fill(); }, rim, [0.5, -1], 3);
    if (o.tracks) footprints(x, ...o.tracks);
  });
  return { ground: GY, rim, key: storm > 0.5 ? '#cfe0ff' : '#FFE1C0', pal,
    fg: (gg, cc) => layer(gg, cc, 1.1, (x) => { if (storm > 0) { gusts(x, t, { a: 0.4 * storm, col: '#e9f2fb' }); blizzard(x, t, { n: 160, a: 0.65 * storm, col: '#eef3fb' }); } else if (kind !== 'cellar') snow(x, t, 30, 9, 20, 0.35, 0.5); }) };
}
