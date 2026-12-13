// ӘПКЕМ ЕМЕС — shot templates. Mixed style: shadow-theatre world + lit faces; petroglyph and old-book pages only where the story asks.
import { E, clamp, lerp, ease, noise, rng, alpha, mix, circle, glow, radGrad, linGrad, layer, blurLayer, text } from '/engine/core.js';
import { INK, EYE, PAL, RIM, OCHRE, ROCKRED, PAPER, TUSH, RED, SERIF, HEAVY, mouth, blink, redFlash, darken, flame, snow, embers, redEye } from './_zh_core.js';
import { shotCam } from './_ak_cam.js';
import { blizzard, gusts, footprints } from './_ak_lib.js';
import { person, thing, TAU } from './_ae_chars.js';
import { portrait, LOOK } from './_ae_face.js';
import { room, outside, R, GY } from './_ae_sets.js';

const W = E.W, H = E.H;
export const HT = { aigerim: 400, ulzhan: 400, dauren: 318, mother: 405, father: 440, aje: 388, daurenOld: 432, daughter: 396, kulpashGirl: 330 };
const talk = (p, who, gt) => { const s = p.spk; if (!s) return 0; const L = Array.isArray(s[0]) ? s : [s]; for (const [w, a, b] of L) if (w === who) { const v = mouth(gt, a - 0.05, b + 0.05); if (v) return v; } return 0; };
const ez = (k) => ease.inOut(clamp(k));

// actor at time t: {who, x, pose, f, walk:[x0,x1,k0,k1], poseAt:[k,pose], turnAt:k (headF flips), armF, reach:[k0,k1], fear, tear, eye, lie, h}
function actor(a, t, dur, p, gt, set) {
  const k = t / dur; let x = a.x ?? 900, pose = a.pose || 'stand', ph = t * 4.2;
  if (a.walk) { const [x0, x1, k0 = 0, k1 = 1] = a.walk, q = clamp((k - k0) / (k1 - k0)); x = lerp(x0, x1, ez(q)); if (q > 0 && q < 1) pose = a.run ? 'run' : 'walk'; }
  if (a.poseAt && k > a.poseAt[0]) pose = a.poseAt[1];
  let armF = a.armF; if (a.reach) { const q = ez((k - a.reach[0]) / ((a.reach[1] ?? a.reach[0] + 0.4) - a.reach[0])); armF = [lerp(0.2, a.reachA ?? -1.9, q), lerp(-0.35, -0.15, q)]; }
  const headF = a.turnAt != null ? (k > a.turnAt ? -(a.headF ?? 1) : (a.headF ?? 1)) : (a.headF ?? 1);
  return { who: a.who, x, y: GY + (a.dy || 0), h: (a.h || HT[a.who] || 400) * (a.s || 1), f: a.f ?? 1, pose, ph, armF, armB: a.armB, headF, t: t + (a.seed || 0),
    mouth: talk(p, a.who, gt), fear: a.fear, tear: a.tear, eye: a.eye, rim: set.rim, dir: a.dir || set.dir || [0.6, -0.8], key: set.key, kx: a.kx, lit: a.lit ?? set.lit,
    blink: blink(t, 3.4, a.seed || x * 0.01), wind: a.wind ?? set.wind, prop: a.prop, lean: (a.lean || 0) + (a.sway ? Math.sin(t * 1.3) * a.sway : 0), nod: a.nod, face: a.face };
}
function anchor(p, cast) { if (p.at) return p.at; const a = cast[p.focus ?? 0]; return a ? [a.x, GY, a.h * (a.pose === 'sit' ? 0.62 : 1)] : [W / 2, GY, 400]; }

