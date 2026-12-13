// АЛДАР КӨСЕ — shared drawing helpers: offscreen layers, holes, hair, claws, ghosts, blizzard, props.
import { E, clamp, lerp, noise, rng, alpha, mix, circle, glow, radGrad, linGrad } from '/engine/core.js';
import { INK, EYE } from './_zh_core.js';

export const TAU = Math.PI * 2;
export const SKIN = { aldar: '#b7bfc4', sary: '#c98d6a', wife: '#c79a78', aje: '#a98b74', boy: '#c9a07e', ghostOld: '#8f9a96', ghostYoung: '#97a29f', ghostWoman: '#a4aaa6', demon: '#aab3b6', guest: '#b9876a' };
export const FROST = '#e9f2fb';

// ---------- offscreen layer pool (figures with see-through holes, masks) ----------
const POOL = [];
export function withLayer(g, draw, post) {
  const w = Math.round(E.W * E.PX), h = Math.round(E.H * E.PX);
  let c = POOL.find(b => !b.busy && b.width === w && b.height === h);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; POOL.push(c); }
  c.busy = true; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h);
  x.setTransform(g.getTransform()); draw(x); if (post) { x.save(); post(x); x.restore(); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); c.busy = false;
}

// ---------- organic blob path (torn hole, patch) ----------
export function blobPath(g, x, y, rx, ry, seed = 1, rough = 0.28, n = 14, rot = 0) {
  g.beginPath();
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, k = 1 + noise(i * 0.9 + seed * 3.1, seed) * rough + noise(i * 2.7, seed + 7) * rough * 0.5;
    const px = Math.cos(a + rot) * rx * k, py = Math.sin(a + rot) * ry * k; i ? g.lineTo(x + px, y + py) : g.moveTo(x + px, y + py); }
  g.closePath();
}
// a torn hole: dark interior (or see-through when on a layer with cut=true), frosted ragged lip, optional thing inside
export function hole(g, x, y, rx, ry, o = {}) {
  const { seed = 1, t = 0, frost = 0.7, inner = '#000', lip = FROST, cut = false, eye = 0, eyeCol = EYE, finger = 0, look = [0, 0], u = 1 } = o;
  g.save();
  if (cut) { g.globalCompositeOperation = 'destination-out'; blobPath(g, x, y, rx, ry, seed); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; }
  else { blobPath(g, x, y, rx, ry, seed); g.fillStyle = radGrad(g, x, y, 0, Math.max(rx, ry) * 1.2, [inner, mix(inner, '#000', 0.6)]); g.fill(); }
  // frayed threads around the lip
  const r = rng(seed * 13 + 1); g.strokeStyle = alpha(lip, 0.55 * frost); g.lineWidth = Math.max(0.8 / u, rx * 0.05);
  for (let i = 0; i < 16; i++) { const a = r() * TAU, k = 0.95 + r() * 0.2, x0 = x + Math.cos(a) * rx * k, y0 = y + Math.sin(a) * ry * k, L = (0.15 + r() * 0.3) * Math.max(rx, ry);
    const sw = noise(t * 2 + i, seed) * 0.4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a + sw) * L * 0.6, y0 + Math.sin(a + sw) * L * 0.6, x0 - Math.cos(a + 0.5 + sw) * L * 0.4, y0 - Math.sin(a + 0.5 + sw) * L * 0.4); g.stroke(); }
  blobPath(g, x, y, rx, ry, seed); g.lineWidth = Math.max(1 / u, rx * 0.08); g.strokeStyle = alpha(lip, 0.75 * frost); g.stroke();
  // frost crystals on the lip
  g.fillStyle = alpha('#ffffff', 0.85 * frost);
  for (let i = 0; i < 10; i++) { const a = r() * TAU, cs = Math.min(rx * 0.12, (1.5 + r() * 2.2) / u); g.fillRect(x + Math.cos(a) * rx * 1.05 - cs / 2, y + Math.sin(a) * ry * 1.05 - cs / 2, cs, cs); }
  if (eye > 0) eyeInHole(g, x + look[0] * rx * 0.3, y + look[1] * ry * 0.3, Math.min(rx, ry) * 0.55, t, eye, eyeCol, seed);
  if (finger > 0) fingersOut(g, x, y, Math.min(rx, ry), t, finger, seed);
  g.restore();
}
// a wet staring eye inside the darkness of a hole
export function eyeInHole(g, x, y, s, t, k = 1, col = EYE, seed = 1) {
  const bl = ((t + seed * 0.7) % 3.7) > 3.55 ? 0.1 : 1;
  g.save(); g.globalAlpha *= k;
  if (col === EYE) glow(g, x, y, s * 3.2, EYE, 0.35 * k);
  g.beginPath(); g.ellipse(x, y, s, s * 0.55 * bl, 0, 0, TAU); g.fillStyle = col === EYE ? '#2a0605' : '#cfc6b4'; g.fill();
  const jx = noise(t * 3, seed) * s * 0.25;
  if (bl > 0.5) { circle(g, x + jx, y, s * 0.42, col === EYE ? '#ff4a30' : '#3a2a1e'); circle(g, x + jx, y, s * 0.16, '#000'); if (col === EYE) circle(g, x + jx - s * 0.12, y - s * 0.1, s * 0.07, '#ffd0c0'); }
  g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = s * 0.14; g.beginPath(); g.ellipse(x, y, s, s * 0.55 * bl, 0, Math.PI, TAU); g.stroke();
  g.restore();
}
// pale bony fingers curling out of a hole
export function fingersOut(g, x, y, s, t, k = 1, seed = 1) {
  const r = rng(seed * 7 + 3); g.save();
  for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.5 + noise(t + i, seed) * 0.1, L = s * (0.9 + r() * 0.8) * k;
    const bx = x + Math.cos(a + 1.2) * s * 0.4, by = y + Math.sin(a + 1.2) * s * 0.3;
    finger(g, bx, by, a - 1.6 + 0.3 * Math.sin(t * 2 + i), L, s * 0.16, t, seed + i); }
  g.restore();
}
// one bony finger with knuckles and a long dark claw
export function finger(g, x, y, ang, L, w, t = 0, seed = 1, skin = '#b9c0bc') {
  const segs = [0.42, 0.33, 0.25]; let px = x, py = y, a = ang;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const l = L * segs[i], nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l;
    g.strokeStyle = mix(skin, '#000', 0.55); g.lineWidth = w * (1.15 - i * 0.18) + 1.5; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
    g.strokeStyle = skin; g.lineWidth = w * (1.0 - i * 0.18); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
    circle(g, nx, ny, w * (0.62 - i * 0.08), mix(skin, '#fff', 0.15)); // knuckle
    g.strokeStyle = 'rgba(40,30,30,.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(nx - w * 0.3, ny - w * 0.2); g.lineTo(nx + w * 0.3, ny + w * 0.1); g.stroke();
    px = nx; py = ny; a += 0.32 + 0.1 * Math.sin(t * 1.7 + seed); }
  // claw
  const cl = L * 0.32, cx = px + Math.cos(a) * cl, cy = py + Math.sin(a) * cl;
  g.fillStyle = '#16100e'; g.beginPath(); g.moveTo(px + Math.cos(a + 1.57) * w * 0.4, py + Math.sin(a + 1.57) * w * 0.4);
  g.quadraticCurveTo(px + Math.cos(a) * cl * 0.6 + Math.cos(a + 1.57) * w * 0.35, py + Math.sin(a) * cl * 0.6 + Math.sin(a + 1.57) * w * 0.35, cx + Math.cos(a + 1.2) * w * 0.4, cy + Math.sin(a + 1.2) * w * 0.4);
  g.lineTo(px + Math.cos(a - 1.57) * w * 0.4, py + Math.sin(a - 1.57) * w * 0.4); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(cx, cy); g.stroke();
}
// a skeletal clawed hand (wrist at x,y pointing along ang), spread 0..1, grab 0..1
export function clawHand(g, x, y, s, ang, o = {}) {
  const { t = 0, spread = 0.7, grab = 0, skin = '#aeb6b2', seed = 3, blood = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(ang);
  // forearm bones + tendons
  g.strokeStyle = mix(skin, '#000', 0.5); g.lineWidth = s * 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 1.6, 0); g.lineTo(0, 0); g.stroke();
  g.strokeStyle = skin; g.lineWidth = s * 0.32; g.beginPath(); g.moveTo(-s * 1.6, 0); g.lineTo(0, 0); g.stroke();
  g.strokeStyle = 'rgba(30,20,20,.45)'; g.lineWidth = 1.2; for (let k = -1; k <= 1; k += 2) { g.beginPath(); g.moveTo(-s * 1.5, k * s * 0.07); g.quadraticCurveTo(-s * 0.7, k * s * 0.14, 0, k * s * 0.05); g.stroke(); }
  // palm
  g.fillStyle = skin; g.beginPath(); g.ellipse(s * 0.25, 0, s * 0.36, s * 0.3, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,20,20,.4)'; g.beginPath(); g.moveTo(s * 0.05, -s * 0.15); g.lineTo(s * 0.45, -s * 0.05); g.moveTo(s * 0.08, s * 0.12); g.lineTo(s * 0.4, s * 0.06); g.stroke();
  for (let i = 0; i < 5; i++) { const th = i === 0, base = th ? [s * 0.1, s * 0.25] : [s * 0.52, (-0.24 + (i - 1) * 0.16) * s];
    const a = th ? 0.9 + spread * 0.4 : (-0.5 + (i - 1) * 0.33) * spread + grab * 0.5 + noise(t * 1.3 + i, seed) * 0.08;
    finger(g, base[0], base[1], a, s * (th ? 0.85 : 1.05 + (i === 2 ? 0.15 : 0)), s * 0.12, t, seed + i, skin); }
  if (blood > 0) { g.fillStyle = alpha('#6e0a0a', blood); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(s * (0.1 + i * 0.12), s * (0.05 - i * 0.05), s * 0.05, s * 0.025, 0.4, 0, TAU); g.fill(); } }
  g.restore();
}
// long hair strands (dead, wet, wind-blown) from a crown arc
export function hair(g, x, y, w, L, t, o = {}) {
  const { n = 60, wind = 1, col = '#050304', hi = '#2b2b30', seed = 5, a0 = Math.PI * 0.95, a1 = Math.PI * 0.05, width = 1.6 } = o;
  const r = rng(seed); g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const k = i / (n - 1), a = lerp(a0, a1, k), sx = x + Math.cos(a) * w, sy = y - Math.sin(a) * w * 0.9;
    const len = L * (0.7 + r() * 0.5), sway = wind * (noise(t * 0.8 + i * 0.13, seed) * 0.35 + 0.15);
    g.strokeStyle = r() < 0.15 ? hi : col; g.lineWidth = width * (0.6 + r() * 1.2); g.beginPath(); g.moveTo(sx, sy);
    g.bezierCurveTo(sx + (sx - x) * 0.4, sy + len * 0.3, sx + (sx - x) * 0.3 + sway * len * 0.5, sy + len * 0.65, sx + (sx - x) * 0.2 + sway * len, sy + len); g.stroke(); }
  g.restore();
}

