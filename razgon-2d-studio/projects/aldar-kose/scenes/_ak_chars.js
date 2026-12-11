// АЛДАР КӨСЕ — characters. Shadow-theatre bodies (ink + rim) with a parametric, lit, turnable head.
import { E, clamp, lerp, noise, rng, alpha, mix, circle, glow, radGrad, linGrad } from '/engine/core.js';
import { INK, EYE, sil, redEye } from './_zh_core.js';
import { TAU, SKIN, FROST, hole, hair, clawHand, finger, frostSpecks, withLayer, blobPath, breath, eyeInHole } from './_ak_lib.js';

// ============ HEAD ============
// o: {who, r, yaw(-1..1, + faces right), pitch, lit(0 sil .. 1 lit), key(col), ldir(+1 light from right), rim,
//     mouth(0..1), smile, blink, look:[x,y], frost, eyes:'human'|'void'|'red'|'hollow', fear, t, tilt, wet}
const HEADS = {
  aldar: { hat: 'tymaq', beard: 0, w: 0.74, jaw: 0.92, smile: 0.55, wide: 1.55, brows: 0.5 },
  sary: { hat: 'borik', beard: 1, w: 0.9, jaw: 1.0, smile: 0, wide: 1, brows: 1.1, cheeks: 1 },
  wife: { hat: 'kimeshek', beard: 0, w: 0.72, jaw: 0.9, smile: 0, wide: 0.9, brows: 0.7 },
  aje: { hat: 'kimeshek', beard: 0, w: 0.74, jaw: 0.95, smile: 0, wide: 0.9, brows: 0.8, wrinkles: 1, cloudy: 1 },
  boy: { hat: 'tymaqS', beard: 0, w: 0.8, jaw: 0.85, smile: 0, wide: 0.85, brows: 0.6, kid: 1 },
  guest: { hat: 'borik', beard: 0.6, w: 0.82, jaw: 1, smile: 0.3, wide: 1, brows: 0.9 },
  ghostOld: { hat: 'none', beard: 0.8, w: 0.72, jaw: 1.02, smile: 0, wide: 1, brows: 0.3, ghost: 1, wrinkles: 1, stitch: 1 },
  ghostYoung: { hat: 'none', beard: 0, w: 0.72, jaw: 0.98, smile: 0, wide: 1, brows: 0.3, ghost: 1, stitch: 1, hairL: 0.6 },
  ghostWoman: { hat: 'none', beard: 0, w: 0.68, jaw: 0.95, smile: 0, wide: 0.9, brows: 0.2, ghost: 1, hairL: 2.4 },
  demon: { hat: 'tymaq', beard: 0, w: 0.7, jaw: 1.2, smile: 1, wide: 2.1, brows: 0.2, demon: 1 },
};
const proj3 = (th, u) => { const c = Math.cos(th), s = Math.sin(th); return [u[0] * c + u[2] * s, u[1], -u[0] * s + u[2] * c]; };

