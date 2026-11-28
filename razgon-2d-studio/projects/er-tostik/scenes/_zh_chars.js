// ZHUMBAQ characters: robed silhouettes, animals, props, big profiles, monsters. Facing right by default.
import { clamp, lerp, noise, rng, alpha, mix, circle, glow, radGrad, linGrad } from '/engine/core.js';
import { INK, EYE, sil, eyeDot, redEye, blink } from './_zh_core.js';

const P = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
const limb = (g, x, y, a1, a2, l1, l2, w1, w2, col) => {
  const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1, hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2;
  g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w1; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
  g.lineWidth = w2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); return [hx, hy];
};

// ---------- people ----------
// kinds: old (Ernazar), wife, aje, boy (Tostik child), youth (Tostik grown), kid, kenzh, bro
const KIND = {
  old:   { hat: 'qalpaq', beard: 1, hunch: 0.55, hem: -12, robe: 17, head: 8 },
  wife:  { hat: 'kimeshek', beard: 0, hunch: 0.35, hem: -3, robe: 18, head: 8 },
  aje:   { hat: 'kimeshek', beard: 0, hunch: 0.7, hem: -3, robe: 17, head: 8 },
  boy:   { hat: 'taqiya', beard: 0, hunch: 0, hem: -26, robe: 13, head: 8.6, kid: 1 },
  youth: { hat: 'hood', beard: 0, hunch: 0, hem: -14, robe: 18, head: 8 },
  kid:   { hat: 'taqiya', beard: 0, hunch: 0, hem: -26, robe: 13, head: 8.6, kid: 1 },
  kenzh: { hat: 'saukele', beard: 0, hunch: 0, hem: -2, robe: 16, head: 7.5 },
  bro:   { hat: 'borik', beard: 0.5, hunch: 0.1, hem: -14, robe: 18, head: 8 },
  bald:  { hat: 'none', beard: 0, hunch: 0.2, hem: -14, robe: 17, head: 8 },
};
// o: {x, y, h, f, kind, walk (phase|null), armF:[a1,a2], armB:[a1,a2], hold, eyes, t, rim, dir, eyeCol, sit, redMouth, hunch, alpha, look}
export function person(g, o) {
  const K = { ...KIND[o.kind || 'old'], ...(o.over || {}) }; const s = (o.h || 300) / 100, f = o.f || 1, t = o.t || 0;
  const hunch = o.hunch ?? K.hunch, hx = hunch * 9, hy = hunch * 7, kid = K.kid;
  const headY = (kid ? -70 : -88) + hy, shY = (kid ? -56 : -74) + hy, hr = K.head;
  const walk = o.walk, sw = walk != null ? Math.sin(walk) : 0, bob = walk != null ? Math.abs(Math.cos(walk)) * 1.5 : 0;
  const sit = o.sit;
  const armF = o.armF || (walk != null ? [-sw * 0.5 + 0.15, -0.3] : [0.12, -0.15]), armB = o.armB || (walk != null ? [sw * 0.5 - 0.1, -0.3] : [-0.12, -0.1]);
  let hand = [0, 0];
  const draw = (g, c) => {
    g.save(); g.translate(0, -bob);
    // far arm
    limb(g, -2 + hx * 0.7, shY + 3, armB[0], armB[1], 22, 21, 7, 5.5, c);
    // legs
    if (!sit) {
      const hipY = K.hem - 18; g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = kid ? 7 : 8;
      const l1 = walk != null ? sw * 0.45 : 0.06, l2 = walk != null ? -sw * 0.45 : -0.06, L = -hipY;
      for (const a of [l2, l1]) { g.beginPath(); g.moveTo(0, hipY); const fx = Math.sin(a) * L, fy = hipY + Math.cos(a) * L; g.lineTo(fx, fy); g.stroke(); g.beginPath(); g.ellipse(fx + 4, fy - 2, 7, 3.5, 0, 0, 6.283); g.fillStyle = c; g.fill(); }
    }
    // robe
    const R = K.robe, hem = sit ? -2 : K.hem, flare = walk != null ? sw * 3 : 0;
    g.fillStyle = c; g.beginPath();
    g.moveTo(-8 + hx * 0.6, shY); g.bezierCurveTo(-12 + hx * 0.3, shY + 20, -R - 2 + flare, hem - 30, -R + flare - (sit ? 14 : 0), hem);
    g.lineTo(R + flare + (sit ? 16 : 0), hem); g.bezierCurveTo(R - 4, hem - 30, 10 + hx, shY + 24, 8 + hx, shY);
    g.quadraticCurveTo(hx, shY - 5, -8 + hx * 0.6, shY); g.fill();
    if (sit) { g.beginPath(); g.ellipse(4, -6, R + 20, 9, 0, 0, 6.283); g.fill(); }
    // neck + head
    g.fillRect(hx - 3.5, headY + hr * 0.6, 7, shY - headY - hr * 0.5);
    circle(g, hx, headY, hr, c);
    // nose bump
    g.beginPath(); g.moveTo(hx + hr * 0.8, headY - 2); g.lineTo(hx + hr + 3, headY + 2.5); g.lineTo(hx + hr * 0.8, headY + 4); g.fill();
    hat(g, K.hat, hx, headY, hr, c, t);
    if (K.beard) { g.beginPath(); g.moveTo(hx + hr * 0.85, headY + 3); g.quadraticCurveTo(hx + hr * 0.6 + 2, headY + 26 * K.beard, hx + 1 + noise(t * 0.8, 3) * 1.5, headY + 34 * K.beard); g.lineTo(hx - 3, headY + 6); g.closePath(); g.fill(); }
    // near arm
    hand = limb(g, 3 + hx, shY + 3, armF[0], armF[1], 22, 21, 7.5, 6, c);
    circle(g, hand[0], hand[1], 3.6, c);
    prop(g, o.hold, hand, c, t, o);
    g.restore();
  };
  g.save(); g.translate(o.x, o.y); g.scale(s * f, s); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) { g.save(); g.globalAlpha *= 0.5; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 1, 26, 4, 0, 0, 6.283); g.fill(); g.restore(); }
  sil(g, draw, o.rim, o.dir ? [o.dir[0] * f, o.dir[1]] : [0, -1], (o.rimW || 3.2) / s * 1.6);
  if (o.eyes !== false) {
    const ex = hx + hr * 0.45, ey = headY - 1.5 - bob;
    if (o.eyeCol === 'red') redEye(g, ex, ey, 1.6, t, 1);
    else eyeDot(g, ex, ey, kid ? 1.7 : 1.4, blink(t, 3.1 + (o.seed || 0) * 0.37, o.seed || 0), o.eyeCol || '#fff');
  }
  if (o.redMouth) { g.fillStyle = '#c0141a'; g.beginPath(); g.ellipse(hx + hr * 0.75, headY + 4.5 - bob, 2.6, 1.4, 0, 0, 6.283); g.fill(); glow(g, hx + hr * 0.75, headY + 4.5, 10, '#ff2a1a', 0.35); }
  g.restore();
  return { hand: [o.x + hand[0] * s * f, o.y + hand[1] * s] };
}
function hat(g, kind, hx, hy, hr, c, t) {
  g.fillStyle = c; g.strokeStyle = c;
  if (kind === 'qalpaq') { P(g, [[hx - hr - 3, hy - 2], [hx - hr + 1, hy - hr - 4], [hx - 3, hy - hr - 20], [hx + 4, hy - hr - 18], [hx + hr + 2, hy - hr - 2], [hx + hr + 5, hy - 4], [hx + hr + 1, hy - 5], [hx - hr, hy - 1]]); g.fill(); }
  else if (kind === 'kimeshek') { g.beginPath(); g.ellipse(hx - 1, hy + 2, hr + 3.5, hr + 5, 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(hx - 1, hy - hr - 2, hr + 2.5, hr * 0.9, 0, 0, 6.283); g.fill();
    P(g, [[hx - hr - 3, hy + 4], [hx - hr - 6, hy + 22], [hx + 2, hy + 18], [hx + hr - 2, hy + 8]]); g.fill(); }
  else if (kind === 'taqiya') { g.beginPath(); g.ellipse(hx, hy - hr * 0.55, hr * 0.95, hr * 0.6, 0, Math.PI, 0); g.fill(); g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = -0.5 + i * 0.2, sw = noise(t * 2 + i, 7) * 0.15; g.beginPath(); g.moveTo(hx, hy - hr * 1.1); g.quadraticCurveTo(hx + Math.sin(a + sw) * 6, hy - hr * 1.1 - 8, hx + Math.sin(a + sw) * 9, hy - hr * 1.1 - 13); g.stroke(); } }
  else if (kind === 'saukele') { P(g, [[hx - hr, hy - 3], [hx - 4, hy - hr - 34], [hx + 1, hy - hr - 34], [hx + hr, hy - 3]]); g.fill(); g.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3 + noise(t * 2 + i, 5) * 0.15; g.beginPath(); g.moveTo(hx - 1.5, hy - hr - 33); g.lineTo(hx - 1.5 + Math.sin(a) * 10, hy - hr - 33 - Math.cos(a) * 10); g.stroke(); }
    g.lineWidth = 3; g.beginPath(); g.moveTo(hx - hr + 1, hy + 2); g.quadraticCurveTo(hx - hr - 6 + noise(t, 2) * 2, hy + 30, hx - hr - 3, hy + 60); g.stroke(); }
  else if (kind === 'hood') { P(g, [[hx - hr - 2, hy + 8], [hx - hr - 4, hy - 4], [hx - 6, hy - hr - 9], [hx + hr + 1, hy - 3], [hx + hr + 3, hy + 3], [hx + hr - 2, hy + 4], [hx - 2, hy + 12]]); g.fill(); }
  else if (kind === 'borik') { g.beginPath(); g.ellipse(hx - 1, hy - hr * 0.7, hr * 1.3, hr * 0.85, 0, 0, 6.283); g.fill(); }
}
export function prop(g, kind, [x, y], c, t, o = {}) {
  if (!kind) return; g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
  if (kind === 'staff') { g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 2, y + 52 + (o.staffLen || 0)); g.stroke(); }
  else if (kind === 'knife') { g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 7); g.stroke(); P(g, [[x + 3, y + 6], [x + 7, y + 24], [x + 6, y + 6]]); g.fill(); }
  else if (kind === 'lantern') { g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); g.fillRect(x - 5, y + 8, 10, 13);
    if (c === INK) { glow(g, x, y + 15, 70, '#F39A3E', 0.55); glow(g, x, y + 15, 14, '#FFE1A0', 0.9); circle(g, x, y + 15, 3, '#FFE1A0'); } }
  else if (kind === 'bucket') { g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60); g.stroke(); P(g, [[x - 7, y + 60], [x + 7, y + 60], [x + 5, y + 72], [x - 5, y + 72]]); g.fill(); }
  else if (kind === 'wool') { /* tuft in palm */ }
}