// ---------- FX after the picture ----------
function fx(g, t, info, p) {
  const d = info.dur;
  if (p.flicker) { const k = noise(t * 9, 3) > 0.35 ? 0 : 0.55 * p.flicker; darken(g, k); }
  if (p.red != null) { const k = clamp(1 - Math.abs(t - p.red) / 0.25); redFlash(g, k * 0.55); }
  if (p.dark) darken(g, p.dark);
  if (p.fadeOutDark) darken(g, clamp((t - (d - 0.6)) / 0.6));
  // vignette (always)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const cw = g.canvas.width, ch = g.canvas.height;
  g.fillStyle = radGrad(g, cw / 2, ch / 2, ch * 0.45, ch * 1.05, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']); g.fillRect(0, 0, cw, ch); g.restore();
}
function shakeCam(c, t, p) { if (p.shake) { const k = p.shake; c.x += noise(t * 30, 1) * 10 * k / c.z; c.y += noise(t * 30, 2) * 8 * k / c.z; } return c; }

// ---------- scene templates ----------
function sceneT(setFn, setKey) {
  return (g, t, info, p) => {
    const gt = info.globalT, so = { ...(p.set || {}) }; if (p.anim) for (const [key, [k0, k1, v0, v1]] of Object.entries(p.anim)) so[key] = lerp(v0, v1, ez((t / info.dur - k0) / (k1 - k0)));
    const setInfo = setKey === 'room' ? { rim: mix(RIM.fire, '#ffd9b0', 0.2), key: '#FFB060', dir: [0.6, -0.8], lit: 0.75 } : { rim: so.kind === 'grave' ? RIM.fog : '#C8D6F0', key: so.kind === 'dawn' || so.kind === 'qystau' ? '#FFE1C0' : '#cfe0ff', dir: [-0.5, -0.9], lit: 0.6, wind: so.storm === 0 ? 0 : 1 };
    const cast = (p.cast || []).map(a => actor(a, t, info.dur, p, gt, setInfo));
    const [ax, ay, ah] = anchor(p, cast);
    const cam = shakeCam(shotCam(t, info.dur, { fr: p.fr || 'WS', ang: p.ang || 'eye', move: p.move || 'push', ax: ax + (p.ox || 0), ay, h: ah, sx: p.sx ?? 0.5, sy: p.sy, seed: p.seed || 1, kick: p.kick }), t, p);
    const s = setFn(g, cam, t, so);
    layer(g, cam, 1, (x) => {
      if (p.thing) { const th = p.thing, k = th.k ?? clamp((t / info.dur - (th.k0 ?? 0)) / 0.3); thing(x, { x: th.x ?? 1500, y: GY + 6, h: th.h || 560, t, k, reach: th.reach != null ? th.reach * ez(t / info.dur) : 0 }); }
      cast.sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(a => person(x, a));
    });
    s.fg(g, cam);
    fx(g, t, info, p);
  };
}

// close-up portrait over a blurred set; two-shot when p.two
function cuT(g, t, info, p) {
  const gt = info.globalT, k = t / info.dur, out = p.out;
  const bgCam = { x: (p.bgx ?? W / 2) - W / 2 + lerp(0, p.pan ?? 12, k), y: -60, z: 1.7, r: 0 };
  blurLayer(g, p.blur ?? 7, (x) => out ? outside(x, bgCam, t, out).fg(x, bgCam) : room(x, bgCam, t, p.set || {}));
  const push = { push: lerp(1, 1.07, ez(k)), pull: lerp(1.08, 1, ez(k)), hold: 1 + 0.01 * k, crash: k < 0.3 ? 1 : lerp(1, 1.25, ez((k - 0.3) / 0.25)) }[p.move || 'push'] || 1;
  g.save(); const cxs = W * (p.sx ?? 0.5), cys = H * 0.5; g.translate(cxs, cys); g.scale(push, push); g.translate(-cxs + noise(t * 0.6, 3) * 4, -cys + noise(t * 0.5, 4) * 3);
  if (p.shake) g.translate(noise(t * 30, 1) * 8 * p.shake, noise(t * 30, 2) * 6 * p.shake);
  const key = out ? '#cfe0ff' : '#FFB060', rim = p.rim || (out ? '#ff5a3a' : '#8fb0dc');
  const one = (q, who) => portrait(g, { who, x: W * (q.sx ?? 0.5), y: H * (q.sy ?? 0.44), r: q.r || 230, turn: (q.turn ?? 0.3) + (q.no ? Math.sin(t * 4.2) * 0.2 * clamp(k * 3) * clamp((1 - k) * 3) : 0), kx: q.kx ?? 1, key: q.key || key, rim: q.rim || rim, lit: q.lit ?? 0.85,
    t: t + (q.seed || 0), mouth: talk(p, who, gt), blink: blink(t, 3.2, q.seed || 0), fear: q.fearTo != null ? lerp(q.fear || 0, q.fearTo, ez(k * 1.5)) : q.fear, tear: q.tear, look: q.look, eye: q.eye, angry: q.angry });
  if (p.two) one(p.two, p.two.who);
  if (p.thingBehind) { const th = p.thingBehind; thing(g, { x: W * (th.sx ?? 0.78), y: H * 1.25, h: th.h || 1100, t, k: th.k ?? clamp(k * 2 - 0.4) }); }
  one(p, p.who);
  g.restore();
  fx(g, t, info, p);
}

// ---------- inserts (lit props) ----------
function wood(g, x, y, w, h, base, seed = 1) { g.fillStyle = base; g.fillRect(x, y, w, h); const r = rng(seed); g.strokeStyle = alpha('#000', 0.25); g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const yy = y + r() * h; g.beginPath(); g.moveTo(x, yy); for (let s = 0; s <= 10; s++) g.lineTo(x + s * w / 10, yy + noise(s * 0.5 + i, seed) * 6); g.stroke(); } }
function hand(g, x, y, s, ang, col = '#d3a684', o = {}) { // a lit child's hand reaching (fingers along +x)
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = mix(o.sleeve || '#34475c', '#000', 0.3); g.fillRect(-260, -34, 200, 68);
  g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 70, 42, 0, 0, TAU); g.fill(); g.fillRect(-80, -26, 30, 52);
  const sp = o.spread ?? 0.1; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * (0.13 + sp), L = 70 - Math.abs(i - 1.2) * 9; g.save(); g.rotate(a); g.beginPath(); g.roundRect(40, -10 + (i - 1.5) * 18, L, 18, 9); g.fill(); g.restore(); }
  g.save(); g.rotate(-0.9); g.beginPath(); g.roundRect(20, -60, 50, 17, 8); g.fill(); g.restore();
  g.fillStyle = alpha('#000', 0.25); g.beginPath(); g.ellipse(-5, 12, 60, 22, 0, 0, TAU); g.fill(); g.restore(); }
function kese(g, x, y, s, o = {}) { // porcelain bowl, white with a blue rim pattern, lit from the lamp
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = linGrad(g, -60, 0, 60, 0, [[0, '#8a8c92'], [0.35, '#f2efe8'], [1, '#6b6d74']]); g.beginPath(); g.moveTo(-60, -40); g.lineTo(60, -40); g.quadraticCurveTo(55, 20, 0, 22); g.quadraticCurveTo(-55, 20, -60, -40); g.fill();
  g.fillStyle = '#2b4a8a'; g.fillRect(-58, -36, 116, 7); for (let i = -5; i <= 5; i++) { g.beginPath(); g.arc(i * 10, -20, 3, 0, TAU); g.fill(); }
  g.fillStyle = o.empty ? '#3a2a20' : '#7a3a14'; g.beginPath(); g.ellipse(0, -40, 60, 10, 0, 0, TAU); g.fill(); g.strokeStyle = '#cfcfd4'; g.lineWidth = 3; g.stroke();
  if (o.bread) { g.fillStyle = linGrad(g, 0, -70, 0, -40, [[0, '#d8a25a'], [1, '#8a5a2a']]); g.beginPath(); g.ellipse(0, -50, 84, 22, 0, 0, TAU); g.fill(); g.fillStyle = alpha('#5a3414', 0.6); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.arc(Math.cos(a) * 44, -52 + Math.sin(a) * 11, 3, 0, TAU); g.fill(); } }
  if (o.steam && !o.empty && !o.bread) { g.strokeStyle = alpha('#ffffff', 0.25); g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k < 20; k++) { const yy = -50 - k * 8, xx = (i - 1) * 18 + Math.sin(k * 0.5 + (o.t || 0) * 2 + i) * 8; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
  g.restore(); }

