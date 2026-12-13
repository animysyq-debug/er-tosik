// ӘПКЕМ ЕМЕС — lit close-up portraits (mixed style: the shadow-theatre world, but faces you can read).
// Three-quarter face with eyes, brows, lip sync, fear, tears; body down to the frame bottom; rim light on the shadow side.
import { clamp, lerp, noise, alpha, mix, circle, glow, radGrad, linGrad } from '/engine/core.js';
import { INK, redEye } from './_zh_core.js';

const TAU = Math.PI * 2;
// colours per character
export const LOOK = {
  aigerim: { skin: '#d2a482', hair: '#17110f', cloth: '#6e1a1c', trim: '#c9a24a', cap: '#7a1d22', hairStyle: 'long', cheek: 0.25 },
  ulzhan: { skin: '#b9b8ad', hair: '#17110f', cloth: '#3e4a44', trim: '#9a9a86', cap: '#2e3a36', hairStyle: 'long', pale: 1, eye: 'old' },
  dauren: { skin: '#d3a684', hair: '#1a1412', cloth: '#34475c', trim: '#8a9bb0', hairStyle: 'boy', kid: 1 },
  mother: { skin: '#c99a78', hair: '#1a1412', cloth: '#4a2d3a', trim: '#b08a5a', scarf: '#8a5a32', hairStyle: 'scarf' },
  father: { skin: '#b98a6c', hair: '#15110f', cloth: '#3a2a20', trim: '#6a5038', hairStyle: 'short', tash: 1 },
  aje: { skin: '#b38f74', hair: '#cfc8bb', cloth: '#2d2b35', trim: '#d8d2c4', hood: '#e9e2d3', hairStyle: 'kimeshek', old: 1 },
  daurenOld: { skin: '#b98d6e', hair: '#3a3634', cloth: '#2f3440', trim: '#6a7080', hairStyle: 'short', tash: 0.5 },
  daughter: { skin: '#d6a986', hair: '#17110f', cloth: '#3b2f52', trim: '#c9a24a', cap: '#4a2a5e', hairStyle: 'long', cheek: 0.2 },
};

