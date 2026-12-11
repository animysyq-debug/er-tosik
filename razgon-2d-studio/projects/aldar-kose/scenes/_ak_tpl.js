// АЛДАР КӨСЕ — shot templates. Every shot = set + actors (laid out as data) + camera (framing/angle/move on an anchor) + FX.
import { E, clamp, lerp, ease, prog, noise, rng, alpha, mix, circle, glow, radGrad, linGrad, layer, blurLayer, veil, text } from '/engine/core.js';
import { spring, impact, kText } from '/engine/motion.js';
import { INK, EYE, PAL, RIM, mouth, blink, redFlash, darken, skyGrad, fogBand, embers, smoke, flame, flick, godBeam, crows } from './_zh_core.js';
import { TAU, hole, hair, clawHand, finger, blizzard, gusts, breath, frostSpecks, withLayer, blobPath, eyeInHole, fingersOut, kese, oilLamp, lantern, footprints, glitch, tunnel, kilem, oyu } from './_ak_lib.js';
import { head, figure, horse, dog, cradle, ghostFace, demonFace } from './_ak_chars.js';
import { SETS, GY, PALS, snowFall } from './_ak_sets.js';
import { shotCam } from './_ak_cam.js';

const W = E.W, H = E.H;
// ---------- speech: mouth only for the character whose line is on ----------
function talk(p, who, gt) { const s = p.spk; if (!s || s[0] !== who) return 0; return mouth(gt, s[1] - 0.05, s[2] + 0.05); }
function hum(gt, k = 1) { return k * (0.25 + 0.25 * Math.sin(gt * 5.1) * Math.sin(gt * 2.3) + 0.15); }
const SKY = { bliz: 0, feast: 0, home: 0 };

