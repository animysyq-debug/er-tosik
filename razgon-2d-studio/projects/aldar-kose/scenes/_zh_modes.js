// Mode 2 «ЕЖЕЛГІ АҢЫЗ» (petroglyphs on dark rock) and Mode 3 «ШЫНДЫҚ» (old engraving on paper) + UI cards.
import { E, rng, noise, alpha, mix, clamp, lerp, prog, ease, linGrad, radGrad, glow, circle } from '/engine/core.js';
import { INK, OCHRE, ROCKRED, PAPER, TUSH, RED, SERIF, HEAVY, redEye } from './_zh_core.js';

// ================= MODE 2: ROCK =================
const _rock = {};
export function rockBg(g, cam = { x: 0, y: 0, z: 1 }) {
  const W = Math.round(E.W * 1.3 * E.PX), H = Math.round(E.H * 1.3 * E.PX);
  let c = _rock[W];
  if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(E.PX, E.PX); const w = E.W * 1.3, h = E.H * 1.3;
    x.fillStyle = radGrad(x, w / 2, h / 2, 0, w * 0.7, ['#5a4030', '#45301f', '#2a1c12', '#140c07']); x.fillRect(0, 0, w, h);
    const r = rng(21); for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,220,170,.06)'; const s = 1 + r() * 4; x.fillRect(r() * w, r() * h, s, s); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; x.beginPath(); x.ellipse(r() * w, r() * h, 40 + r() * 200, 20 + r() * 90, r() * 3, 0, 6.283); x.fill(); }
    x.strokeStyle = 'rgba(10,5,2,.7)'; for (let i = 0; i < 9; i++) { x.lineWidth = 1 + r() * 2.5; x.beginPath(); let px = r() * w, py = r() * h * 0.2; x.moveTo(px, py); for (let k = 0; k < 14; k++) { px += (r() - 0.45) * 60; py += 40 + r() * 50; x.lineTo(px, py); } x.stroke(); }
    _rock[W] = c; }
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(cam.z || 1, cam.z || 1); g.translate(-E.W * 0.65 - (cam.x || 0) * 0.5, -E.H * 0.65 - (cam.y || 0) * 0.5); g.drawImage(c, 0, 0, E.W * 1.3, E.H * 1.3); g.restore();
}
// chiselled polyline drawn progressively (k 0..1). pts in local coords.
export function chisel(g, pts, k = 1, col = OCHRE, w = 7, seed = 1) {
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(k); if (left <= 0) return; const r = rng(seed);
  g.save(); g.fillStyle = col;
  for (let i = 1; i < pts.length && left > 0; i++) { const d = seg[i - 1], u = Math.min(1, left / d); left -= d;
    const n = Math.max(2, Math.ceil(d * u / (w * 0.35)));
    for (let j = 0; j <= n; j++) { const q = (j / n) * u, x = lerp(pts[i - 1][0], pts[i][0], q) + (r() - 0.5) * w * 0.35, y = lerp(pts[i - 1][1], pts[i][1], q) + (r() - 0.5) * w * 0.35;
      g.globalAlpha = 0.75 + r() * 0.25; g.beginPath(); g.arc(x, y, w * (0.42 + r() * 0.18), 0, 6.283); g.fill(); } }
  g.restore();
}
export function dotsLine(g, x0, x1, y, col = OCHRE, k = 1, gap = 14, amp = 4) { g.fillStyle = col; for (let x = x0; x < lerp(x0, x1, clamp(k)); x += gap) { circle(g, x, y + Math.sin(x * 0.01) * amp, 3, col); } }
const arc = (cx, cy, r, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
// glyphs: each returns list of strokes; drawn with chisel(k)
export const GLYPH = {
  man: (s = 1) => [[[0, -60], [0, -20]], [[0, -20], [-14, 0]], [[0, -20], [14, 0]], [[-20, -48], [0, -42], [20, -48]], arc(0, -70, 10, 0, 6.3)],
  sunman: (s = 1) => [...GLYPH.man(), ...Array.from({ length: 9 }, (_, i) => { const a = -Math.PI + i * Math.PI / 8; return [[Math.cos(a) * 14, -70 + Math.sin(a) * 14], [Math.cos(a) * 24, -70 + Math.sin(a) * 24]]; })],
  woman: () => [[[0, -60], [0, -30]], [[0, -30], [-16, 0], [16, 0], [0, -30]], [[-16, -50], [0, -46], [16, -50]], arc(0, -70, 10, 0, 6.3)],
  horse: () => [[[-30, -30], [30, -30]], [[-30, -30], [-34, 0]], [[-22, -30], [-20, 0]], [[22, -30], [20, 0]], [[30, -30], [34, 0]], [[30, -30], [40, -52], [52, -48]], [[-30, -30], [-42, -14]]],
  rider: () => [...GLYPH.horse(), [[0, -30], [0, -58]], [[0, -50], [14, -44]], arc(0, -66, 8, 0, 6.3)],
  dog: () => [[[-22, -18], [18, -18]], [[-22, -18], [-24, 0]], [[-14, -18], [-14, 0]], [[12, -18], [12, 0]], [[18, -18], [20, 0]], [[18, -18], [28, -28], [34, -24]], [[-22, -18], [-30, -30], [-26, -36]]],
  argali: () => [...GLYPH.dog(), arc(28, -40, 12, Math.PI * 0.9, Math.PI * 2.4, 14)],
  yurt: () => [arc(0, 0, 40, Math.PI, Math.PI * 2, 18), [[-40, 0], [40, 0]], [[-8, 0], [-8, -16], [8, -16], [8, 0]]],
  cradle: () => [[[-30, 0], [0, 8], [30, 0]], [[-22, -4], [-22, -24], [22, -24], [22, -4]], [[-18, -24], [-16, -40], [16, -40], [18, -24]]],
  spirit: () => [arc(0, -80, 12, 0, 6.3), [[0, -68], [-26, 10]], [[0, -68], [-10, 10]], [[0, -68], [10, 10]], [[0, -68], [26, 10]], [[-40, -60], [0, -64], [40, -60]], [[-40, -60], [-52, -54]], [[40, -60], [52, -54]]],
  hole: () => [arc(0, 0, 50, 0, 6.3, 28), arc(0, 0, 30, 0, 6.3, 20), arc(0, 0, 12, 0, 6.3, 12)],
  tree: () => [[[0, 60], [0, -90]], [[0, -40], [-40, -80]], [[0, -40], [40, -80]], [[0, -70], [-26, -110]], [[0, -70], [26, -110]], [[0, 60], [-30, 90]], [[0, 60], [30, 90]], [[0, 60], [0, 96]]],
  bird: () => [[[-50, -10], [-20, -20], [0, -8], [20, -20], [50, -10]], [[0, -8], [0, 14]], [[-6, 14], [0, 22], [6, 14]], arc(0, -16, 5, 0, 6.3)],
  snake: () => [Array.from({ length: 20 }, (_, i) => [-60 + i * 6, Math.sin(i * 0.9) * 8])],
  well: () => [arc(0, 0, 40, 0, 6.3, 24), [[-30, -10], [-30, -70], [30, -70], [30, -10]], [[0, -70], [0, -30]]],
  sun: () => [arc(0, 0, 22, 0, 6.3, 20), arc(0, 0, 10, 0, 6.3, 12)],
  hand: () => [[[0, 40], [0, 0]], [[0, 0], [-18, -30]], [[0, 0], [-6, -40]], [[0, 0], [6, -42]], [[0, 0], [16, -34]], [[0, 0], [22, -12]]],
};
// draw a glyph at x,y,scale,k (progress) with sway
export function glyph(g, name, x, y, s, k, col = OCHRE, t = 0, seed = 1, w = 6) {
  const strokes = GLYPH[name](); g.save(); g.translate(x, y); g.rotate(noise(t * 0.6, seed) * 0.03); g.scale(s, s);
  const n = strokes.length; strokes.forEach((st, i) => chisel(g, st, clamp(k * n - i), col, w / s, seed * 31 + i)); g.restore();
}
export function rockTitle(g, str, sub, t, start = 0) {
  const a = clamp((t - start) / 0.8);
  g.save(); g.globalAlpha = a; g.font = `700 120px "${SERIF}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '14px';
  g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.fillStyle = OCHRE; g.fillText(str, E.W / 2, E.H * 0.47);
  if (sub) { g.font = `400 40px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '10px'; g.fillStyle = ROCKRED; g.fillText(sub, E.W / 2, E.H * 0.6); }
  g.restore();
}

