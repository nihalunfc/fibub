// Figures for src/blog/discoveries/eddy-current-brake-air-gap-flux-density-magnetic-circuit-check.md, made with the maths
// behind the Magnetic circuit solver (src/lib/sci/ph-magcircuit.ts: parseLeg, solve, gapForce).
// Run: node scripts/blog-figures/eddy-current-brake-air-gap-flux-density-magnetic-circuit-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as M from '../../src/lib/sci/ph-magcircuit.ts';

const ART = new URL('../../src/blog/discoveries/eddy-current-brake-air-gap-flux-density-magnetic-circuit-check.md', import.meta.url);

// From the paper (Srinivasagupta et al. 2024, E3S Web Conf. 552: 01049, doi:10.1051/e3sconf/202455201049, CC BY 4.0):
// coil 2100 turns, core diameter 12 mm, current 1 A (also 3 A), gap 6 mm (also 1 to 20 mm), stated B 0.4398 T at 6 mm.
// OUR ASSUMPTIONS: the paper gives no core length or permeability, so the iron path is 150 mm with relative permeability 1000.
const N = 2100, D = 12, A = Math.PI * (D / 2) ** 2;
const leg = (g, iron) => M.parseLeg((iron ? `core ${iron.L} ${A} ${iron.mr}\n` : '') + `gap ${g} ${A}`);
const gapB = (g, I = 1, iron = null, fringe = false) => { const s = M.solve(leg(g, iron), [], N, I, fringe); return s.legs[0].segs.at(-1).B; };
const coreB = (g, I, iron) => M.solve(leg(g, iron), [], N, I).legs[0].segs[0].B;
const iron = { L: 150, mr: 1000 };

console.log('pole area mm2', A.toFixed(2));
for (const g of [1, 2, 3, 6, 10, 20]) console.log('gap', g, 'gap-only B', gapB(g).toFixed(4), '| iron 1000', gapB(g, 1, iron).toFixed(4), '| iron+fringe', gapB(g, 1, iron, true).toFixed(4), '| 3A iron', gapB(g, 3, iron).toFixed(3), 'core B 1A', coreB(g, 1, iron).toFixed(3), '3A', coreB(g, 3, iron).toFixed(3));
console.log('3 A at 6 mm gap-only', gapB(6, 3).toFixed(4), 'iron', gapB(6, 3, iron).toFixed(4), '; 1 A iron', gapB(6, 1, iron).toFixed(4));
console.log('B/I per amp vs paper 0.43 and 1.34: ratio 1.34/0.43 =', (1.34 / 0.43).toFixed(3));
console.log('current for 0.4398 T in gap-only 6 mm:', (M.ampereTurnsFor(leg(6), [], 0, 0, 0.4398) / N).toFixed(4), 'A; with iron', (M.ampereTurnsFor(leg(6, iron), [], 0, 1, 0.4398) / N).toFixed(4), 'A');
console.log('current for 1.5 T saturation limit, gap 6 mm (iron):', (M.ampereTurnsFor(leg(6, iron), [], 0, 1, 1.5) / N).toFixed(3), 'A; gap 1 mm', (M.ampereTurnsFor(leg(1, iron), [], 0, 1, 1.5) / N).toFixed(3), 'A');
console.log('gap at which gap-only B hits 1.5 T:', (4e-7 * Math.PI * N / 1.5 * 1000).toFixed(3), 'mm; 2.0 T:', (4e-7 * Math.PI * N / 2 * 1000).toFixed(3));
const s6 = M.solve(leg(6, iron), [], N, 1);
console.log('6 mm, iron: L mH', (s6.L * 1000).toFixed(2), 'energy mJ', (s6.energy * 1000).toFixed(3), 'force on face N', M.gapForce(s6.legs[0].segs[1].B, A / 1e6).toFixed(3), 'gap-only force', M.gapForce(gapB(6), A / 1e6).toFixed(3));
// Paper's torque tables are linear in B (torque x gap is constant) while eddy-current drag grows as B squared.
const gaps = Array.from({ length: 20 }, (_, i) => i + 1);
const ref = gapB(6);
console.log('paper-style torque ratio 1 mm vs 6 mm:', (gapB(1) / ref).toFixed(3), ' B^2 scaling:', ((gapB(1) / ref) ** 2).toFixed(2));
console.log('Table 2 vs 3 factor:', (119.55 / 19.9225).toFixed(3), '; 5 x 19.9225 =', (5 * 19.9225).toFixed(4), 'vs 99.2247 stated');
// Table 1 arithmetic
const t1 = [[10, 1], [10, 15], [20, 1], [60, 1], [60, 15]].map(([u, t]) => { const v = u / 3.6, a = v / t, F = 50 * a; return [u, t, +a.toFixed(4), +F.toFixed(2), +(F * 0.1).toFixed(3)]; });
console.log('table 1 rows with m = 50 kg, r = 0.1 m:', JSON.stringify(t1));
const t4 = [[500, 7.1, 5.5], [1000, 10.1, 7.8], [1500, 12.2, 9.3], [1700, 13.5, 10.8], [2000, 14.5, 11.5]].map(([r, a, b]) => [r, +((1 - b / a) * 100).toFixed(1)]);
console.log('stop-time cut %:', JSON.stringify(t4));
console.log('omega 1000 rpm', (2 * Math.PI * 1000 / 60).toFixed(2), ' 2500 rpm', (2 * Math.PI * 2500 / 60).toFixed(1), ' 261.7 rad/s is', (261.7 * 60 / 2 / Math.PI).toFixed(1), 'rpm');

