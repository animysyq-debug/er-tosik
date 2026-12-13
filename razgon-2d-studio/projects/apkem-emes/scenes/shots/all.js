import { E, registerShot } from '/engine/core.js';
import '../_zh_core.js';
import { TPL } from '../_ae_tpl.js';
for (const s of E.shots) registerShot(s.id, { draw(g, t, info) { const p = s.params || {}; const fn = TPL[p.tpl]; if (!fn) throw new Error('no template ' + p.tpl); fn(g, t, info, p); } });
