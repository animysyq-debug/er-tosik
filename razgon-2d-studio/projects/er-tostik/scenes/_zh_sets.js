// ZHUMBAQ sets (Mode 1 shadow theatre): steppe, yurt interior, well, underworld, storm.
import { E, layer, blurLayer, noise, rng, alpha, mix, shade, linGrad, radGrad, glow, circle, lerp, clamp } from '/engine/core.js';
import { INK, PAL, RIM, skyGrad, radialSky, moonDisk, crescent, hills, stars, fogBand, snow, crows, grass, smoke, flame, flick, godBeam, embers } from './_zh_core.js';
import { yurt } from './_zh_chars.js';

export const GY = 1080 * 0.8;

// steppe: o = {mood:'fire'|'moon'|'fog'|'dawn'|'storm', moon:[x,y,r], crescent, sun:[x,y,r], yurts:[[x, w, lit]], stars, snow, fog, crows, grass, hy}
export function steppe(g, t, cam, o = {}) {
  const md = o.mood || 'moon', pal = PAL[md], rim = RIM[md], hy = o.hy ?? 0.74, gy = E.H * hy;
  layer(g, cam, 0.05, g => {
    skyGrad(g, pal, hy);
    if (o.stars !== false && md !== 'fire' && md !== 'dawn') stars(g, t, 160, 7, 0.55, md === 'fog' ? 0.5 : 1);
    if (o.moon) moonDisk(g, ...o.moon, t);
    if (o.crescent) crescent(g, ...o.crescent, '#FFE1A0');
    if (o.sun) { glow(g, o.sun[0], o.sun[1], o.sun[2] * 8, pal[1], 0.5); circle(g, o.sun[0], o.sun[1], o.sun[2], pal[0]); }
  });
  if (o.crows) layer(g, cam, 0.15, g => crows(g, t, o.crows, 4, 0.14));
  layer(g, cam, 0.25, g => hills(g, gy - 40, 110, mix(pal[Math.min(2, pal.length - 2)], INK, 0.55), 2, 0.0016));
  if (o.fog !== false) layer(g, cam, 0.3, g => fogBand(g, t, gy - 50, 60, pal[1], 0.22, 8, 2));
  layer(g, cam, 0.45, g => hills(g, gy - 10, 70, mix(pal[Math.min(2, pal.length - 2)], INK, 0.8), 5, 0.0024));
  if (o.yurtsFar) layer(g, cam, 0.5, g => { for (const [x, w, lit] of o.yurtsFar) yurt(g, x, gy - 6, w, { lit, rim: null }); });
  layer(g, cam, 0.7, g => { hills(g, gy + 10, 26, INK, 8, 0.003); });
  layer(g, cam, 1, g => {
    g.fillStyle = INK; g.fillRect(-E.W * 2, gy + 6, E.W * 5, E.H * 2);
    if (o.snowGround) { g.fillStyle = linGrad(g, 0, gy, 0, E.H, [alpha(pal[1], 0.35), alpha(pal[2] || pal[1], 0.05)]); g.fillRect(-E.W * 2, gy + 6, E.W * 5, E.H); }
    if (o.yurts) for (const [x, w, lit, ex] of o.yurts) { yurt(g, x, gy + 8, w, { lit, rim, t, ...(ex || {}) }); if (o.smoke !== false) smoke(g, t, x, gy + 8 - w * 0.65, 300, md === 'fire' ? '#2a0a08' : '#0a1020', 0.35, x); }
    if (o.grass !== false) grass(g, gy + 10, t, INK, 9, 7, 24);
  });
  if (o.fog !== false) layer(g, cam, 1.1, g => fogBand(g, t, gy + 20, 50, pal[1], 0.14, 14, 5));
  if (o.snow) layer(g, cam, 1.2, g => snow(g, t, o.snow, 3, o.wind ?? 60, 0.8));
  return { gy, rim, pal, md };
}

