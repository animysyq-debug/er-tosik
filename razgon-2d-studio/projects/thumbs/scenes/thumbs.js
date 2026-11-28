import { E, registerShot, glow, circle, rng, alpha, linGrad, radGrad, noise } from '/engine/core.js';
import { INK, moonDisk, skyGrad, stars, hills, crows, fogBand, grass, snow, redEye } from '/projects/er-tostik/scenes/_zh_core.js';
import { person, profile, monsterFace, clawHand, yurt, well, zhalmauyz, bigEye } from '/projects/er-tostik/scenes/_zh_chars.js';
window.POST = null;
const PAL = { red: ['#ffd0a0', '#c84a2a', '#5a0c0a', '#140305'], blue: ['#F2F6FB', '#5B78A4', '#1A2846', '#05080F'], green: ['#bfe0d0', '#6F9690', '#1D3B3E', '#05090C'], purple: ['#f0d8ff', '#7a5aa4', '#2a1846', '#08050f'] };
function bg(g, pal, mx = 0.5, my = 0.42, mr = 260) {
  g.fillStyle = radGrad(g, E.W * mx, E.H * my, 0, E.W * 0.9, [pal[0], pal[1], pal[2], pal[3]]); g.fillRect(0, 0, E.W, E.H);
  stars(g, 0, 200, 3, 0.8, 0.9);
  glow(g, E.W * mx, E.H * my, mr * 3.2, pal[0], 0.55); circle(g, E.W * mx, E.H * my, mr, '#fbf6ee'); glow(g, E.W * mx, E.H * my, mr * 1.3, '#ffffff', 0.5);
  const r = rng(4); g.save(); g.globalAlpha = 0.9; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; g.fillStyle = alpha(pal[0], 0.07); g.beginPath(); g.moveTo(E.W * mx, E.H * my); g.lineTo(E.W * mx + Math.cos(a) * 2000, E.H * my + Math.sin(a) * 2000); g.lineTo(E.W * mx + Math.cos(a + 0.12) * 2000, E.H * my + Math.sin(a + 0.12) * 2000); g.fill(); } g.restore();
  hills(g, E.H * 0.86, 60, pal[3], 5, 0.003); g.fillStyle = INK; g.fillRect(0, E.H * 0.88, E.W, E.H); grass(g, E.H * 0.9, 0, INK, 3, 6, 50);
  for (let i = 0; i < 6; i++) { const c = rng(i + 9); g.save(); g.translate(E.W * (0.1 + c() * 0.8), E.H * (0.08 + c() * 0.2)); g.scale(1.6, 1.6); g.fillStyle = INK; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-6, -4, 0, 0); g.quadraticCurveTo(6, -4, 14, 0); g.quadraticCurveTo(6, 2, 0, 3); g.quadraticCurveTo(-6, 2, -14, 0); g.fill(); g.restore(); }
}
function title(g, l1, l2, col2 = '#ff2a1a') {
  const fit = (s, size) => { g.font = `900 ${size}px "Rubik"`; const w = g.measureText(s).width; return Math.min(size, size * (E.W * 0.92) / w); };
  const draw = (s, y, size, col, rot) => { const sz = fit(s, size); g.save(); g.translate(E.W / 2, y); g.rotate(rot); g.font = `900 ${sz}px "Rubik"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = sz * 0.22; g.strokeStyle = '#000'; g.strokeText(s, 0, 0); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 20; g.fillStyle = col; g.fillText(s, 0, 0); g.shadowBlur = 0;
    if (col !== '#ffffff') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = linGrad(g, 0, -sz / 2, 0, sz / 2, ['rgba(255,255,255,.25)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.25)']); g.fillRect(-E.W, -sz, E.W * 2, sz * 2); } g.restore(); };
  draw(l1, 96, 120, '#ffffff', -0.02); draw(l2, 236, 170, col2, -0.02);
}
function sticker(g, s, x = 1660, y = 975, col = '#d4141a') { g.save(); g.translate(x, y); g.rotate(-0.08); g.fillStyle = '#000'; g.fillRect(-210, -52, 420, 104); g.fillStyle = col; g.fillRect(-202, -44, 404, 88); g.font = `900 52px "Rubik"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 0, 2); g.restore(); }
const T = {
  zhal(g) { bg(g, PAL.green, 0.5, 0.5, 220); yurt(g, 1080, E.H * 0.9, 220, { lit: true, rim: '#9CC4B8' });
    monsterFace(g, E.W * 0.5, E.H * 0.64, 400, { kind: 'zhal', t: 0.3, open: 0.85, rim: '#cfeee4' }); clawHand(g, E.W * 0.82, E.H + 120, 260, { t: 0, grip: 0.1, rim: '#cfeee4', ang: -0.35 }); clawHand(g, E.W * 0.13, E.H + 140, 240, { t: 0, grip: 0.2, rim: '#cfeee4', ang: 0.35 });
    title(g, 'ҚҰДЫҚҚА', 'ҮҢІЛМЕ!'); sticker(g, 'ЕР ТӨСТІК'); },
  wife(g) { bg(g, PAL.red, 0.62, 0.48, 230); profile(g, E.W * 0.4, E.H * 0.74, 720, { kind: 'wife', rimW: 6, f: 1, t: 0, rim: '#ffd0a0', dir: [1, -0.4], redMouth: true, talk: 0.6, eye: 'red' });
    g.fillStyle = '#7a0c10'; g.beginPath(); g.ellipse(E.W * 0.8, E.H * 0.86, 120, 40, 0.1, 0, 6.283); g.fill(); title(g, 'ТҮНДЕ ЖАЛҒЫЗ', 'ЖЕМЕ!'); sticker(g, 'ЕР ТӨСТІК'); },
  boy(g) { bg(g, PAL.blue, 0.5, 0.52, 250); profile(g, E.W * 0.38, E.H * 0.72, 640, { kind: 'youth', f: 1, t: 0, rim: '#dfe8ff', dir: [1, -0.4], eye: 'red', rimW: 6 });
    for (const d of [[380, -1], [520, -1], [660, -1], [800, -1]]) person(g, { kind: 'bro', x: E.W * 0.5 + d[0], y: E.H * 0.92, h: 260, f: d[1], t: 0, rim: '#9fb4d6', dir: [0, -1], eyeCol: '#e8eef8', shadow: false });
    title(g, 'ЖЕР АСТЫНАН', 'КІМ ШЫҚТЫ?', '#ffd21a'); sticker(g, 'ЕР ТӨСТІК'); },
  well(g) { bg(g, PAL.purple, 0.68, 0.45, 210); well(g, E.W * 0.7, E.H * 0.93, 360, '#e0c8ff', [0.4, -1]);
    zhalmauyz(g, { x: E.W * 0.36, y: E.H * 1.12, h: 900, f: 1, t: 0.4, rim: '#e0c8ff', dir: [1, -0.6], reach: 0.9 });
    title(g, 'БАЛА', 'ЖЫЛАМАДЫ!'); sticker(g, 'ЕР ТӨСТІК'); },
  giant(g) { bg(g, PAL.red, 0.5, 0.55, 240); monsterFace(g, E.W * 0.5, E.H * 0.8, 380, { kind: 'giant', t: 0.2, open: 0.9, rim: '#ffb080' });
    title(g, 'ЖЕР АСТЫНЫҢ', 'ИЕСІ', '#ff2a1a'); sticker(g, 'ЕР ТӨСТІК'); },
};
for (const s of E.shots) registerShot(s.id, { draw(g) { T[s.params.v](g); } });
