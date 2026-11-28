// Registers every shot in story/shots.json with its template (params.tpl) + shared overlays.
import { E, registerShot, clamp } from '/engine/core.js';
import '../_zh_core.js';
import { TPL as A } from '../_tpl_a.js';
import { TPL as B } from '../_tpl_b.js';
import { belgi, hud, nameTag } from '../_zh_modes.js';
const TPL = { ...A, ...B };
const pad = n => String(Math.floor(n)).padStart(2, '0');
for (const s of E.shots) {
  registerShot(s.id, { draw(g, t, info) {
    const p = s.params || {}; const fn = TPL[p.tpl];
    if (!fn) throw new Error('no template ' + p.tpl);
    fn(g, t + (p.toff || 0), p.toff ? { ...info, dur: info.dur + p.toff } : info, p);
    if (p.mood === 'fire' && p.tpl !== 'title') { const f = Math.max(0, 0.5 + 0.5 * Math.sin(info.globalT * 13.7) * Math.sin(info.globalT * 7.3 + 1)); g.save(); g.globalAlpha = 0.07 * f; g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); g.restore(); }
    if (p.belgi) belgi(g, t, p.belgi[0], p.belgi[1], { start: p.belgi[2] ?? 0.15, x: p.belgi[3] ?? E.W - 110, y: p.belgi[4] ?? 160 });
    if (p.hud) { const h = p.hud; let time = h.time || ''; if (h.clock) { const m = h.clock[0] + (h.clock[1] - h.clock[0]) * clamp(t / info.dur); time = `${pad(m / 60 % 24)}:${pad(m % 60)}`; } if (h.count) { const v = h.count[0] + (h.count[1] - h.count[0]) * clamp(t / info.dur); time = `${Math.round(v)}${h.unit || ''}`; } hud(g, t, { label: h.label, time, sub: h.sub, a: clamp(t / 0.3) }); }
    if (p.tag) { const [name, sub, px, py, lx, ly, st, red] = p.tag; nameTag(g, t, name, sub, px, py, lx, ly, { start: st ?? 0.2, red }); }
  } });
}