// ---------- ACTS: lay out actors as data for time t; return { actors:[], anchors:{} } ----------
// actor: {k:'fig'|'horse'|'dog'|'rider'|'fn', o:{...}, d: depth (1 default)}
const cx = W / 2;
function rider(kind, extra = {}) { return (g, U) => figure(g, { kind, x: 4, y: 40, h: 118, f: 1, kneel: 0.75, ...extra, t: extra.t }); }
const ACTS = {
  sitter(t, p, s) { const snow = p.snowCover ?? 0; return { actors: [{ k: 'fig', o: { kind: 'saryRags', x: cx + (p.dx || 0), y: GY + 10, h: 430, f: p.f ?? 1, kneel: 1, lean: 0.9, yaw: p.yaw ?? 0.6, lit: p.lit ?? 0.05, smile: 0.9, frost: 1, t: 0.3, wind: p.wind ?? 0.3, armF: [0.35, -1.0], armB: [0.2, -0.9], seed: 4 } }, snow ? { k: 'fn', fn: (g) => { g.fillStyle = alpha('#e9eef6', 0.9); g.beginPath(); g.ellipse(cx + (p.dx || 0), GY + 6, 140, 60 * snow, 0, Math.PI, TAU); g.fill(); } } : null].filter(Boolean), anchors: { body: [cx + (p.dx || 0), GY + 10, 330], head: [cx + (p.dx || 0) + 30, GY - 300, 70] } }; },
  aldarWalk(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0) + f * (p.speed ?? 40) * t; return { actors: [{ k: 'fig', o: { kind: 'aldar', x, y: GY, h: 430, f, walk: t * 4.2, t, lit: p.lit ?? 0.12, snowFace: 1, smile: 0.8, mouth: hum(t + 5, p.sing ?? 0.7), yaw: p.yaw, rim: p.rim, eyes: p.eyes || 0, seed: 2 } }], anchors: { body: [x, GY, 430], head: [x + f * 6, GY - 400, 34] } }; },
  aldarFar(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0) + f * 26 * t; return { actors: [{ k: 'fig', d: 0.5, o: { kind: 'aldar', x, y: GY - 60, h: 200, f, walk: t * 4.2, t, lit: 0, seed: 3 } }], anchors: { body: [x, GY - 60, 200], head: [x, GY - 250, 18] } }; },
  aldarEmerge(t, p, s) { const x = cx + (p.dx || 0), k = clamp(t / (s.dur * 0.9)); return { actors: [{ k: 'fig', o: { kind: 'aldar', x: x - 60 * (1 - k), y: GY, h: 430, f: p.f ?? 1, walk: t * 4, t, lit: 0.05, seed: 5 }, a: 0.15 + 0.85 * k }, { k: 'fn', fn: (g) => { g.save(); g.globalAlpha = 0.7 * (1 - k); g.fillStyle = PALS.bliz[1]; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); } }], anchors: { body: [x, GY, 430], head: [x, GY - 400, 34] } }; },
  duoRide(t, p) { const sp = p.speed ?? 60, x0 = cx + (p.dx || 0) + sp * t, f = p.f ?? 1, xs = x0 * f + (f < 0 ? W : 0);
    return { actors: [
      { k: 'horse', o: { x: xs, y: GY, h: 300, f, gait: p.gait || 'trot', t, panic: 1, ears: -0.3, breath: 1, rider: rider('sary', { t, lit: 0.12, cold: 1, fear: 0.6, mouth: talk(p, 'sary', s_gt(p, t)), yaw: f * (p.saryLook ?? 0.8) }) } },
      { k: 'fig', o: { kind: 'aldar', x: xs - f * (p.gap ?? 210), y: GY + 30, h: 430, f, walk: t * 3.6, t, lit: 0.12, snowFace: 1, smile: 0.9, mouth: talk(p, 'aldar', s_gt(p, t)) || hum(t, p.sing ?? 0), yaw: f * (p.aldarLook ?? 0.8), seed: 7 } }],
      anchors: { body: [xs - f * 100, GY, 470], head: [xs - f * 200, GY - 380, 34], horseHead: [xs + f * 200, GY - 340, 60] } }; },
  saryRide(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0) + f * (p.speed ?? 70) * t; return { actors: [{ k: 'horse', o: { x, y: GY, h: 300, f, gait: p.gait || 'walk', t, breath: 1, headUp: p.headUp ?? 0, ears: p.ears ?? 1, panic: p.panic, rider: rider('sary', { t, lit: p.lit ?? 0.1, cold: p.cold ?? 1, yaw: f * (p.look ?? 0.7), fear: p.fear ?? 0, mouth: talk(p, 'sary', s_gt(p, t)), armF: [0.9, -1.3] }) } }], anchors: { body: [x, GY, 470], head: [x, GY - 450, 34], horseHead: [x + f * 200, GY - 340, 60] } }; },
  horseStop(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0), pull = Math.max(0, Math.sin(t * 3)) * 0.3; return { actors: [{ k: 'horse', o: { x, y: GY, h: 300, f, gait: p.rear ? 'rear' : 'stand', rearK: spring(t, 0.15, { freq: 1.4 }) * 0.6, t, headUp: 0.6 + pull, ears: 1, panic: 1, breath: 1, rider: rider('sary', { t, lit: 0.1, cold: 1, armF: [1.2 + pull, -1.4], lean: -0.4, fear: 0.5, mouth: talk(p, 'sary', s_gt(p, t)) }) } }], anchors: { body: [x, GY, 470], head: [x - f * 10, GY - 450, 34], horseHead: [x + f * 200, GY - 380, 60] } }; },
  aldarCircle(t, p, s) { const a = (p.a0 ?? 0) + t * 0.9, r = 330, x = cx + Math.cos(a) * r, z = Math.sin(a), d = 1 + z * 0.18; const hf = Math.cos(a) > 0 ? -1 : 1;
    const acts = [{ k: 'horse', o: { x: cx - 20, y: GY, h: 300, f: hf, gait: 'stand', t, headUp: 0.3, ears: -1, panic: 1, breath: 1, rider: rider('sary', { t, lit: 0.1, cold: 1, fear: 0.9 }) } }];
    const al = { k: 'fig', o: { kind: 'aldar', x, y: GY + z * 40, h: 430 * d, f: -Math.sin(a) > 0 ? 1 : -1, walk: t * 3.8, t, lit: 0.1, snowFace: 1, smile: 0.9, mouth: hum(t, 0.4) } };
    z < 0 ? acts.unshift(al) : acts.push(al); return { actors: acts, anchors: { body: [cx, GY, 480], head: [x, GY - 380, 34], horseHead: [cx - 20 + hf * 200, GY - 360, 60] } }; },
  aldarStroke(t, p) { const f = p.f ?? -1, x = cx + (p.dx || 0), st = Math.sin(t * 2) * 0.15; return { actors: [
      { k: 'horse', o: { x: x - f * 250, y: GY, h: 300, f, gait: 'stand', t, headUp: 0.1, ears: -1, panic: 1, wind: 0.2, rider: rider('sary', { t, lit: 0.1, cold: 1, fear: 1 }) } },
      { k: 'fig', o: { kind: 'aldar', x: x + f * 10, y: GY + 10, h: 430, f: -f, t, lit: 0.15, armF: [1.7 + st, -0.4], smile: 0.9, mouth: talk(p, 'aldar', s_gt(p, t)), yaw: -f * 0.7, snowFace: 1, seed: 8 } }],
      anchors: { body: [x - f * 120, GY, 460], head: [x, GY - 390, 34], horseHead: [x - f * 50, GY - 360, 60], hand: [x - f * 120, GY - 300, 40] } }; },
  aldarArms(t, p) { const x = cx + (p.dx || 0), k = spring(t, 0.2, { freq: 1.6, damp: 0.5 }), f = p.f ?? -1; return { actors: [{ k: 'fig', o: { kind: 'aldar', x, y: GY, h: 450, f, t, lit: 0.18, armF: [lerp(0.1, 2.3, k), lerp(-0.2, 0.1, k)], armB: [lerp(-0.1, -2.3, k), 0.1], smile: 1, mouth: talk(p, 'aldar', s_gt(p, t)), yaw: f * 0.3, snowFace: 1, eyes: p.eyes || 0, wind: 1.8, seed: 9 } }], anchors: { body: [x, GY, 450], head: [x, GY - 420, 36] } }; },
  aldarLean(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0), k = ease.inOut(clamp(t / 0.8)); return { actors: [
      { k: 'horse', o: { x: x + f * 120, y: GY, h: 300, f, gait: 'walk', t, breath: 1, rider: rider('sary', { t, lit: 0.12, cold: 1, fear: 0.8, yaw: -0.8 * f }) } },
      { k: 'fig', o: { kind: 'aldar', x: x - f * (80 - k * 60), y: GY + 20, h: 440, f, walk: t * 3, t, lean: 0.9 * k, lit: 0.15, smile: 0.7, mouth: talk(p, 'aldar', s_gt(p, t)), snowFace: 1, armF: [1.2 * k, -1.2] } }],
      anchors: { body: [x + f * 40, GY, 470], head: [x - f * 30, GY - 400, 34], horseHead: [x + f * 320, GY - 340, 60] } }; },
  aldarAway(t, p, s) { const f = p.f ?? 1, x = cx + (p.dx || 0) + f * 50 * t, k = clamp(t / s.dur); return { actors: [{ k: 'fig', a: 1 - k * 0.6, o: { kind: 'aldar', x, y: GY - 30 * k, h: 430 - 120 * k, f, walk: t * 4, t, lit: 0.05, yaw: p.yaw, mouth: hum(t, 0.8), seed: 11 } }], anchors: { body: [x, GY, 400], head: [x, GY - 380, 32] } }; },
  aldarStop(t, p) { const x = cx + (p.dx || 0), wk = t < 0.35 ? t * 4 : null; return { actors: [{ k: 'fig', o: { kind: 'aldar', x, y: GY, h: 440, f: p.f ?? 1, walk: wk, t, lit: 0.06, yaw: p.yaw ?? -0.2, seed: 12, eyes: p.eyes || 0 } }], anchors: { body: [x, GY, 440], head: [x, GY - 410, 34] } }; },
  aldarTurn(t, p, s) { const x = cx + (p.dx || 0), k = ease.inOut(clamp(t / (s.dur * 0.85))); return { actors: [{ k: 'fig', o: { kind: 'aldar', x, y: GY, h: 440, f: k < 0.5 ? (p.f ?? 1) : -(p.f ?? 1), t, lit: 0.25, yaw: lerp(p.f ?? 1, -(p.f ?? 1) * 0.3, k), smile: 0.7 * k, mouth: talk(p, 'aldar', s_gt(p, t)), snowFace: 1, seed: 13 } }], anchors: { body: [x, GY, 440], head: [x, GY - 410, 34] } }; },
  standoff(t, p) { const x = cx + (p.dx || 0); return { actors: [
      { k: 'fig', o: { kind: p.who2 || 'sary', x: x - 220, y: GY, h: 440, f: 1, t, lit: 0.18, cold: 1, fear: 0.7, mouth: talk(p, 'sary', s_gt(p, t)), armF: p.offer ? [1.5, -0.3] : undefined, seed: 14 } },
      { k: 'fig', o: { kind: p.who1 || 'aldar', x: x + 220, y: GY, h: 440, f: -1, t, lit: 0.18, smile: 0.8, mouth: talk(p, 'aldar', s_gt(p, t)), snowFace: 1, armF: p.coatOut ? [1.4, -0.2] : undefined, seed: 15 } }],
      anchors: { body: [x, GY, 470], head: [x + 220, GY - 410, 34], head2: [x - 220, GY - 410, 34] } }; },
  coatOff(t, p, s) { const x = cx + (p.dx || 0), k = ease.inOut(clamp(t / s.dur)); return { actors: [
      { k: 'fn', fn: (g) => { glow(g, x, GY - 230, 260, '#000', 0); g.save(); g.globalAlpha = 0.85; g.fillStyle = radGrad(g, x, GY - 230, 10, 230, [INK, alpha(INK, 0)]); g.beginPath(); g.ellipse(x, GY - 230, 120, 240, 0, 0, TAU); g.fill(); g.restore(); eyeInHole(g, x - 14, GY - 380, 10, t, 1, EYE, 2); eyeInHole(g, x + 14, GY - 380, 10, t, 1, EYE, 3); } },
      { k: 'fig', o: { kind: 'aldar', x: x + 120 * k, y: GY, h: 440, f: -1, t, lit: 0.05, armF: [1.8, -0.4], holes: true, yaw: -0.4, seed: 16 }, a: 1 - k * 0.3, clip: k } ],
      anchors: { body: [x, GY, 450], head: [x, GY - 390, 40] } }; },
  furOn(t, p) { const x = cx + (p.dx || 0); return { actors: [{ k: 'fig', o: { kind: 'aldar', over: { coat: 'fur', holes: 0, w: 1.15 }, x, y: GY, h: 440, f: p.f ?? 1, t, lit: 0.3, smile: 1, mouth: talk(p, 'aldar', s_gt(p, t)), snowFace: 1, armB: [0.5, -1.2], armF: [-0.3, -1.4], seed: 17, rim: '#FFB070' } }], anchors: { body: [x, GY, 440], head: [x, GY - 410, 34] } }; },
  ragsOn(t, p, s) { const x = cx + (p.dx || 0), k = ease.inOut(clamp(t / s.dur)); return { actors: [{ k: 'fig', o: { kind: 'saryRags', x, y: GY, h: 430, f: p.f ?? -1, t, lit: 0.15, cold: 1, armF: [lerp(2.4, 0.4, k), -0.6], armB: [lerp(-2.2, -0.3, k), -0.4], fear: 0.4, yaw: p.yaw, seed: 18 } }], anchors: { body: [x, GY, 430], head: [x, GY - 400, 34] } }; },
  aldarMount(t, p) { const x = cx + (p.dx || 0), f = p.f ?? 1; return { actors: [{ k: 'horse', o: { x, y: GY, h: 300, f, gait: p.gait || 'stand', t, headUp: -0.2, ears: -1, wind: 0.4, reins: false, rider: rider('aldar', { t, over: { coat: 'fur', holes: 0, w: 1.15 }, lit: 0.12, smile: 1, mouth: talk(p, 'aldar', s_gt(p, t)) || hum(t, p.sing ?? 0), yaw: p.yaw ?? f * 0.3 }) } }], anchors: { body: [x, GY, 470], head: [x, GY - 450, 34], horseHead: [x + f * 200, GY - 330, 60] } }; },
  saryAlone(t, p) { const f = p.f ?? 1, x = cx + (p.dx || 0) + f * 24 * t; return { actors: [{ k: 'fig', o: { kind: 'saryRags', x, y: GY + 18, h: 420, f, walk: t * 2.6, t, lit: p.lit ?? 0.1, cold: 1, lean: 0.4, fear: 0.6, frost: 0.6, seed: 19, newHole: p.newHole || 0, eyes: p.eyes || 0 } }], anchors: { body: [x, GY, 420], head: [x, GY - 390, 34] } }; },
  saryTear(t, p) { const x = cx + (p.dx || 0), a = Math.sin(t * 9) * 0.35; return { actors: [{ k: 'fig', o: { kind: 'saryRags', x, y: GY, h: 430, f: p.f ?? 1, t, lit: 0.15, cold: 1, armF: [2.6 + a, -1.9], armB: [2.4 - a, -1.7], fear: 1, mouth: 0.5, lean: 0.3, seed: 20, fingers: p.fingers || 0, eyes: p.eyes || 0 } }], anchors: { body: [x, GY, 430], head: [x, GY - 400, 34] } }; },
  saryKneel(t, p, s) { const x = cx + (p.dx || 0), k = spring(t, 0.05, { freq: 2.2, damp: 0.5 }); return { actors: [{ k: 'fig', o: { kind: 'saryRags', x, y: GY + 10, h: 430, f: p.f ?? 1, t, lit: 0.1, cold: 1, kneel: clamp(k), lean: 0.6, fear: 0.6, frost: 0.8, mouth: p.humming ? hum(t, 0.6) : 0, seed: 21, newHole: p.newHole || 0 } }, p.snowCover ? { k: 'fn', fn: (g) => { g.fillStyle = alpha('#e9eef6', 0.85); g.beginPath(); g.ellipse(x, GY + 8, 160, 70 * p.snowCover, 0, Math.PI, TAU); g.fill(); } } : null].filter(Boolean), anchors: { body: [x, GY, 360], head: [x + 20, GY - 330, 34] } }; },
  riderLantern(t, p) { const x = cx + (p.dx || 0) + 30 * t, d = p.near ? 1 : 0.55; return { actors: [{ k: 'horse', d, o: { x, y: GY - (p.near ? 0 : 70), h: p.near ? 300 : 150, f: p.f ?? 1, gait: 'walk', t, ears: -1, rider: (g, U) => { figure(g, { kind: 'aldar', over: { coat: 'fur', holes: 0, w: 1.15 }, x: 4, y: 40, h: 118, f: 1, kneel: 0.75, t, lit: 0.1, armF: [1.6, -0.2], mouth: hum(t, 1), smile: 1 }); lantern(g, 46, -64, 0.9, t, { swing: 0.25 }); } } }], anchors: { body: [x, GY, p.near ? 470 : 240], head: [x, GY - 300, 30] } }; },
  feastFur(t, p) { const x = cx + (p.dx || 0), st = Math.sin(t * 2.2); return { actors: [{ k: 'fig', o: { kind: 'sary', x, y: GY + 10, h: 470, f: p.f ?? 1, t, kneel: p.stand ? 0 : 1, lit: 0.45, key: '#FFB060', rim: RIM.fire, armF: [1.3 + st * 0.2, -1.4], smile: 0.6, mouth: talk(p, 'sary', s_gt(p, t)) || (p.laugh ? 0.5 + 0.4 * Math.sin(t * 14) : 0), yaw: (p.f ?? 1) * 0.5, flush: 1, seed: 22 } }], anchors: { body: [x, GY, 470], head: [x + 10, GY - 420, 36], hand: [x + 60, GY - 260, 40] } }; },
  ajeGrab(t, p) { const x = cx + (p.dx || 0), k = spring(t, 0.1, { freq: 2.5 }); return { actors: [
      { k: 'fig', o: { kind: 'sary', x: x + 100, y: GY, h: 470, f: 1, t, lit: 0.35, key: '#FFB060', rim: RIM.fire, armB: [-0.6 - 0.4 * k, -0.2], yaw: -0.6 + k * 0.3, mouth: talk(p, 'sary', s_gt(p, t)), seed: 23 } },
      { k: 'fig', o: { kind: 'aje', x: x - 120, y: GY, h: 380, f: 1, t, lit: 0.45, key: '#FFB060', rim: RIM.fire, armF: [1.4 * k, -0.4], mouth: talk(p, 'aje', s_gt(p, t)), yaw: 0.7, seed: 24 } }],
      anchors: { body: [x, GY, 470], head: [x - 100, GY - 350, 32], head2: [x + 110, GY - 440, 36], hand: [x, GY - 260, 40] } }; },
  saryMount(t, p) { const x = cx + (p.dx || 0), f = p.f ?? 1; return { actors: [{ k: 'horse', o: { x, y: GY, h: 300, f, gait: t > 0.4 ? 'walk' : 'stand', t, breath: 1, headUp: 0.2, rider: rider('sary', { t, lit: 0.18, smile: 0.4, cold: 1, mouth: talk(p, 'sary', s_gt(p, t)), yaw: -f * 0.5, rim: RIM.moon }) } }], anchors: { body: [x, GY, 470], head: [x, GY - 450, 34], horseHead: [x + f * 200, GY - 340, 60] } }; },
  dogRun(t, p) { const f = p.f ?? 1, stop = p.stop ? clamp((t - (p.stopAt ?? 0.3)) * 6) : 0, x = cx + (p.dx || 0) + f * 200 * Math.min(t, p.stop ? (p.stopAt ?? 0.3) : 9); return { actors: [{ k: 'dog', o: { x, y: GY + 20, h: 150, f, t, run: !stop, bark: stop ? 0 : 1, earsFlat: stop, cold: 1 } }], anchors: { body: [x, GY + 20, 420], head: [x + f * 70, GY - 70, 40] } }; },
  wifeDoor(t, p) { const x = cx + (p.dx || 0); return { actors: [{ k: 'fig', o: { kind: 'wife', x, y: GY, h: 440, f: p.f ?? 1, t, lit: 0.45, mouth: talk(p, 'wife', s_gt(p, t)), fear: 0.4, yaw: (p.f ?? 1) * 0.5, armF: [0.9, -1.6], seed: 25 } }], anchors: { body: [x, GY, 440], head: [x, GY - 410, 34] } }; },
  wifeWait(t, p) { const x = cx + (p.dx || 0); return { actors: [
      { k: 'fig', o: { kind: 'wife', x, y: GY + 10, h: 420, f: p.f ?? 1, t, kneel: 1, lit: 0.3, yaw: 0.4, armF: [0.6, -1.4], blink: blink(t, 4), seed: 26 } },
      { k: 'fn', fn: (g) => { g.fillStyle = INK; g.beginPath(); g.ellipse(x + 300, GY + 6, 110, 26, 0, 0, TAU); g.fill(); head(g, { who: 'boy', x: x + 380, y: GY - 14, r: 26, yaw: -0.2, lit: 0.25, blink: true, t, tilt: 1.3, neck: false }); } }],
      anchors: { body: [x + 120, GY, 420], head: [x, GY - 330, 32] } }; },
  boyWake(t, p) { const x = cx + (p.dx || 0), k = spring(t, 0.1, { freq: 1.8 }); return { actors: [{ k: 'fig', o: { kind: 'boy', x, y: GY + 10, h: 320, f: p.f ?? -1, t, kneel: 1, lit: 0.35, yaw: lerp(0, -0.9, clamp(k)), mouth: talk(p, 'boy', s_gt(p, t)), fear: 0.5, seed: 27 } }], anchors: { body: [x, GY, 320], head: [x, GY - 270, 30] } }; },
  wifeHush(t, p) { const x = cx + (p.dx || 0), k = spring(t, 0.05, { freq: 3 }); return { actors: [
      { k: 'fig', o: { kind: 'boy', x: x + 70, y: GY + 10, h: 320, f: -1, t, kneel: 1, lit: 0.3, fear: 1, yaw: -0.7, seed: 28 } },
      { k: 'fig', o: { kind: 'wife', x: x - 60, y: GY + 10, h: 420, f: 1, t, kneel: 1, lit: 0.35, armF: [lerp(0.4, 1.9, clamp(k)), -0.9], mouth: talk(p, 'wife', s_gt(p, t)), fear: 0.8, yaw: 0.2, look: [-1, 0], seed: 29 } }],
      anchors: { body: [x, GY, 420], head: [x - 40, GY - 330, 32], head2: [x + 70, GY - 260, 30] } }; },
  menFind(t, p) { const acts = []; for (let i = 0; i < 3; i++) { const x = cx - 520 + i * 260 + 30 * t; acts.push({ k: 'horse', o: { x, y: GY + i * 12, h: 260, f: 1, gait: 'walk', t: t + i, pale: 0.4, rim: '#F2EEE4', rider: rider('guest', { t: t + i, lit: 0.15, rim: '#F2EEE4', mouth: 0.2 * Math.abs(Math.sin(t * 4 + i)) }) } }); }
    acts.push({ k: 'fig', o: { kind: 'saryRags', x: cx + 420, y: GY + 10, h: 380, f: -1, kneel: 1, lean: 0.9, t: 0.3, lit: 0.05, wind: 0.2, armF: [0.35, -1.0], rim: '#F2EEE4' } }); return { actors: acts, anchors: { body: [cx, GY, 420], head: [cx + 440, GY - 280, 30] } }; },
  wifeKneel(t, p) { const x = cx + (p.dx || 0), k = ease.inOut(clamp(t / 1.2)); return { actors: [
      { k: 'fig', o: { kind: 'saryRags', x: x + 150, y: GY + 10, h: 400, f: -1, kneel: 1, lean: 0.9, t: 0.3, lit: 0.06, wind: 0.2, armF: [0.35, -1.0], rim: '#F2EEE4' } },
      { k: 'fig', o: { kind: 'wife', x: x - 110, y: GY + 10, h: 420, f: 1, t, kneel: k, lit: 0.35, rim: '#F2EEE4', armF: [lerp(0.3, 1.6, k), -0.3], fear: 0.6, tear: 1, seed: 30 } }],
      anchors: { body: [x, GY, 420], head: [x - 100, GY - 330, 32], hand: [x + 40, GY - 200, 40] } }; },
  ajeArrive(t, p) { const x = cx + (p.dx || 0) - 30 * t; return { actors: [{ k: 'fig', o: { kind: 'aje', x, y: GY, h: 390, f: -1, walk: t * 2.2, t, lit: 0.3, rim: p.rim || '#F2EEE4', mouth: talk(p, 'aje', s_gt(p, t)), yaw: -0.7, seed: 31 } }], anchors: { body: [x, GY, 390], head: [x, GY - 360, 32] } }; },
  pyre(t, p) { return { actors: [{ k: 'fn', fn: (g) => pyreFn(g, t, p) }], anchors: { body: [cx, GY, 360], head: [cx, GY - 200, 60] } }; },
  ashEmpty(t, p) { return { actors: [{ k: 'fn', fn: (g) => { g.fillStyle = '#2a2826'; g.beginPath(); g.ellipse(cx, GY + 30, 200, 40, 0, 0, TAU); g.fill(); const r = rng(5); for (let i = 0; i < 30; i++) { g.fillStyle = alpha('#555', 0.6); g.fillRect(cx + (r() - 0.5) * 300, GY + 20 + (r() - 0.5) * 40, 6, 3); }
      footprints(g, cx + 120, GY + 40, cx + 1400, GY - 10, 16, { s: 1.2, col: 'rgba(40,44,52,.6)' }); } }], anchors: { body: [cx, GY, 300], head: [cx + 300, GY, 80] } }; },
  nextWinter(t, p, s) { const k = clamp(t / s.dur), sc = lerp(0.6, 1.25, k); return { actors: [{ k: 'fig', o: { kind: 'aldar', x: cx + (p.dx || 0), y: GY + 40 * k, h: 430 * sc, f: 1, walk: t * 4, t, yaw: 0.15, lit: 0.12, smile: 1, mouth: hum(t, 1), snowFace: 1, nHoles: 15, seed: 33 } }], anchors: { body: [cx, GY, 430], head: [cx, GY - 400, 34] } }; },
  crowdLaugh(t, p) { return { actors: [], anchors: { body: [cx, GY, 300], head: [cx, GY - 270, 30] } }; },
  emptyRoad(t, p) { return { actors: [], anchors: { body: [cx + (p.dx || 0), GY, 300], head: [cx, GY - 300, 40] } }; },
};
function s_gt(p, t) { return (p._t0 || 0) + t; }
function pyreFn(g, t, p) {
  // wood pile, the ragged coat on top refusing to burn, wet hiss steam
  const x = cx, y = GY; g.save(); g.fillStyle = INK; for (let i = 0; i < 9; i++) { g.save(); g.translate(x + (i - 4) * 26, y - 20 - (i % 3) * 22); g.rotate((i % 2 ? 0.3 : -0.3)); g.fillRect(-120, -8, 240, 16); g.restore(); }
  for (let i = 0; i < 5; i++) flame(g, x + (i - 2) * 60, y - 30, 1.3 + (i % 2) * 0.3, t + i, i + 1);
  figure(g, { kind: 'saryRags', x, y: y - 70, h: 300, f: 1, kneel: 1, lean: 0.9, t: 0.3, lit: 0, rim: '#FFB060', armF: [0.35, -1], headWho: 'sary', holes: true, cut: false, eyes: p.eyes || 0 });
  const ph = (t * 0.7) % 1; g.globalAlpha = 0.45; g.fillStyle = radGrad(g, x, y - 260 - ph * 120, 0, 120, ['#dfe6ee', 'rgba(223,230,238,0)']); g.beginPath(); g.arc(x, y - 260 - ph * 120, 120, 0, TAU); g.fill(); g.restore();
}

