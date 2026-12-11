// Registers every shot in story/shots.json with its template (params.tpl) and the print mode (params.mode).
import { E, registerShot } from '/engine/core.js';
import '../_zh_core.js';
import { TPL } from '../_ak_tpl.js';
import { treat } from '../_ak_modes.js';
for (const s of E.shots) {
  registerShot(s.id, { draw(g, t, info) {
    const p = s.params || {}; const fn = TPL[p.tpl];
    if (!fn) throw new Error('no template ' + p.tpl);
    fn(g, t, info, p);
    if (p.mode === 'petro' || p.mode === 'engr') treat(g, p.mode, info.globalT);
  } });
}
