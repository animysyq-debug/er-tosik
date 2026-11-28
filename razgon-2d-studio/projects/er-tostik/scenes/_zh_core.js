// ZHUMBAQ core: palette, rim-light silhouettes, atmosphere FX, perspective helper, bars ornament, captions.
import { E, clamp, lerp, prog, ease, rng, noise, alpha, mix, shade, linGrad, radGrad, glow, circle, text, measure } from '/engine/core.js';

export const INK = '#0A0405', EYE = '#FF3D2A', OCHRE = '#E8AD6A', ROCKRED = '#C4472C', PAPER = '#EBE0C6', TUSH = '#1D1712', RED = '#A3161B';
export const PAL = {
  fire: ['#FFE1A0', '#F39A3E', '#B8361A', '#4A0D0C', '#140305'],
  moon: ['#F2F6FB', '#5B78A4', '#1A2846', '#05080F'],
  fog: ['#6F9690', '#1D3B3E', '#05090C'],
  under: ['#E0482A', '#8a1a10', '#3a0808', '#050102'],
  dawn: ['#F6D9B0', '#C98A6A', '#5B5A7A', '#1A2238'],
  storm: ['#8EA2C0', '#3A4A6A', '#141C30', '#05080F'],
};
export const RIM = { fire: '#FFB060', moon: '#B8CBEA', fog: '#9CC4B8', under: '#FF6A3A', dawn: '#FFD9A0', storm: '#C8D6F0' };
export const SERIF = 'PT Serif', HEAVY = 'Rubik';

// ---------- voice envelope (mouth sync) ----------
let ENV = { rate: 100, v: [] };
try { const r = await fetch('/project/timeline/env.json'); if (r.ok) ENV = await r.json(); } catch (e) {}
export function env(gt) { const i = Math.floor(gt * ENV.rate); return ENV.v[i] ?? 0; }
// smoothed mouth opening 0..1 while a line is spoken (from, to in global seconds)
export function mouth(gt, from = -1, to = 1e9) {
  if (gt < from || gt > to) return 0;
  const a = (env(gt) + env(gt - 0.02) + env(gt + 0.02)) / 3; return clamp((a - 0.18) * 1.6);
}
// blink: true for ~0.12s every period
export const blink = (t, per = 3.3, off = 0) => ((t + off) % per) > per - 0.12;

// ---------- rim-light silhouette ----------
// fn(g, fill) must draw the whole silhouette with `fill`. Rim = same shapes offset toward the light.
export function sil(g, fn, rim, dir = [0, -1], w = 3.2) {
  if (rim) { g.save(); g.translate(dir[0] * w, dir[1] * w); fn(g, rim); g.restore();
    g.save(); g.translate(dir[0] * w * 0.45, dir[1] * w * 0.45); fn(g, mix(rim, INK, 0.55)); g.restore(); }
  fn(g, INK);
}
export function eyeDot(g, x, y, r = 2.6, closed = false, col = '#ffffff') {
  if (closed) { g.fillStyle = alpha(col, 0.8); g.fillRect(x - r, y - 0.5, r * 2, 1); return; }
  circle(g, x, y, r, col);
}
export function redEye(g, x, y, r = 4, t = 0, k = 1) {
  const fl = 0.85 + 0.15 * noise(t * 7, x);
  glow(g, x, y, r * 9 * k, EYE, 0.45 * fl * k); glow(g, x, y, r * 3.5, '#ff8a5a', 0.6 * fl * k);
  circle(g, x, y, r, alpha('#ffd0b0', k)); circle(g, x, y, r * 0.55, alpha('#ffffff', k));
}