const INS = {
  hook(g, t, k, p) { // the door frame, iron hook and the boy's hand reaching
    g.fillStyle = '#0b0607'; g.fillRect(0, 0, W, H); wood(g, 0, 0, W * 0.62, H, '#3a261a', 2); wood(g, W * 0.66, 0, W * 0.34, H, '#2c1c14', 3);
    g.fillStyle = alpha('#cfe0ff', 0.6 + 0.3 * noise(t * 3, 1)); g.fillRect(W * 0.62, 0, W * 0.04, H); glow(g, W * 0.64, H * 0.5, 500, '#8fb0dc', 0.35);
    const kn = p.knock ? Math.max(0, Math.sin(t * 9)) * 6 * p.knock : 0;
    g.strokeStyle = '#1a1a1e'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(W * 0.7, H * 0.42, 26, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(W * 0.5 + kn, H * 0.47 - (p.open ? 120 * ez(k * 2) : 0)); g.lineTo(W * 0.69, H * 0.44); g.stroke(); g.strokeStyle = alpha('#cfe0ff', 0.5); g.lineWidth = 3; g.stroke();
    const q = ez(k * 1.4); hand(g, lerp(W * 1.15, W * 0.6, q * (p.reach ?? 0.9)), H * 0.62, 1.6, -0.25, '#d3a684', {}); if (p.snow) snow(g, t, 60, 3, 120, 0.7, 0.7); },
  cups(g, t, k, p) {
    g.fillStyle = '#0c0606'; g.fillRect(0, 0, W, H); glow(g, W * 0.65, H * 0.2, 900, '#FFB060', 0.45);
    wood(g, 0, H * 0.58, W, H * 0.42, '#3a1c10', 5); g.fillStyle = linGrad(g, 0, H * 0.55, 0, H * 0.62, [[0, '#120805'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, H * 0.55, W, H * 0.08);
    const n = p.n ?? 6; for (let i = 0; i < n; i++) { const isSix = i === 5, x = isSix ? W * 0.14 : W * (0.34 + i * 0.13), y = H * 0.7 + (i % 2) * 30;
      const pop = isSix ? ez((k - (p.sixAt ?? 0.2)) * 4) : 1; if (pop <= 0) continue; kese(g, x, y - (1 - pop) * 80, 1.45, { bread: isSix && p.bread && k > (p.breadAt ?? 0.5), steam: 1, t: t + i }); }
    if (p.hand) hand(g, lerp(-200, W * 0.1, ez(k * 2)), H * 0.45, 1.4, 0.4, '#d2a482', { sleeve: '#6e1a1c' }); },
  fire(g, t, k, p) { // open pech door, a spoon of fat, the drop and the flare
    g.fillStyle = '#100403'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1410'; g.fillRect(W * 0.2, H * 0.25, W * 0.6, H * 0.75);
    const fl = 1 + (p.flareAt != null ? 1.4 * clamp(1 - Math.abs(t - p.flareAt) / 0.6) : 0);
    g.fillStyle = '#050101'; g.fillRect(W * 0.3, H * 0.4, W * 0.4, H * 0.5); glow(g, W * 0.5, H * 0.75, 600 * fl, '#F39A3E', 0.6); flame(g, W * 0.5, H * 0.9, 3.2 * fl, t, 2); flame(g, W * 0.42, H * 0.9, 2.2 * fl, t + 1, 5); embers(g, t, W * 0.5, H * 0.7, 30, 3, 260);
    if (p.spoon) { const a = lerp(0, 0.7, ez(k * 2)); g.save(); g.translate(W * 0.62, H * 0.32); g.rotate(a); g.fillStyle = '#9aa0a8'; g.fillRect(0, -8, 420, 16); g.beginPath(); g.ellipse(-10, 0, 50, 30, 0, 0, TAU); g.fill(); g.fillStyle = '#f3e2a0'; g.beginPath(); g.ellipse(-10, -4, 36, 18, 0, 0, TAU); g.fill(); g.restore();
      if (k > 0.45) { const q = (k - 0.45) * 3; circle(g, W * 0.6, H * 0.36 + q * 600, 10, '#f3e2a0'); } }
    if (p.cupPour) { g.save(); g.translate(W * 0.6, H * 0.3); g.rotate(lerp(0, 1.4, ez(k * 1.6))); kese(g, 0, 0, 1.3, {}); g.restore(); if (k > 0.35) { g.strokeStyle = alpha('#c9762a', 0.8); g.lineWidth = 12; g.beginPath(); g.moveTo(W * 0.55, H * 0.36); g.quadraticCurveTo(W * 0.5, H * 0.5, W * 0.5, H * 0.8); g.stroke(); } }
    glow(g, W * 0.5, H * 0.7, 900, '#B8361A', 0.25 * fl); },
  tape(g, t, k, p) { // 90s cassette recorder; reels turn, red REC light
    g.fillStyle = p.gap ? '#06070a' : '#0d0808'; g.fillRect(0, 0, W, H); if (p.gap) { g.fillStyle = alpha('#FFB060', 0.5); g.fillRect(W * 0.86, 0, 36, H); glow(g, W * 0.87, H * 0.5, 400, '#F39A3E', 0.35); } else glow(g, W * 0.3, H * 0.1, 900, '#8fb0dc', 0.3);
    const bx = W * 0.2, by = H * 0.28, bw = W * 0.6, bh = H * 0.5;
    g.fillStyle = linGrad(g, 0, by, 0, by + bh, [[0, '#9aa0a8'], [0.5, '#5a5e66'], [1, '#2a2c32']]); g.beginPath(); g.roundRect(bx, by, bw, bh, 30); g.fill();
    g.fillStyle = '#16181c'; g.beginPath(); g.roundRect(bx + bw * 0.06, by + bh * 0.15, bw * 0.3, bh * 0.7, 16); g.fill(); g.beginPath(); g.roundRect(bx + bw * 0.64, by + bh * 0.15, bw * 0.3, bh * 0.7, 16); g.fill();
    g.fillStyle = '#0a0b0d'; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { circle(g, bx + bw * 0.09 + i * bw * 0.03, by + bh * 0.22 + j * bh * 0.09, 5, '#0a0b0d'); circle(g, bx + bw * 0.67 + i * bw * 0.03, by + bh * 0.22 + j * bh * 0.09, 5, '#0a0b0d'); }
    g.fillStyle = '#2a2d33'; g.beginPath(); g.roundRect(bx + bw * 0.39, by + bh * 0.18, bw * 0.22, bh * 0.42, 10); g.fill(); g.fillStyle = alpha('#cfd8e0', 0.18); g.fillRect(bx + bw * 0.4, by + bh * 0.2, bw * 0.2, bh * 0.38);
    const sp = p.play || p.rec ? t * 4 : 0; for (const dx of [0.45, 0.55]) { const cx = bx + bw * dx, cy = by + bh * 0.39; circle(g, cx, cy, 40, '#3a2a20'); g.strokeStyle = '#d8d2c4'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = sp + i * TAU / 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); g.stroke(); } circle(g, cx, cy, 10, '#d8d2c4'); }
    for (let i = 0; i < 6; i++) { g.fillStyle = i === 0 && p.rec ? '#8a1a1a' : '#c8ccd2'; g.fillRect(bx + bw * (0.39 + i * 0.037), by + bh * 0.68, bw * 0.03, bh * 0.08); }
    if (p.rec) { glow(g, bx + bw * 0.4, by + bh * 0.1, 60, '#ff2a1a', 0.8 * (0.6 + 0.4 * Math.sin(t * 6))); circle(g, bx + bw * 0.4, by + bh * 0.1, 9, '#ff5a3a'); text(g, 'REC', bx + bw * 0.43, by + bh * 0.1 + 10, { font: HEAVY, size: 30, color: '#ff5a3a', align: 'left' }); }
    if (p.wave) { g.strokeStyle = alpha('#9fd6e6', 0.8); g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 200; i++) { const xx = W * 0.25 + i * W * 0.0025, a = Math.sin(i * 0.4 + t * 9) * 30 * (noise(i * 0.05 + t * 2, 3) + 0.4) * (i > 120 ? 2.2 : 0.6); i ? g.lineTo(xx, H * 0.88 + a) : g.moveTo(xx, H * 0.88 + a); } g.stroke(); } },
  knock(g, t, k, p) { // the door from inside, shaking with each knock, snow spitting from the gaps
    g.fillStyle = '#080405'; g.fillRect(0, 0, W, H); const hits = p.hits || [0.2, 0.45, 0.7]; let sh = 0; for (const h of hits) { const d = k - h; if (d > 0 && d < 0.08) sh = Math.max(sh, 1 - d / 0.08); }
    g.save(); g.translate(sh * 14 * (p.hard || 1), sh * 4); wood(g, W * 0.18, -20, W * 0.64, H + 40, '#3a2418', 7); g.fillStyle = '#1c1c20'; g.fillRect(W * 0.2, H * 0.2, W * 0.12, 26); g.fillRect(W * 0.2, H * 0.75, W * 0.12, 26); g.restore();
    for (const xx of [W * 0.18, W * 0.82]) { g.fillStyle = alpha('#cfe0ff', 0.35 + sh * 0.4); g.fillRect(xx - 4, 0, 8, H); }
    if (sh > 0) { const r = rng(Math.floor(t * 20)); g.fillStyle = alpha('#eef3fb', 0.8 * sh); for (let i = 0; i < 60; i++) circle(g, W * 0.82 + r() * 120, r() * H, 2 + r() * 3); }
    glow(g, W * 0.9, H * 0.5, 600, '#8fb0dc', 0.2 + sh * 0.3); },
  window(g, t, k, p) { // the window from inside: frost, blizzard, the shape with red eyes
    g.fillStyle = '#0a0506'; g.fillRect(0, 0, W, H); glow(g, W * 0.9, H * 0.9, 700, '#F39A3E', 0.25);
    g.save(); g.beginPath(); g.rect(W * 0.2, H * 0.08, W * 0.6, H * 0.84); g.clip(); g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#1a2846'], [1, '#5B78A4']]); g.fillRect(0, 0, W, H);
    blizzard(g, t, { n: 140, a: 0.7, col: '#eef3fb' }); if (p.eyes) { const e = p.eyes * clamp(k * 2.5 - 0.2); thing(g, { x: W * 0.52, y: H * 1.35, h: 1000, t, k: e * 0.9 }); }
    g.fillStyle = radGrad(g, W * 0.5, H * 0.5, H * 0.25, H * 0.6, ['rgba(0,0,0,0)', alpha('#e9f2fb', 0.7)]); g.fillRect(0, 0, W, H);
    if (p.handprint) { g.fillStyle = alpha('#e9f2fb', 0.5 * clamp(k * 2)); hand(g, W * 0.42, H * 0.45, 1.1, -1.4, alpha('#e9f2fb', 0.4)); }
    g.restore(); g.fillStyle = '#100808'; g.fillRect(W * 0.49, H * 0.08, W * 0.02, H * 0.84); g.fillRect(W * 0.2, H * 0.48, W * 0.6, H * 0.03); g.strokeStyle = '#100808'; g.lineWidth = 40; g.strokeRect(W * 0.2, H * 0.08, W * 0.6, H * 0.84); },
  mirror(g, t, k, p) { // the mirror shows the room, and nobody in it, while she walks by
    g.fillStyle = '#0c0606'; g.fillRect(0, 0, W, H); wood(g, 0, 0, W, H, '#2a120c', 9); g.save(); g.beginPath(); g.ellipse(W * 0.5, H * 0.5, 300, 420, 0, 0, TAU); g.clip();
    const c = { x: 260, y: -80, z: 1.4 }; room(g, c, t, { cups: 5 }); g.fillStyle = alpha('#8fb0dc', 0.15); g.fillRect(0, 0, W, H); g.restore();
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 30; g.beginPath(); g.ellipse(W * 0.5, H * 0.5, 300, 420, 0, 0, TAU); g.stroke();
    if (p.pass) { const x = lerp(-300, W + 300, k); person(g, { who: 'aigerim', x, y: H * 1.9, h: 1900, f: 1, pose: 'walk', ph: t * 3, t, rim: '#FFB060', face: false }); } },
  threshold(g, t, k, p) { // felt boots step over the threshold, snow falling off
    g.fillStyle = '#060607'; g.fillRect(0, 0, W, H); g.fillStyle = alpha('#cfe0ff', 0.5); g.fillRect(0, 0, W * 0.3, H); glow(g, W * 0.15, H * 0.6, 600, '#8fb0dc', 0.4); snow(g, t, 40, 5, 160, 0.8, 0.8);
    wood(g, 0, H * 0.78, W, H * 0.22, '#24140c', 3); g.fillStyle = '#3a2216'; g.fillRect(W * 0.3, H * 0.68, W * 0.14, H * 0.12); g.fillStyle = alpha('#FFB060', 0.4); g.fillRect(W * 0.3, H * 0.68, W * 0.14, 6);
    const q = ez(k * 1.3), lift = Math.sin(clamp(q) * Math.PI) * 130; const fx = lerp(W * 0.12, W * 0.62, q);
    g.fillStyle = '#4a3a30'; g.beginPath(); g.roundRect(fx - 80, H * 0.2 - lift, 160, H * 0.5, 30); g.fill(); g.beginPath(); g.roundRect(fx - 90, H * 0.62 - lift, 240, 110, 40); g.fill();
    g.fillStyle = alpha('#eef3fb', 0.85); g.beginPath(); g.ellipse(fx + 20, H * 0.62 - lift, 120, 26, 0, 0, TAU); g.fill();
    g.fillStyle = '#3a2e28'; g.beginPath(); g.roundRect(W * 0.08, H * 0.2, 150, H * 0.5, 30); g.fill(); g.beginPath(); g.roundRect(W * 0.06, H * 0.66, 230, 110, 40); g.fill();
    g.fillStyle = '#6e1a1c'; g.fillRect(W * 0.04, -40, W * 0.7, H * 0.28); },
  track(g, t, k, p) { // one line of footprints in fresh snow, receding
    const c = { x: 0, y: 0, z: 1 }, s = outside(g, c, t, { kind: p.kind || 'dawn', storm: 0, stoneX: 1400 });
    const n = 18; for (let i = 0; i < n; i++) { const q = i / n, y = lerp(H * 1.02, GY - 8, Math.pow(q, 0.6)), x = lerp(W * 0.42, p.toX ?? W * 0.66, q) + (i % 2 ? 1 : -1) * lerp(30, 4, q), sc = lerp(1.6, 0.15, Math.pow(q, 0.6));
      if (p.endAt != null && q > p.endAt) break; g.fillStyle = alpha('#5a6a86', 0.7); g.beginPath(); g.ellipse(x, y, 22 * sc, 40 * sc * 0.45, 0, 0, TAU); g.fill(); }
    s.fg(g, c); },
  stone(g, t, k, p) { const c = { x: 180, y: 60, z: 2.1 }; const s = outside(g, c, t, { kind: 'grave', stoneX: 1180 }); layer(g, c, 1, (x) => { x.save(); x.fillStyle = alpha('#9CC4B8', 0.55); x.font = `700 42px ${SERIF}`; x.textAlign = 'center'; x.fillText('ҰЛЖАН', 1180, GY - 110); x.restore(); if (p.tracks) for (let i = 0; i < 6; i++) { x.fillStyle = alpha('#2a3e40', 0.8); x.beginPath(); x.ellipse(1180 - 280 + i * 40, GY + 20 + (i % 2) * 10, 12, 6, 0, 0, TAU); x.fill(); } }); s.fg(g, c); },
  clock(g, t, k, p) { g.fillStyle = '#0b0606'; g.fillRect(0, 0, W, H); wood(g, 0, 0, W, H, '#2a160e', 4); glow(g, W * 0.5, H * 0.45, 700, '#FFB060', 0.3);
    const cx = W * 0.5, cy = H * 0.42; circle(g, cx, cy, 300, '#1a0e08'); circle(g, cx, cy, 270, '#e8dcc2'); g.fillStyle = TUSH;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(cx + Math.sin(a) * 235, cy - Math.cos(a) * 235); g.rotate(a); g.fillRect(-5, -18, 10, 36); g.restore(); }
    const m = (p.m0 ?? 0) + ((p.m1 ?? 10) - (p.m0 ?? 0)) * ez(k), am = m / 60 * TAU, ah = (p.hr ?? 9) / 12 * TAU + am / 12;
    g.strokeStyle = TUSH; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * 140, cy - Math.cos(ah) * 140); g.stroke();
    g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * 220, cy - Math.cos(am) * 220); g.stroke(); circle(g, cx, cy, 16, TUSH);
    const sw = Math.sin(t * 2.6) * 0.3; g.strokeStyle = '#1a0e08'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx, cy + 300); g.lineTo(cx + Math.sin(sw) * 330, cy + 300 + Math.cos(sw) * 330); g.stroke(); circle(g, cx + Math.sin(sw) * 340, cy + 300 + Math.cos(sw) * 340, 44, '#b8863a');
    g.fillStyle = radGrad(g, cx, cy, 200, 900, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']); g.fillRect(0, 0, W, H); },
  cup(g, t, k, p) { g.fillStyle = '#0c0808'; g.fillRect(0, 0, W, H); glow(g, W * 0.3, H * 0.2, 900, p.dawn ? '#dfe8f2' : '#FFB060', 0.4); wood(g, 0, H * 0.62, W, H * 0.38, '#3a1c10', 5); kese(g, W * 0.5, H * 0.72, 2.6, { bread: !p.lifted, empty: p.empty, t });
    if (p.lifted) { g.save(); g.translate(0, -lerp(0, 120, ez(k * 2))); g.fillStyle = '#c88a4a'; g.beginPath(); g.ellipse(W * 0.5 + 200, H * 0.4, 200, 50, -0.2, 0, TAU); g.fill(); g.restore(); } },
};
function insT(g, t, info, p) {
  const k = t / info.dur, z = { push: lerp(1, 1.08, ez(k)), pull: lerp(1.08, 1, ez(k)), hold: 1.01 }[p.move || 'push'] || 1;
  g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2 + noise(t * 0.5, 2) * 5, -H / 2 + noise(t * 0.4, 5) * 4);
  INS[p.what](g, t, k, p); g.restore(); fx(g, t, info, p);
}