// ---------- animals ----------
export function horse(g, o) {   // o: {x,y,h,f,gait:'stand'|'walk'|'gallop'|'panic',ph,tail:'long'|null,rider,rim,dir,t,eye,riderKind}
  const s = (o.h || 200) / 100, f = o.f || 1, t = o.t || 0, ph = o.ph ?? t * 7, gait = o.gait || 'stand';
  const rear = gait === 'panic' ? 0.18 + 0.08 * Math.sin(t * 3) : 0;
  const nod = gait === 'gallop' ? Math.sin(ph) * 0.08 : gait === 'panic' ? 0.35 : noise(t * 0.5, 2) * 0.05 + (o.nod || 0), NA = 0.75 - nod;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const hp = rot(9 + rot(6, -4, 0.3)[0], -36 + rot(6, -4, 0.3)[1], NA), EX = 32 + hp[0], EY = -58 + hp[1];
  const draw = (g, c) => {
    g.save(); g.rotate(-rear); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    const legs = [[-32, 0], [-24, 1.3], [28, 2.6], [36, 3.9]];
    for (const [lx, off] of legs) {
      let a1 = 0, a2 = 0;
      if (gait === 'gallop') { a1 = Math.sin(ph + off) * 0.6; a2 = Math.max(0, Math.sin(ph + off + 1)) * 0.9 * (lx > 0 ? -1 : 1); }
      else if (gait === 'walk') { a1 = Math.sin(ph * 0.5 + off * 1.5) * 0.25; a2 = Math.max(0, Math.sin(ph * 0.5 + off * 1.5 + 1)) * 0.4 * (lx > 0 ? -1 : 1); }
      else if (gait === 'panic') { a1 = lx > 0 ? -0.6 + Math.sin(t * 6 + off) * 0.3 : 0.1; a2 = lx > 0 ? 1.2 : 0; }
      limb(g, lx, -42, a1, a2, 20, 22, 6.5, 4.2, c);
    }
    g.beginPath(); g.ellipse(0, -50, 42, 15, 0.02, 0, 6.283); g.fill();
    // neck + head
    g.save(); g.translate(32, -58); g.rotate(NA);
    g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(-4, -18, 4, -36); g.lineTo(14, -34); g.quadraticCurveTo(12, -10, 12, 12); g.fill();
    g.save(); g.translate(9, -36); g.rotate(0.3); g.beginPath(); g.ellipse(10, 0, 15, 6.5, 0.1, 0, 6.283); g.fill();
    P(g, [[-4, -4], [-9, -10], [-1, -6]]); g.fill(); g.restore(); // ear
    // mane
    g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-5 + i * 1.2, 4 - i * 7); g.lineTo(-12 + i * 1.2 - (gait === 'gallop' ? 8 : 3) + noise(t * 3 + i, 4) * 3, 4 - i * 7 + 3); g.stroke(); }
    g.restore();
    // tail
    const tl = o.tail === 'long' ? 2.2 : 1; g.lineWidth = o.tail === 'long' ? 3 : 4;
    for (let k = 0; k < (o.tail === 'long' ? 7 : 4); k++) { g.beginPath(); g.moveTo(-40, -58); let px = -40, py = -58;
      for (let i = 1; i <= 10; i++) { const sw = (noise(t * (gait === 'gallop' ? 2.4 : 0.8) + i * 0.35 + k * 0.9, 9) * 10 + Math.sin(i * 0.9 + t * 3 + k) * 3) * i / 10; px -= (gait === 'gallop' ? 5.5 : 1.6) * tl * (1 - i * 0.03); py += (gait === 'gallop' ? 1.6 + Math.sin(i * 0.8 + t * 6) * 2.5 : 4.6) * tl * (o.tail === 'long' ? 0.75 : 0.8); g.lineTo(px + sw * 0.4, py + sw + k * 1.4); }
      g.stroke(); }
    g.restore();
  };
  g.save(); g.translate(o.x, o.y + (gait === 'gallop' ? -Math.abs(Math.sin(ph)) * 4 : 0)); g.scale(s * f, s);
  if (o.shadow !== false) { g.save(); g.globalAlpha *= 0.45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 2, 55, 5, 0, 0, 6.283); g.fill(); g.restore(); }
  sil(g, draw, o.rim, o.dir ? [o.dir[0] * f, o.dir[1]] : [0, -1], 3.2 / s * 1.6);
  if (o.eye !== false) { g.save(); g.rotate(-rear);
    if (o.eyeRed) redEye(g, EX, EY, 1.4, t); else if (gait === 'panic') { circle(g, EX, EY, 2.6, '#fff'); circle(g, EX + 0.6, EY, 1, INK); } else eyeDot(g, EX, EY, 1.3, false, o.eyeCol || '#fff'); g.restore(); }
  g.restore();
  if (o.rider) { const rp = o.rider; person(g, { kind: rp.kind || 'youth', x: o.x + 4 * s * f, y: o.y - 46 * s + (gait === 'gallop' ? -Math.abs(Math.sin(ph)) * 4 * s : 0), h: (rp.h || 100) * s * 0.78, f, sit: true, t, rim: o.rim, dir: o.dir, armF: rp.armF || [1.2, -0.4], armB: [1.0, -0.4], hunch: rp.hunch ?? 0.3, eyes: rp.eyes, eyeCol: rp.eyeCol, shadow: false, seed: rp.seed, over: rp.over, alpha: rp.alpha }); }
}
export function dog(g, o) {   // {x,y,h,f,pose:'lie'|'stand'|'flat',head:0..1 (up), t, rim}
  const s = (o.h || 60) / 30, f = o.f || 1, t = o.t || 0, pose = o.pose || 'lie';
  const draw = (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    if (pose === 'stand') { g.lineWidth = 3.5; for (const lx of [-14, -10, 12, 16]) { g.beginPath(); g.moveTo(lx, -14); g.lineTo(lx + (lx > 0 ? 1 : -1), 0); g.stroke(); }
      g.beginPath(); g.ellipse(0, -18, 20, 7, 0, 0, 6.283); g.fill(); g.save(); g.translate(18, -22); g.rotate(-0.5 + (o.head ?? 0) * 0.3); g.beginPath(); g.ellipse(6, -4, 9, 5, 0.3, 0, 6.283); g.fill(); P(g, [[3, -8], [5, -16], [8, -8]]); g.fill(); g.restore();
      g.lineWidth = 3; g.beginPath(); g.moveTo(-19, -19); g.quadraticCurveTo(-28, -22, -30, -12 + noise(t, 3) * 3); g.stroke(); }
    else { const flat = pose === 'flat' ? 0.6 : 1; g.beginPath(); g.ellipse(0, -6 * flat, 22, 7 * flat, 0, 0, 6.283); g.fill();
      g.save(); g.translate(17, -9 * flat); g.rotate(pose === 'flat' ? 0.15 : -0.4 * (o.head ?? 1)); g.beginPath(); g.ellipse(7, -2, 9, 5, 0.2, 0, 6.283); g.fill(); P(g, [[3, -6], [5, -13], [8, -6]]); g.fill(); g.restore();
      g.lineWidth = 3; g.beginPath(); g.moveTo(-20, -5); g.quadraticCurveTo(-30, -4, -32, 0); g.stroke(); }
  };
  g.save(); g.translate(o.x, o.y); g.scale(s * f, s); sil(g, draw, o.rim, o.dir ? [o.dir[0] * f, o.dir[1]] : [0, -1], 2.2 / s * 1.6);
  if (o.eyes) { const ey = pose === 'stand' ? -27 : -13; circle(g, pose === 'stand' ? 27 : 26, ey, 1.1, o.eyes); }
  g.restore();
}
export function sheep(g, x, y, h, f = 1, c = INK, rim, t = 0) {
  const s = h / 30; g.save(); g.translate(x, y); g.scale(s * f, s);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 2.5; for (const lx of [-9, -5, 7, 11]) { g.beginPath(); g.moveTo(lx, -8); g.lineTo(lx, 0); g.stroke(); }
    for (let i = 0; i < 7; i++) circle(g, -12 + i * 4, -14 + Math.sin(i * 2) * 3, 7, c); g.beginPath(); g.ellipse(17, -18, 6, 4, -0.3, 0, 6.283); g.fill(); }, rim, [0, -1], 2);
  g.restore();
}
export function deadMare(g, x, y, h, rim, t = 0, eye = true) {
  const s = h / 40; g.save(); g.translate(x, y); g.scale(s, s);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, -14, 46, 15, 0, 0, 6.283); g.fill();
    g.lineWidth = 6; for (const [lx, a, b] of [[-30, -1.9, 0.5], [-22, -1.6, 0.3], [26, 1.75, -0.4], [34, 1.45, -0.6]]) { const kx = lx + Math.sin(a) * 22, ky = -16 - Math.cos(a) * 22; g.beginPath(); g.moveTo(lx, -12); g.lineTo(kx, ky); g.lineTo(kx + Math.sin(a + b) * 20, ky - Math.cos(a + b) * 20); g.stroke(); }
    g.beginPath(); g.moveTo(40, -16); g.quadraticCurveTo(58, -8, 70, -4); g.lineTo(84, -2); g.lineTo(84, 6); g.lineTo(60, 4); g.quadraticCurveTo(50, 0, 38, -2); g.fill();
    g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-44, -12); g.quadraticCurveTo(-56, -6 + i, -64, 0 + i * 1.5); g.stroke(); } }, rim, [0, -1], 2.5);
  if (eye) { circle(g, 74, -2, 2.2, '#e8eef8'); circle(g, 74.5, -2, 1, '#111'); }
  g.restore();
}
// cradle (бесік) side view; rock = angle
export function cradle(g, x, y, h, rock = 0, rim, dir = [0, -1], baby = false, t = 0) {
  const s = h / 60; g.save(); g.translate(x, y); g.scale(s, s);
  sil(g, (g, c) => { g.save(); g.rotate(rock); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    g.lineWidth = 5; g.beginPath(); g.moveTo(-48, -6); g.quadraticCurveTo(0, 8, 48, -6); g.stroke();
    g.fillRect(-36, -36, 72, 26); g.lineWidth = 4; g.beginPath(); g.moveTo(-34, -32); g.lineTo(-30, -66); g.lineTo(30, -66); g.lineTo(34, -32); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(-28, -40); g.lineTo(-26, -10); g.moveTo(28, -40); g.lineTo(26, -10); g.stroke();
    if (baby) { g.beginPath(); g.ellipse(-4, -40, 22, 8, 0, 0, 6.283); g.fill(); circle(g, 20, -42, 8, c); }
    g.restore(); }, rim, dir, 2.2);
  g.restore();
}
export function yurt(g, x, y, w, o = {}) {   // exterior silhouette; o: {lit, smoke, t, rim, door}
  const h = w * 0.62; g.save(); g.translate(x, y);
  sil(g, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h * 0.45); g.quadraticCurveTo(-w * 0.42, -h * 0.92, -w * 0.08, -h); g.lineTo(w * 0.08, -h);
    g.quadraticCurveTo(w * 0.42, -h * 0.92, w / 2, -h * 0.45); g.lineTo(w / 2, 0); g.fill(); g.fillRect(-w * 0.1, -h - w * 0.03, w * 0.2, w * 0.035); }, o.rim, o.dir || [0, -1], 2.5);
  if (o.lit) { const dx = (o.door ?? 0) * w, dw = w * 0.13, dh = h * 0.42; g.fillStyle = linGrad(g, 0, -dh, 0, 0, ['#FFE1A0', '#F39A3E']); g.fillRect(dx - dw / 2, -dh, dw, dh); glow(g, dx, -dh * 0.5, w * 0.6, '#F39A3E', 0.35 * (o.litK ?? 1));
    if (o.doorSwing) { g.fillStyle = INK; g.fillRect(dx - dw / 2, -dh, dw * (0.55 + 0.25 * Math.sin(o.doorSwing)), dh); } }
  g.restore();
}
export function well(g, x, y, w, rim, dir = [0, -1]) {
  g.save(); g.translate(x, y);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.beginPath(); g.ellipse(0, -w * 0.18, w / 2, w * 0.1, 0, 0, 6.283); g.fill(); g.fillRect(-w / 2, -w * 0.18, w, w * 0.18);
    g.lineWidth = w * 0.04; g.beginPath(); g.moveTo(-w * 0.42, -w * 0.2); g.lineTo(-w * 0.38, -w * 0.75); g.moveTo(w * 0.42, -w * 0.2); g.lineTo(w * 0.38, -w * 0.75); g.moveTo(-w * 0.46, -w * 0.72); g.lineTo(w * 0.46, -w * 0.72); g.stroke();
    g.lineWidth = w * 0.008; g.beginPath(); g.moveTo(0, -w * 0.72); g.lineTo(0, -w * 0.3); g.stroke(); }, rim, dir, 2.5);
  // stones
  g.strokeStyle = alpha(rim || '#888', 0.35); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const xx = -w / 2 + (i + 0.5) * w / 7; g.beginPath(); g.moveTo(xx, -w * 0.17); g.lineTo(xx, -w * 0.02); g.stroke(); }
  g.restore();
}