// ================= MODE 3: PAPER / ENGRAVING =================
const _paper = {};
export function paperBg(g, frame = true) {
  const W = Math.round(E.W * E.PX), H = Math.round(E.H * E.PX); let c = _paper[W];
  if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(E.PX, E.PX);
    x.fillStyle = radGrad(x, E.W / 2, E.H / 2, 0, E.W * 0.75, ['#F0E7D0', '#EBE0C6', '#DCCBA6', '#B8A27A']); x.fillRect(0, 0, E.W, E.H);
    const r = rng(33); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(120,80,30,${0.02 + r() * 0.05})`; x.beginPath(); x.ellipse(r() * E.W, r() * E.H, 10 + r() * 120, 8 + r() * 80, r() * 3, 0, 6.283); x.fill(); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,40,20,.07)' : 'rgba(255,255,240,.08)'; x.fillRect(r() * E.W, r() * E.H, 1.5, 1.5); }
    x.strokeStyle = 'rgba(40,30,20,.05)'; x.lineWidth = 1; for (let y = 0; y < E.H; y += 4) { x.beginPath(); x.moveTo(0, y); x.lineTo(E.W, y); x.stroke(); }
    _paper[W] = c; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  if (frame) doubleFrame(g);
}
export function doubleFrame(g, m = 34) { g.save(); g.strokeStyle = TUSH; g.lineWidth = 4; g.strokeRect(m, m, E.W - m * 2, E.H - m * 2); g.lineWidth = 1.5; g.strokeRect(m + 12, m + 12, E.W - m * 2 - 24, E.H - m * 2 - 24); g.restore(); }
// hatch fill inside a path-building fn
export function hatch(g, buildPath, gap = 7, ang = 0.7, col = TUSH, w = 1.3, k = 1) {
  g.save(); buildPath(g); g.clip(); g.strokeStyle = col; g.lineWidth = w; g.globalAlpha *= k; g.beginPath();
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let d = -3000; d < 3000; d += gap) { g.moveTo(c * d - s * -3000, s * d + c * -3000); g.lineTo(c * d - s * 3000, s * d + c * 3000); }
  g.stroke(); g.restore();
}
export function inkPath(g, buildPath, w = 3, col = TUSH, k = 1) { g.save(); g.globalAlpha *= k; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; buildPath(g); g.stroke(); g.restore(); }
export function serif(g, str, x, y, o = {}) {
  const { size = 36, col = TUSH, align = 'center', italic = false, weight = 400, spacing = 0, a = 1 } = o;
  g.save(); g.globalAlpha *= a; g.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${SERIF}"`; g.textAlign = align; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`; g.fillStyle = col; g.fillText(str, x, y); g.restore();
}
// numbered callout with dashed leader: from point (px,py) to label at (lx,ly)
export function callout(g, n, label, px, py, lx, ly, k = 1, red = false) {
  if (k <= 0) return; const col = red ? RED : TUSH;
  g.save(); g.globalAlpha *= clamp(k * 2); g.strokeStyle = col; g.lineWidth = 1.6; g.setLineDash([6, 5]);
  g.beginPath(); g.moveTo(px, py); g.lineTo(lerp(px, lx, ease.out(k)), lerp(py, ly, ease.out(k))); g.stroke(); g.setLineDash([]);
  circle(g, px, py, 4, col); g.restore();
  if (k > 0.6) { const str = `${n} — ${label}`; g.save(); g.font = `400 30px "${SERIF}"`; const w = g.measureText(str).width; g.restore(); let tx = lx + (lx > px ? 10 : -10); const al = lx > px ? 'left' : 'right';
    if (al === 'right' && tx - w < 80) tx = 80 + w; if (al === 'left' && tx + w > E.W - 80) tx = E.W - 80 - w; serif(g, str, tx, ly, { size: 30, col, align: al, a: clamp((k - 0.6) / 0.4) }); }
}
export function pageTitle(g, str, sub, k = 1) {
  serif(g, str, E.W / 2, 110, { size: 54, weight: 700, spacing: 8, a: k });
  if (sub) serif(g, sub, E.W / 2, 160, { size: 28, italic: true, col: RED, a: k });
  g.save(); g.globalAlpha *= k; g.fillStyle = TUSH; g.fillRect(E.W / 2 - 220, 188, 440, 2); g.restore();
}
// page turn transition overlay inside a shot (k 0..1): draws a curling page shadow across
export function pageTurn(g, k, drawUnder) {
  if (k <= 0 || k >= 1) return; const x = lerp(E.W * 1.05, -E.W * 0.1, ease.inOut(k));
  g.save(); g.beginPath(); g.moveTo(x, 0); g.lineTo(E.W * 2, 0); g.lineTo(E.W * 2, E.H); g.lineTo(x - 120, E.H); g.closePath(); g.clip(); drawUnder(g); g.restore();
  g.save(); g.fillStyle = linGrad(g, x - 140, 0, x + 40, 0, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', '#d8c8a2', '#f2ead6']); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x - 60, E.H); g.lineTo(x - 120, E.H); g.closePath(); g.fill(); g.restore();
}

// ================= UI: БЕЛГІ cards, HUD, name callouts, title =================
export function belgi(g, t, n, str, o = {}) {   // omen card slams in (Mode 1 overlay)
  const { x = E.W - 120, y = 150, start = 0.1, dur = 99, align = 'right' } = o; const lt = t - start; if (lt < 0) return;
  const sp = clamp(lt / 0.18), out = clamp((dur - t) / 0.3), a = Math.min(sp, out);
  const sc = 1 + 0.6 * (1 - ease.out(sp));
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sc * 1.3, sc * 1.3);
  g.font = `700 30px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '6px'; const w1 = g.measureText(`БЕЛГІ № ${n}`).width; g.font = `400 34px "${SERIF}"`; const w2 = g.measureText(str).width; const W = Math.max(w1, w2) + 60;
  const x0 = align === 'right' ? -W : 0;
  g.fillStyle = 'rgba(10,4,5,.82)'; g.fillRect(x0, -44, W, 104); g.strokeStyle = '#A3161B'; g.lineWidth = 2; g.strokeRect(x0 + 6, -38, W - 12, 92);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 30px "${SERIF}"`; g.fillStyle = '#FF3D2A'; g.fillText(`БЕЛГІ № ${n}`, x0 + 30, -12);
  g.font = `400 34px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillStyle = '#EFE6D2'; g.fillText(str, x0 + 30, 28);
  g.restore();
}
export function hud(g, t, o = {}) {   // night clock / counter top-left
  const { label = 'ТҮН', time = '00:00', x = 70, y = 118, a = 1, sub = null } = o;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1.4, 1.4); g.translate(-x, -y); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `400 24px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '6px';
  circle(g, x + 6, y, 6, (t * 2 % 1) < 0.6 ? '#FF3D2A' : 'rgba(255,61,42,.25)');
  g.fillStyle = 'rgba(239,230,210,.85)'; g.fillText(label, x + 24, y); const w = g.measureText(label).width;
  g.font = `700 30px "${SERIF}"`; g.fillStyle = '#EFE6D2'; g.fillText(time, x + 44 + w, y + 1);
  if (sub) { g.font = `400 22px "${SERIF}"`; g.fillStyle = 'rgba(239,230,210,.6)'; g.fillText(sub, x + 24, y + 34); }
  g.restore();
}
export function nameTag(g, t, name, sub, px, py, lx, ly, o = {}) {   // named callout for a character
  const { start = 0.2, dur = 99, col = '#EFE6D2', red = false } = o; const k = clamp((t - start) / 0.4), out = clamp((dur - t) / 0.3), a = Math.min(1, out);
  if (k <= 0 || a <= 0) return; g.save(); g.globalAlpha *= a; g.strokeStyle = red ? '#FF3D2A' : alpha(col, 0.8); g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(px, py); const ex = lerp(px, lx, ease.out(k)), ey = lerp(py, ly, ease.out(k)); g.lineTo(ex, ey); g.lineTo(ex + (lx > px ? 1 : -1) * 200 * ease.out(k), ey); g.stroke(); circle(g, px, py, 3.5, red ? '#FF3D2A' : col);
  g.textAlign = lx > px ? 'left' : 'right'; g.textBaseline = 'bottom'; g.font = `700 42px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.globalAlpha *= clamp((k - 0.4) / 0.6);
  g.fillStyle = red ? '#FF3D2A' : col; g.fillText(name, lx, ly - 6); if (sub) { g.textBaseline = 'top'; g.font = `italic 400 28px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '1px'; g.fillStyle = alpha(col, 0.75); g.fillText(sub, lx, ly + 6); }
  g.restore();
}
// title burned into felt: ЕР ТӨСТІК
export function burnTitle(g, t, str, sub, start = 0, o = {}) {
  const lt = t - start; if (lt < 0) return; const sp = clamp(lt / 0.16), sc = 1 + 1.4 * (1 - ease.out(sp)) ** 2;
  g.save(); g.translate(E.W / 2, o.y ?? E.H * 0.46); g.scale(sc, sc); g.globalAlpha *= sp;
  g.font = `700 ${o.size || 170}px "${SERIF}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '22px';
  const fl = 0.8 + 0.2 * noise(t * 9, 4);
  g.shadowColor = `rgba(255,80,20,${0.9 * fl})`; g.shadowBlur = 50; g.fillStyle = '#2a0604'; g.fillText(str, 0, 0);
  g.shadowBlur = 18; g.fillStyle = linGrad(g, 0, -80, 0, 80, ['#FFE1A0', '#F39A3E', '#B8361A']); g.globalAlpha *= 0.92; g.fillText(str, 0, 0);
  g.shadowBlur = 0; g.globalCompositeOperation = 'source-atop'; const r = rng(3); g.fillStyle = 'rgba(20,3,5,.5)'; for (let i = 0; i < 140; i++) g.fillRect((r() - 0.5) * 1300, (r() - 0.5) * 200, 2 + r() * 8, 2 + r() * 8);
  g.globalCompositeOperation = 'source-over';
  if (sub) { g.font = `400 40px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '12px'; g.fillStyle = alpha('#EFE6D2', clamp((lt - 0.6) / 0.6)); g.shadowBlur = 0; g.fillText(sub, 0, 130); }
  g.restore();
}
export { redEye };