// ---------- petroglyph panels («ЕЖЕЛГІ АҢЫЗ») ----------
function rock(g, t) { g.fillStyle = linGrad(g, 0, 0, W, H, [[0, '#3b2a20'], [0.5, '#2c1f18'], [1, '#1c130f']]); g.fillRect(0, 0, W, H);
  const r = rng(11); for (let i = 0; i < 160; i++) { g.fillStyle = alpha(r() > 0.5 ? '#4a3628' : '#160e0a', 0.25 + r() * 0.2); g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 140, 10 + r() * 70, r() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = alpha('#0c0806', 0.7); g.lineWidth = 3; for (let i = 0; i < 7; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 160; y += 30 + r() * 60; g.lineTo(x, y); } g.stroke(); } }
function peck(g, pts, col, w, rev = 1, seed = 1) { // a stroke made of pecked dots, revealed along its length
  const r = rng(seed); let total = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(L); total += L; }
  let acc = 0; g.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = seg[i - 1], n = Math.max(1, Math.floor(L / (w * 0.45)));
    for (let s = 0; s < n; s++) { acc += L / n; if (acc > total * rev) return; const q = s / n; g.globalAlpha = 0.75 + r() * 0.25; circle(g, lerp(x0, x1, q) + (r() - 0.5) * w * 0.3, lerp(y0, y1, q) + (r() - 0.5) * w * 0.3, w * (0.4 + r() * 0.25)); } } g.globalAlpha = 1; }