// ---------- big profile close-ups ----------
// kind: old|wife|aje|boy|youth|kenzh|bro ; o: {talk 0..1, t, rim, dir, eye:'white'|'red'|'blank', blink, redMouth, tear, f}
export function profile(g, cx, cy, size, o = {}) {
  const k = o.kind || 'old', s = size / 100, f = o.f || 1, t = o.t || 0, open = clamp(o.talk || 0);
  const jaw = open * 0.16, cosj = Math.cos(jaw), sinj = Math.sin(jaw), piv = [-6, 18];
  const J = ([x, y]) => [piv[0] + (x - piv[0]) * cosj - (y - piv[1]) * sinj, piv[1] + (x - piv[0]) * sinj + (y - piv[1]) * cosj];
  const kid = k === 'boy', old = k === 'old' || k === 'aje' || k === 'wife';
  const nose = kid ? 50 : old ? 60 : 56, chinX = kid ? 34 : 40;
  const draw = (g, c) => {
    g.fillStyle = c; g.beginPath();
    const pts = [[-46, -58], [-10, -78], [24, -66], [36, -40], [39, -18], [44, -10], [nose, 10], [nose - 3, 15], [44, 18], [46, 24], [lerp(42, 30, open), 29]];
    const low = [[46, 34], [44, 40], [chinX, 52], [30, 62], [18, 68], [20, 150], [-60, 150], [-52, 60], [-56, 20]].map((p, i) => (i < 5 ? J(p) : p));
    g.moveTo(...pts[0]); for (const p of [...pts.slice(1), ...low]) g.lineTo(...p);
    g.closePath(); g.fill();
    // headwear
    if (k === 'old') { P(g, [[-58, -40], [-30, -86], [-6, -132], [8, -128], [30, -74], [42, -52], [30, -48], [-50, -30]]); g.fill(); }
    if (k === 'wife' || k === 'aje') { g.beginPath(); g.ellipse(-22, -40, 52, 58, -0.15, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(-14, -96, 44, 30, -0.1, 0, 6.283); g.fill();
      g.beginPath(); g.moveTo(-60, 20); g.quadraticCurveTo(-20, 110, 30, 92); g.lineTo(14, 66); g.quadraticCurveTo(0, 30, -30, 0); g.fill(); }
    if (k === 'boy') { g.beginPath(); g.ellipse(-8, -66, 40, 22, -0.15, Math.PI, 0); g.fill(); g.lineWidth = 3; g.strokeStyle = c;
      for (let i = 0; i < 7; i++) { const a = -0.7 + i * 0.22 + noise(t * 2 + i, 2) * 0.1; g.beginPath(); g.moveTo(-10, -86); g.quadraticCurveTo(-10 + Math.sin(a) * 18, -104, -10 + Math.sin(a) * 30, -86 - Math.cos(a) * 36); g.stroke(); } }
    if (k === 'youth') { P(g, [[-70, 60], [-66, -40], [-34, -90], [10, -96], [34, -62], [40, -40], [30, -46], [-20, -60], [-40, 0], [-30, 100]]); g.fill(); }
    if (k === 'kenzh') { P(g, [[-40, -60], [-24, -190], [-14, -192], [26, -62]]); g.fill(); g.lineWidth = 10; g.strokeStyle = c; g.beginPath(); g.moveTo(-50, -20); g.quadraticCurveTo(-66, 60, -58, 150); g.stroke(); }
    if (k === 'bro') { g.beginPath(); g.ellipse(-10, -70, 56, 32, -0.1, 0, 6.283); g.fill(); }
    if (k === 'old') { g.beginPath(); const bp = [J([44, 34]), J([30, 120]), J([10, 150]), J([0, 70])]; g.moveTo(...bp[0]); g.quadraticCurveTo(...J([46, 80]), ...bp[1]); g.lineTo(...bp[2]); g.lineTo(...bp[3]); g.fill();
      g.lineWidth = 2; g.strokeStyle = c; for (let i = 0; i < 9; i++) { const a = J([10 + i * 3, 140 + (i % 3) * 6]); g.beginPath(); g.moveTo(...J([16 + i * 2.5, 100])); g.lineTo(a[0] + noise(t + i, 3) * 3, a[1] + 14); g.stroke(); } }
  };
  g.save(); g.translate(cx, cy); g.scale(s * f, s);
  sil(g, draw, o.rim, o.dir ? [o.dir[0] * f, o.dir[1]] : [1, -0.3], (o.rimW || 3.5) / s);
  // wrinkles / stitches in rim colour
  if ((k === 'old' || k === 'aje' || k === 'wife') && o.rim) { g.strokeStyle = alpha(o.rim, 0.35); g.lineWidth = 1.2 / s; for (const [x, y, w] of [[18, -38, 10], [16, -30, 12], [30, 2, 8]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 2, x + w, y); g.stroke(); } }
  if (k === 'bro' && o.rim) { g.strokeStyle = alpha('#e8eef8', 0.55); g.lineWidth = 1.5 / s; g.beginPath(); g.moveTo(-10, -48); g.lineTo(34, -44); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-6 + i * 7, -52); g.lineTo(-4 + i * 7, -40); g.stroke(); }
    g.fillStyle = alpha('#e8eef8', 0.5); for (let i = 0; i < 10; i++) g.fillRect(14 + i * 2.6, -20 + Math.sin(i * 3) * 2, 1.4, 4); }
  const ex = 24, ey = -18, br = o.blink ?? blink(t, 3.4, cx * 0.01);
  if (o.eye === 'red') redEye(g, ex, ey, 4.5, t);
  else if (o.eye === 'blank') { circle(g, ex, ey, 6.5, '#d8dde6'); glow(g, ex, ey, 20, '#cfe0ff', 0.25); }
  else if (o.eye === 'slit') { glow(g, ex, ey, 30, '#F39A3E', 0.5); g.fillStyle = '#FFB060'; g.beginPath(); g.ellipse(ex, ey, 6, 5, 0, 0, 6.283); g.fill(); g.fillStyle = INK; g.fillRect(ex - 1, ey - 5, 2, 10); }
  else eyeDot(g, ex, ey, kid ? 4.5 : 3.6, br);
  if (o.redMouth) { g.fillStyle = '#b3121a'; const m = J([44, 31]); g.beginPath(); g.ellipse(m[0] - 2, m[1] - 1, 7, 3 + open * 4, 0.1, 0, 6.283); g.fill(); glow(g, m[0], m[1], 30, '#ff2a1a', 0.3);
    if (o.hair) { g.strokeStyle = '#e8e0d0'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(m[0] - 8, m[1] - 1); g.quadraticCurveTo(m[0] + 6, m[1] + 4, m[0] + 22, m[1] + 18); g.stroke(); } }
  if (o.tear) { g.fillStyle = alpha('#cfe0ff', 0.8); const ty = ((t * 18) % 40); g.beginPath(); g.ellipse(ex + 4, ey + 8 + ty, 1.6, 2.6, 0, 0, 6.283); g.fill(); }
  if (o.wool) { g.strokeStyle = 'rgba(236,228,214,.9)'; g.lineWidth = 0.7; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(44, 29); g.bezierCurveTo(48 + i * 0.6, 26 + noise(t + i, 2) * 3, 52 + i * 0.9, 30 + (i % 5), 56 + i * 1.1 + noise(t * 0.5 + i, 4) * 2, 34 + (i % 4) * 3); g.stroke(); } }
  g.restore();
}