// ---------- the SCENE template (wide → close) ----------
function drawActors(g, cam, list, t) {
  for (const a of list) { const d = a.d ?? 1; layer(g, cam, d, (x) => { x.save(); if (a.a != null) x.globalAlpha = clamp(a.a);
      if (a.k === 'fig') figure(x, { ...a.o }); else if (a.k === 'horse') horse(x, a.o); else if (a.k === 'dog') dog(x, a.o); else if (a.k === 'fn') a.fn(x); x.restore(); }); }
}
export function scene(g, t, info, p) {
  const s = { dur: info.dur }; p._t0 = info.globalT - t;
  const act = (ACTS[p.act] || ACTS.emptyRoad)(t, p, s);
  const an = act.anchors[p.foc || 'body'] || act.anchors.body;
  const isHead = (p.foc || 'body').startsWith('head') || p.foc === 'horseHead' || p.foc === 'hand';
  const h = isHead ? an[2] * 2.6 : an[2];
  const cam = shotCam(t, info.dur, { fr: p.fr, ang: p.ang, move: p.move, ax: an[0], ay: isHead ? an[1] + h * 0.5 : an[1], h, sx: p.sx ?? 0.5, sy: p.sy, seed: p.seed || 1, kick: p.kick, shake: p.shake });
  // close framings: blur the set behind (depth of field)
  const close = ['MCU', 'CU', 'ECU'].includes(p.fr);
  const setFn = SETS[p.set] || SETS.bliz; let ctx;
  if (close) { blurLayer(g, p.blur ?? 10, (x) => { ctx = setFn(x, cam, t, { v: p.sv, ...(p.so || {}) }); }); } else ctx = setFn(g, cam, t, { v: p.sv, ...(p.so || {}) });
  const rim = ctx.rim;
  for (const a of act.actors) if (a.o) { a.o.rim = a.o.rim || rim; if (a.k === 'horse' && p.set !== 'thaw' && p.set !== 'feast') a.o.rim = a.o.rim || rim; }
  drawActors(g, cam, act.actors, t);
  // weather in front: in close-ups draw it at screen scale so flakes stay flakes
  if (close) { if (p.set === 'bliz' || p.set === 'void') { blizzard(g, t, { n: 90, a: 0.5, near: 1.5, seed: 31 }); gusts(g, t, { a: 0.2, col: ctx.pal[0] }); } else if (p.set === 'aul' || p.set === 'yurtExt') snowFall(g, t, 0.5); }
  else if (ctx.fg) ctx.fg(g, cam);
  fx(g, t, info, p);
}
// ---------- full-frame FX shared by all templates ----------
export function fx(g, t, info, p) {
  if (p.red) redFlash(g, Math.max(0, 1 - (t - (p.redAt ?? 0)) * 3) * (t >= (p.redAt ?? 0) ? 1 : 0) * p.red);
  if (p.glitch) glitch(g, info.globalT, p.glitch * (t < 0.4 ? 1 : 0.3), 3);
  if (p.flicker) { const f = noise(info.globalT * 18, 2); if (f > 0.55) darken(g, 0.35 * p.flicker); }
  if (p.tunnel) tunnel(g, W / 2, H / 2, H * 0.45 * p.tunnel);
  if (p.dark) darken(g, p.dark);
  if (p.text) { const [str, col] = p.text; kText(g, t, str, W / 2, H * 0.42, { start: 0.08, mode: 'slam', size: 150, font: 'PT Serif', weight: 700, color: col || '#EFE6D2', glow: 20, glowColor: 'rgba(255,60,40,.5)' }); }
}