export function head(g, o) {
  const H = HEADS[o.who || 'aldar'], r = o.r || 100, yaw = clamp(o.yaw ?? 0.3, -1, 1), th = yaw * 1.45, t = o.t || 0;
  const lit = o.lit ?? 0.6, key = o.key || '#9fb4e0', ldir = o.ldir ?? (yaw >= 0 ? 1 : -1), rim = o.rim || mix(key, '#fff', 0.3);
  const skin0 = SKIN[o.who] || SKIN.aldar, eyesMode = o.eyes || (H.ghost ? 'hollow' : H.demon ? 'red' : 'human');
  const W = H.w, fear = o.fear || 0, mouthO = clamp(o.mouth || 0), smile = o.smile ?? H.smile, frost = o.frost || 0;
  const P = (u) => { const p = proj3(th, u); return [p[0] * W * r, p[1] * r, p[2]]; };
  g.save(); g.translate(o.x || 0, o.y || 0); g.rotate(o.tilt || 0);
  const pit = o.pitch || 0; g.transform(1, 0, 0, 1 - Math.abs(pit) * 0.08, 0, 0); g.translate(0, pit * r * 0.08);
  // ---- back layers: hat back, long hair ----
  if (H.hairL) hair(g, 0, -r * 0.55, r * 0.72, r * H.hairL * 1.6, t, { n: 70, seed: 9, wind: o.wind ?? 0.6, width: r * 0.018 });
  hatBack(g, H.hat, r, yaw, t, lit, rim);
  // ---- skull contour ----
  const skin = mix(skin0, INK, 1 - lit * 0.9);
  if (o.neck !== false) { g.fillStyle = mix(skin, INK, 0.6); g.beginPath(); g.moveTo(-W * r * 0.38 + yaw * r * 0.1, r * 0.5); g.lineTo(-W * r * 0.45 + yaw * r * 0.1, r * 1.5); g.lineTo(W * r * 0.45 + yaw * r * 0.1, r * 1.5); g.lineTo(W * r * 0.38 + yaw * r * 0.1, r * 0.5); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(yaw * r * 0.1, r * 1.75, r * 1.5, r * 0.55, 0, Math.PI, TAU); g.fill(); g.strokeStyle = alpha(rim, 0.6); g.lineWidth = r * 0.02; g.stroke(); }
  const contour = () => {
    g.beginPath(); const n = 40;
    for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, cx = Math.cos(a), cy = Math.sin(a);
      const jaw = cy > 0.2 ? lerp(1, H.jaw * (H.kid ? 0.92 : 1), (cy - 0.2) / 0.8) : 1, rx = W * r * (cy > 0.3 ? lerp(1, 0.78, (cy - 0.3) / 0.7) : 1);
      g.lineTo(cx * rx * jaw, cy * r * (cy > 0 ? jaw : 1)); }
    g.closePath(); };
  // rim (light side), then skin
  g.save(); g.translate(ldir * r * 0.035, -r * 0.02); contour(); g.fillStyle = rim; g.fill(); g.restore();
  contour(); g.fillStyle = skin; g.fill();
  // nose wedge (sticks out in profile)
  const nb = P([0, -0.08, 0.98]), nt = P([0, 0.28, 1.22]), ns = P([0, 0.38, 0.98]);
  g.beginPath(); g.moveTo(nb[0], nb[1]); g.quadraticCurveTo(lerp(nb[0], nt[0], 0.8), lerp(nb[1], nt[1], 0.4), nt[0], nt[1]); g.lineTo(ns[0], ns[1]); g.closePath(); g.fillStyle = skin; g.fill();
  if (Math.abs(yaw) > 0.55) { g.strokeStyle = alpha(rim, 0.8 * (Math.abs(yaw) - 0.5) * 2); g.lineWidth = r * 0.02; g.beginPath(); g.moveTo(nb[0], nb[1]); g.quadraticCurveTo(lerp(nb[0], nt[0], 0.8), lerp(nb[1], nt[1], 0.4), nt[0], nt[1]); g.stroke(); }
  // profile line: brow, nose, lips, chin joined to the skull (reads in silhouette)
  { const mid = [[0,-0.62,0.86],[0,-0.3,0.97],[0,-0.12,0.95],[0,0.27,1.2],[0,0.37,1.0],[0,0.48,1.0],[0,0.56,0.95],[0,0.63,0.99],[0,0.76,0.9],[0,0.9,0.92],[0,1.0,0.6],[0,0.95,0.0],[0,-0.62,0.0]].map(P);
    const ay = Math.abs(yaw); if (ay > 0.25) { g.save(); g.globalAlpha *= clamp((ay - 0.25) * 2.5); g.beginPath(); mid.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.fillStyle = rim; g.save(); g.translate(ldir * r * 0.03, -r * 0.015); g.fill(); g.restore(); g.fillStyle = skin; g.fill(); g.restore(); } }
  // neck
  // ---- lighting: half-lit face (shadow side to ink), only when lit ----
  g.save(); contour(); g.clip();
  if (lit > 0.05) {
    const lx = ldir * W * r; g.fillStyle = linGrad(g, lx, -r * 0.3, -lx * 0.9, r * 0.2, [[0, alpha(mix(key, '#fff', 0.2), 0.32 * lit)], [0.45, 'rgba(0,0,0,0)'], [0.75, alpha(INK, 0.55)], [1, alpha(INK, 0.92)]]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    // cheek/temple hollows
    g.fillStyle = radGrad(g, 0, r * 1.1, 0, r * 0.9, [alpha(INK, 0.5), alpha(INK, 0)]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    if (H.ghost || H.demon || o.who === 'aldar') { // cracked, bloodless skin
      const rr = rng(o.who.length * 17 + 3); g.strokeStyle = alpha('#1a1414', 0.45 * lit); g.lineWidth = r * 0.008;
      for (let i = 0; i < (H.ghost || H.demon ? 14 : 5); i++) { let x = (rr() - 0.5) * W * r * 1.6, y = (rr() - 0.6) * r * 1.4; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (rr() - 0.5) * r * 0.16; y += rr() * r * 0.12; g.lineTo(x, y); } g.stroke(); } }
    if (H.ghost) { g.fillStyle = radGrad(g, 0, 0, r * 0.3, r * 1.1, [alpha('#3a5a50', 0), alpha('#1c2a26', 0.45)]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4); }
    if (H.cheeks && o.flush !== 0) { for (const sx of [-1, 1]) { const c = P([sx * 0.48, 0.28, 0.75]); if (c[2] > 0) { g.fillStyle = radGrad(g, c[0], c[1], 0, r * 0.25, [alpha('#c0392b', 0.28 * lit * (o.flush ?? 1)), alpha('#c0392b', 0)]); g.fillRect(-r * 2, -r * 2, r * 4, r * 4); } } }
  }
  g.restore();
  const vis = (p) => clamp((p[2] + 0.05) * 3);
  // ---- ear ----
  const ear = P([-Math.sign(yaw || 1) * 0.96, 0.05, 0.05]);
  if (Math.abs(yaw) > 0.35 && H.hat !== 'kimeshek' && H.hat !== 'tymaq') { g.fillStyle = skin; g.beginPath(); g.ellipse(ear[0], ear[1], r * 0.1, r * 0.17, 0, 0, TAU); g.fill(); g.strokeStyle = alpha(INK, 0.6); g.lineWidth = r * 0.015; g.beginPath(); g.arc(ear[0], ear[1], r * 0.07, -1, 1.5); g.stroke(); }
  // ---- wrinkles ----
  if (H.wrinkles && lit > 0.2) { g.strokeStyle = alpha('#2a1a14', 0.55 * lit); g.lineWidth = r * 0.012;
    for (let i = 0; i < 4; i++) { const a = P([-0.4, -0.55 + i * 0.07, 0.85]), b = P([0.4, -0.55 + i * 0.07, 0.85]); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - r * 0.04, b[0], b[1]); g.stroke(); }
    for (const sx of [-1, 1]) { const a = P([sx * 0.2, 0.3, 0.95]), b = P([sx * 0.34, 0.62, 0.85]); if (a[2] > 0) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + sx * r * 0.1, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); } } }
  // ---- eyes ----
  const blinkK = o.blink ? 0.05 : 1, look = o.look || [0, 0];
  for (const sx of [-1, 1]) {
    const c = P([sx * 0.34, -0.06, 0.88]), v = vis(c); if (v <= 0.02) continue;
    const fore = clamp(Math.cos(th + (sx > 0 ? -0.55 : 0.55)) * 1.2, 0.25, 1), ew = r * 0.2 * fore * (H.kid ? 1.1 : 1), eh = r * 0.1 * (1 + fear * 0.5);
    g.save(); g.globalAlpha *= v;
    // socket shadow
    g.fillStyle = radGrad(g, c[0], c[1], 0, ew * 1.7, [alpha(INK, 0.55 * lit + 0.2), alpha(INK, 0)]); g.beginPath(); g.ellipse(c[0], c[1], ew * 1.7, eh * 2.4, 0, 0, TAU); g.fill();
    if (lit < 0.15 && eyesMode === 'human') { circle(g, c[0] + look[0] * ew * 0.3, c[1], r * 0.035, o.blink ? INK : '#ffffff'); g.restore(); continue; }
    if (eyesMode === 'red') { redEye(g, c[0] + look[0] * ew * 0.25, c[1], r * 0.045, t, o.blink ? 0.2 : 1); g.restore(); continue; }
    if (eyesMode === 'hollow') { g.fillStyle = '#050203'; g.beginPath(); g.ellipse(c[0], c[1], ew * 0.95, eh * 1.5, 0, 0, TAU); g.fill();
      circle(g, c[0] + look[0] * ew * 0.3, c[1] + eh * 0.1, r * 0.022, EYE); glow(g, c[0], c[1], r * 0.12, EYE, 0.35);
      g.fillStyle = '#060203'; const dl = r * (0.25 + 0.2 * noise(sx * 3, 4) + 0.05 * Math.sin(t * 1.3 + sx)); g.beginPath(); g.moveTo(c[0] - ew * 0.3, c[1] + eh); g.quadraticCurveTo(c[0] - ew * 0.25, c[1] + dl * 0.6, c[0] - ew * 0.05, c[1] + dl); g.quadraticCurveTo(c[0] + ew * 0.1, c[1] + dl * 0.6, c[0] + ew * 0.2, c[1] + eh); g.fill();
      circle(g, c[0] - ew * 0.05, c[1] + dl, r * 0.025, '#060203'); g.restore(); continue; }
    // almond
    const eye = () => { g.beginPath(); g.moveTo(c[0] - ew, c[1]); g.bezierCurveTo(c[0] - ew * 0.4, c[1] - eh * 1.3 * blinkK, c[0] + ew * 0.5, c[1] - eh * 1.2 * blinkK, c[0] + ew, c[1] - eh * 0.1);
      g.bezierCurveTo(c[0] + ew * 0.4, c[1] + eh * 1.0 * blinkK, c[0] - ew * 0.5, c[1] + eh * 0.9 * blinkK, c[0] - ew, c[1]); g.closePath(); };
    eye(); g.fillStyle = mix(o.who === 'aldar' ? '#c9cfd2' : '#d8cfbe', INK, 1 - lit * 0.85); g.fill();
    g.save(); eye(); g.clip();
    const ix = c[0] + look[0] * ew * 0.45 + yaw * ew * 0.15, iy = c[1] + look[1] * eh * 0.5, ir = eh * (o.who === 'aldar' ? 0.95 : 1.15) * (1 - fear * 0.25);
    const irisC = eyesMode === 'void' ? '#000' : o.who === 'aldar' ? '#8d9599' : '#3a2416';
    circle(g, ix, iy, ir, mix(irisC, INK, 1 - lit)); circle(g, ix, iy, ir * (eyesMode === 'void' ? 1 : o.who === 'aldar' ? 0.28 : 0.5), '#050303');
    if (o.who !== 'aldar' && eyesMode !== 'void') circle(g, ix - ir * 0.35, iy - ir * 0.35, ir * 0.22, alpha('#ffffff', 0.85 * lit));
    if (H.cloudy && sx < 0) { g.fillStyle = alpha('#d9e0e0', 0.7); g.beginPath(); g.arc(ix, iy, ir, 0, TAU); g.fill(); }
    g.fillStyle = alpha(INK, 0.4); g.fillRect(c[0] - ew, c[1] - eh * 1.4, ew * 2, eh * 0.55); // upper lid shadow
    g.restore();
    g.strokeStyle = '#0a0606'; g.lineWidth = r * 0.022; g.beginPath(); g.moveTo(c[0] - ew, c[1]); g.bezierCurveTo(c[0] - ew * 0.4, c[1] - eh * 1.3 * blinkK, c[0] + ew * 0.5, c[1] - eh * 1.2 * blinkK, c[0] + ew, c[1] - eh * 0.1); g.stroke();
    if (H.kid || o.who === 'wife') { g.lineWidth = r * 0.01; for (let k = 0; k < 4; k++) { const lx = lerp(c[0] - ew * 0.6, c[0] + ew * 0.8, k / 3); g.beginPath(); g.moveTo(lx, c[1] - eh * 1.05 * blinkK); g.lineTo(lx + sx * 2, c[1] - eh * 1.6 * blinkK); g.stroke(); } }
    // tear / wet line
    if (o.tear) { g.strokeStyle = alpha('#cfe3ff', 0.7 * o.tear); g.lineWidth = r * 0.015; g.beginPath(); g.moveTo(c[0], c[1] + eh); g.quadraticCurveTo(c[0] + r * 0.02, c[1] + r * 0.25, c[0] - r * 0.01, c[1] + r * 0.45 * o.tear); g.stroke(); }
    // brows
    const b0 = P([sx * 0.16, -0.27 - fear * 0.08, 0.93]), b1 = P([sx * 0.5, -0.25 + fear * 0.02 - (o.angry ? -0.06 : 0), 0.8]);
    g.strokeStyle = mix(o.who === 'aje' ? '#bdb5aa' : '#120a08', INK, 0.2); g.lineWidth = r * 0.045 * H.brows; g.lineCap = 'round';
    g.beginPath(); g.moveTo(b0[0], b0[1] + (o.angry ? r * 0.04 : 0)); g.quadraticCurveTo((b0[0] + b1[0]) / 2, Math.min(b0[1], b1[1]) - r * 0.05, b1[0], b1[1]); g.stroke();
    if (frost > 0) frostSpecks(g, Math.min(b0[0], b1[0]) - r * 0.02, b0[1] - r * 0.04, Math.abs(b1[0] - b0[0]) + r * 0.04, r * 0.06, frost, 11 + sx);
    g.restore();
  }
  // ---- nose shading ----
  if (lit > 0.2) { const a = P([0.1 * -ldir, 0.05, 1.02]), b = P([0, 0.36, 1.05]); g.strokeStyle = alpha(INK, 0.45 * lit); g.lineWidth = r * 0.02; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0], b[1], b[0] - ldir * r * 0.08, b[1]); g.stroke();
    for (const sx of [-1, 1]) { const n = P([sx * 0.09, 0.36, 1.0]); if (n[2] > 0.3) circle(g, n[0], n[1], r * 0.022, alpha('#100808', 0.7)); } }
  // ---- beard & mustache (behind mouth) ----
  if (H.beard) { const ch = P([0, 0.95, 0.55]), l = P([-0.55, 0.45, 0.6]), rr2 = P([0.55, 0.45, 0.6]);
    g.fillStyle = mix('#1a100c', INK, 0.4); g.beginPath(); g.moveTo(l[0], l[1]); g.quadraticCurveTo(l[0], ch[1] + r * 0.25 * H.beard, ch[0], ch[1] + r * 0.35 * H.beard); g.quadraticCurveTo(rr2[0], ch[1] + r * 0.25 * H.beard, rr2[0], rr2[1]); g.quadraticCurveTo(ch[0], ch[1] - r * 0.15, l[0], l[1]); g.fill();
    g.strokeStyle = alpha(mix(key, '#fff', 0.4), 0.25 * lit); g.lineWidth = r * 0.008; const rb = rng(5);
    for (let i = 0; i < 24; i++) { const x = lerp(l[0], rr2[0], rb()), y = lerp(l[1], ch[1] + r * 0.3, rb()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rb() - 0.5) * r * 0.05, y + r * 0.1); g.stroke(); }
    if (frost > 0) frostSpecks(g, l[0], l[1], rr2[0] - l[0], r * 0.5, frost * 1.5, 31); }
  // ---- mouth ----
  const mL = P([-0.3 * H.wide * (1 + smile * 0.25), 0.56 - smile * 0.1, 0.84]), mR = P([0.3 * H.wide * (1 + smile * 0.25), 0.56 - smile * 0.1, 0.84]), mC = P([0, 0.6, 0.93]);
  const open = mouthO * r * (H.demon ? 0.45 : 0.16) + (o.scream ? r * 0.42 : 0);
  if (H.stitch && !o.scream && lit > 0.15) { // stitched shut
    g.strokeStyle = '#1a0d0c'; g.lineWidth = r * 0.02; g.beginPath(); g.moveTo(mL[0], mL[1]); g.quadraticCurveTo(mC[0], mC[1] + r * 0.02, mR[0], mR[1]); g.stroke();
    g.strokeStyle = '#2b1210'; g.lineWidth = r * 0.012; for (let k = 0; k <= 6; k++) { const x = lerp(mL[0], mR[0], k / 6), y = lerp(mL[1], mR[1], k / 6) + r * 0.012; g.beginPath(); g.moveTo(x - r * 0.025, y - r * 0.05); g.lineTo(x + r * 0.025, y + r * 0.05); g.moveTo(x + r * 0.025, y - r * 0.05); g.lineTo(x - r * 0.025, y + r * 0.05); g.stroke(); }
    if (mouthO > 0.05) { g.fillStyle = '#050102'; g.beginPath(); g.ellipse(mC[0], mC[1] + r * 0.015, r * 0.08 * mouthO, r * 0.02 * mouthO + 0.5, 0, 0, TAU); g.fill(); }
  } else if (Math.abs(mR[0] - mL[0]) > 2) {
    const up = smile * r * 0.12, lipC = mix(o.who === 'aldar' ? '#6d6466' : '#5a2a22', INK, 1 - lit);
    g.fillStyle = '#0a0203'; g.beginPath(); g.moveTo(mL[0], mL[1] - up * 0.3); g.quadraticCurveTo(mC[0], mC[1] - open * 0.15 + up * 0.2, mR[0], mR[1] - up * 0.3);
    g.quadraticCurveTo(mC[0], mC[1] + open * 1.2 + up, mL[0], mL[1] - up * 0.3); g.fill();
    if (open > r * 0.02 || H.demon || smile > 0.5) { // teeth
      g.save(); g.clip(); const n = H.demon ? 22 : 12;
      for (let k = 0; k < n; k++) { const x = lerp(mL[0], mR[0], (k + 0.5) / n), tw = Math.abs(mR[0] - mL[0]) / n * 0.9, th2 = H.demon ? r * 0.12 : r * 0.05;
        g.fillStyle = mix(H.demon ? '#d8d2bf' : '#cfc7b4', INK, 1 - lit * 0.9); g.beginPath(); g.moveTo(x - tw / 2, mC[1] - open * 0.2 - r * 0.02); g.lineTo(x + tw / 2, mC[1] - open * 0.2 - r * 0.02); g.lineTo(x, mC[1] - open * 0.2 + th2); g.closePath(); g.fill();
        if (H.demon) { g.beginPath(); g.moveTo(x - tw / 2, mC[1] + open * 1.1); g.lineTo(x + tw / 2, mC[1] + open * 1.1); g.lineTo(x, mC[1] + open * 1.1 - th2); g.closePath(); g.fill(); } }
      g.restore(); }
    g.strokeStyle = lipC; g.lineWidth = r * 0.022; g.beginPath(); g.moveTo(mL[0], mL[1] - up * 0.3); g.quadraticCurveTo(mC[0], mC[1] - open * 0.15 + up * 0.2, mR[0], mR[1] - up * 0.3); g.stroke();
    if (smile > 0.3) { g.lineWidth = r * 0.012; for (const p of [mL, mR]) { g.beginPath(); g.arc(p[0], p[1] - up * 0.3, r * 0.05, p === mL ? Math.PI * 0.6 : -0.6, p === mL ? Math.PI * 1.2 : 0.2); g.stroke(); } }
  }
  if (H.beard) { const mu = P([0, 0.47, 1.0]); g.fillStyle = mix('#1a100c', INK, 0.3); g.beginPath(); g.moveTo(mL[0] - r * 0.12, mL[1] + r * 0.06); g.quadraticCurveTo(mu[0], mu[1] - r * 0.12, mR[0] + r * 0.12, mR[1] + r * 0.06); g.quadraticCurveTo(mu[0], mu[1] - r * 0.02, mL[0] - r * 0.12, mL[1] + r * 0.06); g.fill(); }
  // snow that does not melt on Aldar's cheek and lashes
  if (o.snowFace) { const rs = rng(77); g.fillStyle = '#ffffff'; for (let i = 0; i < 30 * o.snowFace; i++) { const p = P([(rs() - 0.5) * 1.3, (rs() - 0.4) * 1.1, 0.85]); if (p[2] > 0.2) { g.globalAlpha = 0.7 + rs() * 0.3; const s = r * (0.01 + rs() * 0.025); g.save(); g.translate(p[0], p[1]); g.rotate(rs() * 3); g.fillRect(-s, -s * 0.2, s * 2, s * 0.4); g.fillRect(-s * 0.2, -s, s * 0.4, s * 2); g.restore(); } } g.globalAlpha = 1; }
  if (frost > 0) frostSpecks(g, -W * r, -r * 0.6, W * r * 2, r * 1.4, frost * 0.5, 41);
  if (H.hairL) { const rr = rng(13); g.save(); g.lineCap = 'round';
    for (let i = 0; i < (H.hairL > 1 ? 34 : 14); i++) { const side = i % 2 ? 1 : -1, x0 = side * rr() * W * r * 0.5, L = r * (0.8 + rr() * H.hairL * 0.7), sw = noise(t * 0.7 + i * 0.3, 2) * r * 0.08 * (o.wind ?? 0.6);
      g.strokeStyle = rr() < 0.2 ? '#2b2b30' : '#050304'; g.lineWidth = r * (0.006 + rr() * 0.014); g.beginPath(); g.moveTo(x0 * 0.3, -r * 0.95);
      g.bezierCurveTo(x0 + side * r * 0.1, -r * 0.5, x0 + sw, r * 0.1, x0 + side * r * 0.08 + sw * 2, -r * 0.6 + L); g.stroke(); }
    g.restore(); }
  if (H.demon || H.ghost) { // blood/tar runs from the mouth corners
    g.fillStyle = alpha('#4a0606', 0.8 * lit); for (const p of [mL, mR]) { const dl = r * (0.12 + 0.1 * noise(p[0], 3)); g.beginPath(); g.moveTo(p[0] - r * 0.012, p[1]); g.lineTo(p[0] + r * 0.012, p[1]); g.lineTo(p[0] + r * 0.006, p[1] + dl); g.arc(p[0], p[1] + dl, r * 0.012, 0, Math.PI); g.fill(); } }
  hatFront(g, H.hat, r, yaw, t, lit, rim, key);
  g.restore();
}
function hatBack(g, hat, r, yaw, t, lit, rim) {
  if (hat === 'kimeshek') { g.fillStyle = mix('#e8e2d4', INK, 1 - lit * 0.85); g.beginPath(); g.ellipse(-yaw * r * 0.12, r * 0.15, r * 1.05, r * 1.32, 0, 0, TAU); g.fill();
    g.strokeStyle = alpha(rim, 0.8); g.lineWidth = r * 0.02; g.stroke(); }
}
function furEdge(g, x, y, w, t, col) { g.save(); g.strokeStyle = alpha(col, 0.5); g.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const xx = x - w + (i / 13) * w * 2; g.beginPath(); g.moveTo(xx, y - 3); g.lineTo(xx + noise(t * 3 + i, 2) * 4, y + 5 + (i % 3) * 2); g.stroke(); } g.restore(); }
function hatFront(g, hat, r, yaw, t, lit, rim, key) {
  const off = -yaw * r * 0.12;
  if (hat === 'tymaq' || hat === 'tymaqS') { // fox-fur тымақ: thick fur band, four-panel crown rising to a point, patched and worn
    const furC = mix('#3a2a1e', INK, 1 - lit * 0.7), crownC = mix('#2a1612', INK, 1 - lit * 0.6);
    g.fillStyle = rim; g.beginPath(); g.moveTo(off - r * 0.78, -r * 0.72); g.quadraticCurveTo(off - r * 0.7, -r * 1.45, off + r * 0.05, -r * 1.62); g.quadraticCurveTo(off + r * 0.75, -r * 1.4, off + r * 0.8, -r * 0.72); g.closePath(); g.save(); g.translate(r * 0.03, -r * 0.02); g.fill(); g.restore();
    g.fillStyle = crownC; g.fill();
    if (lit > 0.2) { g.strokeStyle = alpha('#000', 0.6); g.lineWidth = r * 0.015; g.beginPath(); g.moveTo(off + r * 0.05, -r * 1.6); g.quadraticCurveTo(off - r * 0.15 - yaw * r * 0.2, -r * 1.2, off - r * 0.1 - yaw * r * 0.3, -r * 0.78); g.stroke();
      g.fillStyle = alpha(mix('#5a3a2a', INK, 1 - lit), 0.9); g.beginPath(); g.rect(off + r * 0.2, -r * 1.25, r * 0.22, r * 0.18); g.fill(); g.strokeStyle = alpha('#c9b59a', 0.5 * lit); g.setLineDash([r * 0.02, r * 0.02]); g.strokeRect(off + r * 0.2, -r * 1.25, r * 0.22, r * 0.18); g.setLineDash([]); }
    // thick fur band with strands
    const rr = rng(7); g.fillStyle = furC; g.beginPath(); g.ellipse(off, -r * 0.74, r * 0.92, r * 0.2, 0, 0, TAU); g.fill();
    g.lineWidth = r * 0.014; for (let i = 0; i < 70; i++) { const a = rr() * TAU, x = off + Math.cos(a) * r * 0.9, y = -r * 0.74 + Math.sin(a) * r * 0.19; g.strokeStyle = rr() < 0.5 ? alpha(mix('#c08a5a', INK, 1 - lit), 0.8) : alpha(rim, 0.35); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * r * 0.08 + noise(t * 2 + i, 1) * r * 0.02, y - r * (0.05 + rr() * 0.08)); g.stroke(); }
    // ear flaps hanging beside the cheeks, swinging in the wind
    for (const sx of [-1, 1]) { const vis = sx * yaw > 0.6 ? 0 : 1; if (!vis) continue; const sway = noise(t * 2.5, sx + 4) * 0.2;
      g.save(); g.translate(off + sx * r * 0.78, -r * 0.66); g.rotate(sx * 0.08 + sway); g.fillStyle = furC; g.beginPath(); g.moveTo(-r * 0.16, 0); g.quadraticCurveTo(-r * 0.2, r * 0.6, 0, r * 0.78); g.quadraticCurveTo(r * 0.2, r * 0.6, r * 0.16, 0); g.closePath(); g.fill();
      g.strokeStyle = alpha(rim, 0.5); g.lineWidth = r * 0.012; g.stroke(); g.restore(); }
  } else if (hat === 'borik') { // round fur-trimmed hat with velvet top
    g.fillStyle = mix('#5a1810', INK, 1 - lit * 0.7); g.beginPath(); g.ellipse(off, -r * 0.95, r * 0.62, r * 0.42, 0, Math.PI, TAU); g.fill();
    g.fillStyle = mix('#8a5a2a', INK, 1 - lit * 0.75); g.beginPath(); g.ellipse(off, -r * 0.78, r * 0.92, r * 0.26, 0, 0, TAU); g.fill();
    const rr = rng(3); g.strokeStyle = alpha(mix('#d8a060', '#000', 1 - lit), 0.7); g.lineWidth = r * 0.012; for (let i = 0; i < 40; i++) { const a = rr() * TAU, x = off + Math.cos(a) * r * 0.9, y = -r * 0.78 + Math.sin(a) * r * 0.25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * r * 0.06, y - r * 0.07); g.stroke(); }
    g.strokeStyle = alpha(rim, 0.7); g.lineWidth = r * 0.02; g.beginPath(); g.ellipse(off, -r * 0.78, r * 0.92, r * 0.26, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  } else if (hat === 'kimeshek') { // white wrap framing the face + turban
    g.fillStyle = mix('#efe9dc', INK, 1 - lit * 0.85); g.beginPath(); g.ellipse(off, -r * 0.92, r * 0.95, r * 0.48, 0, Math.PI * 0.95, Math.PI * 2.05); g.fill();
    g.strokeStyle = alpha(mix('#a3161b', INK, 1 - lit), 0.8); g.lineWidth = r * 0.03; g.beginPath(); g.ellipse(off, -r * 0.8, r * 0.88, r * 0.2, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    for (let i = 0; i < 5; i++) { g.strokeStyle = alpha(INK, 0.3); g.lineWidth = r * 0.01; g.beginPath(); g.ellipse(off, -r * 0.95 - i * r * 0.07, r * (0.85 - i * 0.08), r * 0.15, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  }
}

// ============ BODY ============
// figure(g, o): feet at (x, y), height h, facing f (+1 right). kinds: aldar, sary, saryRags, wife, aje, boy, guest, demon
// o: {walk: phase|null, lean, armF:[sh, el], armB:[sh, el] (radians from hanging down, + = forward), kneel 0..1, sit, crouch,
//     yaw, lit, mouth, blink, look, eyesMode, holes, eyes, fingers, newHole, cold, wind, rim, rdir, seed}
const FIG = {
  aldar: { coat: 'rags', w: 1.0, belly: 0, hem: 14, holes: 1 },
  sary: { coat: 'fur', w: 1.3, belly: 1, hem: 16 },
  saryRags: { coat: 'rags', w: 1.25, belly: 1, hem: 14, holes: 1, headWho: 'sary' },
  wife: { coat: 'dress', w: 1.0, belly: 0, hem: 3 },
  aje: { coat: 'dress', w: 1.0, belly: 0, hem: 3, hunch: 1, staff: 1 },
  boy: { coat: 'robe', w: 0.95, belly: 0, hem: 20, kid: 1 },
  guest: { coat: 'robe', w: 1.15, belly: 0.5, hem: 14 },
  demon: { coat: 'rags', w: 0.95, belly: 0, hem: -4, holes: 1, tall: 1.35, headWho: 'demon', claws: 1 },
};
const HOLES = [[-0.45, 0.1, 0.1], [0.35, 0.16, 0.08], [-0.05, 0.3, 0.12], [0.5, 0.4, 0.09], [-0.55, 0.48, 0.11], [0.12, 0.55, 0.08], [-0.25, 0.68, 0.1], [0.42, 0.7, 0.11], [0.02, 0.82, 0.08], [-0.6, 0.84, 0.07], [0.62, 0.88, 0.07], [-0.28, 0.95, 0.06], [0.25, 0.04, 0.06], [-0.12, 0.47, 0.05]];
function capsule(x, ax, ay, bx, by, w0, w1) { // tapered limb
  const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
  x.beginPath(); x.moveTo(ax + nx * w0, ay + ny * w0); x.lineTo(bx + nx * w1, by + ny * w1); x.arc(bx, by, w1, a + Math.PI / 2, a - Math.PI / 2, true); x.lineTo(ax - nx * w0, ay - ny * w0); x.arc(ax, ay, w0, a - Math.PI / 2, a + Math.PI / 2, true); x.fill();
}
export function figure(g, o) {
  const K = { ...FIG[o.kind || 'aldar'], ...(o.over || {}) }, h = o.h || 400, f = o.f || 1, t = o.t || 0, rim = o.rim || '#B8CBEA';
  const kid = K.kid, tall = K.tall || 1, U = h / (100 * tall);
  const walk = o.walk, sw = walk != null ? Math.sin(walk) : 0, cw2 = walk != null ? Math.cos(walk) : 0, bob = walk != null ? -Math.abs(cw2) * 1.8 + 0.9 : 0;
  const br = Math.sin(t * 1.7 + (o.seed || 0)) * 0.5, kneel = clamp(o.kneel || 0), wind = o.wind ?? 1;
  const hunch = (K.hunch || 0) * 0.5 + (o.lean || 0);
  const sc = kid ? 0.78 : 1;  // kids: shorter body, bigger head
  const footY = 0, kneeY = -27 * sc, hipY = (-50 * sc) * tall + kneel * 22 + bob, waistY = (-58 * sc) * tall + kneel * 22 + bob, shY = (-80 * sc) * tall + kneel * 22 + bob - br * 0.4 + hunch * 5;
  const shX = hunch * 8 + (o.lean || 0) * 6, headR = kid ? 8.2 : 7.2, headX = shX + hunch * 6 + (o.headDx || 0), headY = shY - headR * 1.35 + hunch * 3;
  const sw0 = 9.5 * K.w * sc, wst = (6.8 + K.belly * 4) * K.w * sc, hemW = (K.coat === 'dress' ? 16 : 14.5) * K.w * sc, hem = -K.hem * sc + kneel * 8;
  const flap = noise(t * 3.1, (o.seed || 1)) * 2.5 * wind + (walk != null ? sw * 2.5 : 0), back = -wind * 2;
  const armDef = (fr) => walk != null ? [(fr ? -1 : 1) * sw * 0.38 + 0.05, -0.35 - Math.max(0, (fr ? -1 : 1) * sw) * 0.3] : [(fr ? 0.12 : -0.08) + br * 0.02, -0.18];
  const A = { F: o.armF || armDef(1), B: o.armB || armDef(0) };
  let handF = [0, 0], handB = [0, 0];
  const armPts = (sx, sy, a) => { const L1 = 19 * sc, L2 = 18 * sc, ex = sx + Math.sin(a[0]) * L1, ey = sy + Math.cos(a[0]) * L1, hx = ex + Math.sin(a[0] + a[1]) * L2, hy = ey + Math.cos(a[0] + a[1]) * L2; return [ex, ey, hx, hy]; };
  const drawArm = (x, c, sx, sy, a, isF) => {
    const [ex, ey, hx, hy] = armPts(sx, sy, a); x.fillStyle = c;
    capsule(x, sx, sy, ex, ey, 3.2 * K.w * sc, 2.7 * K.w * sc);
    const sl = K.coat === 'dress' ? 2.8 : 3.6; capsule(x, ex, ey, hx, hy, 2.7 * K.w * sc, sl * K.w * sc); // sleeve widens toward the cuff
    if (K.coat === 'rags') { x.beginPath(); x.moveTo(hx - 3, hy); x.lineTo(hx - 2 + back, hy + 5 + noise(t * 5, 3) * 2); x.lineTo(hx + 1, hy + 1); x.lineTo(hx + 2 + back, hy + 6); x.lineTo(hx + 3, hy); x.fill(); }
    x.beginPath(); x.ellipse(hx + Math.sin(a[0] + a[1]) * 2.5, hy + Math.cos(a[0] + a[1]) * 2.5, 2.1 * sc, 2.7 * sc, a[0] + a[1], 0, TAU); x.fill(); // mitt hand
    if (isF) handF = [hx, hy]; else handB = [hx, hy];
  };
  const drawLegs = (x, c) => {
    if (K.coat === 'dress' && walk == null) return;
    x.fillStyle = c;
    for (const s of [-1, 1]) { const ph = walk != null ? s * sw : 0, lift = walk != null ? Math.max(0, s * cw2) * 5 : 0;
      const fx = (walk != null ? ph * 13 : s * 3) * sc, fy = footY - lift, kx = fx * 0.45 + (walk != null ? Math.max(0, s * cw2) * 4 : 0), ky = kneeY - lift * 0.5;
      if (kneel > 0.3) { capsule(x, s * 3, hipY, s * 3 + 12, hipY + 4, 4.5, 4); capsule(x, s * 3 + 12, hipY + 4, s * 3 + 10, 0, 4, 3.5); continue; }
      capsule(x, s * 2.5, hipY, kx, ky, 3.4 * K.w * sc, 2.8 * sc); capsule(x, kx, ky, fx, fy - 3, 2.8 * sc, 2.4 * sc);
      x.beginPath(); x.moveTo(fx - 3.5 * sc, fy - 7); x.lineTo(fx + 3.5 * sc, fy - 7); x.quadraticCurveTo(fx + 9 * sc, fy - 3, fx + 8 * sc, fy); x.lineTo(fx - 4 * sc, fy); x.closePath(); x.fill(); } // etik boot
  };
  const drawCoat = (x, c, isRim) => {
    x.fillStyle = c; x.beginPath();
    x.moveTo(shX - 3, shY - 3);
    x.quadraticCurveTo(shX - sw0, shY - 1, shX - sw0 - 1, shY + 6);                           // back shoulder
    x.quadraticCurveTo(-wst - 2, waistY - 6, -wst - 1, waistY);                              // back to waist
    x.bezierCurveTo(-wst - 3 - K.belly, hipY + 4, -hemW - 2 + back + flap * 0.5, hem - 12, -hemW + back * 2 + flap, hem); // flare
    if (K.coat === 'rags') { const n = 11; for (let i = 1; i <= n; i++) { const k = i / n, xx = lerp(-hemW + back * 2 + flap, hemW + back + flap * 0.5, k), L = 3 + ((i * 37) % 7) + noise(t * 4 + i, 3) * 2.5 * wind;
        x.lineTo(xx - 1.4 + back * 0.6, hem + L); x.lineTo(xx + 0.8, hem + 0.5); } }
    else if (K.coat === 'fur') { for (let i = 1; i <= 16; i++) { const xx = lerp(-hemW - 1 + flap, hemW + 1 + flap * 0.5, i / 16); x.lineTo(xx - 0.6, hem + 2.5 + (i % 2) * 1.8); x.lineTo(xx, hem); } }
    else x.lineTo(hemW + back + flap * 0.5, hem);
    x.bezierCurveTo(hemW, hem - 14, wst + 2 + K.belly * 4, hipY, wst + 1 + K.belly * 3, waistY);       // front, belly
    x.quadraticCurveTo(wst + 2 + K.belly * 2, shY + 12, shX + sw0, shY + 5);
    x.quadraticCurveTo(shX + sw0 - 1, shY - 1, shX + 3, shY - 3); x.closePath(); x.fill();
    if (K.coat === 'fur') { x.beginPath(); x.ellipse(shX, shY + 1, sw0 * 0.95, 5.5, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(wst, waistY); x.lineTo(wst + 2, hem); x.lineTo(wst - 3, hem); x.fill(); }
    if (K.coat === 'dress') { x.beginPath(); x.moveTo(shX - 6, shY); x.lineTo(shX - 6, shY - 4); x.lineTo(shX + 6, shY - 4); x.lineTo(shX + 6, shY); x.fill(); }
    if (!isRim) { // details in rim colour: belt/sash, coat opening line, fur strands, ornament at hem
      x.strokeStyle = alpha(rim, 0.45); x.lineWidth = 0.7; x.beginPath(); x.moveTo(shX + sw0 * 0.35, shY + 2); x.quadraticCurveTo(wst * 0.4, waistY, wst * 0.6 + flap * 0.3, hem); x.stroke();
      x.strokeStyle = alpha(rim, 0.4); x.lineWidth = 0.6; x.beginPath(); x.moveTo(-wst, waistY); x.quadraticCurveTo(0, waistY + 1.5, wst + K.belly * 3, waistY); x.stroke(); x.beginPath(); x.moveTo(wst * 0.6, waistY + 0.6); x.lineTo(wst * 0.5 + back, waistY + 8); x.stroke();
      if (K.coat !== 'rags') { x.strokeStyle = alpha(rim, 0.35); x.lineWidth = 0.6; for (let i = 0; i < 6; i++) oyuMini(x, lerp(-hemW + 3, hemW - 3, i / 5) + flap * 0.5, hem - 3); }
      if (K.coat === 'fur') { const rr = rng(5); x.strokeStyle = alpha(mix(rim, '#d9873a', 0.6), 0.5); x.lineWidth = 0.3; for (let i = 0; i < 60; i++) { const a = rr() * TAU, xx = shX + Math.cos(a) * sw0 * 0.95, yy = shY + 1 + Math.sin(a) * 5.5; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (rr() - 0.5) * 1.2 + back * 0.2, yy - 0.8 - rr() * 1); x.stroke(); } }
      if (K.coat === 'rags') { x.strokeStyle = c; x.lineWidth = 0.8; for (let i = 0; i < 5; i++) { const y0 = lerp(shY + 10, hem - 4, i / 4), sx = i % 2 ? 1 : -1, wx = sx > 0 ? wst + 2 + K.belly * 3 : -wst - 2;
          x.beginPath(); x.moveTo(wx, y0); x.bezierCurveTo(wx + back * 1.5, y0 + 1 + noise(t * 4 + i, 5) * 2, wx + back * 2 - noise(t * 5 + i, 8) * 2, y0 + 3, wx + back * (2 + i * 0.6) + sx * 0.5, y0 + 4 + noise(t * 6 + i, 2) * 2); x.stroke(); } }
    }
  };
  const drawAll = (x, c, isRim) => {
    drawArm(x, c, shX - 3, shY + 3, A.B, false); drawLegs(x, c); drawCoat(x, c, isRim);
    x.fillStyle = c; x.fillRect(headX - 2.4 * sc, headY + headR * 0.6, 4.8 * sc, shY - headY - headR * 0.4);
    if (K.staff) { x.strokeStyle = c; x.lineWidth = 1.8; x.beginPath(); x.moveTo(shX + 14, shY - 8); x.lineTo(shX + 17, 0); x.stroke(); }
    drawArm(x, c, shX + 3, shY + 3, A.F, true);
  };
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(f * U, U);
  const body = (x) => {
    const rd = (o.rdir || 1) * f; x.save(); x.translate(-rd * 0.9 / Math.max(0.6, U / 4), -0.7 / Math.max(0.6, U / 4)); drawAll(x, rim, true); x.restore();
    drawAll(x, INK, false);
    if (K.holes && o.holes !== false) { const n = o.nHoles ?? HOLES.length;
      for (let i = 0; i < Math.min(n, HOLES.length); i++) { const [hx, hy, hr] = HOLES[i]; const yy = lerp(shY + 5, hem - 3, hy), wAt = lerp(sw0, hemW, hy) * 0.85, xx = hx * wAt;
        hole(x, xx, yy, hr * 22, hr * 18, { seed: i + 1, t, u: U, cut: o.cut !== false, frost: 0.85, lip: rim, eye: (o.eyes || 0) * (i % 3 === 0 ? 1 : 0), finger: (o.fingers || 0) * (i % 4 === 1 ? 1 : 0), look: [f, 0] }); }
      if (o.newHole) hole(x, 1, lerp(shY, hem, 0.2), 2.6 * o.newHole, 2.2 * o.newHole, { seed: 99, t, u: U, cut: o.cut !== false, lip: rim, frost: 1 }); }
  };
  if (K.holes && o.cut !== false) withLayer(g, body); else body(g);
  g.restore();
  const X = (px) => (o.x || 0) + f * px * U, Y = (py) => (o.y || 0) + py * U;
  if (K.claws && o.claws !== false) { clawHand(g, X(handF[0]), Y(handF[1]), 4 * U, f > 0 ? 1.4 : Math.PI - 1.4, { t, skin: '#9aa3a2' }); }
  const lit = o.lit ?? 0;
  if (!o.noHead) head(g, { who: o.headWho || K.headWho || (o.kind === 'saryRags' ? 'sary' : o.kind), x: X(headX), y: Y(headY), r: headR * U, yaw: o.yaw ?? f * 0.8, lit, key: o.key || rim, rim, mouth: o.mouth || 0, smile: o.smile, blink: o.blink, look: o.look, t, eyes: o.eyesMode, frost: o.frost, fear: o.fear, snowFace: o.snowFace, tilt: o.tilt, wind, neck: false, ldir: o.ldir });
  if (o.cold) breath(g, X(headX + headR * 1.2), Y(headY + headR * 0.5), t, { dir: f, s: U * 0.14, a: 0.75, seed: o.seed || 1 });
  return { head: [X(headX), Y(headY), headR * U], handF: [X(handF[0]), Y(handF[1])], handB: [X(handB[0]), Y(handB[1])], U };
}
function oyuMini(x, cx, cy) { x.beginPath(); x.moveTo(cx, cy + 1.5); x.lineTo(cx, cy - 0.5); x.bezierCurveTo(cx, cy - 2.2, cx - 2.6, cy - 2.3, cx - 2.7, cy - 0.6); x.moveTo(cx, cy - 0.5); x.bezierCurveTo(cx, cy - 2.2, cx + 2.6, cy - 2.3, cx + 2.7, cy - 0.6); x.stroke(); }

// ============ HORSE (ақбоз) built from rounded masses ============
// o: {x, y, h (height at withers), f, t, gait: stand|walk|trot|gallop|rear, phase, headUp(-1..1), ears(1 fwd .. -1 flat), panic, wind, rider(g,U), pale, rim, breath}
export function horse(g, o) {
  const U = (o.h || 300) / 100, f = o.f || 1, t = o.t || 0, rim = o.rim || '#B8CBEA', pale = o.pale ?? 1, wind = o.wind ?? 1;
  const coat = mix('#d9dee2', INK, 1 - pale * 0.82), dark = mix(coat, INK, 0.55), gait = o.gait || 'stand';
  const sp = { stand: 0, walk: 3.4, trot: 6.5, gallop: 9 }[gait] ?? 0, ph = o.phase ?? t * sp, amp = { stand: 0, walk: 0.3, trot: 0.45, gallop: 0.7 }[gait] ?? 0;
  const bob = gait === 'stand' ? Math.sin(t * 1.4) * 0.4 : Math.sin(ph * 2) * (gait === 'walk' ? 0.8 : 2.2);
  const rear = gait === 'rear' ? clamp(o.rearK ?? 1) : 0, hu = (o.headUp ?? 0) + rear * 0.5 + (gait === 'stand' ? Math.sin(t * 0.8) * 0.04 : Math.sin(ph * 2 + 1) * 0.05);
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(f * U, U); g.translate(-30 * rear, 0); g.rotate(-rear * 0.5); g.translate(30 * rear, 0); g.translate(0, -bob);
  const legPose = (x0, y0, p, front) => { // returns joints for a leg swing
    const sw = Math.sin(p) * amp, lift = Math.max(0, Math.cos(p)) * amp;
    const kx = x0 + sw * 14, ky = y0 + 30 - lift * 4, bend = front ? -lift * 1.2 : lift * 1.0;
    const fx = kx + Math.sin(sw * 0.8 + bend) * 26, fy = ky + Math.cos(sw * 0.8 + bend) * 26;
    return [kx, ky, fx, fy]; };
  const legDraw = (c, x0, y0, p, front) => { const [kx, ky, fx, fy] = legPose(x0, y0, p, front); g.fillStyle = c;
    capsule(g, x0, y0 - 6, kx, ky, front ? 6.5 : 8, 3.6); capsule(g, kx, ky, fx, fy - 3, 3.4, 2.6);
    g.beginPath(); g.moveTo(fx - 3.2, fy - 4); g.lineTo(fx + 3.6, fy - 4); g.lineTo(fx + 4.2, fy + 0.5); g.lineTo(fx - 3.6, fy + 0.5); g.closePath(); g.fillStyle = INK; g.fill(); };
  const hy = -112 - hu * 22, hx = 64 + hu * 6;
  const shape = (c) => { g.fillStyle = c;
    g.beginPath(); g.ellipse(0, -78, 40, 18, -0.02, 0, TAU); g.fill();                    // barrel
    g.beginPath(); g.ellipse(-32, -82, 17, 19, 0, 0, TAU); g.fill();                     // hindquarters
    g.beginPath(); g.ellipse(30, -80, 16, 19, 0, 0, TAU); g.fill();                      // shoulder/chest
    g.beginPath(); g.moveTo(22, -94); g.quadraticCurveTo(38, -104 - hu * 10, hx - 8, hy - 6); g.lineTo(hx + 4, hy + 4); g.quadraticCurveTo(46, -76, 40, -66); g.closePath(); g.fill(); // neck
    g.save(); g.translate(hx, hy); g.rotate(0.95 - hu * 0.5); // head: long tapered skull
    g.beginPath(); g.ellipse(0, 0, 8.5, 9, 0, 0, TAU); g.fill(); capsule(g, 0, 2, 2, 24, 7.5, 4.8); g.restore(); };
  // far legs
  legDraw(dark, 28, -70, ph + Math.PI, 1); legDraw(dark, -30, -72, ph + Math.PI * 0.5, 0);
  // tail
  g.strokeStyle = mix(coat, '#8d98a2', 0.35); g.lineWidth = 1.6; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const tw = noise(t * 2.2 + i * 0.1, 4) * 6 - wind * 8; g.beginPath(); g.moveTo(-46, -92); g.bezierCurveTo(-58, -90 + i * 0.5, -60 + tw * 0.4, -70 + i, -54 + tw, -44 + i * 1.6); g.stroke(); }
  g.save(); g.translate(-0.9 * (o.rdir || 1), -0.8); shape(rim); g.restore(); shape(coat);
  // dapple shading
  g.save(); g.beginPath(); g.ellipse(0, -78, 40, 18, 0, 0, TAU); g.ellipse(-32, -82, 17, 19, 0, 0, TAU); g.ellipse(30, -80, 16, 19, 0, 0, TAU); g.clip();
  g.fillStyle = linGrad(g, 0, -100, 0, -58, [alpha('#ffffff', 0.15 * pale), alpha(INK, 0), alpha(INK, 0.5)]); g.fillRect(-60, -110, 120, 60); g.restore();
  // mane
  g.strokeStyle = mix('#eef1f4', INK, 1 - pale * 0.8); g.lineWidth = 1.4;
  for (let i = 0; i < 18; i++) { const k = i / 17, x0 = lerp(24, hx - 6, k), y0 = lerp(-96, hy - 6, k) - 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - 6 - wind * 3, y0 - 2 + noise(t * 3 + i, 1) * 2, x0 - 11 - wind * 5 - noise(t * 2 + i, 7) * 4, y0 + 5); g.stroke(); }
  // head details
  g.save(); g.translate(hx, hy); g.rotate(0.95 - hu * 0.5);
  const ear = o.ears ?? 1; g.fillStyle = coat; for (const dx of [-3, 2]) { g.beginPath(); g.moveTo(dx - 2.5, -6); g.lineTo(dx + ear * 1.5 - (1 - ear) * 4, -16 + (1 - ear) * 5); g.lineTo(dx + 2.5, -6); g.fill(); }
  circle(g, 4, 3, 2, '#0c0606'); if (o.panic) { g.strokeStyle = '#f4f4ef'; g.lineWidth = 0.9; g.beginPath(); g.arc(4, 3, 2.9, 0, TAU); g.stroke(); } else circle(g, 4.6, 2.4, 0.6, alpha('#fff', 0.7));
  circle(g, 4, 23, 1.3, '#1a100c'); g.strokeStyle = alpha(INK, 0.8); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-6, 16); g.lineTo(7, 16); g.stroke();
  g.restore();
  if (o.reins !== false) { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 10, hy + 18); g.quadraticCurveTo(30, -88, 12, -100); g.stroke(); }
  // saddle + ornamented blanket (тоқым)
  g.fillStyle = mix('#7a1510', INK, 1 - pale * 0.75); g.beginPath(); g.moveTo(-16, -96); g.lineTo(16, -96); g.lineTo(13, -72); g.lineTo(-13, -72); g.closePath(); g.fill();
  g.strokeStyle = mix('#C8732E', INK, 1 - pale * 0.7); g.lineWidth = 0.8; g.strokeRect(-12, -93, 24, 18); oyuMini(g, 0, -82);
  g.fillStyle = INK; g.beginPath(); g.moveTo(-14, -97); g.quadraticCurveTo(0, -91, 14, -97); g.lineTo(17, -104); g.quadraticCurveTo(0, -99, -17, -105); g.closePath(); g.fill();
  // near legs
  legDraw(coat, 30, -68, ph, 1); legDraw(coat, -32, -70, ph + Math.PI * 1.5, 0);
  if (o.breath) { const nx = hx + Math.cos(0.95 - hu * 0.5 + Math.PI / 2) * 24; breath(g, hx + 18, hy + 20, t, { dir: 1, s: 0.22, a: 0.8, per: o.panic ? 1.1 : 1.9 }); }
  if (o.rider) { g.save(); g.translate(0, -100); o.rider(g, U); g.restore(); }
  g.restore();
  return { saddle: [(o.x || 0) + f * 0 * U, (o.y || 0) + (-100 - bob) * U], head: [(o.x || 0) + f * hx * U, (o.y || 0) + hy * U], U };
}