// ---------- extreme close-up eye ----------
export function bigEye(g, cx, cy, w, o = {}) {   // o: {open 0..1, iris, slit, reflect, t, red}
  const open = o.open ?? 1, h = w * 0.36 * open, t = o.t || 0;
  g.save(); g.translate(cx, cy);
  g.fillStyle = INK; g.fillRect(-E2, -E2, E2 * 2, E2 * 2);
  g.save(); g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -h * 2, w / 2, 0); g.quadraticCurveTo(0, h * 2, -w / 2, 0); g.clip();
  g.fillStyle = radGrad(g, 0, 0, w * 0.1, w * 0.55, o.red ? ['#5a0a08', '#1a0202'] : ['#8a7a64', '#3a2e24', '#120a06']); g.fillRect(-w / 2, -h * 2, w, h * 4);
  const ir = w * 0.2, lx = noise(t * 0.7, 3) * w * 0.02;
  g.fillStyle = radGrad(g, lx, 0, 0, ir, o.red ? ['#ffb080', '#FF3D2A', '#5a0a06'] : [o.iris || '#7a4a1a', '#3a1c08', '#120604']); g.beginPath(); g.arc(lx, 0, ir, 0, 6.283); g.fill();
  g.fillStyle = '#000'; if (o.slit) { g.beginPath(); g.ellipse(lx, 0, ir * 0.16, ir * 0.85, 0, 0, 6.283); g.fill(); } else { g.beginPath(); g.arc(lx, 0, ir * 0.42 * (o.pupil || 1), 0, 6.283); g.fill(); }
  if (o.reflect) { glow(g, lx + ir * 0.35, -ir * 0.3, ir * 0.7, o.reflect, 0.9); g.fillStyle = o.reflect; g.beginPath(); g.ellipse(lx + ir * 0.35, -ir * 0.3, ir * 0.18, ir * 0.26, 0, 0, 6.283); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-w / 2, -h * 2, w, h * 0.9);
  g.restore();
  g.strokeStyle = o.rim || '#B8361A'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -h * 2, w / 2, 0); g.stroke();
  g.strokeStyle = INK; g.lineWidth = w * 0.01; for (let i = 0; i < 14; i++) { const u = -0.45 + i * 0.065; const x = u * w, y = -h * 2 * (1 - (u * 2) ** 2) * 0.98; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 1.08, y - w * 0.05); g.stroke(); }
  g.restore();
}
const E2 = 4000;