// ---------- FACE close-up (detailed head, angle, light, lip sync) ----------
export function face(g, t, info, p) {
  const gt = info.globalT, who = p.who || 'aldar';
  const set = SETS[p.set] || SETS.bliz; const bgCam = { x: (p.bgx || 0) + noise(t * 0.3, 2) * 20 + t * (p.pan || 12), y: p.bgy || -60, z: 1.15, r: 0 };
  let ctx; blurLayer(g, p.blur ?? 14, (x) => { ctx = set(x, bgCam, t, { v: p.sv, ...(p.so || {}) }); });
  const key = p.key || (p.set === 'feast' || p.set === 'home' ? '#FFB060' : '#cfe0ff'), rim = mix(key, '#fff', 0.3);
  const R = { ECU: 330, CU: 215, MCU: 150, ECUm: 560 }[p.fr] || 215;
  const cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'creep', ax: W / 2, ay: H, h: H, seed: p.seed || 3, kick: p.kick, ang: p.ang });
  const k = ease.inOut(clamp(t / Math.max(0.2, (p.turnDur ?? info.dur * 0.6))));
  const yaw = p.yaw1 != null ? lerp(p.yaw0 ?? 0, p.yaw1, k) : (p.yaw ?? 0.3);
  const cxh = W * (p.sx ?? 0.5) + (p.fr === 'ECU' ? -yaw * 120 : 0), cyh = H * (p.fr === 'ECU' ? 0.40 : p.fr === 'ECUm' ? 0.05 : p.fr === 'MCU' ? 0.36 : 0.40) + (p.dy || 0);
  const sp = talk(p, p.spkAs || who, gt), sing = p.sing ? hum(gt, p.sing) : 0;
  layer(g, cam, 1, (x) => {
    // QC: a real torso under every close-up head (shoulders, chapan, collar, trim), never a floating head
    bust(x, who, cxh, cyh, R, yaw || 0, key, rim, p, t);
    const eyes = p.eyes || (p.redAt != null && t > p.redAt ? 'red' : undefined);
    head(x, { who, x: cxh, y: cyh, r: R, yaw, lit: p.lit ?? 0.8, key, rim, ldir: p.ldir, t, mouth: Math.max(sp, sing, p.mouth || 0) + (p.scream ? 0 : 0), scream: p.scream, smile: p.smile, blink: p.noBlink ? false : blink(t, 3.1, p.seed || 0), look: p.look ? [lerp(p.look[0], p.look[2] ?? p.look[0], k), p.look[1]] : [0, 0], frost: p.frostGrow ? clamp(t / info.dur) * p.frostGrow : (p.frost || 0), fear: p.fear, eyes, snowFace: p.snowFace, tear: p.tear, angry: p.angry, tilt: p.tilt || 0, flush: p.flush, neck: false });
    if (p.breath) breath(x, cxh + Math.sign(yaw || 1) * R * 0.75, cyh + R * 0.55, t, { dir: Math.sign(yaw || 1), s: R / 60, a: 0.8, per: p.breathPer || 2.2 });
    if (p.hand) { const hk = spring(t, p.handAt ?? 0.2, { freq: 2.4 }); x.save(); x.globalAlpha = clamp(hk * 2); x.fillStyle = mix('#c79a78', INK, 0.4); x.beginPath(); x.ellipse(cxh + R * (1.3 - hk * 0.95), cyh + R * 0.55, R * 0.42, R * 0.28, -0.2, 0, TAU); x.fill(); x.restore(); }
  });
  if (p.fg !== false && (p.set === 'bliz' || p.set === 'void')) { blizzard(g, t, { n: 110, a: 0.5, near: 1.6, seed: 13 }); }
  fx(g, t, info, p);
}

