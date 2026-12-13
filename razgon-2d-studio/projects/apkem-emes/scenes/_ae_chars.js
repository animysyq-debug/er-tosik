// ӘПКЕМ ЕМЕС — shadow-theatre people: ink silhouettes with a rim light, a white eye dot, profile mouth that opens.
// One function draws every size: a close-up is the same body at a large scale, so a torso always fills the frame bottom.
import { clamp, lerp, noise, alpha, mix, circle, glow, linGrad } from '/engine/core.js';
import { INK, EYE, sil, redEye } from './_zh_core.js';
import { portrait, LOOK } from './_ae_face.js';
import { withLayer } from './_ak_lib.js';

export const TAU = Math.PI * 2;
// who → build. hair: girl (long + braid), scarf (oramal), kimeshek, short, boy
export const PPL = {
  aigerim: { hair: 'girl', dress: 1, kid: 0, slim: 0.9 },
  ulzhan: { hair: 'girl', dress: 1, kid: 0, slim: 0.9, eye: 'old' },
  dauren: { hair: 'boy', dress: 0, kid: 1, slim: 0.9 },
  mother: { hair: 'scarf', dress: 1, kid: 0, slim: 1 },
  father: { hair: 'short', dress: 0, coat: 1, kid: 0, slim: 1.12, tash: 1 },
  aje: { hair: 'kimeshek', dress: 1, kid: 0, slim: 1, hunch: 1 },
  daurenOld: { hair: 'short', dress: 0, coat: 1, kid: 0, slim: 1.05 },
  daughter: { hair: 'girl', dress: 1, kid: 0, slim: 0.88 },
  kulpashGirl: { hair: 'girl', dress: 1, kid: 1, slim: 0.9 },
};

