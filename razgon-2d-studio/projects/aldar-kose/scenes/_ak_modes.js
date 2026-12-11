// The two secondary visual modes as frame treatments over any shot (the same staging, re-printed):
//  'petro' — pecked ochre petroglyph on dark rock (Otsu split: the dark silhouettes become pecked pigment)
//  'engr'  — old copper engraving on paper (contrast-stretched luminance -> diagonal hatching + cross-hatching)
import { E, rng } from '/engine/core.js';
import { rockBg, paperBg } from './_zh_modes.js';
const cache = {};
function texture(kind, w, h) {
  const k = kind + w; if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  if (kind === 'rock') rockBg(x); else paperBg(x, true);
  return (cache[k] = x.getImageData(0, 0, w, h).data);
}
function hash(i) { i = (i ^ 61) ^ (i >>> 16); i = i + (i << 3); i = i ^ (i >>> 4); i = Math.imul(i, 0x27d4eb2d); i = i ^ (i >>> 15); return (i >>> 0) / 4294967296; }
export function treat(g, mode, t) {
  const w = g.canvas.width, h = g.canvas.height, img = g.getImageData(0, 0, w, h), d = img.data, n = w * h;
  const L = new Uint8Array(n), hist = new Float64Array(256);
  for (let i = 0, j = 0; i < n; i++, j += 4) { const l = (d[j] * 54 + d[j + 1] * 183 + d[j + 2] * 19) >> 8; L[i] = l; hist[l]++; }
  const red = (j) => d[j] > 200 && d[j + 1] < 95 && d[j + 2] < 80 && d[j] > d[j + 1] * 2.6;  // keep the red eyes red
  if (mode === 'petro') {
    let sum = 0, sB = 0, wB = 0, best = 0, thr = 30; for (let i = 0; i < 256; i++) sum += i * hist[i];
    for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; thr = i; } }
    { let c = 0, p = 0; for (let i = 0; i < 256; i++) { c += hist[i]; if (c < n * 0.28) p = i; } thr = Math.min(thr, Math.max(8, p)); }
    const R = texture('rock', w, h), seed = Math.floor(t * 8) * 7919; const s = Math.max(1, Math.round(2 * E.PX));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4, l = L[i]; const isRed = red(j);
      if (isRed) { d[j] = 255; d[j + 1] = 70; d[j + 2] = 40; continue; }
      const cell = ((y / s) | 0) * 9973 + ((x / s) | 0), pk = hash(cell + seed * (l < thr * 0.5 ? 0 : 1));
      const ink = l < thr ? (pk > 0.22 ? 1 : 0.35) : (l < thr * 1.25 && pk > 0.75 ? 0.6 : 0);
      const lr = R[j], lg = R[j + 1], lb = R[j + 2], bright = 0.6 + 0.35 * (l / 255);
      d[j] = lr * bright * (1 - ink) + 214 * ink; d[j + 1] = lg * bright * (1 - ink) + 110 * ink; d[j + 2] = lb * bright * (1 - ink) + 62 * ink;
    }
  } else {
    let c = 0, lo = 0, hi = 255; for (let i = 0; i < 256; i++) { c += hist[i]; if (c < n * 0.02) lo = i; if (c < n * 0.985) hi = i; }
    const P = texture('paper', w, h), sp = 7 * E.PX, s2 = 5 * E.PX, range = Math.max(20, hi - lo);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4; if (red(j)) { d[j] = 163; d[j + 1] = 22; d[j + 2] = 27; continue; }
      const v = Math.min(1, Math.max(0, (L[i] - lo) / range));
      const a = ((x + y) % sp) / sp, b = ((x - y + 100000) % s2) / s2;
      const t1 = Math.abs(a - 0.5) * 2, t2 = Math.abs(b - 0.5) * 2;   // 0 on the line, 1 between lines
      let ink = 0; if (t1 < (1 - v) * 0.95) ink = 1; if (v < 0.35 && t2 < (0.35 - v) * 2.2) ink = 1; if (v < 0.06) ink = 1;
      const k = ink ? 0.88 : 0; d[j] = P[j] * (1 - k) + 29 * k; d[j + 1] = P[j + 1] * (1 - k) + 23 * k; d[j + 2] = P[j + 2] * (1 - k) + 18 * k;
    }
  }
  g.putImageData(img, 0, 0);
}