// ---------- COAT MACRO: felt fabric surface with holes (frost, wind, eyes, fingers, faces) ----------
export function holes(g, t, info, p) {
  const v = p.v || 'frost', key = p.key || '#b8cbea', gt = info.globalT;
  const cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'panR', ax: W / 2, ay: H, h: H, seed: p.seed || 5, kick: p.kick, ang: p.ang });
  layer(g, cam, 1, (x) => {
    // felt / wool texture: dark warm-black with fibres and patches, lit from one side
    x.fillStyle = linGrad(x, -W * 0.5, 0, W * 1.5, H, [mix('#3a3030', INK, 0.35), mix('#1a1414', INK, 0.2), '#080506']); x.fillRect(-W, -H, W * 3, H * 3);
    const r = rng(p.seed || 7); x.lineWidth = 1.2;
    for (let i = 0; i < 900; i++) { const xx = -W * 0.3 + r() * W * 1.6, yy = -H * 0.3 + r() * H * 1.6, a = r() * TAU, L = 6 + r() * 18; x.strokeStyle = alpha(r() < 0.5 ? '#5a4a42' : '#000', 0.35); x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + Math.cos(a) * L, yy + Math.sin(a) * L); x.stroke(); }
    for (let i = 0; i < 6; i++) { const xx = r() * W, yy = r() * H; x.fillStyle = alpha(r() < 0.5 ? '#2a1c18' : '#3c2a22', 0.8); x.save(); x.translate(xx, yy); x.rotate(r()); x.fillRect(-90, -60, 180, 120); x.setLineDash([8, 7]); x.strokeStyle = alpha('#8a7a6a', 0.5); x.lineWidth = 2; x.strokeRect(-86, -56, 172, 112); x.setLineDash([]); x.restore(); } // patches + stitches
    x.fillStyle = radGrad(x, W * (p.lx ?? 0.2), H * 0.2, 0, W * 0.9, [alpha(key, 0.22), alpha(key, 0)]); x.fillRect(-W, -H, W * 3, H * 3);
    const HL = p.layout || [[0.5, 0.5, 1]]; const n = p.n || HL.length;
    const hs = n > 1 ? hlayout(n, p.seed || 7) : HL;
    hs.forEach(([fx, fy, s], i) => {
      const hx = W * fx, hy = H * fy, rx = 150 * s * (p.size || 1), ry = 115 * s * (p.size || 1), lip = mix(key, '#fff', 0.5);
      const reveal = p.stagger ? clamp((t - i * p.stagger) * 4) : 1; if (reveal <= 0) return;
      x.save(); x.globalAlpha = reveal;
      const inner = v === 'warm' ? '#5a2a10' : v === 'dark' ? '#000' : '#020103';
      hole(x, hx, hy, rx, ry, { seed: i + 2 + (p.seed || 0), t, lip, frost: v === 'warm' ? 0.2 : 1, inner, u: 1 });
      x.save(); blobPath(x, hx, hy, rx * 0.92, ry * 0.92, i + 2 + (p.seed || 0)); x.clip();
      if (v === 'wind' || v === 'frost') { blizzard(x, t + i, { n: 60, a: 0.7, wind: 1.3 }); }
      if (v === 'sky') { x.fillStyle = linGrad(x, 0, hy - ry, 0, hy + ry, [PALS.bliz[3], PALS.bliz[1]]); x.fillRect(hx - rx, hy - ry, rx * 2, ry * 2); blizzard(x, t + i, { n: 40, a: 0.8 }); }
      if (v === 'warm') { glow(x, hx, hy, rx * 1.4, '#ff9a4a', 0.45 * (0.8 + 0.2 * noise(t * 2, i))); }
      if (v === 'eye' || (v === 'mix' && i % 3 === 0)) eyeInHole(x, hx + noise(t, i) * rx * 0.2, hy, Math.min(rx, ry) * 0.55, t, 1, p.eyeCol || EYE, i);
      if (v === 'face' || (v === 'mix' && i % 3 === 1)) { const who = ['ghostOld', 'ghostYoung', 'ghostWoman'][(i + (p.who0 || 0)) % 3]; const lean = p.lunge ? spring(t, p.lunge, { freq: 2 }) : 0.6 + 0.1 * Math.sin(t + i);
        head(x, { who, x: hx, y: hy + ry * (0.9 - lean * 0.6), r: Math.min(rx, ry) * (0.7 + lean * 0.3), yaw: noise(t * 0.4, i) * 0.4, lit: 0.85, key, t: t + i, mouth: p.whisper ? 0.3 + 0.3 * Math.abs(Math.sin(gt * 7 + i)) : 0.1, scream: p.scream && i === 0, neck: false }); }
      if (v === 'fingers' || (v === 'mix' && i % 3 === 2)) fingersOut(x, hx, hy + ry * 0.2, Math.min(rx, ry) * 0.9, t, 1, i);
      if (v === 'frostface') { x.strokeStyle = alpha('#ffffff', 0.75); x.lineWidth = 2; const fr2 = rng(i + 3); for (let k2 = 0; k2 < 30; k2++) { const a = fr2() * TAU, rr = fr2() * rx * 0.8; x.beginPath(); x.moveTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * 0.8); x.lineTo(hx + Math.cos(a) * rr + (fr2() - 0.5) * 20, hy + Math.sin(a) * rr * 0.8 + (fr2() - 0.5) * 20); x.stroke(); }
        // a face made of frost lines: eye sockets + open mouth
        x.fillStyle = alpha('#ffffff', 0.25); x.beginPath(); x.ellipse(hx - rx * 0.28, hy - ry * 0.15, rx * 0.12, ry * 0.14, 0, 0, TAU); x.ellipse(hx + rx * 0.28, hy - ry * 0.15, rx * 0.12, ry * 0.14, 0, 0, TAU); x.ellipse(hx, hy + ry * 0.35, rx * 0.14, ry * 0.2, 0, 0, TAU); x.fill(); }
      x.restore(); x.restore();
    });
    if (v === 'newhole') { const k2 = clamp(t / info.dur); x.save(); x.strokeStyle = alpha('#c9b7a0', 0.8); x.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 160 * k2, H / 2 + Math.sin(a) * 120 * k2); x.lineTo(W / 2 + Math.cos(a) * (160 * k2 + 30), H / 2 + Math.sin(a) * (120 * k2 + 20)); x.stroke(); } x.restore();
      hole(x, W / 2, H / 2, 160 * k2 + 2, 120 * k2 + 2, { seed: 99, t, lip: '#e9f2fb', frost: 1 }); }
    if (p.finger) { const k2 = clamp((t - 0.1) / 0.5), tx = W * lerp(0.95, p.finger[0], ease.out(k2)), ty = H * lerp(1.1, p.finger[1], ease.out(k2)); finger(x, tx + 40, ty + 220, -1.9, 260, 34, t, 3, '#c79a78'); }
    if (p.whisperText) { x.save(); x.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6); x.font = 'italic 400 46px "EB Garamond"'; x.fillStyle = '#cfe0ff'; const ww = p.whisperText; x.fillText(ww, W * 0.55 + noise(t, 3) * 40, H * 0.3 + noise(t, 5) * 30); x.restore(); }
  });
  if (p.frostCreep) { g.save(); g.fillStyle = radGrad(g, W / 2, H / 2, H * 0.3 * (1 - clamp(t / info.dur) * 0.5), H * 0.9, ['rgba(233,242,251,0)', 'rgba(233,242,251,.55)']); g.fillRect(0, 0, W, H); g.restore(); }
  fx(g, t, info, p);
}
function hlayout(n, seed) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { let fx, fy, ok = false, tries = 0; while (!ok && tries++ < 40) { fx = 0.1 + r() * 0.8; fy = 0.12 + r() * 0.76; ok = out.every(([a, b]) => Math.hypot((a - fx) * 1.8, b - fy) > 0.28); } out.push([fx, fy, 0.45 + r() * 0.55]); } return out; }