function limb(g, pts, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
const arm = (sx, sy, a1, a2, L) => { const ex = sx + Math.sin(a1) * L, ey = sy + Math.cos(a1) * L; return [[sx, sy], [ex, ey], [ex + Math.sin(a1 + a2) * L * 0.95, ey + Math.cos(a1 + a2) * L * 0.95]]; };

// o: {who, x, y (feet), h (standing height px), f (+1 faces right), pose:'stand'|'walk'|'run'|'sit'|'kneel'|'lie', ph (walk phase),
//     armF:[a1,a2], armB:[a1,a2] (radians from straight down; + = forward), headF (+1 same as body, -1 looks back), tilt, nod,
//     mouth 0..1, blink, eye:'white'|'old'|'none', rim, dir:[dx,dy] light side, t, breath, wind, prop(g) in the front hand}
export function person(g, o) {
  const P = PPL[o.who] || PPL.aigerim, h = o.h || 400, u = h / 100, f = o.f ?? 1, t = o.t || 0, pose = o.pose || 'stand';
  const kid = P.kid, headR = (kid ? 7.6 : 6.6) * (LOOK[o.who] && o.face !== false ? 1.12 : 1), sl = P.slim * (kid ? 0.92 : 1) * (LOOK[o.who] && o.face !== false ? 1.28 : 1);
  const ph = o.ph ?? t * 4, walk = pose === 'walk' || pose === 'run', stride = pose === 'run' ? 0.75 : walk ? 0.42 : 0;
  const sit = pose === 'sit', kneel = pose === 'kneel', lie = pose === 'lie';
  const br = Math.sin(t * 1.9 + (o.seed || 0)) * 0.6 * (o.breath ?? 1);
  const hipY = sit ? -13 : kneel ? -26 : -48 + (walk ? Math.abs(Math.sin(ph)) * -1.3 : 0);
  const up = hipY + 48, lean = (o.lean || 0) + (P.hunch ? 0.22 : 0) + (pose === 'run' ? 0.25 : 0);
  const shY = -80 + up - br * 0.4, shX = Math.sin(lean) * 28;
  const hx = shX + Math.sin(lean) * 6 + (P.hunch ? 4 : 0), hy = -91 + up - br * 0.4 + (P.hunch ? 4 : 0) + (o.nod || 0) * 2;
  const headF = o.headF ?? 1, m = clamp(o.mouth || 0), wind = o.wind || 0;
  const aF = o.armF || (walk ? [Math.sin(ph) * 0.5 * stride * 2, -0.25] : [0.22, -0.35]), aB = o.armB || (walk ? [-Math.sin(ph) * 0.5 * stride * 2, -0.25] : [-0.05, -0.1]);
  const LK = LOOK[o.who], litMode = !!LK && o.face !== false;
  const body = (x, col, pal) => {
    const C = (part) => pal ? pal[part] : col;
    x.save(); x.translate(o.x || 0, o.y || 0); if (lie) { x.rotate(-f * Math.PI / 2 * 0.98); x.translate(0, -8 * u); } x.scale(f * u, u); if (o.tilt) x.rotate(o.tilt);
    x.fillStyle = col;
    // back arm
    limb(x, arm(shX - (pal ? 7.2 * sl : 1), shY + 2, aB[0], aB[1], 15), 3.8 * sl * 1.15, C('back'));
    x.fillStyle = C('legs');
    // legs
    if (sit) { x.beginPath(); x.ellipse(4, -6, 16, 7, 0, 0, TAU); x.fill(); }
    else if (kneel) { limb(x, [[0, hipY], [6, -6], [-10, -2]], 5.5 * sl, C('legs')); limb(x, [[0, hipY], [-4, -4], [-14, -1]], 5.5 * sl, C('legs')); }
    else { const s1 = Math.sin(ph) * stride * 14, s2 = -s1, lift = (s) => s > 0 ? 0 : Math.abs(s) * 0.25;
      limb(x, [[0, hipY], [s1 * 0.6 + 1, -24], [s1, -lift(s1)], [s1 + 4, -lift(s1)]], 6.4 * sl, C('legs'));
      limb(x, [[0, hipY], [s2 * 0.6 + 1, -24], [s2, -lift(s2)], [s2 + 4, -lift(s2)]], 6.4 * sl, C('legs')); }
    if (!sit && !kneel) { x.fillStyle = pal ? '#0d0b0b' : col; const s1 = Math.sin(ph) * stride * 14; for (const sx of [s1, -s1]) { x.beginPath(); x.ellipse(sx + 3.2, -1.4, 4.6, 2.0, 0, 0, TAU); x.fill(); } }
    // dress / coat
    x.fillStyle = C('cloth');
    const sway = Math.sin(ph) * stride * 3 + wind * 2.5 * noise(t * 2, 3);
    if (P.dress) { const hem = sit ? -3 : kneel ? -3 : -5; x.beginPath(); x.moveTo(shX - 6.5 * sl, hipY - 10); x.lineTo(shX + 6.5 * sl, hipY - 10);
      x.quadraticCurveTo(10 * sl + sway, hem - 20, 13 * sl + sway, hem); x.lineTo(-13 * sl + sway * 1.3 - wind * 3, hem); x.quadraticCurveTo(-10 * sl, hem - 20, shX - 6.5 * sl, hipY - 10); x.fill(); }
    if (P.coat) { x.beginPath(); x.moveTo(shX - 9 * sl, shY + 2); x.lineTo(shX + 9 * sl, shY + 2); x.lineTo(10.5 * sl + sway, sit ? -2 : -30 + up * 0.4); x.lineTo(-10.5 * sl + sway, sit ? -2 : -30 + up * 0.4); x.closePath(); x.fill(); }
    // torso: rounded shoulders, chest, a waist and hips (not a box), then clothing detail
    x.fillStyle = C('cloth');
    { const sw = 9.6 * sl, cw = 8.4 * sl, ww = (P.dress ? 5.6 : 6.6) * sl, hw = (P.dress ? 7.4 : 7.2) * sl, wy = hipY - 9, cy = shY + 7;
      x.beginPath(); x.moveTo(shX - 2.5, shY - 4.6);
      x.bezierCurveTo(shX - sw * 0.7, shY - 4.6, shX - sw, shY - 3, shX - sw, shY + 1.5);
      x.bezierCurveTo(shX - cw * 1.02, cy, (shX * 0.5) - ww, wy - 6, -ww, wy);
      x.bezierCurveTo(-ww - 0.6, wy + 4, -hw, hipY - 1, -hw, hipY + 2.5);
      x.lineTo(hw, hipY + 2.5);
      x.bezierCurveTo(hw, hipY - 1, ww + 0.6, wy + 4, ww, wy);
      x.bezierCurveTo((shX * 0.5) + ww, wy - 6, shX + cw * 1.02, cy, shX + sw, shY + 1.5 + br * 0.3);
      x.bezierCurveTo(shX + sw, shY - 3, shX + sw * 0.7, shY - 4.6, shX + 2.5, shY - 4.6); x.closePath(); x.fill();
      if (pal) { // folds, seam, belt, collar: detail the light can catch
        x.save(); x.clip(); x.globalAlpha = 0.35; x.strokeStyle = '#000'; x.lineWidth = 0.7;
        x.beginPath(); x.moveTo(shX + 0.4, shY - 3.6); x.lineTo(0.4, hipY); x.stroke();
        x.beginPath(); x.moveTo(shX - cw * 0.55, cy + 2); x.quadraticCurveTo(-ww * 0.4, wy - 3, -ww * 0.7, wy + 1); x.stroke();
        x.beginPath(); x.moveTo(shX + cw * 0.6, cy + 4); x.quadraticCurveTo(ww * 0.5, wy - 2, ww * 0.6, wy + 2); x.stroke();
        x.globalAlpha = 0.5; x.fillStyle = '#000'; x.fillRect(-hw - 1, wy - 0.8, hw * 2 + 2, P.dress ? 1.1 : 1.8);
        if (!P.dress) { x.fillStyle = '#c9a25a'; x.globalAlpha = 0.6; x.fillRect(-1.1, wy - 0.9, 2.2, 1.9); }
        x.globalAlpha = 0.7; x.fillStyle = P.dress ? '#d8b25e' : '#000'; x.beginPath(); x.moveTo(shX - 3.4, shY - 4.4); x.quadraticCurveTo(shX, shY - 0.2, shX + 3.4, shY - 4.4); x.lineTo(shX + 2.6, shY - 4.8); x.quadraticCurveTo(shX, shY - 1.6, shX - 2.6, shY - 4.8); x.fill();
        x.restore(); } }
    // neck
    x.fillStyle = C('skin'); const nw = P.dress ? 3.6 : 4.8; x.fillRect(hx - nw / 2, hy + 3.5, nw, shY - hy - 2);
    // head (profile), faces headF — the lit mode draws the whole head as a portrait instead
    if (!litMode) {
    x.fillStyle = col; x.save(); x.translate(hx, hy); x.scale(headF, 1); const k = headR / 6.6; x.scale(k, k);
    hairBack(x, P.hair, t, wind, col);
    x.beginPath(); x.ellipse(-1.3, -1.2, 5.8, 6.7, 0, 0, TAU); x.fill();
    // face profile: forehead, brow, nose, lips that part with the voice, chin, throat
    x.beginPath(); x.moveTo(-0.5, -7.6); x.quadraticCurveTo(3.6, -7.2, 5.1, -3.6); x.lineTo(4.7, -2.0); x.lineTo(5.6, -0.8); x.lineTo(8.3, 2.7); x.quadraticCurveTo(8.2, 3.4, 7.2, 3.5);
    x.lineTo(6.0, 3.5); x.lineTo(6.4, 4.4); x.lineTo(4.3 - m * 0.3, 5.0 + m * 0.4); x.lineTo(6.2, 5.5 + m * 1.9); x.lineTo(5.4, 6.4 + m * 1.9); x.lineTo(6.0, 7.7 + m * 1.7);
    x.quadraticCurveTo(5.4, 9.0 + m * 1.4, 3.6, 9.2 + m * 1.1); x.lineTo(2.6, 9.6); x.lineTo(2.2, 14); x.lineTo(-3.4, 14); x.lineTo(-3.6, 6); x.lineTo(-2, -6); x.closePath(); x.fill();
    if (P.tash) { x.beginPath(); x.ellipse(6.0, 4.1, 1.5, 0.7, 0.35, 0, TAU); x.fill(); }
    hairFront(x, P.hair, t, wind, col);
    x.restore(); }
    // front arm (+ prop)
    const pa = arm(shX + (pal ? 7.4 * sl : 1), shY + 2, aF[0], aF[1], 15); limb(x, pa, 4.6 * sl, C('cloth')); x.fillStyle = C('skin'); x.beginPath(); x.arc(pa[2][0], pa[2][1], 2.3 * sl, 0, TAU); x.fill();
    if (o.prop) { x.save(); x.translate(pa[2][0], pa[2][1]); o.prop(x, col); x.restore(); }
    x.restore();
  };
  const rim = o.rim || '#FFB060', dir = o.dir || [f, -0.6];
  if (litMode) {
    const dk = (c, k) => mix(c, '#000000', k), pal = { cloth: dk(LK.cloth, 0.3), back: dk(LK.cloth, 0.55), legs: dk(LK.cloth, 0.62), skin: dk(LK.skin, 0.35) };
    if (o.who === 'father' || o.who === 'daurenOld' || o.who === 'dauren') pal.legs = '#1c1a1c';
    const w = Math.max(1.6, h * 0.0075); g.save(); g.translate(dir[0] * w, dir[1] * w); body(g, rim); g.restore();
    withLayer(g, (x) => body(x, null, pal), (x) => { x.globalCompositeOperation = 'source-atop'; const cx = (o.x || 0), cy = (o.y || 0) - h * 0.5;
      x.fillStyle = linGrad(x, cx + dir[0] * h * 0.25, cy + dir[1] * h * 0.25, cx - dir[0] * h * 0.25, cy - dir[1] * h * 0.25, [[0, alpha(o.key || '#FFB060', 0.18)], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]);
      x.fillRect(cx - h, cy - h, h * 2, h * 2); });
  } else sil(g, (x, col) => body(x, col), rim, dir, Math.max(1.6, h * 0.0075));
  // lit face on the silhouette body (the mixed style): a 3/4 face turned the way the body faces
  const k = headR / 6.6, eye = o.eye || P.eye || 'white';
  if (!lie && o.face !== false && LOOK[o.who]) {
    const fxw = (o.x || 0) + f * u * (hx + headF * 0.6 * k), fyw = (o.y || 0) + u * (hy + 0.3 * k);
    portrait(g, { who: o.who, x: fxw, y: fyw, r: 6.6 * u * k, turn: f * headF * 0.55, noBody: true, small: 1, t, mouth: o.mouth, blink: o.blink, fear: o.fear, tear: o.tear,
      eye: eye === 'red' ? 'red' : undefined, key: o.key || '#FFB060', kx: o.kx ?? (dir[0] >= 0 ? 1 : -1), rim, lit: o.lit ?? 0.7, look: o.look, breath: 0 });
  } else if (eye !== 'none' && !lie) {
    const ex = (o.x || 0) + f * u * (hx + headF * 2.9 * k), ey = (o.y || 0) + u * (hy - 1.5 * k), r = Math.max(1.2, u * 0.6 * k);
    if (eye === 'red') redEye(g, ex, ey, r * 1.2, t, 1);
    else if (o.blink) { g.fillStyle = alpha('#ffffff', 0.7); g.fillRect(ex - r, ey - r * 0.15, r * 2, r * 0.3); }
    else if (eye === 'old') { glow(g, ex, ey, r * 9, '#9fd6e6', 0.35); circle(g, ex, ey, r, '#d9f3f7'); }
    else circle(g, ex, ey, r, '#ffffff');
  }
}

function hairBack(x, hair, t, wind, col) {
  x.fillStyle = col;
  if (hair === 'girl') { const sw = wind * 2 * noise(t * 2.2, 1);
    x.beginPath(); x.moveTo(2.5, -7.9); x.quadraticCurveTo(-4.5, -9.6, -7.6, -3); x.quadraticCurveTo(-8.4, 3, -6.6 - sw * 0.5, 8); x.lineTo(-3.5, 7); x.lineTo(-2, -4); x.closePath(); x.fill();
    for (let i = 0; i < 12; i++) { const yy = 8 + i * 2.3, xx = -6.4 - i * 0.75 - sw * (1 + i * 0.3) + Math.sin(i * 1.7 + t) * 0.12 * (1 + wind); x.beginPath(); x.ellipse(xx, yy, 1.45 - i * 0.07, 1.9, 0.25, 0, TAU); x.fill(); } }
  if (hair === 'kimeshek') { x.beginPath(); x.ellipse(-1.6, -1.8, 7.2, 8.2, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-8.4, 0); x.lineTo(-8, 13); x.lineTo(2.6, 13); x.lineTo(3.6, 8.6); x.closePath(); x.fill(); }
  if (hair === 'scarf') { x.beginPath(); x.ellipse(-0.9, -1.6, 7.4, 8.1, 0, Math.PI * 0.85, Math.PI * 2.15); x.fill(); x.beginPath(); x.moveTo(-6, 4); x.quadraticCurveTo(-11, 8, -10 - wind * 2, 13); x.lineTo(-7, 12); x.quadraticCurveTo(-6, 8, -4, 5); x.fill(); }
}
function hairFront(x, hair, t, wind, col) {
  x.fillStyle = col;
  if (hair === 'girl') { // тақия with үкі feathers
    x.beginPath(); x.ellipse(-1.6, -7.6, 4.6, 2.2, -0.15, Math.PI, TAU); x.fill(); for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.16 + noise(t * 1.3 + i, 2) * 0.08 * (1 + wind); x.lineWidth = 0.55; x.strokeStyle = col; x.beginPath(); x.moveTo(-1.8, -9.4); x.quadraticCurveTo(-1.8 + Math.cos(a) * 3, -9.4 + Math.sin(a) * 3, -1.8 + Math.cos(a) * 5.2, -9.4 + Math.sin(a) * 5.4); x.stroke(); }
    x.beginPath(); x.moveTo(-3, -7.3); x.quadraticCurveTo(3, -8.8, 5.6, -4.2); x.lineTo(2.4, -5.2); x.closePath(); x.fill(); }
  if (hair === 'boy' || hair === 'short') { x.beginPath(); x.moveTo(-6.8, -1); x.quadraticCurveTo(-7.4, -8.8, 0, -8.2); x.quadraticCurveTo(4.6, -8.4, 5.6, -4.6); x.lineTo(1, -5.5); x.closePath(); x.fill(); }
  if (hair === 'kimeshek') { x.beginPath(); x.moveTo(-8.6, -5); x.quadraticCurveTo(-1.5, -11.4, 5.4, -6.6); x.lineTo(5.6, -4.4); x.quadraticCurveTo(0.5, -7.6, -6, -2); x.fill(); }
}