// ---------- backdrops ----------
// vertical gradient, darkest at top -> brightest at horizon (hy in 0..1 of H)
export function skyGrad(g, pal, hy = 0.75, invert = false) {
  const cols = invert ? pal : [...pal].reverse();
  const stops = cols.map((c, i) => [Math.min(1, Math.pow(i / (cols.length - 1), 0.85) * hy), c]);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [...stops, [1, cols[cols.length - 1]]]);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
}
export function radialSky(g, pal, x, y, r) {
  g.fillStyle = radGrad(g, x, y, 0, r, pal.map((c, i) => [i / (pal.length - 1), c]));
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
}
export function moonDisk(g, x, y, r, t = 0, col = '#F2F6FB') {
  glow(g, x, y, r * 6, '#9fb4e0', 0.35); glow(g, x, y, r * 2.2, '#ffffff', 0.5);
  circle(g, x, y, r, col);
  g.save(); g.globalAlpha = 0.08; circle(g, x - r * 0.3, y - r * 0.2, r * 0.25, '#5B78A4'); circle(g, x + r * 0.35, y + r * 0.3, r * 0.18, '#5B78A4'); g.restore();
}
export function crescent(g, x, y, r, col = '#FFE1A0') {
  glow(g, x, y, r * 4, col, 0.35); g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
}
// hills layer: silhouette ridge across a wide span
export function hills(g, y, amp, col, seed = 1, freq = 0.0025, span = 3) {
  g.fillStyle = col; g.beginPath(); g.moveTo(-E.W * span, E.H * 3);
  for (let x = -E.W * span; x <= E.W * (span + 1); x += 24) {
    const h = noise(x * freq, seed) * amp + noise(x * freq * 3.1, seed + 3) * amp * 0.3;
    g.lineTo(x, y - Math.abs(h));
  }
  g.lineTo(E.W * (span + 1), E.H * 3); g.closePath(); g.fill();
}
export function stars(g, t, n = 120, seed = 7, maxY = 0.6, a = 1) {
  const r = rng(seed); g.save();
  for (let i = 0; i < n; i++) { const x = r() * E.W * 1.6 - E.W * 0.3, y = r() * E.H * maxY, s = r() * 1.6 + 0.4, tw = 0.55 + 0.45 * Math.sin(t * (1 + r() * 3) + i);
    g.globalAlpha = a * tw * (0.4 + r() * 0.6); g.fillStyle = '#fff'; g.fillRect(x, y, s, s); }
  g.restore();
}
export function fogBand(g, t, y, h, col, a = 0.35, speed = 12, seed = 1) {
  g.save(); g.globalAlpha = a;
  for (let k = 0; k < 4; k++) { const x0 = ((t * speed * (1 + k * 0.3) + k * 700 + seed * 333) % (E.W * 2)) - E.W * 0.8;
    g.fillStyle = radGrad(g, 0, 0, 0, 1, [[0, alpha(col, 0.9)], [1, alpha(col, 0)]]);
    g.save(); g.translate(x0 + k * 520, y + noise(t * 0.2, k + seed) * h * 0.2); g.scale(900, h); g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.translate(x0 + k * 520 - E.W, y); g.scale(900, h); g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.restore();
}
export function snow(g, t, n = 160, seed = 3, wind = 60, a = 0.8, big = 1) {
  const r = rng(seed); g.save(); g.fillStyle = '#e8eef8';
  for (let i = 0; i < n; i++) { const sp = 40 + r() * 90, x0 = r() * E.W * 1.4, y0 = r() * E.H, s = (r() * 2.2 + 0.6) * big;
    const y = (y0 + t * sp) % (E.H + 40) - 20, x = ((x0 + t * wind * (0.6 + r()) + Math.sin(t + i) * 12) % (E.W * 1.4)) - E.W * 0.2;
    g.globalAlpha = a * (0.4 + r() * 0.6); g.beginPath(); g.arc(x, y, s, 0, 6.283); g.fill(); }
  g.restore();
}
export function embers(g, t, x, y, n = 26, seed = 5, spread = 80, col = '#FFB060') {
  const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const life = 2 + r() * 2.5, ph = (t / life + r()) % 1, xx = x + (r() - 0.5) * spread + noise(t + i, 3) * 30 * ph, yy = y - ph * (160 + r() * 260);
    g.globalAlpha = (1 - ph) * 0.9; g.fillStyle = col; g.fillRect(xx, yy, 2.4, 2.4); }
  g.restore();
}
export function smoke(g, t, x, y, h = 260, col = '#000', a = 0.35, seed = 2) {
  g.save(); for (let i = 0; i < 9; i++) { const ph = ((t * 0.12 + i / 9) % 1), yy = y - ph * h, xx = x + noise(ph * 3 + seed, i) * 40 * ph + ph * 50;
    g.globalAlpha = a * Math.sin(ph * Math.PI); g.fillStyle = radGrad(g, xx, yy, 0, 18 + ph * 50, [alpha(col, 0.9), alpha(col, 0)]); g.beginPath(); g.arc(xx, yy, 18 + ph * 50, 0, 6.283); g.fill(); }
  g.restore();
}
export function crow(g, x, y, s, t, seed = 0, fill = INK) {
  const f = Math.sin(t * 9 + seed) * 0.8; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = fill; g.beginPath();
  g.moveTo(-14, -f * 8); g.quadraticCurveTo(-6, -2, 0, 0); g.quadraticCurveTo(6, -2, 14, -f * 8); g.quadraticCurveTo(6, 2, 0, 3); g.quadraticCurveTo(-6, 2, -14, -f * 8); g.fill(); g.restore();
}
export function crows(g, t, n = 4, seed = 4, y0 = 0.18) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const x = ((r() * E.W + t * (30 + r() * 40)) % (E.W * 1.3)) - E.W * 0.1, y = E.H * (y0 + r() * 0.15) + Math.sin(t * 0.7 + i) * 10; crow(g, x, y, 0.8 + r() * 0.8, t, i * 2); }
}
export function grass(g, y, t, col = INK, seed = 9, dens = 7, hgt = 26, span = 2) {
  const r = rng(seed); g.save(); g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
  for (let x = -E.W * span; x < E.W * (span + 1); x += dens) { const h = hgt * (0.4 + r()), b = noise(t * 0.8 + x * 0.01, 2) * 6;
    g.moveTo(x, y + 2); g.quadraticCurveTo(x + b * 0.5, y - h * 0.5, x + b + (r() - 0.5) * 6, y - h); }
  g.stroke(); g.restore();
}
// fire flicker 0.7..1.1
export const flick = (t, seed = 1) => 0.88 + 0.12 * noise(t * 9, seed) + 0.06 * noise(t * 23, seed + 2);
export function flame(g, x, y, s, t, seed = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  glow(g, 0, -20, 220, '#F39A3E', 0.55 * flick(t, seed)); glow(g, 0, -10, 80, '#FFE1A0', 0.6 * flick(t, seed + 1));
  const tongues = [[-14, 1, '#B8361A'], [0, 1.25, '#F39A3E'], [12, 0.95, '#B8361A'], [-4, 0.8, '#FFE1A0'], [5, 0.65, '#fff4d0']];
  for (const [dx, h, c] of tongues) { const sway = noise(t * 5 + dx, seed) * 10, hh = 60 * h * (0.8 + 0.3 * noise(t * 7 + dx, seed + 5));
    g.fillStyle = c; g.beginPath(); g.moveTo(dx - 16, 0); g.quadraticCurveTo(dx - 14 + sway * 0.3, -hh * 0.5, dx + sway, -hh); g.quadraticCurveTo(dx + 14 + sway * 0.3, -hh * 0.5, dx + 16, 0); g.closePath(); g.fill(); }
  g.fillStyle = INK; g.fillRect(-40, -4, 80, 10); g.restore();
}
export function godBeam(g, x0, y0, w0, x1, y1, w1, col = '#cfe0ff', a = 0.35) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x0, y0, x1, y1, [alpha(col, a), alpha(col, a * 0.45), alpha(col, 0)]);
  g.beginPath(); g.moveTo(x0 - w0 / 2, y0); g.lineTo(x0 + w0 / 2, y0); g.lineTo(x1 + w1 / 2, y1); g.lineTo(x1 - w1 / 2, y1); g.closePath(); g.fill();
  const r = rng(11); for (let i = 0; i < 40; i++) { const k = r(), xx = lerp(x0, x1, k) + (r() - 0.5) * lerp(w0, w1, k), yy = lerp(y0, y1, k) + Math.sin(i + k * 9) * 4; g.globalAlpha = 0.5 * r(); g.fillStyle = '#fff'; g.fillRect(xx, yy, 1.8, 1.8); }
  g.restore();
}