// yurt interior. o = {mood:'fire'|'moon', fire:{x,k}, beam:bool, beds:n, cradle, rugs}
export function yurtInt(g, t, cam, o = {}) {
  const md = o.mood || 'fire', fk = o.fireK ?? 1, fx = o.fireX ?? E.W * 0.5, gy = E.H * 0.8, rim = md === 'fire' ? RIM.fire : RIM.moon;
  const fl = flick(t) * fk;
  layer(g, cam, 0.35, g => {
    // felt wall lit by fire
    const pal = md === 'fire' ? PAL.fire : PAL.moon;
    g.fillStyle = INK; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    g.fillStyle = radGrad(g, fx, gy - 120, 0, E.W * 0.75 * (0.85 + 0.15 * fl), md === 'fire' ? [alpha(pal[0], fk), alpha(pal[1], 0.95 * fk), alpha(pal[2], 0.9), pal[3], pal[4]] : ['#3a5070', '#1A2846', '#0a1020', '#05080F']);
    g.fillRect(-E.W, -E.H * 0.2, E.W * 3, E.H * 1.4);
    // kerege lattice (diamond grid)
    g.save(); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath();
    for (let x = -E.W; x < E.W * 2; x += 70) { g.moveTo(x, gy - 330); g.lineTo(x + 330, gy); g.moveTo(x + 330, gy - 330); g.lineTo(x, gy); }
    g.stroke(); g.fillStyle = INK; g.fillRect(-E.W, gy - 350, E.W * 3, 26);
    // uyks (roof poles) to shanyraq
    const sx = E.W / 2, sy = -260; g.lineWidth = 12; g.beginPath();
    for (let i = -16; i <= 16; i++) { g.moveTo(sx + i * 18, sy); g.lineTo(sx + i * 130, gy - 340); } g.stroke();
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 0.32 + 0);
    g.restore();
  });
  if (o.beam) layer(g, cam, 0.5, g => godBeam(g, E.W / 2 + (o.beamX || 0), -60, 220, E.W / 2 + (o.beamX || 0) + 180, gy + 40, 520, '#cfe0ff', 0.28));
  layer(g, cam, 0.6, g => {
    // beds along the wall (eight sleeping places)
    const n = o.beds || 0; for (let i = 0; i < n; i++) { const bx = E.W * 0.5 + (i - (n - 1) / 2) * 200; g.fillStyle = INK; g.fillRect(bx - 85, gy - 70, 170, 50);
      if (o.bedRim !== false) { g.fillStyle = alpha(rim, 0.5); g.fillRect(bx - 85, gy - 72, 170, 3); } }
  });
  layer(g, cam, 1, g => {
    g.fillStyle = INK; g.fillRect(-E.W * 2, gy - 20, E.W * 5, E.H);
    // rug with қошқар мүйіз hint
    if (o.rug !== false) { g.save(); g.globalAlpha = 0.5; g.fillStyle = '#3a0c08'; g.beginPath(); g.ellipse(fx, gy + 60, 560, 70, 0, 0, 6.283); g.fill(); g.strokeStyle = alpha('#B8361A', 0.6); g.lineWidth = 3; g.beginPath(); g.ellipse(fx, gy + 60, 500, 56, 0, 0, 6.283); g.stroke(); g.restore(); }
    if (fk > 0.05) { flame(g, fx, gy + 30, 1.1 * Math.max(0.3, fk), t); embers(g, t, fx, gy, 18, 5, 80); }
    else { g.fillStyle = '#3a0c06'; g.fillRect(fx - 40, gy + 22, 80, 10); glow(g, fx, gy + 26, 60, '#B8361A', 0.4); }
  });
  return { gy, rim, md, fx };
}

export function wellSet(g, t, cam, o = {}) {
  const r = steppe(g, t, cam, { mood: 'fog', moon: [E.W * 0.72, E.H * 0.25, 46], hy: 0.76, crows: 2, ...o });
  return r;
}

export function underworld(g, t, cam, o = {}) {
  const gy = E.H * 0.82;
  layer(g, cam, 0.05, g => { radialSky(g, ['#9a2a14', '#4a0d0c', '#1a0406', '#050102'], E.W * 0.5, E.H * 0.65, E.W * 0.8); });
  layer(g, cam, 0.3, g => { hills(g, gy - 120, 160, '#2a0608', 3, 0.004); fogBand(g, t, gy - 100, 80, '#8a1a10', 0.3, 6, 3); });
  layer(g, cam, 0.5, g => { // stalactites / roots like hair
    g.strokeStyle = INK; g.fillStyle = INK; g.fillRect(-E.W, -E.H, E.W * 3, E.H + 60);
    const r = rng(5); for (let i = 0; i < 70; i++) { const x = -E.W * 0.5 + i * 45 + r() * 20, l = 150 + r() * 420; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, 40);
      g.bezierCurveTo(x + noise(t * 0.3 + i, 2) * 20, 40 + l * 0.4, x + noise(t * 0.25 + i, 3) * 30, 40 + l * 0.7, x + noise(t * 0.2 + i, 4) * 40, 40 + l); g.stroke(); }
  });
  layer(g, cam, 0.75, g => { hills(g, gy, 40, INK, 9, 0.006); });
  layer(g, cam, 1, g => { g.fillStyle = INK; g.fillRect(-E.W * 2, gy, E.W * 5, E.H); });
  layer(g, cam, 1.1, g => { fogBand(g, t, gy + 10, 60, '#B8361A', 0.2, 10, 7); embers(g, t, E.W * 0.5, gy + 80, 30, 9, 1600, '#ff5a2a'); });
  return { gy, rim: RIM.under };
}