const f1 = chart({
  title: 'Flux density in the gap against gap length', xLabel: 'Air gap (mm)', yLabel: 'Flux density B (T)',
  series: [
    { name: 'gap only (paper’s model)', kind: 'line', x: gaps, y: gaps.map((g) => gapB(g)) },
    { name: 'plus 150 mm iron, μr 1000', kind: 'line', x: gaps, y: gaps.map((g) => gapB(g, 1, iron)), dash: '5 3' },
    { name: 'iron and fringing', kind: 'line', x: gaps, y: gaps.map((g) => gapB(g, 1, iron, true)), dash: '2 3' },
  ],
  xDomain: [0, 20], yDomain: [0, 2.8], hlines: [{ y: 1.5, text: 'iron saturates near 1.5 T' }],
  desc: 'Flux density in the air gap of a 2100-turn coil carrying 1 ampere on a 12 mm core, for gaps from 1 to 20 millimetres. Gap only: 2.64 tesla at 1 mm falling to 0.13 tesla at 20 mm. An assumed iron path and fringing lower it slightly. Everything below about 2.5 mm is above where iron saturates.',
  height: 290,
});
const cur = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const f2 = chart({
  title: 'Flux density at a 6 mm gap against coil current', xLabel: 'Coil current (A)', yLabel: 'Flux density B (T)',
  series: [
    { name: 'linear (gap only)', kind: 'line', x: cur, y: cur.map((I) => gapB(6, I)) },
    { name: 'linear with iron path', kind: 'line', x: cur, y: cur.map((I) => gapB(6, I, iron)), dash: '5 3' },
  ],
  xDomain: [0, 4], yDomain: [0, 2.2], hlines: [{ y: 1.5, text: 'iron saturates near 1.5 T' }],
  desc: 'Flux density in a 6 millimetre gap for coil currents of 0.5 to 4 amperes: a straight line of 0.44 tesla per ampere in the gap-only model, reaching 1.32 tesla at 3 amperes, as long as the iron stays linear.',
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(f1, 'Figure 1. Flux density against gap for the paper’s coil (2100 turns, 12 mm core, 1 A), recomputed with the magnetic circuit solver. The iron length and permeability are our assumptions.'));
  md = inject(md, 'current', figure(f2, 'Figure 2. Flux density against current at the paper’s 6 mm gap. The straight lines are the linear circuit the tool solves; real iron bends over near saturation.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