// ---------- perspective (2.5D camera) ----------
// cam3 = {x, y, z, yaw, pitch, f}; world y up. Returns [sx, sy, scale] or null if behind.
export function proj(c, X, Y, Z) {
  const dx = X - c.x, dy = Y - c.y, dz = Z - c.z, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0);
  let x = dx * cy - dz * sy, z = dx * sy + dz * cy; const cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0);
  const y = dy * cp - z * sp; z = dy * sp + z * cp; if (z < 1) return null;
  const f = c.f || 900; return [E.W / 2 + (x * f) / z, E.H / 2 - (y * f) / z, f / z];
}

// ---------- full-frame FX ----------
export function redFlash(g, k, col = '#ff1a10') { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp(k) * 0.55; g.fillStyle = col; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
export function darken(g, k) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.fillStyle = '#000'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
// sepia flashback: re-draw content through a filter
const _sp = {};
export function sepia(g, fn, t, strength = 1) {
  const W = Math.round(E.W * E.PX), H = Math.round(E.H * E.PX); let c = _sp[W]; if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; _sp[W] = c; }
  const x = c.getContext('2d'); x.setTransform(E.PX, 0, 0, E.PX, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, E.W, E.H); fn(x);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `sepia(${strength}) contrast(1.25) brightness(${0.85 + 0.15 * noise(t * 12, 3)})`; g.drawImage(c, 0, 0); g.filter = 'none'; g.restore();
  // scratches + dust
  const r = rng(Math.floor(t * 12) + 1); g.save(); g.strokeStyle = 'rgba(255,240,210,.25)'; g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { const xx = r() * E.W; g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + (r() - 0.5) * 20, E.H); g.stroke(); }
  for (let i = 0; i < 25; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.5)' : 'rgba(255,240,210,.4)'; g.fillRect(r() * E.W, r() * E.H, 2 + r() * 3, 2 + r() * 3); }
  g.restore();
}