// ============ DOG (төбет: big shaggy steppe guard dog) ============
export function dog(g, o) {
  const U = (o.h || 100) / 60, f = o.f || 1, t = o.t || 0, rim = o.rim || '#B8CBEA', run = o.run, bark = o.bark || 0, flat = o.earsFlat || 0;
  const ph = run ? t * 11 : 0, bob = run ? Math.abs(Math.sin(ph)) * 2.5 : Math.sin(t * 1.6) * 0.3, bk = bark ? Math.max(0, Math.sin(t * 14)) * bark : 0;
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(f * U, U); g.translate(0, -bob);
  const d = (c) => { g.fillStyle = c;
    for (const [lx, p] of [[-22, ph], [18, ph + Math.PI], [-16, ph + Math.PI], [24, ph]]) capsule(g, lx, -30, lx + (run ? Math.sin(p) * 9 : 0), -2, 4.6, 3.2);
    g.beginPath(); g.ellipse(0, -36, 30, 14, -0.05, 0, TAU); g.fill();                     // body
    g.beginPath(); g.ellipse(22, -42, 14, 16, 0, 0, TAU); g.fill();                         // chest + neck ruff
    g.save(); g.translate(34, -52 + flat * 4); g.rotate(-0.1 - bk * 0.25); g.beginPath(); g.ellipse(0, 0, 10, 9, 0, 0, TAU); g.fill(); capsule(g, 4, 2, 17, 4, 5.5, 3.6);   // head + muzzle
    if (bk > 0.05) { g.save(); g.translate(14, 6); g.rotate(0.5 * bk); capsule(g, -8, 0, 4, 1, 3, 2.2); g.restore(); }
    g.beginPath(); g.moveTo(-4, -6); g.lineTo(-7 - flat * 6, -16 + flat * 9); g.lineTo(2, -7); g.fill(); g.restore();      // ear
    g.lineWidth = 6; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -40); g.quadraticCurveTo(-38, -56 + flat * 22, -30, -60 + flat * 32); g.stroke(); // tail (curled up, tucked when afraid)
    const rr = rng(3); g.lineWidth = 1.4; for (let i = 0; i < 30; i++) { const x = -28 + rr() * 56, y = -26 + rr() * 4; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + (rr() - 0.5) * 3, y + 3); g.stroke(); } };
  g.save(); g.translate(-1, -0.8); d(rim); g.restore(); d(INK);
  circle(g, 37, -55 + flat * 4, 1.4, flat ? '#ffffff' : '#d8d0c0');
  if (o.cold) breath(g, 54, -48, t, { s: 0.25, a: 0.7, per: run ? 0.8 : 1.8 });
  g.restore();
}