// ---------- HANDS inserts ----------
export function hands(g, t, info, p) {
  const v = p.v || 'reins', key = p.key || '#cfe0ff', set = SETS[p.set] || SETS.bliz;
  blurLayer(g, 16, (x) => { set(x, { x: t * 20, y: -40, z: 1.2 }, t, { v: p.sv, ...(p.so || {}) }); });
  const cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'push', ax: W / 2, ay: H, h: H, seed: p.seed || 4, kick: p.kick, ang: p.ang });
  const tr = Math.sin(t * 31) * (p.tremble ?? 4);
  layer(g, cam, 1, (x) => {
    const mitt = (mx, my, s, rot, stiff = 0) => { x.save(); x.translate(mx, my); x.rotate(rot); x.scale(s, s);
      x.fillStyle = mix('#7a3a1a', INK, 0.35 + stiff * 0.3); x.beginPath(); x.ellipse(0, 0, 70, 52, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(-40, -38, 22, 34, -0.6, 0, TAU); x.fill();
      x.fillStyle = mix('#d9a060', INK, 0.4); x.fillRect(60, -46, 50, 92); const r = rng(2); x.strokeStyle = alpha('#f0c890', 0.6); x.lineWidth = 2; for (let i = 0; i < 30; i++) { const yy = -46 + r() * 92; x.beginPath(); x.moveTo(60 + r() * 50, yy); x.lineTo(56 + r() * 60, yy - 10); x.stroke(); }
      frostSpecks(x, -70, -50, 130, 100, 0.5 + stiff, 4); x.strokeStyle = alpha(key, 0.6); x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 70, 52, 0, Math.PI * 1.1, Math.PI * 1.7); x.stroke(); x.restore(); };
    if (v === 'reins') { x.strokeStyle = '#1a0e08'; x.lineWidth = 14; x.beginPath(); x.moveTo(-100, H * 0.8); x.quadraticCurveTo(W * 0.5, H * 0.55 + tr, W + 100, H * 0.75); x.stroke(); mitt(W * 0.38 + tr, H * 0.6 + tr * 0.5, 1.6, 0.2); mitt(W * 0.62 - tr, H * 0.62, 1.6, -0.15); breath(x, W * 0.5, H * 0.3, t, { s: 4, a: 0.5 }); }
    if (v === 'mittStiff') { const k = clamp(t / info.dur); mitt(W * 0.5, H * 0.55, 3, 0.1, k); frostSpecks(x, W * 0.3, H * 0.3, W * 0.4, H * 0.5, k * 2, 9); }
    if (v === 'grabSleeve' || v === 'sleevePull') { // old woman's bony hand grabs the fur sleeve
      x.fillStyle = mix('#8a3a12', INK, 0.25); x.fillRect(-200, H * 0.35, W * 0.75 + (v === 'sleevePull' ? spring(t, 0.3) * 300 : 0), 300); const r = rng(5); x.strokeStyle = alpha('#ffcf90', 0.5); x.lineWidth = 2; for (let i = 0; i < 200; i++) { const xx = -200 + r() * W * 0.8, yy = H * 0.35 + r() * 300; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 6, yy + 12); x.stroke(); }
      const k = spring(t, 0.08, { freq: 3 }); x.save(); x.translate(W * 0.55 + (v === 'sleevePull' ? spring(t, 0.3) * 300 : 0), H * 0.5); x.scale(2.2, 2.2); clawHand(x, 0, 0, 60, Math.PI / 2 + 0.3, { t, spread: 0.5 - k * 0.3, grab: k, skin: '#b8a08a' }); x.restore(); }
    if (v === 'tiesTear') { x.fillStyle = mix('#8a3a12', INK, 0.3); x.fillRect(W * 0.2, -100, W * 0.6, H + 200); x.strokeStyle = '#2a1608'; x.lineWidth = 12; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(W * 0.45, H * (0.3 + i * 0.2)); x.quadraticCurveTo(W * 0.5, H * (0.33 + i * 0.2) + tr, W * 0.55, H * (0.3 + i * 0.2)); x.stroke(); }
      mitt(W * 0.4 + tr * 3, H * 0.45, 1.8, 0.6, 0.3); mitt(W * 0.6 - tr * 3, H * 0.5, 1.8, -0.5, 0.3); }
    if (v === 'tiesFrozen' || v === 'fingersNumb') { x.fillStyle = '#1a1212'; x.fillRect(-W, -H, W * 3, H * 3); const r = rng(8); x.strokeStyle = alpha('#5a4a42', 0.4); for (let i = 0; i < 400; i++) { const xx = r() * W, yy = r() * H; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 12, yy + 4); x.stroke(); }
      x.strokeStyle = '#d9e6f2'; x.lineWidth = 9; x.beginPath(); x.moveTo(W * 0.35, H * 0.5); x.bezierCurveTo(W * 0.45, H * 0.42, W * 0.52, H * 0.6, W * 0.62, H * 0.5); x.stroke(); frostSpecks(x, W * 0.33, H * 0.4, W * 0.32, H * 0.25, 3, 6);
      const k = Math.sin(t * 7) * 0.1; for (let i = 0; i < 4; i++) finger(x, W * (0.3 + i * 0.03), H * 0.85, -1.3 + i * 0.1 + k * (v === 'fingersNumb' ? 0.2 : 1), 200, 26, t, i, '#9aa6ae'); }
    if (v === 'strokeNeck') { x.fillStyle = mix('#d9dee2', INK, 0.25); x.beginPath(); x.ellipse(W * 0.5, H * 0.7, W * 0.7, H * 0.45, -0.1, 0, TAU); x.fill(); x.strokeStyle = alpha('#eef1f4', 0.8); x.lineWidth = 2; for (let i = 0; i < 60; i++) { const xx = W * (0.1 + i * 0.014); x.beginPath(); x.moveTo(xx, H * 0.32); x.quadraticCurveTo(xx - 20, H * 0.25, xx - 40 - noise(t * 2 + i, 1) * 10, H * 0.28); x.stroke(); }
      const sx = W * 0.4 + Math.sin(t * 1.8) * 160; x.save(); x.translate(sx, H * 0.45); x.scale(2, 2); clawHand(x, 0, 0, 55, Math.PI / 2 + 0.2, { t, spread: 0.3, skin: '#aeb6b2' }); x.restore(); }
    if (v === 'fingerCount') { const k = Math.floor(t * 2.4); holesStrip(x, t, key); const tx = W * (0.25 + (k % 4) * 0.17), ty = H * (0.45 + (k % 2) * 0.12); finger(x, tx + 60, ty + 320, -1.75, 330, 40, t, 2, '#c79a78'); }
    if (v === 'hushMouth') { head(x, { who: 'boy', x: W * 0.55, y: H * 0.55, r: 300, yaw: -0.3, lit: 0.7, key: '#FFB060', t, fear: 1, look: [-0.8, 0], neck: false }); x.fillStyle = mix('#c79a78', INK, 0.35); const k = spring(t, 0.1, { freq: 3 }); x.beginPath(); x.ellipse(W * (0.95 - k * 0.38), H * 0.72, 220, 140, -0.2, 0, TAU); x.fill(); for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(W * (0.95 - k * 0.38) - 200, H * (0.6 + i * 0.07), 90, 30, 0, 0, TAU); x.fill(); } }
    if (v === 'woodPile') { for (let i = 0; i < 8; i++) { x.save(); x.translate(W * 0.5 + (i - 4) * 90, H * 0.7 - (i % 3) * 60); x.rotate((i % 2 ? 0.25 : -0.25)); x.fillStyle = '#2a1a10'; x.fillRect(-260, -20, 520, 40); x.restore(); } x.save(); x.translate(W * 0.35, H * 0.35 + spring(t, 0.1) * 120); x.fillStyle = '#3a2412'; x.fillRect(-280, -24, 560, 48); x.restore(); }
    if (v === 'coatHand') { x.fillStyle = INK; x.beginPath(); x.moveTo(W * 0.2, H); x.quadraticCurveTo(W * 0.45, H * 0.2, W * 0.9, H * 0.3); x.lineTo(W * 1.1, H); x.fill(); for (let i = 0; i < 6; i++) hole(x, W * (0.35 + i * 0.1), H * (0.6 - i * 0.04), 40, 30, { seed: i + 4, t, lip: key }); clawHand(x, W * 0.3, H * 0.35, 90, -0.3, { t, skin: '#aeb6b2' }); }
  });
  fx(g, t, info, p);
}
function holesStrip(x, t, key) { x.fillStyle = '#1d1616'; x.fillRect(-W, -H, W * 3, H * 3); const r = rng(11); for (let i = 0; i < 600; i++) { x.strokeStyle = alpha('#5a4a42', 0.3); const xx = r() * W, yy = r() * H; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 10, yy + 6); x.stroke(); }
  for (let i = 0; i < 8; i++) hole(x, W * (0.25 + (i % 4) * 0.17), H * (0.45 + (Math.floor(i / 4) % 2) * 0.12) + (i > 3 ? 0 : 0), 70, 52, { seed: i + 30, t, lip: '#e9f2fb', frost: 1 }); }