// ---------- letterbox ornament (қошқар мүйіз) ----------
const _orn = {};
function ramHorn(x, cx, cy, s) {  // one double-curl motif
  x.beginPath();
  x.moveTo(cx, cy + 9 * s); x.lineTo(cx, cy - 2 * s);
  x.bezierCurveTo(cx, cy - 12 * s, cx - 15 * s, cy - 13 * s, cx - 16 * s, cy - 3 * s);
  x.bezierCurveTo(cx - 17 * s, cy + 6 * s, cx - 7 * s, cy + 6 * s, cx - 8 * s, cy - 1 * s);
  x.moveTo(cx, cy - 2 * s);
  x.bezierCurveTo(cx, cy - 12 * s, cx + 15 * s, cy - 13 * s, cx + 16 * s, cy - 3 * s);
  x.bezierCurveTo(cx + 17 * s, cy + 6 * s, cx + 7 * s, cy + 6 * s, cx + 8 * s, cy - 1 * s);
  x.stroke();
}
export function ornamentBar(g, y, h, col, a = 1) {
  const key = col + h; let c = _orn[key];
  if (!c) { c = document.createElement('canvas'); c.width = Math.round(E.W * E.PX); c.height = Math.round(h * E.PX); const x = c.getContext('2d'); x.scale(E.PX, E.PX);
    x.strokeStyle = col; x.lineWidth = 2; x.lineCap = 'round'; const s = h / 52, step = 46 * s * 1.6;
    x.globalAlpha = 0.5; x.fillStyle = col; x.fillRect(0, 6 * s, E.W, 1.2); x.fillRect(0, h - 7 * s, E.W, 1.2); x.globalAlpha = 0.9;
    for (let cx = step / 2; cx < E.W + step; cx += step) ramHorn(x, cx, h / 2 + 2 * s, s * 1.05);
    _orn[key] = c; }
  g.save(); g.globalAlpha = a; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, Math.round(y * E.PX)); g.restore();
}