// ---------- monsters ----------
// Zhalmauyz kempir, full figure (hunched hag, hair, skull staff, claw hand, tongue). o: {x,y,h,f,t,rim,dir,reach 0..1}
export function zhalmauyz(g, o) {
  const s = (o.h || 500) / 100, f = o.f || 1, t = o.t || 0, reach = o.reach ?? 0.3;
  const draw = (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    // body: huge hunched rag cone
    g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-34, -40, -26, -78, 0, -92); g.bezierCurveTo(18, -96, 30, -84, 28, -70); g.bezierCurveTo(30, -40, 30, -20, 34, 0); g.closePath(); g.fill();
    // rags at hem
    for (let i = 0; i < 9; i++) { const x = -30 + i * 8, l = 6 + (i % 3) * 5 + noise(t + i, 4) * 3; P(g, [[x, -2], [x + 4 + noise(t * 2 + i, 5) * 3, l], [x + 8, -2]]); g.fill(); }
    // head, low and forward
    g.beginPath(); g.ellipse(26, -86, 9, 11, 0.5, 0, 6.283); g.fill();
    P(g, [[30, -82], [44, -78], [34, -74]]); g.fill(); // long nose
    // hair strands
    g.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const x0 = 12 + i * 1.3, y0 = -94 + i * 0.6; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - 6 + noise(t * 0.7 + i, 2) * 6, y0 + 20, x0 - 14 + noise(t * 0.6 + i, 6) * 10, y0 + 40, x0 - 18 + noise(t * 0.5 + i, 8) * 14, y0 + 62 + (i % 4) * 6); g.stroke(); }
    // staff with skull
    g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, -70); g.lineTo(-24, 2); g.stroke(); g.beginPath(); g.moveTo(-18, -70); g.lineTo(-16, -104); g.stroke();
    g.beginPath(); g.ellipse(-16, -112, 7, 8, 0, 0, 6.283); g.fill(); g.fillRect(-20, -106, 8, 6);
    limb(g, -6, -74, -0.9, -0.9, 18, 16, 6, 4, c);
    // reaching skeletal arm
    const a1 = lerp(0.6, 1.5, reach), a2 = lerp(-0.6, -0.1, reach);
    const [hx, hy] = limb(g, 16, -74, a1, a2, 26, 28, 5, 3.2, c);
    g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const a = a1 + a2 - 0.6 + i * 0.35 + Math.sin(t * 3 + i) * 0.05; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.sin(a) * 9, hy + Math.cos(a) * 9); g.lineTo(hx + Math.sin(a + 0.4) * 18, hy + Math.cos(a + 0.4) * 18); g.stroke(); }
  };
  g.save(); g.translate(o.x, o.y); g.scale(s * f, s);
  sil(g, draw, o.rim, o.dir ? [o.dir[0] * f, o.dir[1]] : [0, -1], 3 / s * 1.6);
  redEye(g, 30, -89, 1.2, t, 1); redEye(g, 25, -90, 1.0, t, 0.8);
  redEye(g, -18.5, -113, 0.9, t, 0.9); redEye(g, -14, -113, 0.9, t, 0.9);
  // tongue
  g.strokeStyle = '#7a0e12'; g.lineWidth = 2; g.beginPath(); g.moveTo(31, -79); g.quadraticCurveTo(36 + noise(t, 3) * 2, -66, 33 + noise(t * 1.3, 4) * 3, -56); g.stroke();
  g.restore();
}
// frontal grotesque face for jumpscares / close-ups. kind: 'zhal' | 'giant' | 'tostik'. o: {open 0..1, t, rim, tongue}
export function monsterFace(g, cx, cy, size, o = {}) {
  const s = size / 100, t = o.t || 0, open = clamp(o.open ?? 0.6), kind = o.kind || 'zhal', rim = o.rim || '#B8CBEA';
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const draw = (g, c) => { g.fillStyle = c; g.strokeStyle = c;
    if (kind === 'zhal') {   // hood + hair + gaunt long skull
      g.beginPath(); g.moveTo(-90, 160); g.bezierCurveTo(-110, 20, -80, -110, 0, -118); g.bezierCurveTo(80, -110, 110, 20, 90, 160); g.fill();
      g.lineWidth = 3; for (let i = 0; i < 22; i++) { const x0 = -70 + i * 6.6; g.beginPath(); g.moveTo(x0, -80); g.bezierCurveTo(x0 + noise(t * 0.6 + i, 1) * 20, 0, x0 + noise(t * 0.5 + i, 2) * 30, 80, x0 * 1.3 + noise(t * 0.4 + i, 3) * 30, 170); g.stroke(); }
      g.beginPath(); g.moveTo(-40, -70); g.bezierCurveTo(-50, -20, -38, 30, -22, 60 + open * 30); g.lineTo(22, 60 + open * 30); g.bezierCurveTo(38, 30, 50, -20, 40, -70); g.fill();
    } else if (kind === 'giant') {
      g.beginPath(); g.moveTo(-70, 160); g.bezierCurveTo(-80, 40, -70, -90, 0, -96); g.bezierCurveTo(70, -90, 80, 40, 70, 160); g.fill();
      for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 86, -20, 34, 52, sx * 0.25, 0, 6.283); g.fill(); P(g, [[sx * 30, -88], [sx * 64, -150], [sx * 52, -84]]); g.fill(); }
    } else { g.beginPath(); g.ellipse(0, -10, 62, 80, 0, 0, 6.283); g.fill(); g.fillRect(-30, 50, 60, 110); }
  };
  sil(g, draw, rim, [0, -1], 3.5 / s);
  if (kind === 'giant') { g.strokeStyle = alpha(rim, 0.7); g.lineWidth = 2.5; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 86, -20, 26, 42, sx * 0.25, 0, 6.283); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; circle(g, sx * 86 + Math.cos(a) * 20, -20 + Math.sin(a) * 34, 2.2, alpha(rim, 0.8)); } } }
  // stitched brow
  g.strokeStyle = alpha(rim, 0.6); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-34, -46); g.quadraticCurveTo(0, -56, 34, -46); g.stroke(); for (let i = 0; i < 9; i++) { const x = -30 + i * 7.5; g.beginPath(); g.moveTo(x, -55); g.lineTo(x + 1, -42); g.stroke(); }
  // eye sockets
  for (const sx of [-1, 1]) { g.fillStyle = '#000'; g.beginPath(); g.ellipse(sx * 18, -22, 13, 10, sx * 0.2, 0, 6.283); g.fill(); if (kind === 'tostik') { circle(g, sx * 18, -22, 4.5, '#fff'); glow(g, sx * 18, -22, 26, '#ffffff', 0.25); } else redEye(g, sx * 18, -22, 5, t, 1); }
  // gaping mouth
  const mh = 10 + open * 46, my = 26;
  g.fillStyle = '#120202'; g.beginPath(); g.ellipse(0, my + mh * 0.4, 26 + open * 6, mh * 0.6, 0, 0, 6.283); g.fill();
  glow(g, 0, my + mh * 0.5, 40, '#5a0a06', 0.5);
  g.fillStyle = '#d8ccb0'; for (let i = 0; i < 9; i++) { const x = -24 + i * 6; P(g, [[x - 3, my + mh * 0.4 - mh * 0.55], [x + 3, my + mh * 0.4 - mh * 0.55], [x, my + mh * 0.4 - mh * 0.55 + 7 + (i % 2) * 7]]); g.fill();
    P(g, [[x - 3, my + mh * 0.4 + mh * 0.55], [x + 3, my + mh * 0.4 + mh * 0.55], [x + 0.5, my + mh * 0.4 + mh * 0.55 - 6 - (i % 3) * 4]]); g.fill(); }
  if (o.tongue !== false && kind === 'zhal') { g.strokeStyle = '#8a1016'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, my + mh * 0.4); g.bezierCurveTo(6 + noise(t, 1) * 6, my + 60, -10 + noise(t * 1.2, 2) * 10, my + 100, 4 + noise(t * 0.8, 3) * 12, my + 140 + open * 20); g.stroke(); g.strokeStyle = '#c0242a'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