// ============ CRADLE (бесік) with baby ============
export function cradle(g, x, y, s, t, o = {}) {
  const rock = Math.sin(t * (o.fast ? 5 : 2.2)) * (o.rock ?? 0.12), rim = o.rim || '#FFB060';
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rock);
  const c = (col, dx) => { g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(-90 + dx, 0); g.quadraticCurveTo(0, 26, 90 + dx, 0); g.stroke();
    g.fillRect(-70 + dx, -60, 140, 52); g.lineWidth = 5; g.beginPath(); g.moveTo(-74 + dx, -60); g.lineTo(-74 + dx, -96); g.moveTo(74 + dx, -60); g.lineTo(74 + dx, -96); g.moveTo(-74 + dx, -94); g.lineTo(74 + dx, -94); g.stroke(); };
  c(rim, -2); c(INK, 0);
  g.strokeStyle = alpha(rim, 0.6); g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-60 + i * 24, -58); g.lineTo(-60 + i * 24 + 12, -12); g.stroke(); }
  if (o.baby) { const cry = o.cry || 0; g.fillStyle = mix('#c9a07e', INK, 0.35); g.beginPath(); g.ellipse(46, -70, 20, 18, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a0606'; g.beginPath(); g.ellipse(52, -64, 6 * (0.4 + cry * Math.abs(Math.sin(t * 9))), 4 + cry * 5 * Math.abs(Math.sin(t * 9)), 0, 0, TAU); g.fill();
    g.strokeStyle = '#1a0606'; g.lineWidth = 2; g.beginPath(); g.moveTo(42, -76); g.lineTo(48, -74); g.moveTo(54, -77); g.lineTo(60, -75); g.stroke(); }
  g.restore();
}