const stick = (x, y, s, o = {}) => { const a = o.arms ?? 0.6, legs = o.walk ? Math.sin(o.walk) * 0.4 : 0.3; return [
  [[x, y - 70 * s], [x, y - 30 * s]], [[x, y - 30 * s], [x - 22 * s * Math.sin(0.4 + legs), y]], [[x, y - 30 * s], [x + 22 * s * Math.sin(0.4 - legs), y]],
  [[x - 30 * s, y - 62 * s + a * 20 * s], [x, y - 60 * s], [x + 30 * s, y - 62 * s + (o.armR ?? a) * 20 * s]], ...(o.dress ? [[[x - 18 * s, y - 20 * s], [x, y - 55 * s], [x + 18 * s, y - 20 * s], [x - 18 * s, y - 20 * s]]] : [])]; };
const ring = (x, y, r, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
const spiral = (x, y, r, turns = 3, ph = 0) => Array.from({ length: 80 }, (_, i) => { const q = i / 79, a = q * turns * TAU + ph; return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q * 0.8]; });
function petroT(g, t, info, p) {
  const k = t / info.dur, rv = clamp(k * 2.2), sw = Math.sin(t * 1.3) * 3; const z = lerp(1, 1.06, ez(k)); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  rock(g, t); const O = OCHRE, Rd = ROCKRED, sc = p.sc;
  const ground = (y) => peck(g, Array.from({ length: 40 }, (_, i) => [200 + i * 38, y + Math.sin(i) * 4]), O, 7, rv, 3);
  if (sc === 'house' || sc === 'voice') { // dome house with the family; outside the red caller with sound arcs
    peck(g, [...Array.from({ length: 20 }, (_, i) => [620 + Math.cos(Math.PI + i / 19 * Math.PI) * 260, 760 + Math.sin(Math.PI + i / 19 * Math.PI) * 220])], O, 11, rv, 2); peck(g, [[360, 760], [880, 760]], O, 9, rv, 4);
    [480, 560, 640, 720].forEach((x, i) => stick(x, 750, i === 3 ? 0.7 : 0.95, { arms: 0.9 }).forEach((s, j) => peck(g, s, O, 8, rv, 10 + i * 5 + j)));
    if (sc === 'voice') peck(g, [[900, 540], [900, 770]], O, 12, rv, 6);
    const rx = 1360 + sw; stick(rx, 770, 2.1, { arms: -0.6 }).forEach((s, j) => peck(g, s, Rd, 11, rv, 30 + j)); peck(g, ring(rx, 610, 26), Rd, 9, rv, 40);
    for (let i = 0; i < 3; i++) { const q = clamp(rv * 3 - 1 - i * 0.3 + (t * 0.6 % 1) * 0.3); peck(g, Array.from({ length: 12 }, (_, j) => { const a = Math.PI * 0.75 + j / 11 * Math.PI * 0.5; return [rx - 60 - i * 50 + Math.cos(a) * (60 + i * 50), 620 + Math.sin(a) * (60 + i * 50)]; }), Rd, 7, q, 50 + i); }
    peck(g, spiral(1650, 400, 200, 3, t * 0.4), O, 7, rv, 60); ground(800); }
  if (sc === 'ulzhan') { // a girl walks into the wind spiral; her dotted tracks stop
    const q = ez(k * 1.2), gx = lerp(520, 1180, q); stick(gx, 760, 1.1, { dress: 1, walk: t * 4 }).forEach((s, j) => peck(g, s, O, 9, clamp(1.2 - q * 0.6 * (q > 0.8 ? 2 : 0)), 70 + j));
    for (let i = 0; i < 14; i++) { const x = 360 + i * 46; if (x < gx - 40) circle(g, x, 790 + (i % 2) * 10, 6, alpha(O, 0.8)); }
    peck(g, spiral(1400, 560, 300, 4, t * 0.6), Rd, 9, rv, 80); ground(800); }
  if (sc === 'stone') { // a stone with a sun mark; under it the dotted pit is empty
    peck(g, [[860, 760], [860, 420], [960, 360], [1060, 420], [1060, 760], [860, 760]], O, 12, rv, 90); peck(g, ring(960, 520, 40), O, 8, rv, 91);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; peck(g, [[960 + Math.cos(a) * 52, 520 + Math.sin(a) * 52], [960 + Math.cos(a) * 80, 520 + Math.sin(a) * 80]], O, 6, rv, 92 + i); }
    peck(g, ring(960, 880, 110, 30).map(([x, y]) => [x, 880 + (y - 880) * 0.35]), Rd, 6, rv, 100); ground(780); }
  if (sc === 'thing') { // the tall caller close: long hair lines, long arms, backward feet
    const x = 960 + sw; peck(g, ring(x, 300, 46), Rd, 11, rv, 110); for (let i = 0; i < 12; i++) peck(g, [[x - 40 + i * 7, 290], [x - 90 + i * 16 + Math.sin(t + i) * 10, 700 + (i % 3) * 30]], Rd, 6, rv, 111 + i);
    peck(g, [[x - 40, 380], [x - 220, 560], [x - 260, 700]], Rd, 9, rv, 130); peck(g, [[x + 40, 380], [x + 220, 560], [x + 260, 700]], Rd, 9, rv, 131); peck(g, [[x - 30, 760], [x - 90, 800]], Rd, 9, rv, 132); peck(g, [[x + 30, 760], [x + 90, 800]], Rd, 9, rv, 133);
    for (const d of [-16, 16]) circle(g, x + d, 296, 7, Rd); stick(380, 780, 0.9, { arms: 0.9 }).forEach((s, j) => peck(g, s, O, 8, rv, 140 + j)); ground(810); }
  g.restore(); fx(g, t, info, p);
}