// ---------- weather ----------
// horizontal blizzard: 3 depth layers of streaks + flakes; dir = +1 wind to the right
export function blizzard(g, t, o = {}) {
  const { n = 260, wind = 1, a = 0.85, seed = 21, speed = 1, col = '#eef3fb', streak = 1, near = 1 } = o;
  const r = rng(seed); g.save();
  for (let i = 0; i < n; i++) { const d = r(), z = 0.4 + d * 1.6 * near, sp = (380 + r() * 520) * z * speed * wind;
    const x = (((r() * E.W * 1.6 + t * sp) % (E.W * 1.6)) + E.W * 1.6) % (E.W * 1.6) - E.W * 0.3, y = (r() * E.H * 1.2 - E.H * 0.1 + t * 60 * z + Math.sin(t * 2 + i) * 18) % (E.H * 1.15) - 20;
    const len = streak * sp * 0.025, s = 0.8 + z * 1.6; g.globalAlpha = a * (0.25 + 0.6 * d);
    g.strokeStyle = col; g.lineWidth = s; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * wind, y - len * 0.12); g.stroke(); }
  g.restore();
}
// rolling snow gusts (big soft veils moving across)
export function gusts(g, t, o = {}) {
  const { a = 0.35, col = '#dfe8f4', speed = 220, y = 0.55, h = 0.5, seed = 3 } = o;
  g.save();
  for (let k = 0; k < 5; k++) { const x = ((t * speed * (0.7 + k * 0.2) + k * 640 + seed * 400) % (E.W * 2.4)) - E.W * 0.7, yy = E.H * (y + noise(t * 0.3, k + seed) * 0.15) + (k - 2) * 60;
    g.globalAlpha = a * (0.5 + 0.5 * noise(t * 0.7, k)); g.fillStyle = radGrad(g, 0, 0, 0, 1, [[0, alpha(col, 0.8)], [1, alpha(col, 0)]]);
    g.save(); g.translate(x, yy); g.scale(700, E.H * h * 0.5); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
export function breath(g, x, y, t, o = {}) {
  const { per = 2.6, dir = 1, a = 0.5, s = 1, seed = 1 } = o;
  const ph = ((t + seed * 0.37) % per) / per; if (ph > 0.7) return;
  const k = ph / 0.7; g.save();
  for (let i = 0; i < 4; i++) { const kk = clamp(k * 1.3 - i * 0.12); if (kk <= 0) continue; const xx = x + dir * kk * 60 * s + noise(t + i, seed) * 6, yy = y - kk * 14 * s, rr = (8 + kk * 26) * s;
    g.globalAlpha = a * (1 - kk) * 0.6; g.fillStyle = radGrad(g, xx, yy, 0, rr, [alpha('#eef3fb', 0.9), alpha('#eef3fb', 0)]); g.beginPath(); g.arc(xx, yy, rr, 0, TAU); g.fill(); }
  g.restore();
}
export function frostSpecks(g, x, y, w, h, k, seed = 1) {
  if (k <= 0) return; const r = rng(seed); g.save(); g.fillStyle = '#ffffff';
  for (let i = 0; i < 40 * k; i++) { g.globalAlpha = 0.5 + r() * 0.5; const s = 0.8 + r() * 2.4; g.fillRect(x + r() * w, y + r() * h, s, s); }
  g.restore();
}

// ---------- ornament (ою-өрнек) ----------
export function oyu(g, x, y, s, col, lw = 2) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = lw / s; g.lineCap = 'round'; g.beginPath();
  g.moveTo(0, 10); g.lineTo(0, -2); g.bezierCurveTo(0, -12, -15, -13, -16, -3); g.bezierCurveTo(-17, 6, -7, 6, -8, -1);
  g.moveTo(0, -2); g.bezierCurveTo(0, -12, 15, -13, 16, -3); g.bezierCurveTo(17, 6, 7, 6, 8, -1); g.stroke(); g.restore();
}
// a carpet / felt rug with border ornament
export function kilem(g, x, y, w, h, o = {}) {
  const { base = '#5a1410', border = '#C8732E', a = 1, light = 1 } = o;
  g.save(); g.globalAlpha *= a; g.fillStyle = mix(base, '#000', 1 - light); g.fillRect(x, y, w, h);
  g.strokeStyle = mix(border, '#000', 1 - light); g.lineWidth = 3; g.strokeRect(x + 8, y + 8, w - 16, h - 16);
  for (let i = 0; i < Math.floor(w / 60); i++) oyu(g, x + 30 + i * 60, y + 22, 0.7, mix(border, '#000', 1 - light), 2);
  for (let i = 0; i < Math.floor(w / 60); i++) oyu(g, x + 30 + i * 60, y + h - 22, 0.7, mix(border, '#000', 1 - light), 2);
  g.restore();
}
// ---------- small props ----------
export function kese(g, x, y, s, light = '#F39A3E', steam = 0, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = INK; g.beginPath(); g.moveTo(-22, -18); g.quadraticCurveTo(-20, 4, 0, 6); g.quadraticCurveTo(20, 4, 22, -18); g.closePath(); g.fill();
  g.strokeStyle = light; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-22, -18); g.quadraticCurveTo(-20, 4, 0, 6); g.stroke();
  g.fillStyle = alpha(light, 0.5); g.beginPath(); g.ellipse(0, -18, 22, 4, 0, 0, TAU); g.fill();
  if (steam) breath(g, 0, -24, t, { per: 2, dir: 0.3, a: steam * 0.6, s: 0.6 });
  g.restore();
}
export function oilLamp(g, x, y, s, t, seed = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const f = 0.85 + 0.15 * noise(t * 9, seed);
  glow(g, 0, -30, 260, '#F39A3E', 0.5 * f); glow(g, 0, -28, 60, '#FFE1A0', 0.7 * f);
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 26, 9, 0, 0, TAU); g.fill(); g.fillRect(-4, -8, 8, 8);
  g.fillStyle = '#FFE1A0'; g.beginPath(); g.moveTo(-5, -10); g.quadraticCurveTo(-6 + noise(t * 6, seed) * 3, -28, 0 + noise(t * 8, seed) * 4, -40 * f); g.quadraticCurveTo(6, -26, 5, -10); g.fill();
  g.restore();
}
export function lantern(g, x, y, s, t, o = {}) {
  const { swing = 0.15, col = '#FFC46A', seed = 2 } = o;
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.7 + seed) * swing); g.scale(s, s);
  const f = 0.85 + 0.15 * noise(t * 8, seed); glow(g, 0, 40, 340, col, 0.45 * f); glow(g, 0, 40, 70, '#fff3d0', 0.8 * f);
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 18); g.stroke();
  g.fillStyle = INK; g.fillRect(-16, 18, 32, 6); g.fillRect(-16, 60, 32, 6);
  g.fillStyle = alpha('#ffe7b0', 0.9 * f); g.fillRect(-12, 24, 24, 36); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-12, 24, 24, 36); g.beginPath(); g.moveTo(0, 24); g.lineTo(0, 60); g.stroke();
  g.restore();
}
export function footprints(g, x0, y0, x1, y1, n, o = {}) {
  const { col = 'rgba(20,30,50,.55)', s = 1, persp = 0 } = o;
  g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1), x = lerp(x0, x1, k), y = lerp(y0, y1, k), sc = s * (1 + persp * (k - 0.5)), side = i % 2 ? 1 : -1;
    const ang = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x - Math.sin(ang) * side * 9 * sc, y + Math.cos(ang) * side * 9 * sc); g.rotate(ang);
    g.beginPath(); g.ellipse(0, 0, 13 * sc, 6 * sc, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-15 * sc, 0, 6 * sc, 5 * sc, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
// big round cut through the frame: vignette tunnel (peeking / POV)
export function tunnel(g, x, y, r, a = 0.92) {
  g.save(); g.fillStyle = radGrad(g, x, y, r * 0.6, r * 1.6, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore();
}
// chromatic split + flicker for scare frames
export function glitch(g, t, k, seed = 1) {
  if (k <= 0) return; const r = rng(Math.floor(t * 24) * 7 + seed); g.save();
  for (let i = 0; i < 6 * k; i++) { const y = r() * E.H, h = 4 + r() * 40; g.globalAlpha = 0.25 * k; g.fillStyle = r() < 0.5 ? '#ff1a10' : '#000'; g.fillRect(-10, y, E.W + 20, h); }
  g.restore();
}
