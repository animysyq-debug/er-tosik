// АЛДАР КӨСЕ — camera system: framing × angle × move, relative to a subject anchor (world point + size).
import { E, clamp, lerp, ease, noise } from '/engine/core.js';
import { camPath, drift, impact } from '/engine/motion.js';

// framing → fraction of frame height the subject (height h) should fill
export const FR = { EWS: 0.12, WS: 0.36, FS: 0.78, MWS: 1.05, MS: 1.6, MCU: 2.3, CU: 3.2, ECU: 6.0, INS: 3.0, POV: 0.5, OTS: 1.3 };
// anchor point on the subject (0 = feet, 1 = head top) that the framing centres on
const FOCUS = { EWS: 0.5, WS: 0.5, FS: 0.5, MWS: 0.62, MS: 0.72, MCU: 0.85, CU: 0.9, ECU: 0.92, INS: 0.5, POV: 0.5, OTS: 0.8 };
// where on screen (fraction) the anchor sits, by composition (thirds)
export function shotCam(t, dur, o) {
  const { fr = 'WS', ang = 'eye', move = 'push', ax = E.W / 2, ay = 860, h = 400, sx = 0.5, sy = null, seed = 1, kick = null, tilt = 0 } = o;
  const zBase = (E.H * (FR[fr] ?? 0.36)) / h;
  const fy = ay - h * (FOCUS[fr] ?? 0.5);
  let syy = sy ?? ({ low: 0.42, high: 0.55, top: 0.5 }[ang] ?? 0.5);
  const z0 = clamp(zBase, 0.35, 14);
  const toCam = (z, px, py) => ({ x: ax - E.W / 2 - (px * E.W - E.W / 2) / z, y: fy - E.H / 2 - (py * E.H - E.H / 2) / z, z, r: 0 });
  // move: a 2–3 key camPath with speed waves (never a lone linear zoom)
  const M = {
    push: [[0, 0.94, 0, 0], [dur * 0.6, 1.02, 0, 0], [dur, 1.07, 0, 0]],
    pushHard: [[0, 0.9, 0, 0], [dur * 0.5, 1.05, 0, 0], [dur, 1.18, 0, 0]],
    pull: [[0, 1.1, 0, 0], [dur * 0.5, 1.03, 0, 0], [dur, 0.96, 0, 0]],
    panL: [[0, 1.0, 0.06, 0], [dur * 0.5, 1.01, 0.01, 0], [dur, 1.02, -0.05, 0]],
    panR: [[0, 1.0, -0.06, 0], [dur * 0.5, 1.01, -0.01, 0], [dur, 1.02, 0.05, 0]],
    tiltU: [[0, 1.02, 0, 0.07], [dur * 0.5, 1.03, 0, 0.02], [dur, 1.04, 0, -0.05]],
    tiltD: [[0, 1.02, 0, -0.06], [dur * 0.5, 1.03, 0, -0.01], [dur, 1.04, 0, 0.05]],
    crane: [[0, 0.92, 0, 0.1], [dur * 0.55, 1.0, 0, 0.03], [dur, 1.05, 0, -0.02]],
    orbitL: [[0, 1.0, 0.1, 0], [dur, 1.04, -0.1, 0]],
    orbitR: [[0, 1.0, -0.1, 0], [dur, 1.04, 0.1, 0]],
    creep: [[0, 0.97, 0, 0], [dur, 1.03, 0, 0]],
    crash: [[0, 0.9, 0, 0], [dur * 0.22, 0.93, 0, 0], [dur * 0.32, 1.25, 0, 0], [dur, 1.3, 0, 0]],
    drop: [[0, 1.05, 0, -0.08], [dur * 0.4, 1.0, 0, 0.0], [dur, 0.98, 0, 0.01]],
    hold: [[0, 1.0, 0, 0], [dur, 1.015, 0, 0]],
  }[move] || [[0, 1, 0, 0], [dur, 1.05, 0, 0]];
  const k = camPath(t, M.map(([tt, zz, dx, dy]) => [tt, { z: zz, x: dx, y: dy }]));
  const z = z0 * k.z, px = sx + k.x * (ang === 'dutch' ? 1.4 : 1), py = syy + k.y;
  const c = toCam(z, px, py);
  if (ang === 'dutch') c.r = (seed % 2 ? 1 : -1) * 0.09;
  if (ang === 'roll') c.r = noise(t * 0.5, seed) * 0.06;
  const hh = (move === 'handheld' || o.hand) ? 1 : 0.35; const d = drift(t + seed, (o.shake ?? 5) * hh, seed);
  c.x += d.x / z; c.y += d.y / z; c.r += d.r;
  if (kick != null) { const im = impact(t, kick, { amp: 18, decay: 6 }); c.x += im.x / z; c.y += im.y / z; c.r += im.r; }
  if (tilt) c.r += tilt;
  return c;
}
export { drift };