// ---------- old-book page («ШЫНДЫҚ», engraving) ----------
function paper(g, t) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const r = rng(21); for (let i = 0; i < 40; i++) { g.fillStyle = alpha('#b8a37a', 0.05 + r() * 0.06); g.beginPath(); g.ellipse(r() * W, r() * H, 40 + r() * 220, 30 + r() * 140, r() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = TUSH; g.lineWidth = 5; g.strokeRect(70, 60, W - 140, H - 120); g.lineWidth = 2; g.strokeRect(88, 78, W - 176, H - 156); }
function hatch(g, clipFn, ang, gap, col = TUSH, lw = 2) { g.save(); clipFn(); g.clip(); g.strokeStyle = col; g.lineWidth = lw; const c = Math.cos(ang), s = Math.sin(ang); for (let d = -2400; d < 2400; d += gap) { g.beginPath(); g.moveTo(960 + c * -2400 - s * d, 540 + s * -2400 + c * d); g.lineTo(960 + c * 2400 - s * d, 540 + s * 2400 + c * d); g.stroke(); } g.restore(); }
function label(g, n, txt, x, y, tx, ty, red, rv) { if (rv <= 0) return; g.save(); g.globalAlpha = rv; g.setLineDash([8, 8]); g.strokeStyle = red ? RED : TUSH; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
  text(g, `${n} — ${txt}`, tx + (tx > x ? 12 : -12), ty + 10, { font: SERIF, size: 34, color: red ? RED : TUSH, align: tx > x ? 'left' : 'right' }); g.restore(); }
function inkCup(g, x, y, s, o = {}) { const P = () => { g.beginPath(); g.moveTo(x - 60 * s, y - 40 * s); g.lineTo(x + 60 * s, y - 40 * s); g.quadraticCurveTo(x + 55 * s, y + 20 * s, x, y + 22 * s); g.quadraticCurveTo(x - 55 * s, y + 20 * s, x - 60 * s, y - 40 * s); };
  P(); g.fillStyle = o.red ? alpha(RED, 0.85) : PAPER; g.fill(); hatch(g, P, -0.8, 9 * s + 4, o.red ? '#5a0a0c' : TUSH, 1.6); P(); g.strokeStyle = TUSH; g.lineWidth = 3; g.stroke();
  if (o.bread) { const B = () => { g.beginPath(); g.ellipse(x, y - 52 * s, 84 * s, 22 * s, 0, 0, TAU); }; B(); g.fillStyle = PAPER; g.fill(); hatch(g, B, 0.5, 7, TUSH, 1.4); B(); g.stroke(); } }
function inkFire(g, x, y, s, t) { for (let i = 0; i < 5; i++) { const P = () => { g.beginPath(); const w = (40 - i * 6) * s, h = (180 - i * 25) * s * (1 + 0.06 * Math.sin(t * 7 + i)); g.moveTo(x - w + i * 14 * s - 30 * s, y); g.quadraticCurveTo(x - w, y - h * 0.6, x + (i - 2) * 22 * s, y - h); g.quadraticCurveTo(x + w, y - h * 0.5, x + w + i * 8 * s, y); g.closePath(); }; P(); g.fillStyle = PAPER; g.fill(); hatch(g, P, 1.2 + i * 0.2, 10, TUSH, 1.5); P(); g.strokeStyle = TUSH; g.lineWidth = 2.5; g.stroke(); }
  g.strokeStyle = TUSH; g.lineWidth = 6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x - 160 * s + i * 20, y + 20 * s); g.lineTo(x + 160 * s - i * 20, y + 6 * s + i * 6); g.stroke(); } }
