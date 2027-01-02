// Figures and numbers for src/blog/discoveries/mars-alba-mons-29-steep-fronted-glaciers-ice-flow-speed-and-42-degree-fronts-checked.md, made with the maths of
// the Glacier mass balance tool's Ice flow tab (src/lib/sci/glacier.ts: flow, basalStress) and the Infinite slope tool
// (src/lib/sci/infslope.ts: fs). Run: node scripts/blog-figures/mars-alba-mons-29-steep-fronted-glaciers-ice-flow-speed-and-42-degree-fronts-checked.mjs
import fs from 'node:fs';
import { flow, basalStress } from '../../src/lib/sci/glacier.ts';
import { fs as safety } from '../../src/lib/sci/infslope.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/mars-alba-mons-29-steep-fronted-glaciers-ice-flow-speed-and-42-degree-fronts-checked.md', import.meta.url);
// From the paper's abstract (Le Becq et al. 2027, EPSL 698, 120444, CC BY 4.0): 29 deposits (24 in craters, 5 in pits),
// 1-3 km long, more than 200 m thick at the front, scarps up to 42 degrees. News coverage: one front 209 m high.
// Flow laws from the review by Greve (arXiv:0903.3773): Glen A0 3.985e-13 Pa^-3 s^-1, Q 60 kJ/mol, n 3; grain-boundary
// sliding (Goldsby and Kohlstedt) A0 6.20e-14 Pa^-1.8 m^1.4 s^-1, Q 49 kJ/mol, n 1.8, p 1.4.
// Our assumptions: clean ice 917 kg/m3, g 3.72 m/s2, 200 m thick, 10 degree slope, 190-220 K, 1 mm grains, no sliding.
const RGAS = 8.314462618, G = 3.72, RHO = 917;
const glen = (T) => 3.985e-13 * Math.exp(-60000 / (RGAS * T)), gbs = (T, d = 1e-3) => 6.2e-14 * d ** -1.4 * Math.exp(-49000 / (RGAS * T));
const base = { H: 200, slopeDeg: 10, rho: RHO, g: G, n: 3, f: 1, ub: 0 };
const g3 = (T, o = {}) => flow({ ...base, A: glen(T), ...o }), g18 = (T, o = {}) => flow({ ...base, A: gbs(T), n: 1.8, ...o });
const R = { share: 24 / 738, table: [] };
for (const T of [190, 200, 210, 220]) { const a = g3(T), b = g18(T); R.table.push({ T, A: glen(T), B: gbs(T), tau: a.tau / 1e3, glenMm: a.us * 1e3, gbsMm: b.us * 1e3, glenMyr: 2000 / a.us / 1e6, gbsMyr: 2000 / b.us / 1e6 }); }
R.slopes = [5, 10, 15, 20].map((s) => ({ s, tau: g3(200, { slopeDeg: s }).tau / 1e3, glenMyr: 2000 / g3(200, { slopeDeg: s }).us / 1e6, gbsMyr: 2000 / g18(200, { slopeDeg: s }).us / 1e6 }));
R.grain10mm = g18(200, { A: gbs(200, 1e-2) }).us * 1e3;
R.earthIce = flow({ ...base, g: 9.81, A: glen(263) }).us; R.coldFactor = glen(263) / glen(200); R.gravityFactor = (9.81 / 3.72) ** 3;
const tauFront = (H, g = G) => basalStress({ ...base, H, g, slopeDeg: 42, A: 1 }) / 1e3;
R.front = { mars209: tauFront(209), earth209: tauFront(209, 9.81), h100: 100 / tauFront(1), h150: 150 / tauFront(1), h100e: 100 / tauFront(1, 9.81) };
// Time for a clean-ice front to relax: 1 / (A tau^n), with the slab stress at 42 degrees and with a quarter of rho g H.
R.relax = [190, 200, 210].map((T) => ({ T, slabYr: 1 / g3(T, { H: 209, slopeDeg: 42 }).strainBed, quarterYr: 1 / (glen(T) * (RHO * G * 209 / 4) ** 3 * 365.25 * 86400) })); R.quarter = RHO * G * 209 / 4 / 1e3;
R.rubble = [30, 35, 40, 42].map((phi) => [phi, safety({ c: 0, cr: 0, phi, gamma: 2 * G, gsat: 2 * G, gw: 0, z: 5, beta: 42, m: 0 })]);

const Ts = []; for (let t = 190; t <= 220; t += 1) Ts.push(t);
const f1 = figure(chart({
  title: 'Time for the ice to creep 2 km', xLabel: 'Ice temperature (K)', yLabel: 'Million years',
  series: [{ name: "Glen's law", colour: 'var(--c-tools)', x: Ts, y: Ts.map((t) => +Math.log10(2000 / g3(t).us / 1e6).toFixed(3)) }, { name: 'grain sliding, 1 mm grains', colour: 'var(--c-blog)', dash: '6 4', x: Ts, y: Ts.map((t) => +Math.log10(2000 / g18(t).us / 1e6).toFixed(3)) }],
  hlines: [{ y: Math.log10(5), text: '5 million years: the tilt was last often above 35°' }], xDomain: [190, 220], yDomain: [-1, 2], yTicks: [-1, 0, 1, 2], yFmt: (v) => String(10 ** v),
  desc: 'Creep time falls steeply with temperature: about 5 million years at 200 K with Glen\'s law and 2 million with grain sliding.',
}), 'Figure 1. Our estimate with the Ice flow maths, not the paper\'s model: 200 m of clean ice on a 10° slope in Mars gravity. The time to creep 2 km, the middle of the 1 to 3 km range, falls from tens of millions of years at 190 K to a few hundred thousand at 220 K.');
const hs = []; for (let h = 0; h <= 250; h += 10) hs.push(h);
const f2 = figure(chart({
  title: 'Stress under a 42° ice front', xLabel: 'Height of the front (m)', yLabel: 'Driving stress (kPa)',
  series: [{ name: 'Mars gravity', colour: 'var(--c-blog)', x: hs, y: hs.map((h) => h ? tauFront(h) : 0) }, { name: 'Earth gravity', colour: 'var(--c-tools)', dash: '6 4', x: hs.filter((h) => h <= 130), y: hs.filter((h) => h <= 130).map((h) => h ? tauFront(h, 9.81) : 0) }, { name: '209 m front', colour: 'var(--ink)', kind: 'dots', size: 4.5, x: [209], y: [tauFront(209)], noLegend: true, label: { at: [209, tauFront(209)], dx: -8, dy: -8, anchor: 'end', text: '209 m front' } }],
  hlines: [{ y: 100, text: '100 kPa, typical of flowing glaciers' }], xDomain: [0, 250], yDomain: [0, 800], yTicks: [0, 200, 400, 600, 800],
  desc: `A 209 m front at 42 degrees carries about ${tauFront(209).toFixed(0)} kPa on Mars.`,
}), `Figure 2. The driving stress ρgH sin α for a 42° face. On Mars it passes 100 kPa at a height of ${R.front.h100.toFixed(0)} m, and a 209 m front reaches ${R.front.mars209.toFixed(0)} kPa: too much for ordinary ice flow to leave standing for long.`);
let md = fs.readFileSync(ART, 'utf8'); md = inject(md, 'creep', f1); md = inject(md, 'front', f2); fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
