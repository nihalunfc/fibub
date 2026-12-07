// Figures for src/blog/discoveries/transportation-cost-supply-method-4x5-example-optimum-1780.md, made with the maths of the
// Transportation solver (src/lib/sci/transport.ts: solveTransport, potentials).
// Run: node scripts/blog-figures/transportation-cost-supply-method-4x5-example-optimum-1780.mjs
import fs from 'node:fs';
import * as T from '../../src/lib/sci/transport.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/transportation-cost-supply-method-4x5-example-optimum-1780.md', import.meta.url);

// Example N32 printed in Bunyamin, Amaliah and Saikhu (2026), Eng. Technol. Appl. Sci. Res. 16(2), doi:10.48084/etasr.16468 (CC BY 4.0):
// 4 sources (100, 90, 80, 70) and 5 destinations (60, 40, 90, 70, 80) with the unit costs below; the paper states an optimum of 1780.
const cost = [[4, 4, 9, 10, 13], [7, 9, 8, 10, 4], [9, 3, 7, 10, 6], [11, 4, 10, 6, 9]], supply = [100, 90, 80, 70], demand = [60, 40, 90, 70, 80];
const run = Object.fromEntries(['nw', 'least', 'vogel'].map((m) => [m, T.solveTransport(cost, supply, demand, m)]));
// The allocation the paper's Table VI prints (after moving S2D2 to S1D2).
const tableVI = [[60, 40, 0, 0, 0], [0, 0, 10, 0, 80], [0, 0, 80, 0, 0], [0, 0, 0, 70, 0]];
const costOf = (x) => x.reduce((a, r, i) => a + r.reduce((b, v, j) => b + v * cost[i][j], 0), 0);
const printedExpr = 4 * 60 + 4 * 40 + 8 * 10 + 7 * 80 + 6 * 70; // the sum exactly as the paper writes it
const { u, v } = T.potentials(run.vogel.problem.cost, run.vogel.end.basis);
const reduced = cost.map((r, i) => r.map((c, j) => c - u[i] - v[j]));
const basic = new Set(run.vogel.end.basis.map(([i, j]) => i + ',' + j));
const zeroNonBasic = [];
reduced.forEach((r, i) => r.forEach((z, j) => { if (!basic.has(i + ',' + j) && Math.abs(z) < 1e-9) zeroNonBasic.push(`S${i + 1}D${j + 1}`); }));
const nwCosts = [run.nw.start.cost, ...run.nw.end.steps.map((s) => s.cost)];
const out = {
  starts: Object.fromEntries(Object.entries(run).map(([k, r]) => [k, r.startValue])), optimum: Object.fromEntries(Object.entries(run).map(([k, r]) => [k, r.value])),
  steps: Object.fromEntries(Object.entries(run).map(([k, r]) => [k, r.end.steps.length])), nwCosts, tableVICost: costOf(tableVI), printedExpr, missing: costOf(tableVI) - printedExpr,
  samePlan: JSON.stringify(run.vogel.end.x) === JSON.stringify(tableVI) && JSON.stringify(run.nw.end.x) === JSON.stringify(tableVI), zeroNonBasic, u, v, deltaVogel: run.vogel.end.steps.map((s) => s.delta),
};
console.log(JSON.stringify(out));

const fig1 = chart({
  title: 'Cost of the starting plan, example N32', xLabel: 'Start rule (0 northwest corner, 1 least cost, 2 Vogel)', yLabel: 'Total cost',
  series: [{ name: '', noLegend: true, kind: 'dots', x: [0, 1, 2], y: [run.nw.startValue, run.least.startValue, run.vogel.startValue], size: 5 }],
  xDomain: [-0.5, 2.5], yDomain: [1600, 2700], xTicks: [0, 1, 2], hlines: [{ y: 1780, text: 'optimum 1780' }],
  desc: `Starting-plan costs for the paper's 4 by 5 example: northwest corner ${run.nw.startValue}, least cost ${run.least.startValue} and Vogel ${run.vogel.startValue}, against the optimum of 1780.`,
});
const fig2 = chart({
  title: 'Northwest corner start, improved step by step', xLabel: 'MODI step', yLabel: 'Total cost',
  series: [{ name: '', noLegend: true, kind: 'line', x: nwCosts.map((_, i) => i), y: nwCosts }, { name: '', noLegend: true, kind: 'dots', x: nwCosts.map((_, i) => i), y: nwCosts, size: 4 }],
  xDomain: [0, nwCosts.length - 1], yDomain: [1600, 2700], xTicks: nwCosts.map((_, i) => i), hlines: [{ y: 1780, text: 'optimum 1780' }],
  desc: `Total cost after each MODI step from the northwest-corner start: ${nwCosts.join(', ')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'starts', figure(fig1, 'Figure 1. Cost of the plan each classic starting rule gives for the paper\'s example, worked out by the transportation solver.'));
  md = inject(md, 'steps', figure(fig2, 'Figure 2. Starting from the northwest corner, five MODI steps (three of them move no goods and leave the cost unchanged) reach the optimum.'));
  fs.writeFileSync(ART, md);
}