function pageT(g, t, info, p) {
  const k = t / info.dur, rv = (a) => clamp((k - a) * 4), z = lerp(1, 1.04, ez(k)); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  paper(g, t); const title = { fat: 'ОТҚА МАЙ ТАМЫЗУ', cups: 'АЛТЫНШЫ КЕСЕ', threshold: 'ТАБАЛДЫРЫҚ', thing: 'БҰРҚАСЫНДАҒЫ ДАУЫС', ritual: 'ҮЙДЕГІ ЫРЫМ' }[p.sc];
  g.strokeStyle = TUSH; g.lineWidth = 3; g.strokeRect(W / 2 - 330, 110, 660, 74); text(g, title, W / 2, 162, { font: SERIF, size: 44, color: TUSH, align: 'center', weight: 700 });
  if (p.sc === 'fat') { inkFire(g, W / 2, 800, 1.6, t); g.save(); g.translate(W / 2 + 160, 380); g.rotate(0.35); g.strokeStyle = TUSH; g.lineWidth = 3; g.strokeRect(0, -8, 380, 16); g.beginPath(); g.ellipse(-20, 0, 54, 32, 0, 0, TAU); g.fillStyle = PAPER; g.fill(); g.stroke(); g.restore();
    circle(g, W / 2 + 110, 460 + (k * 260 % 220), 12, RED); label(g, 1, 'бір қасық май', W / 2 + 140, 400, W / 2 + 420, 330, true, rv(0.25)); label(g, 2, 'от', W / 2 - 60, 680, W / 2 - 420, 560, false, rv(0.45));
    text(g, '«Аруаққа — бір тамшы май»', W / 2, H - 150, { font: SERIF, size: 40, color: TUSH, align: 'center', italic: 1 }); }
  if (p.sc === 'cups' || p.sc === 'ritual') { const n = p.sc === 'cups' ? 6 : 1; for (let i = 0; i < n; i++) inkCup(g, p.sc === 'cups' ? 420 + i * 220 : W / 2 + 230, 640, 1.3, { red: i === 5 || p.sc === 'ritual', bread: i === 5 || p.sc === 'ritual' });
    if (p.sc === 'cups') { label(g, '1–5', 'отбасы', 860, 590, 900, 420, false, rv(0.25)); label(g, 6, 'сыртта жүрген біреуге', 1520, 570, 1560, 380, true, rv(0.45)); text(g, '«Бір кесе ыстық шай ішсе, үйге кірмейді»', W / 2, H - 150, { font: SERIF, size: 40, color: TUSH, align: 'center' }); }
    else { inkFire(g, W / 2 - 300, 760, 1.1, t); circle(g, W / 2 - 300, 520 + (k * 200 % 160), 10, RED); label(g, 1, 'отқа май — Ұлжанға алғыс', W / 2 - 300, 560, W / 2 - 520, 330, true, rv(0.2)); label(g, 2, 'артық кесе — сыртта жүрген анауға', W / 2 + 230, 580, W / 2 + 120, 360, false, rv(0.45)); } }
  if (p.sc === 'threshold') { const B = () => { g.beginPath(); g.rect(360, 700, 1200, 90); }; B(); g.fillStyle = PAPER; g.fill(); hatch(g, B, 0.3, 8); B(); g.strokeStyle = TUSH; g.lineWidth = 4; g.stroke();
    const q = ez(k * 1.4), fx = lerp(520, 1240, q), ly = 560 - Math.sin(clamp(q) * Math.PI) * 140; const F = () => { g.beginPath(); g.roundRect(fx - 90, ly, 220, 110, 40); }; F(); g.fillStyle = PAPER; g.fill(); hatch(g, F, -0.6, 7); F(); g.stroke();
    label(g, 1, 'табалдырық', 1500, 720, 1600, 560, false, rv(0.2)); label(g, 2, 'баспай аттайды', fx + 100, ly + 40, fx + 260, ly - 120, true, rv(0.5)); text(g, '«Табалдырықта — үйдің шекарасы»', W / 2, H - 150, { font: SERIF, size: 40, color: TUSH, align: 'center' }); }
  if (p.sc === 'thing') { const T = () => { g.beginPath(); g.moveTo(W / 2, 260); g.quadraticCurveTo(W / 2 - 230, 500, W / 2 - 260, 860); g.lineTo(W / 2 + 260, 860); g.quadraticCurveTo(W / 2 + 230, 500, W / 2, 260); }; T(); g.fillStyle = alpha(RED, 0.9); g.fill(); hatch(g, T, 1.3, 10, '#4a0608', 2); T(); g.strokeStyle = TUSH; g.lineWidth = 3; g.stroke();
    for (const d of [-26, 26]) circle(g, W / 2 + d, 360, 10, '#ffffff'); g.strokeStyle = TUSH; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2 - 160, 520); g.lineTo(W / 2 - 420, 700); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(W / 2 - 420, 700); g.lineTo(W / 2 - 470 - i * 10, 680 + i * 18); g.stroke(); }
    label(g, 1, 'таныс адамның даусы', W / 2 + 40, 380, W / 2 + 420, 300, true, rv(0.2)); label(g, 2, 'ұзын қолдар', W / 2 - 400, 690, W / 2 - 600, 560, false, rv(0.4)); label(g, 3, 'есікті ашпа', W / 2 + 200, 820, W / 2 + 480, 740, true, rv(0.6)); }
  g.restore(); fx(g, t, info, p);
}