// o: {who, x, y (face centre), r (half face height, px), turn -1..1 (+ looks to screen right), mouth 0..1, blink, fear 0..1,
//     tear 0..1, look [-1..1, -1..1], key (light colour), kx (+1 light from the right), rim (rim colour), lit 0..1, t, eye, breath}
export function portrait(g, o) {
  const L = LOOK[o.who] || LOOK.aigerim, r = o.r || 200, t = o.t || 0, turn = clamp(o.turn ?? 0.3, -0.8, 0.8);
  const kx = o.kx ?? 1, key = o.key || '#FFB060', rim = o.rim || '#ff5a3a', lit = o.lit ?? 0.85, fear = clamp(o.fear || 0), m = clamp(o.mouth || 0);
  const br = Math.sin(t * 1.9) * r * 0.012 * (o.breath ?? 1), kid = L.kid ? 1 : 0;
  const shade = (c, k) => mix(c, '#000000', k), skin = L.pale ? L.skin : mix(L.skin, key, 0.12);
  const sk = shade(skin, 1 - (0.35 + 0.65 * lit));
  g.save(); g.translate(o.x, o.y + br * 0.4); g.rotate(noise(t * 0.35, 7) * 0.035 + m * 0.012 * Math.sin(t * 9));
  const fx = turn * r * 0.28; // features shift toward the turn
  // ---------- back hair ----------
  if (L.hairStyle === 'long') { const sw = noise(t * 0.7, 2) * r * 0.04; g.fillStyle = shade(L.hair, 0.1);
    g.beginPath(); g.moveTo(-r * 0.86, -r * 0.4); const hl = o.small ? 1.35 : 2.6; g.quadraticCurveTo(-r * 1.05, r * 1.2 * hl / 2.6, -r * 0.95 + sw, r * hl); g.lineTo(r * 0.95 + sw, r * hl); g.quadraticCurveTo(r * 1.05, r * 1.2 * hl / 2.6, r * 0.86, -r * 0.4);
    g.quadraticCurveTo(0, -r * 1.55, -r * 0.86, -r * 0.4); g.fill(); }
  if (L.hairStyle === 'kimeshek') { g.fillStyle = shade(L.hood, 0.45 - lit * 0.3); g.beginPath(); g.ellipse(0, -r * 0.12, r * 1.02, r * 1.32, 0, 0, TAU); g.fill(); }
  if (L.hairStyle === 'scarf') { g.fillStyle = shade(L.scarf, 0.5 - lit * 0.3); g.beginPath(); g.ellipse(0, -r * 0.2, r * 0.98, r * 1.22, 0, 0, TAU); g.fill(); }
  if (o.noBody) { g.fillStyle = shade(sk, 0.25); g.fillRect(-r * 0.25 + fx * 0.25, r * 0.55, r * 0.5, r * 0.9); g.fillStyle = alpha('#000', 0.4); g.fillRect(-r * 0.25 + fx * 0.25, r * 0.6, r * 0.5, r * 0.25); }
  if (!o.noBody) {
  // ---------- body: shoulders + clothes to the frame bottom ----------
  const shY = r * (kid ? 1.22 : 1.32), shW = r * (kid ? 1.45 : 1.75) * (L.hairStyle === 'long' || L.hairStyle === 'scarf' ? 0.92 : 1);
  g.fillStyle = linGrad(g, -shW * kx, 0, shW * kx, 0, [[0, shade(L.cloth, 0.75)], [0.6, shade(L.cloth, 0.35 - lit * 0.15)], [1, shade(L.cloth, 0.15)]]);
  g.beginPath(); g.moveTo(-shW * 1.25, r * 6); g.bezierCurveTo(-shW * 1.2, shY + r * 0.4, -shW * 0.95, shY - br, -r * 0.3, shY - r * 0.12 - br);
  g.lineTo(r * 0.3, shY - r * 0.12 - br); g.bezierCurveTo(shW * 0.95, shY - br, shW * 1.2, shY + r * 0.4, shW * 1.25, r * 6); g.closePath(); g.fill();
  // collar trim (national ornament stripe)
  g.strokeStyle = shade(L.trim, 0.3); g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(-r * 0.38, shY - r * 0.1); g.quadraticCurveTo(fx * 0.3, shY + r * 0.55, r * 0.38, shY - r * 0.1); g.stroke();
  // neck
  g.fillStyle = linGrad(g, -r * 0.3, 0, r * 0.3, 0, [[0, shade(sk, kx > 0 ? 0.55 : 0.1)], [1, shade(sk, kx > 0 ? 0.1 : 0.55)]]);
  g.fillRect(-r * 0.27 + fx * 0.25, r * 0.6, r * 0.54, shY - r * 0.55); g.fillStyle = alpha('#000', 0.35); g.fillRect(-r * 0.27 + fx * 0.25, r * 0.62, r * 0.54, r * 0.22);
  }
  // ---------- face ----------
  const face = () => { g.beginPath(); g.moveTo(0 + fx * 0.15, -r * 1.0);
    g.bezierCurveTo(r * 0.62 + fx * 0.2, -r * 1.0, r * (0.74 - Math.max(0, turn) * 0.12), -r * 0.2, r * (0.66 - Math.max(0, -turn) * 0.1), r * 0.3);
    g.bezierCurveTo(r * 0.58, r * 0.72, r * 0.3 + fx * 0.5, r * 1.0, fx * 0.4, r * 1.02);
    g.bezierCurveTo(-r * 0.3 + fx * 0.5, r * 1.0, -r * 0.58, r * 0.72, -r * (0.66 - Math.max(0, turn) * 0.1), r * 0.3);
    g.bezierCurveTo(-r * (0.74 - Math.max(0, -turn) * 0.12), -r * 0.2, -r * 0.62 + fx * 0.2, -r * 1.0, 0 + fx * 0.15, -r * 1.0); g.closePath(); };
  // ears (the far one hides behind the turn)
  for (const s2 of [-1, 1]) { if (s2 * turn < -0.35) continue; g.fillStyle = shade(sk, s2 === kx ? 0.05 : 0.35); g.beginPath(); g.ellipse(s2 * r * (0.7 - s2 * turn * 0.12) + fx * 0.2, r * 0.02, r * 0.11, r * 0.2, s2 * 0.15, 0, TAU); g.fill(); }
  face(); g.fillStyle = sk; g.fill();
  // soft rim on the shadow side
  g.save(); face(); g.clip(); g.strokeStyle = alpha(rim, 0.75); g.lineWidth = r * 0.07; g.filter = `blur(${Math.max(1, r * 0.02)}px)`; g.save(); g.translate(kx * r * 0.03, 0); face(); g.restore(); g.stroke(); g.restore();
  g.save(); face(); g.clip();
  g.fillStyle = linGrad(g, kx * r * 0.7, -r * 0.4, -kx * r * 0.8, r * 0.3, [[0, alpha(mix(key, '#fff', 0.3), 0.28 * lit)], [0.45, 'rgba(0,0,0,0)'], [0.8, alpha('#000', 0.42)], [1, alpha('#000', 0.65)]]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  if (L.cheek) { glow(g, fx + r * 0.36, r * 0.3, r * 0.3, '#d0605a', L.cheek * 0.5); glow(g, fx - r * 0.36, r * 0.3, r * 0.3, '#d0605a', L.cheek * 0.35); }
  if (L.old) { g.strokeStyle = alpha('#000', 0.3); g.lineWidth = r * 0.015; for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * r * 0.3, r * 0.4, r * 0.25, s > 0 ? 3.6 : 4.8, s > 0 ? 4.6 : 5.8); g.stroke(); }
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(fx - r * 0.3, -r * 0.62 + i * r * 0.07); g.quadraticCurveTo(fx, -r * 0.66 + i * r * 0.07, fx + r * 0.3, -r * 0.62 + i * r * 0.07); g.stroke(); } }
  g.restore();
  // ---------- eyes ----------
  const ex = r * 0.28, ey = -r * 0.05, ew = r * (kid ? 0.2 : 0.17), eh = r * (0.075 + fear * 0.05) * (o.blink ? 0.08 : 1), lk = typeof o.look === "number" ? [o.look, 0.05] : o.look || [noise(Math.floor(t * 1.3) * 0.7, 3) * 0.6, noise(Math.floor(t * 1.1) * 0.9, 4) * 0.3];
  for (const s of [-1, 1]) { const cx = fx + s * ex * (1 - s * turn * 0.25), sc = 1 - s * turn * 0.3;
    // socket shadow
    glow(g, cx, ey, ew * 1.6, '#000000', 0.25);
    if (o.eye === 'red' || L.eye === 'red') { redEye(g, cx, ey, ew * 0.35, t, 1); continue; }
    g.save(); g.beginPath(); g.ellipse(cx, ey, ew * sc, eh, 0, 0, TAU); g.clip();
    g.fillStyle = L.pale ? '#cfd6d4' : '#ece6dc'; g.fillRect(cx - ew, ey - ew, ew * 2, ew * 2);
    const ir = ew * (0.5 - fear * 0.12), ix = cx + lk[0] * ew * 0.4 + turn * ew * 0.25, iy = ey + lk[1] * eh * 0.3;
    if ((o.eye || L.eye) === 'old') { glow(g, ix, iy, ir * 3, '#9fd6e6', 0.5); circle(g, ix, iy, ir, '#a9dbe6'); circle(g, ix, iy, ir * 0.35, '#2a3e48'); }
    else { circle(g, ix, iy, ir, '#3a2418'); circle(g, ix, iy, ir * 0.5, '#0a0605'); }
    circle(g, ix + ir * 0.35, iy - ir * 0.35, ir * 0.22, '#ffffff');
    g.restore();
    g.strokeStyle = '#120a08'; g.lineWidth = r * 0.028; g.beginPath(); g.ellipse(cx, ey, ew * sc, eh, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    // brows: fear lifts the inner ends
    g.strokeStyle = shade(L.hair, 0.1); g.lineWidth = r * 0.055; g.lineCap = 'round'; g.beginPath();
    g.moveTo(cx - s * ew * 0.95 * sc, ey - r * 0.2 - fear * r * 0.11 + (o.angry ? r * 0.07 : 0)); g.quadraticCurveTo(cx, ey - r * 0.27 - fear * r * 0.06, cx + s * ew * 1.0 * sc, ey - r * 0.19 + fear * r * 0.03); g.stroke();
    if (o.tear && s === kx) { const k = clamp(o.tear), ty = ey + eh + (t * 0.4 % 1) * r * 0.5 * k; g.strokeStyle = alpha('#d8ecff', 0.55 * k); g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(cx + s * ew * 0.4, ey + eh); g.lineTo(cx + s * ew * 0.45, ty); g.stroke(); circle(g, cx + s * ew * 0.45, ty, r * 0.025, alpha('#ffffff', 0.8 * k)); }
  }
  // ---------- nose ----------
  g.strokeStyle = alpha('#000', 0.45); g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(fx + turn * r * 0.08 + kx * r * 0.02, ey + r * 0.04); g.quadraticCurveTo(fx + turn * r * 0.2 + r * 0.06 * Math.sign(turn || 1), r * 0.3, fx + turn * r * 0.08, r * 0.36); g.stroke();
  g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(fx + turn * r * 0.05 - r * 0.07, r * 0.37, r * 0.04, r * 0.02, 0, 0, TAU); g.ellipse(fx + turn * r * 0.05 + r * 0.07, r * 0.37, r * 0.04, r * 0.02, 0, 0, TAU); g.fill();
  if (L.tash) { g.fillStyle = shade(L.hair, 0.1); g.beginPath(); g.moveTo(fx - r * 0.24, r * 0.54); g.quadraticCurveTo(fx, r * 0.42, fx + r * 0.24, r * 0.54); g.quadraticCurveTo(fx, r * 0.5, fx - r * 0.24, r * 0.54); g.fill(); }
  // ---------- mouth (lip sync; fear opens it) ----------
  const mo = clamp(m + fear * 0.35), mw = r * (0.2 + mo * 0.05), mh = r * (0.012 + mo * 0.16), my = r * 0.6;
  g.fillStyle = '#2a0b0a'; g.beginPath(); g.ellipse(fx * 0.95, my + mh * 0.3, mw, mh, 0, 0, TAU); g.fill();
  if (mo > 0.45) { g.fillStyle = alpha('#e8e0d6', 0.55); g.beginPath(); g.ellipse(fx * 0.95, my - mh * 0.45, mw * 0.62, mh * 0.16, 0, 0, Math.PI); g.fill(); }
  g.strokeStyle = shade(mix(skin, '#9a4a46', 0.5), 0.35); g.lineWidth = r * 0.035; g.beginPath(); g.ellipse(fx * 0.95, my + mh * 0.3, mw, mh + r * 0.012, 0, 0, TAU); g.stroke();
  // ---------- front hair / headwear ----------
  g.fillStyle = shade(L.hair, 0.05);
  if (L.hairStyle === 'long') { g.beginPath(); g.moveTo(-r * 0.78, -r * 0.1); g.quadraticCurveTo(-r * 0.86, -r * 1.12, fx * 0.4, -r * 1.12); g.quadraticCurveTo(r * 0.86, -r * 1.12, r * 0.78, -r * 0.1);
    g.quadraticCurveTo(r * 0.62, -r * 0.7, fx * 0.5 + r * 0.05, -r * 0.74); g.quadraticCurveTo(-r * 0.62, -r * 0.7, -r * 0.78, -r * 0.1); g.fill();
    for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(s2 * r * 0.55 + fx * 0.3, -r * 0.8); g.quadraticCurveTo(s2 * r * 0.78, -r * 0.1, s2 * r * 0.62 + fx * 0.2, r * 0.75); g.lineTo(s2 * r * 0.8, r * 0.7); g.quadraticCurveTo(s2 * r * 0.92, -r * 0.2, s2 * r * 0.78, -r * 0.6); g.fill(); }
    // тақия with үкі
    g.fillStyle = shade(L.cap, 0.3 - lit * 0.15); g.beginPath(); g.ellipse(fx * 0.3, -r * 1.02, r * 0.58, r * 0.22, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = alpha('#d8d2c4', 0.9); g.lineWidth = r * 0.02; for (let i = 0; i < 9; i++) { const a = -2.1 + i * 0.1 + noise(t + i, 3) * 0.05; g.beginPath(); g.moveTo(fx * 0.3, -r * 1.18); g.quadraticCurveTo(fx * 0.3 + Math.cos(a) * r * 0.3, -r * 1.18 + Math.sin(a) * r * 0.3, fx * 0.3 + Math.cos(a) * r * 0.55, -r * 1.18 + Math.sin(a) * r * 0.6); g.stroke(); } }
  if (L.hairStyle === 'boy' || L.hairStyle === 'short') { g.beginPath(); g.moveTo(-r * 0.72, -r * 0.2); g.quadraticCurveTo(-r * 0.8, -r * 1.2, fx * 0.3, -r * 1.14); g.quadraticCurveTo(r * 0.8, -r * 1.2, r * 0.72, -r * 0.2);
    g.quadraticCurveTo(r * 0.5, -r * 0.82, fx * 0.3 + r * 0.2, -r * 0.8); g.lineTo(fx * 0.3 - r * 0.1, -r * 0.7); g.quadraticCurveTo(-r * 0.5, -r * 0.82, -r * 0.72, -r * 0.2); g.fill(); }
  if (L.hairStyle === 'kimeshek') { g.fillStyle = shade(L.hood, 0.35 - lit * 0.25); g.beginPath(); g.moveTo(-r * 0.95, r * 0.3); g.quadraticCurveTo(-r * 0.95, -r * 1.42, 0, -r * 1.42); g.quadraticCurveTo(r * 0.95, -r * 1.42, r * 0.95, r * 0.3);
    g.quadraticCurveTo(r * 0.78, -r * 1.05, 0, -r * 1.02); g.quadraticCurveTo(-r * 0.78, -r * 1.05, -r * 0.95, r * 0.3); g.fill();
    g.beginPath(); g.moveTo(-r * 0.9, r * 0.3); g.quadraticCurveTo(-r * 0.7, r * 1.4, 0, r * 1.5); g.quadraticCurveTo(r * 0.7, r * 1.4, r * 0.9, r * 0.3); g.lineTo(r * 0.62, r * 0.6); g.quadraticCurveTo(0, r * 1.25, -r * 0.62, r * 0.6); g.closePath(); g.fill(); }
  if (L.hairStyle === 'scarf') { g.fillStyle = shade(L.scarf, 0.35 - lit * 0.2); g.beginPath(); g.moveTo(-r * 0.9, r * 0.25); g.quadraticCurveTo(-r * 0.92, -r * 1.3, 0, -r * 1.3); g.quadraticCurveTo(r * 0.92, -r * 1.3, r * 0.9, r * 0.25);
    g.quadraticCurveTo(r * 0.7, -r * 0.9, 0, -r * 0.9); g.quadraticCurveTo(-r * 0.7, -r * 0.9, -r * 0.9, r * 0.25); g.fill(); }
  g.restore();
}