// ---------- SCARE: ghost lunge / demon face / claws / eyes in darkness ----------
export function scare(g, t, info, p) {
  const v = p.v || 'demon', gt = info.globalT, hit = p.hitAt ?? 0.05;
  const bg = p.bg || '#0d0a10'; g.fillStyle = radGrad(g, W / 2, H * 0.55, 50, W * 0.8, [p.bgLit || '#3a4a6a', bg]); g.fillRect(0, 0, W, H);
  const k = spring(t, hit, { freq: 2.6, damp: 0.45 }), sc = lerp(0.55, 1, clamp(k)) * (1 + 0.04 * t);
  const sh = impact(t, hit, { amp: 26, decay: 5 });
  g.save(); g.translate(W / 2 + sh.x, H / 2 + sh.y); g.rotate(sh.r * 3 + (p.tilt || 0)); g.scale(sc, sc); g.translate(-W / 2, -H / 2);
  if (v === 'demon') { hair(g, W / 2, H * 0.2, 420, 900, t, { n: 120, seed: 4, wind: 1.2, width: 3 }); demonFace(g, W / 2, H * 0.5, 340, t, { mouth: 0.6 + 0.3 * Math.sin(t * 9) * (p.chatter ?? 0), yaw: p.yaw || 0 });
    clawHand(g, W * 0.12, H * 0.95, 110, -1.2, { t, spread: 0.9 }); clawHand(g, W * 0.88, H * 0.95, 110, -1.9 - 0.3, { t, spread: 0.9 }); }
  if (v === 'ghost') { ghostFace(g, W / 2, H * 0.52, 360, t, { who: p.who || 'ghostWoman', scream: p.scream ?? 1, lit: 0.9, key: '#cfe0ff', look: [0, 0] }); if (p.claws) { clawHand(g, W * 0.15, H * 0.8, 120, -0.9, { t, spread: 1 }); clawHand(g, W * 0.85, H * 0.8, 120, -2.2, { t, spread: 1 }); } }
  if (v === 'eyes') { const r = rng(5); for (let i = 0; i < (p.n || 26); i++) { const x = r() * W, y = r() * H, s = 10 + r() * 26, on = clamp((t - r() * 0.5) * 6); if (on > 0) eyeInHole(g, x, y, s, t, on, EYE, i); } }
  if (v === 'claws') { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, L = lerp(200, 900, clamp(k)); clawHand(g, W / 2 + Math.cos(a + Math.PI) * -L * 0.1 + (i - 3) * 230, H + 120 - L * 0.55, 80 + (i % 2) * 20, a, { t: t + i, spread: 0.8, grab: Math.max(0, Math.sin(t * 6 + i)) * 0.5 }); } }
  if (v === 'coatOpen') { // the coat opens like a cloak: dozens of eyes and hands in the darkness inside
    g.fillStyle = INK; g.beginPath(); g.moveTo(W * 0.5, H * 0.05); g.quadraticCurveTo(W * (0.5 - 0.55 * k), H * 0.4, W * (0.5 - 0.65 * k), H * 1.1); g.lineTo(W * (0.5 + 0.65 * k), H * 1.1); g.quadraticCurveTo(W * (0.5 + 0.55 * k), H * 0.4, W * 0.5, H * 0.05); g.fill();
    const r = rng(8); for (let i = 0; i < 22; i++) { const x = W * (0.5 + (r() - 0.5) * 1.0 * k), y = H * (0.25 + r() * 0.7); eyeInHole(g, x, y, 12 + r() * 16, t, clamp(k), EYE, i); }
    for (let i = 0; i < 6; i++) fingersOut(g, W * (0.5 + (r() - 0.5) * 0.9 * k), H * (0.35 + r() * 0.6), 60, t, clamp(k), i);
    demonFace(g, W / 2, H * 0.12, 120, t, { mouth: 0.5, cheekHoles: false }); }
  g.restore();
  if (p.red !== 0) redFlash(g, Math.max(0, 1 - (t - hit) * 4) * (t >= hit ? 1 : 0) * (p.red ?? 0.8));
  glitch(g, gt, (t < hit + 0.25 ? 1 : 0.25) * (p.glitchK ?? 1), 7);
  fx(g, t, info, { ...p, red: 0 });
}

// ---------- TITLE / CARDS ----------
export function title(g, t, info, p) {
  // title burned into frosted felt: felt texture, frost bloom grows, letters burn in red-orange then cool to white ice
  holes(g, t, { ...info }, { v: 'frost', n: 7, seed: 21, size: 0.55, move: 'creep', key: '#cfe0ff' });
  veil(g, '#000', 0.45);
  const hit = p.hitAt ?? 0.15, k = spring(t, hit, { freq: 2.4, damp: 0.55 });
  const sh = impact(t, hit, { amp: 22, decay: 5 }); g.save(); g.translate(sh.x, sh.y);
  const burn = clamp((t - hit) / 0.6); g.save(); g.globalAlpha = clamp(k);
  g.font = `700 ${Math.round(190 * lerp(1.3, 1, clamp(k)))}px "PT Serif"`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '18px';
  g.shadowColor = mix('#ff3d2a', '#9fc4ff', burn); g.shadowBlur = 50; g.fillStyle = mix('#ffb070', '#f2f6fb', burn); g.fillText(p.str || 'АЛДАР КӨСЕ', W / 2, H * 0.47);
  g.shadowBlur = 0; g.strokeStyle = alpha('#3a0a06', 0.6 * (1 - burn)); g.lineWidth = 3; g.strokeText(p.str || 'АЛДАР КӨСЕ', W / 2, H * 0.47); g.restore();
  frostSpecks(g, W * 0.15, H * 0.33, W * 0.7, H * 0.25, burn * 2.5, 12);
  if (p.sub) { g.save(); g.globalAlpha = clamp((t - hit - 0.4) * 3); g.font = 'italic 400 44px "EB Garamond"'; g.textAlign = 'center'; g.fillStyle = '#cfd9e6'; g.fillText(p.sub, W / 2, H * 0.62); g.restore(); }
  g.restore(); redFlash(g, Math.max(0, 1 - (t - hit) * 5) * (t > hit ? 0.6 : 0));
}
export function card(g, t, info, p) {
  // dark frost-blue card with etched text (used instead of empty black frames)
  g.fillStyle = radGrad(g, W / 2, H / 2, 40, W * 0.75, [p.c0 || '#3a4a66', p.c1 || '#0b1120']); g.fillRect(0, 0, W, H);
  blizzard(g, t, { n: 90, a: 0.35, seed: 5 }); frostSpecks(g, 0, 0, W, H, 1.2, 3);
  const lines = p.lines || []; lines.forEach((ln, i) => { const [str, col, size] = ln; kText(g, t, str, W / 2, H * (0.42 + i * 0.14) - (lines.length - 1) * H * 0.05, { start: 0.1 + i * 0.25, mode: p.tmode || 'rise', size: size || 84, font: 'PT Serif', weight: 700, color: col || '#e9f2fb', glow: 16, glowColor: col === EYE ? 'rgba(255,61,42,.6)' : 'rgba(160,200,255,.5)', spacing: 6 }); });
  if (p.icon === 'eye') eyeInHole(g, W / 2, H * 0.22, 40, t, clamp(t * 2), EYE, 2);
  fx(g, t, info, p);
}

// ---------- tracks top-down ----------
export function tracks(g, t, info, p) {
  const cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'crane', ax: W / 2, ay: H, h: H, seed: p.seed || 4, ang: 'top' });
  layer(g, cam, 1, (x) => {
    x.fillStyle = linGrad(x, 0, -H, 0, H * 2, [p.dawn ? '#e6dccb' : '#cfdbea', p.dawn ? '#a9a39a' : '#6f84a6']); x.fillRect(-W, -H, W * 3, H * 3);
    const r = rng(3); for (let i = 0; i < 80; i++) { x.fillStyle = alpha('#ffffff', 0.25); x.beginPath(); x.ellipse(r() * W * 1.4 - W * 0.2, r() * H * 1.4 - H * 0.2, 60 + r() * 120, 10 + r() * 20, r(), 0, TAU); x.fill(); }
    if (p.v === 'ring') { x.fillStyle = INK; x.beginPath(); x.arc(W / 2, H / 2, 200, 0, TAU); x.fill(); x.strokeStyle = alpha('#C8732E', 0.6); x.lineWidth = 4; x.beginPath(); x.arc(W / 2, H / 2, 200, 0, TAU); x.stroke(); for (let i = 0; i < 10; i++) oyu(x, W / 2 + Math.cos(i / 10 * TAU) * 120, H / 2 + Math.sin(i / 10 * TAU) * 120, 1.6, alpha('#C8732E', 0.6), 3);
      const n = Math.floor(clamp(t / (info.dur * 0.8)) * 46); x.fillStyle = 'rgba(20,30,50,.6)'; for (let i = 0; i < n; i++) { const a = i / 46 * TAU, rr = 320 + (i % 2) * 22; x.save(); x.translate(W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr); x.rotate(a + Math.PI / 2); x.beginPath(); x.ellipse(0, 0, 12, 26, 0, 0, TAU); x.fill(); x.restore(); } }
    if (p.v === 'line') { footprints(x, -200, H * 0.7, W + 300, H * 0.3, 22, { s: 2.2, col: 'rgba(30,38,52,.6)' }); }
    if (p.v === 'none') { x.strokeStyle = alpha('#ffffff', 0.5); x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(r() * W, r() * H); x.lineTo(r() * W, r() * H); x.stroke(); } }
  });
  blizzard(g, t, { n: 70, a: 0.4 }); fx(g, t, info, p);
}