// ---------- title and cards ----------
function titleT(g, t, info, p) {
  const k = t / info.dur, hit = p.hitAt ?? 0.15; g.fillStyle = '#050304'; g.fillRect(0, 0, W, H);
  const c = { x: -120, y: 20, z: 1.1 + 0.04 * k }; room(g, c, t, { night: 1, fire: 0.25, knock: 0.6 * clamp(1 - k), cups: 0 }); darken(g, 0.55);
  const q = clamp((t - hit) / 0.18), s = lerp(1.6, 1, ez(q)); if (t >= hit) { g.save(); g.translate(W / 2, H * 0.47); g.scale(s, s); g.globalAlpha = q;
    text(g, 'ӘПКЕМ', 0, -40, { font: HEAVY, size: 190, color: '#f3efe6', align: 'center', weight: 900 }); text(g, 'ЕМЕС', 0, 150, { font: HEAVY, size: 190, color: '#d41a14', align: 'center', weight: 900 }); g.restore();
    text(g, 'қорқынышты әңгіме', W / 2, H * 0.47 + 250, { font: SERIF, size: 44, color: alpha('#d8cfc0', clamp((t - hit - 0.6) * 2)), align: 'center' }); }
  redFlash(g, clamp(1 - Math.abs(t - hit) / 0.2) * 0.7); fx(g, t, info, p);
}
function cardT(g, t, info, p) {
  const k = t / info.dur; g.fillStyle = '#050304'; g.fillRect(0, 0, W, H); const c = { x: 0, y: 0, z: 1 }; outside(g, c, t, { kind: p.kind || 'yard', storm: p.storm ?? 1 }).fg(g, c); darken(g, 0.6);
  text(g, p.text, W / 2, H * 0.52, { font: SERIF, size: 80, color: alpha('#efe6d6', clamp(k * 4) * clamp((1 - k) * 5)), align: 'center', weight: 700 }); fx(g, t, info, p);
}

export const TPL = {
  test(g, t, info, p) { const c = { x: 0, y: 0, z: 1 }; if (p.n === 0) { const st = room(g, c, t, { cups: 6, bread: 1, lamp: 1 }); const set = { rim: '#ffd0a0', key: '#FFB060', dir: [0.6, -0.8], lit: 0.75 };
    [['dauren', 520, -1, 'stand'], ['aigerim', R.tor, -1, 'sit'], ['aje', 1050, 1, 'sit'], ['father', 1250, -1, 'stand']].forEach(([w, x, f, pose], i) => person(g, actor({ who: w, x, f, pose, seed: i }, t, 2, {}, t, set))); }
    else if (p.n === 1) { const c2 = { x: 120, y: 40, z: 2.2 }; const st = room(g, c2, t, { cups: 6 }); const set = { rim: '#ffd0a0', key: '#FFB060', dir: [0.6, -0.8], lit: 0.8 }; layer(g, c2, 1, (x) => { person(x, actor({ who: 'aigerim', x: 1000, f: 1, walk: [900, 1150], seed: 1 }, t, 2, {}, t, set)); person(x, actor({ who: 'dauren', x: 1180, f: -1, seed: 2, fear: 0.8 }, t, 2, {}, t, set)); }); }
    else if (p.n === 2) cuT(g, t, { dur: 2, globalT: t }, { who: 'aigerim', turn: 0.35, two: { who: 'dauren', sx: 0.75, sy: 0.5, r: 200, turn: -0.4, kx: -1, fear: 0.9, tear: 1 }, sx: 0.32 });
    else cuT(g, t, { dur: 2, globalT: t }, { who: 'ulzhan', turn: -0.3, kx: -1, rim: '#9fd6e6', two: { who: 'aje', sx: 0.3, r: 210, turn: 0.35 }, sx: 0.68 }); }, room: sceneT(room, 'room'), out: sceneT(outside, 'out'), cu: cuT, ins: insT, petro: petroT, page: pageT, title: titleT, card: cardT };