// long skeletal claw hand (insert / well POV). o: {t, rim, grip 0..1, ang}
export function clawHand(g, x, y, size, o = {}) {
  const s = size / 100, t = o.t || 0, grip = clamp(o.grip || 0);
  g.save(); g.translate(x, y); g.rotate(o.ang || 0); g.scale(s, s);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14, 400); g.lineTo(-12, 40); g.quadraticCurveTo(0, 20, 14, 40); g.lineTo(12, 400); g.fill();
    g.beginPath(); g.ellipse(0, 22, 22, 26, 0, 0, 6.283); g.fill();
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.42 + (i === 0 ? -0.3 : 0), cg = grip * 1.4, j1 = [Math.sin(a) * 22, 22 - Math.cos(a) * 24];
      const L = i === 0 ? 30 : 44, j2 = [j1[0] + Math.sin(a) * L, j1[1] - Math.cos(a) * L], a2 = a + cg * (i === 0 ? -1 : 1) * 0.6, j3 = [j2[0] + Math.sin(a2) * L * 0.8, j2[1] - Math.cos(a2) * L * 0.8];
      g.lineWidth = 7; g.beginPath(); g.moveTo(...j1); g.lineTo(...j2); g.lineTo(...j3); g.stroke(); circle(g, j2[0], j2[1], 5, c);
      const a3 = a2 + cg * 0.8; P(g, [[j3[0] - 3, j3[1]], [j3[0] + Math.sin(a3) * 26, j3[1] - Math.cos(a3) * 26], [j3[0] + 3, j3[1]]]); g.fill(); }
  }, o.rim || '#B8CBEA', o.dir || [0.5, -1], 4 / s);
  g.restore();
}
export function shoiyn(g, o) {   // seated giant on stone throne. o:{x,y,h,t,rim,lean 0..1}
  const s = (o.h || 700) / 100, t = o.t || 0, lean = o.lean || 0;
  g.save(); g.translate(o.x, o.y); g.scale(s, s);
  sil(g, (g, c) => { g.fillStyle = c; g.strokeStyle = c;
    P(g, [[-60, 0], [-56, -60], [-40, -66], [-46, -110], [-20, -118], [20, -118], [46, -110], [40, -66], [56, -60], [60, 0]]); g.fill();  // throne
    g.save(); g.translate(0, -50); g.rotate(lean * 0.25);
    g.beginPath(); g.moveTo(-34, 40); g.bezierCurveTo(-40, -10, -30, -40, 0, -44); g.bezierCurveTo(30, -40, 40, -10, 34, 40); g.fill();
    g.beginPath(); g.ellipse(2 + lean * 8, -54, 13, 15, 0, 0, 6.283); g.fill();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(2 + sx * 17, -56, 7, 12, sx * 0.3, 0, 6.283); g.fill(); P(g, [[sx * 6, -66], [sx * 14, -88], [sx * 10, -64]]); g.fill(); }
    g.lineCap = 'round'; for (const sx of [-1, 1]) limb(g, sx * 26, -30, sx * -0.4 + (sx > 0 ? -lean * 0.8 : 0), sx * -0.6, 26, 24, 11, 9, c);
    g.restore(); }, o.rim, [0, -1], 3 / s * 1.4);
  g.save(); g.translate(0, -50); g.rotate(lean * 0.25); g.strokeStyle = alpha(o.rim || '#E0482A', 0.8); g.lineWidth = 0.8;
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(2 + sx * 17, -56, 5, 9, sx * 0.3, 0, 6.283); g.stroke(); }
  redEye(g, -2 + lean * 8, -57, 1.4, t); redEye(g, 7 + lean * 8, -57, 1.4, t); g.restore();
  g.restore();
}
export function samruk(g, x, y, span, t, rim, flap = 1) {
  const s = span / 200, w = Math.sin(t * 2.6 * flap) * 0.5;
  g.save(); g.translate(x, y); g.scale(s, s);
  sil(g, (g, c) => { g.fillStyle = c;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(sx * 40, -20 - w * 40, sx * 70, -30 - w * 70, sx * 100, -20 - w * 90);
      for (let i = 0; i < 6; i++) g.lineTo(sx * (96 - i * 12), -6 - w * (80 - i * 13) + 16 + (i % 2) * 6); g.lineTo(0, 10); g.fill(); }
    g.beginPath(); g.ellipse(0, 6, 16, 30, 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(0, -28, 9, 11, 0, 0, 6.283); g.fill(); P(g, [[-4, -24], [0, -10], [4, -24]]); g.fill();
    P(g, [[-14, 30], [0, 62], [14, 30]]); g.fill(); }, rim, [0, -1], 2.5 / s);
  circle(g, -3, -31, 1.6, '#FFE1A0'); glow(g, -3, -31, 10, '#FFB060', 0.6);
  g.restore();
}