// ---------- captions (bottom, small serif, key words red) ----------
const KEY = ['төстік', 'төстігін', 'төстігінен', 'төстігімді', 'төстігіңді', 'төстіктен', 'төстікке', 'төстіктің', 'жыламады', 'жыламайды', 'үнсіз', 'жалмауыз', 'құдықтан', 'құдыққа', 'тоқ', 'қып-қызыл', 'шойынқұлақ', 'көлеңкесі', 'жоқ', 'қол', 'сақалынан', 'шындық', 'шындығы', 'қайтпады', 'тат', 'адам', 'ет', 'жер', 'бала', 'жеме', 'шақырамын', 'қорқамын', 'жейді', 'бие', 'өзінен', 'ештеңе', 'әлі', 'үрей', 'кім', 'менікі', 'шалқұйрық', 'самұрық'];
const norm = w => w.toLowerCase().replace(/[«»"“”.,!?;:…—()-]+$/g, '').replace(/^[«»"“”.,!?;:…—(-]+/g, '');
let GROUPS = null;
function buildGroups() {
  const W = E.words || []; GROUPS = []; let cur = [];
  const flush = () => { if (cur.length) GROUPS.push(cur); cur = []; };
  for (let i = 0; i < W.length; i++) {
    const w = W[i], gap = i > 0 ? w.start - W[i - 1].end : 0;
    if (cur.length && (gap > 0.45 || cur.length >= 4 || (cur.length >= 2 && /[.,!?;:…—]$/.test(W[i - 1].word)))) flush();
    cur.push(w); if (/[.!?…]$/.test(w.word) && cur.length >= 1) flush();
  }
  flush();
  // merge single-word groups into neighbours when it keeps <= 4 words and they are close in time
  for (let i = GROUPS.length - 1; i > 0; i--) { const a = GROUPS[i - 1], b = GROUPS[i]; if (b.length === 1 && a.length < 4 && b[0].start - a[a.length - 1].end < 0.25 && !/[.!?…]$/.test(a[a.length - 1].word)) { a.push(...b); GROUPS.splice(i, 1); } }
}
export function drawCaptions(g, t, bar, paper = false) {
  if (!GROUPS) buildGroups();
  let grp = null; for (const gr of GROUPS) { if (t >= gr[0].start - 0.08 && t <= gr[gr.length - 1].end + 0.3) { grp = gr; } if (gr[0].start > t + 0.2) break; }
  if (!grp) return;
  const size = 34, y = E.H - Math.max(bar, 20) - (paper ? 62 : 30), strs = grp.map(w => w.word.replace(/^[—-]\s*/, ''));
  g.save(); g.font = `400 ${size}px "${SERIF}"`; if ('letterSpacing' in g) g.letterSpacing = '1px';
  const sp = size * 0.3, widths = strs.map(s => g.measureText(s).width), total = widths.reduce((a, b) => a + b, 0) + sp * (strs.length - 1);
  const a = clamp((t - grp[0].start + 0.08) / 0.12) * clamp((grp[grp.length - 1].end + 0.3 - t) / 0.15);
  let x = E.W / 2 - total / 2; g.textBaseline = 'middle'; g.textAlign = 'left';
  strs.forEach((s, k) => { const isKey = KEY.includes(norm(s)); g.globalAlpha = a;
    if (paper) { g.fillStyle = isKey ? '#A3161B' : '#1D1712'; g.fillText(s, x, y); x += widths[k] + sp; return; }
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 8; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(s, x, y);
    g.fillStyle = isKey ? '#FF3D2A' : '#EFE6D2'; g.fillText(s, x, y); g.shadowBlur = 0; x += widths[k] + sp; });
  g.restore();
}
// POST hook: ornament on the lower bar + captions + global flashes
const ORN = { fire: '#C8732E', moon: '#7F95BC', fog: '#7FA59C', under: '#B0402A', rock: '#A87A4A', paper: '#8a7a5a' };
window.POST = (g, t, shot, bar, lt, i) => {
  const p = shot.params || {};
  if (bar > 20) ornamentBar(g, E.H - bar + (bar - 52) / 2, 52, ORN[p.mood || 'fire'] || ORN.fire, 0.95);
  if (shot.captions !== false) drawCaptions(g, t, bar, p.mood === 'paper');
};