// ============ GHOST FACE (passenger of the coat) – lit, detailed ============
export function ghostFace(g, x, y, r, t, o = {}) {
  head(g, { who: o.who || 'ghostOld', x, y, r, yaw: o.yaw ?? 0, lit: o.lit ?? 0.85, key: o.key || '#b8cbea', t, mouth: o.mouth || 0, scream: o.scream, look: o.look || [noise(t * 0.7, 3) * 0.5, 0], wind: o.wind ?? 0.4, tilt: o.tilt || 0 });
}
// demon close-up: stretched smile, red eyes, holes in cheeks with fingers, hair-like ragged fur
export function demonFace(g, x, y, r, t, o = {}) {
  head(g, { who: 'demon', x, y, r, yaw: o.yaw ?? 0, lit: o.lit ?? 0.8, key: o.key || '#9fb4e0', t, mouth: o.mouth ?? 0.75, smile: 1, eyes: 'red', tilt: o.tilt || 0, snowFace: o.snow || 0 });
  if (o.cheekHoles !== false) { hole(g, x - r * 0.45, y + r * 0.2, r * 0.12, r * 0.09, { seed: 5, t, lip: '#d8e4f0', eye: 0.9 }); hole(g, x + r * 0.5, y - r * 0.5, r * 0.08, r * 0.07, { seed: 8, t, lip: '#d8e4f0', finger: 0.6 }); }
}