// the thing in the blizzard: tall, thin, hair streaming sideways, arms to the knees with claws, red eyes, faces us
export function thing(g, o) {
  const h = o.h || 560, u = h / 100, t = o.t || 0, k = o.k ?? 1, wind = o.wind ?? 1, rim = o.rim || '#C8D6F0';
  if (k <= 0) return;
  g.save(); g.globalAlpha *= k;
  const draw = (x, col) => { x.save(); x.translate(o.x, o.y); x.scale(u, u); x.fillStyle = col; x.strokeStyle = col;
    const sw = noise(t * 0.8, 5) * 2;
    for (let i = 0; i < 26; i++) { const a = i / 25, L = 40 + 30 * noise(i, 2); x.lineWidth = 1.4; x.beginPath(); x.moveTo(-6 + a * 12, -96);
      x.bezierCurveTo(-8 + a * 12 + wind * 10 * noise(t * 1.5 + i, 1), -70, -14 + wind * 22 + sw * 3, -60 + L * 0.3, -6 + wind * (30 + L * 0.5) + noise(t * 2 + i * 0.4, 4) * 8, -96 + L + 20 * a); x.stroke(); }
    x.beginPath(); x.ellipse(0, -96, 6, 8, 0, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(-7, -88); x.lineTo(7, -88); x.lineTo(5 + sw, -30); x.lineTo(-5 + sw, -30); x.closePath(); x.fill();
    const reach = o.reach || 0;
    limb(x, [[-6, -86], [-10 - reach * 8, -58 - reach * 14], [-11 - reach * 16, -30 - reach * 28]], 2.4, col);
    limb(x, [[6, -86], [10 + reach * 4, -58], [11 + reach * 6, -28 - reach * 6]], 2.4, col);
    for (const [hx, hy, s] of [[-11 - reach * 16, -30 - reach * 28, -1], [11 + reach * 6, -28 - reach * 6, 1]]) for (let i = 0; i < 4; i++) limb(x, [[hx, hy], [hx + s * (i - 1.5) * 1.6, hy + 6 + i * 0.5], [hx + s * (i - 1.5) * 2.4, hy + 9]], 0.8, col);
    limb(x, [[-3, -32], [-4, -14], [-2 + 4, -1]], 3, col); limb(x, [[3, -32], [4, -14], [6 + 4, -1]], 3, col); // feet point backwards (away from us: heels forward)
    x.restore(); };
  sil(g, draw, rim, [0, -1], Math.max(1.5, h * 0.006));
  redEye(g, o.x - 2.3 * u, o.y - 96.5 * u, Math.max(1.4, u * 0.9), t, k);
  redEye(g, o.x + 2.3 * u, o.y - 96.5 * u, Math.max(1.4, u * 0.9), t + 1, k);
  g.restore();
}

// place a person so the head centre lands at (hx, hy) with a head height of hp px (close-ups; the body runs off the frame bottom)
export function closeUp(g, o) {
  const P = PPL[o.who] || PPL.aigerim, kr = (P.kid ? 7.6 : 6.6) / 6.6, h = o.hp / (0.14 * kr), u = h / 100;
  person(g, { ...o, h, x: o.hx - (o.f ?? 1) * u * 2, y: o.hy + 91 * u, pose: 'stand' });
}