// ---------- feast details (crowd laughing faces, kese clink, fur on the pole, old woman) ----------
export function feastDetail(g, t, info, p) {
  const v = p.v || 'kese', cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'push', ax: W / 2, ay: H, h: H, seed: p.seed || 6, ang: p.ang });
  blurLayer(g, 12, (x) => SETS.feast(x, { x: t * 15, y: -80, z: 1.25 }, t, { guests: 5, laugh: 1 }));
  layer(g, cam, 1, (x) => {
    if (v === 'kese') { const k = spring(t, 0.25, { freq: 3 }); kese(x, W * 0.42 + k * 40, H * 0.6, 5, '#F39A3E', 1, t); kese(x, W * 0.62 - k * 40, H * 0.62, 5, '#F39A3E', 1, t + 1); if (t > 0.25 && t < 0.4) glow(x, W * 0.52, H * 0.5, 120, '#fff', 0.6); }
    if (v === 'laughFaces') { const who = ['guest', 'wife', 'guest', 'guest']; who.forEach((w, i) => head(x, { who: w, x: W * (0.15 + i * 0.24), y: H * (0.55 + (i % 2) * 0.05), r: 150, yaw: (i < 2 ? 0.5 : -0.5), lit: 0.7, key: '#FFB060', t: t + i, mouth: 0.5 + 0.4 * Math.sin(t * 13 + i), smile: 1, blink: blink(t, 2, i), neck: true })); }
    if (v === 'eyesGlint') { for (let i = 0; i < 6; i++) { const ex = W * (0.12 + i * 0.15), ey = H * (0.45 + (i % 2) * 0.1); x.fillStyle = '#100404'; x.fillRect(ex - 120, ey - 50, 240, 100); head(x, { who: 'guest', x: ex, y: ey + 40, r: 130, yaw: 0.6 * (i % 2 ? 1 : -1), lit: 0.4, key: '#FFB060', t, look: [i % 2 ? -0.8 : 0.8, 0.3], neck: false }); glow(x, ex + 20, ey + 30, 30, '#fff', 0.5 * Math.abs(Math.sin(t * 3 + i))); } }
    if (v === 'furPole') { x.save(); x.translate(W / 2, H * 0.1); x.fillStyle = INK; x.fillRect(-300, -10, 600, 20); glow(x, 0, 400, 500, '#F39A3E', 0.3 * flick(t)); x.fillStyle = mix('#8a3a12', INK, 0.15); x.beginPath(); x.moveTo(-180, 0); x.lineTo(180, 0); x.lineTo(320, 900); x.lineTo(-320, 900); x.fill(); const r = rng(4); x.strokeStyle = alpha('#ffcf90', 0.55); x.lineWidth = 3; for (let i = 0; i < 500; i++) { const yy = r() * 900, xx = (r() - 0.5) * (360 + yy * 0.7); x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (r() - 0.5) * 10 + Math.sin(t * 2 + i) * 2, yy + 20 + r() * 20); x.stroke(); }
      for (let i = 0; i < 3; i++) { x.fillStyle = mix('#c86a2a', INK, 0.2); x.beginPath(); x.ellipse(-120 + i * 120, 40, 50, 30, 0, 0, TAU); x.fill(); circle(x, -100 + i * 120, 30, 5, '#111'); } x.restore(); } // fox heads on the collar
    if (v === 'ajeCorner') { x.fillStyle = alpha('#000', 0.6); x.fillRect(0, 0, W, H); head(x, { who: 'aje', x: W * 0.7, y: H * 0.55, r: 280, yaw: -0.4, lit: 0.55, key: '#FFB060', t, look: [-0.6, 0], neck: true }); }
  });
  fx(g, t, info, p);
}

// ---------- baby cradle close ----------
export function cradleShot(g, t, info, p) {
  const cam = shotCam(t, info.dur, { fr: 'FS', move: p.move || 'push', ax: W / 2, ay: H, h: H, seed: p.seed || 8, ang: p.ang, kick: p.kick });
  blurLayer(g, 8, (x) => SETS.home(x, { x: 0, y: -60, z: 1.2 }, t, { night: 1, fire: 0.6, door: true, doorX: 0.15, doorWind: 1 }));
  layer(g, cam, 1, (x) => { cradle(x, W * 0.5, H * 0.85, p.big ? 4.2 : 3, t, { baby: 1, cry: p.cry ?? 1, fast: 1, rim: '#FFB060', rock: 0.08 });
    if (p.mother) { figure(x, { kind: 'wife', over: { headWho: 'guest' }, x: W * 0.2, y: H * 1.1, h: 900, f: 1, t, kneel: 1, lit: 0.3, armF: [1.3, -0.4], yaw: -0.8, look: [-1, 0], rim: '#FFB060', headWho: 'wife' }); } });
  fx(g, t, info, p);
}

// ---------- petroglyph & engraving modes (thin wrappers over modes) ----------
export const TPL = { scene, face, holes, hands, scare, title, card, tracks, feastDetail, cradle: cradleShot };

// close-up bust: neck, rounded shoulders, chapan with V collar and ornament trim, lit by the key light, rim on the edge
function bust(g, who, cx, cy, R, yaw, key, rim, p, t) {
  const C = { aldar: ['#3b2b21', '#b8863b'], sary: ['#4b3a29', '#9c7a45'], wife: ['#5a2129', '#c9a24a'], aje: ['#2d2b35', '#d8d2c4'],
    boy: ['#33475a', '#b8863b'], guest: ['#34302c', '#8a6a3a'], ghostOld: ['#24323d', '#6f8796'], ghostYoung: ['#24323d', '#6f8796'],
    ghostWoman: ['#2a2f3d', '#7d8aa0'], demon: ['#191214', '#5a1a1a'] }[who] || ['#34302c', '#8a6a3a'];
  const [base, trim] = p.coat === 'rags' ? ['#3a3128', '#6b5a40'] : C;
  const sy = cy + R * 1.18, w = R * 1.9, bot = 1200, ox = yaw * R * 0.35, breath = Math.sin(t * 1.6) * R * 0.012;
  g.save();
  // neck
  g.fillStyle = mix(base, '#000', 0.35);
  g.beginPath(); g.moveTo(cx - R * 0.32 + ox * 0.4, cy + R * 0.6); g.lineTo(cx + R * 0.32 + ox * 0.4, cy + R * 0.6);
  g.lineTo(cx + R * 0.42 + ox * 0.6, sy + R * 0.2); g.lineTo(cx - R * 0.42 + ox * 0.6, sy + R * 0.2); g.closePath(); g.fill();
  // shoulders and chest
  const top = sy - breath;
  const path = () => { g.beginPath(); g.moveTo(cx - w * 1.15 + ox, bot); g.bezierCurveTo(cx - w * 1.05 + ox, top + R * 0.55, cx - w * 0.85 + ox, top, cx - R * 0.45 + ox, top - R * 0.05);
    g.quadraticCurveTo(cx + ox, top + R * 0.12, cx + R * 0.45 + ox, top - R * 0.05); g.bezierCurveTo(cx + w * 0.85 + ox, top, cx + w * 1.05 + ox, top + R * 0.55, cx + w * 1.15 + ox, bot); g.closePath(); };
  const gr = g.createLinearGradient(cx - w, top, cx + w, top + R * 1.5);
  gr.addColorStop(0, mix(base, key, 0.28)); gr.addColorStop(0.55, base); gr.addColorStop(1, mix(base, '#000', 0.55));
  path(); g.fillStyle = gr; g.fill();
  if (p.coat === 'fur' || who === 'sary' && p.coat !== 'rags') { // fur collar fringe
    g.fillStyle = mix('#6a5034', key, 0.2);
    for (let i = -9; i <= 9; i++) { const a = i / 9, fx = cx + ox + a * R * 1.25, fy = top + Math.abs(a) * R * 0.1 + R * 0.05;
      g.beginPath(); g.ellipse(fx, fy, R * 0.16, R * 0.11, a * 0.6, 0, 6.29); g.fill(); }
  }
  // V collar opening (dark shirt) and lapels with ornament trim
  g.fillStyle = mix(base, '#000', 0.6);
  g.beginPath(); g.moveTo(cx - R * 0.42 + ox, top); g.lineTo(cx + R * 0.42 + ox, top); g.lineTo(cx + ox * 1.2, top + R * 1.05); g.closePath(); g.fill();
  g.strokeStyle = trim; g.lineWidth = R * 0.075; g.lineCap = 'round';
  for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(cx + sgn * R * 0.46 + ox, top - R * 0.02); g.lineTo(cx + ox * 1.2 + sgn * R * 0.04, top + R * 1.1); g.lineTo(cx + ox * 1.2 + sgn * R * 0.12, bot); g.stroke(); }
  g.fillStyle = mix(trim, '#fff', 0.15); // stitched ornament dots on the trim
  for (const sgn of [-1, 1]) for (let k = 0; k < 7; k++) { const u = k / 6, px = cx + ox + sgn * R * lerp(0.44, 0.06, u), py = top + R * 1.08 * u;
    g.beginPath(); g.arc(px, py, R * 0.018, 0, 6.29); g.fill(); }
  // sleeve seams (arms) and a fold
  g.strokeStyle = mix(base, '#000', 0.5); g.lineWidth = R * 0.03;
  for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(cx + ox + sgn * w * 0.78, top + R * 0.12); g.quadraticCurveTo(cx + ox + sgn * w * 0.72, top + R * 0.9, cx + ox + sgn * w * 0.8, bot); g.stroke(); }
  // rim light on the shoulder edge + key-side highlight
  g.globalCompositeOperation = 'screen'; g.strokeStyle = rim; g.globalAlpha = 0.55; g.lineWidth = R * 0.03; path(); g.stroke();
  g.restore();
}
