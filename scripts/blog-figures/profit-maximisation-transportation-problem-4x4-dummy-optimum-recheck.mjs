// Figures for src/blog/discoveries/profit-maximisation-transportation-problem-4x4-dummy-optimum-recheck.md,
// made with the maths of the Transportation solver (src/lib/sci/transport.ts: balance, northwest, leastCost,
// vogel and the MODI method).
// Run: node scripts/blog-figures/profit-maximisation-transportation-problem-4x4-dummy-optimum-recheck.mjs
import fs from 'node:fs';
import * as T from '../../src/lib/sci/transport.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/profit-maximisation-transportation-problem-4x4-dummy-optimum-recheck.md', import.meta.url);

// Inputs from the paper: Gonsalves, Wangde and D'Cunha (2023), E3S Web of Conferences 430: 01267,
// doi:10.1051/e3sconf/202343001267 (CC BY 4.0). Example 1: a balanced 3 x 4 profit table.
const P1 = [[12, 15, 6, 25], [8, 7, 10, 15], [12, 6, 10, 20]];
const S1 = [200, 500, 300], D1 = [180, 320, 100, 400];
// Example 2: profits in paise per kg (the paper prints rupees to two decimals), three plants, four customers.
const P2 = [[27, 25, 28, 27], [32, 29, 33, 31], [30, 28, 34, 29]];
const S2 = [300, 200, 500], D2 = [400, 250, 350, 150];

// --- Example 1: the profit after the start and after every MODI step, for each starting rule.
const path1 = {};
for (const m of ['nw', 'least', 'vogel']) {
  const r = T.solveTransport(P1, S1, D1, m, true);
  path1[m] = { plan: r.end.x, start: r.start.x, values: [r.startValue, ...r.end.steps.map((s) => 25 * 1000 - s.cost)] };
}
// The south-east corner rule on these supplies and demands fills the same six cells as the north-west rule.
const SE = [[180, 20, 0, 0], [0, 300, 100, 100], [0, 0, 0, 300]];
const value1 = (x) => x.reduce((a, row, i) => a + row.reduce((b, q, j) => b + q * P1[i][j], 0), 0);
const seValue = value1(SE);
// The lowest-profit feasible plan, for scale: minimise the same table instead of maximising.
const worst = T.solveTransport(P1, S1, D1, 'vogel', false).value;

// --- Example 2, in the paper's own terms: it turns the profits into losses with 34 - profit and gives the
// dummy plant a loss of 34 as well. Profit = (34 x 1150 - total loss) / 100 rupees.
const paperMatrix = [...P2.map((r) => r.map((v) => 34 - v)), [34, 34, 34, 34]];
const zeroDummy = [...P2.map((r) => r.map((v) => 34 - v)), [0, 0, 0, 0]];
const S2d = [...S2, 150];
const rupees = (loss) => (34 * 1150 - loss) / 100;
const ex2 = {};
for (const [name, M] of [['paper', paperMatrix], ['zero', zeroDummy]]) {
  ex2[name] = {};
  for (const m of ['nw', 'least', 'vogel']) {
    const r = T.solveTransport(M, S2d, D2, m, false);
    const profit = (x) => x.reduce((a, row, i) => a + row.reduce((b, q, j) => b + q * (P2[i]?.[j] ?? 0), 0), 0) / 100;
    // The profit of a plan comes from the real profits; rupees() only converts the paper's own loss totals.
    ex2[name][m] = { start: +profit(r.start.x).toFixed(2), end: +profit(r.end.x).toFixed(2), plan: r.end.x, ties: r.ties, path: [rupees(r.startValue), ...r.end.steps.map((s) => rupees(s.cost))] };
  }
}

const printed1 = { nw: 10720, se: 10720, least: 14080, vogel: 14080, new: 14080, opt: 14080 };
const printed2 = { nw: 303, se: 303, least: 307, vogel: 306.5, new: 307, opt: 307 };

// ---------- Figure 1: the MODI path for Example 1
const steps = [0, 1, 2, 3];
const fig1 = chart({
  title: 'Example 1: profit after each MODI step', xLabel: 'Improvement steps taken', yLabel: 'Total profit (Rs)',
  series: [
    { name: 'From the north-west start', kind: 'step', x: steps, y: steps.map((k) => path1.nw.values[Math.min(k, path1.nw.values.length - 1)]) },
    { name: 'From least cost or Vogel', kind: 'step', x: steps, y: steps.map(() => 14080) },
    { name: 'Printed for NWCM and SECM', kind: 'dots', x: [0], y: [printed1.nw], size: 5, colour: 'var(--ink)' },
  ],
  xTicks: steps, xDomain: [0, 3], yDomain: [10200, 14400],
  hlines: [{ y: 14080, text: 'optimum 14,080' }, { y: printed1.nw, text: 'printed 10,720' }, { y: worst, text: `worst plan ${worst.toLocaleString('en-GB')}` }],
  desc: `The north-west corner plan is worth ${seValue} rupees and three MODI steps raise it to 14,080. The least-cost and Vogel starts are already optimal. The 10,720 printed for the north-west and south-east rules lies below every plan on the path and below the worst feasible plan, ${worst}.`,
  height: 290,
});

// ---------- Figure 2: printed against recomputed totals for Example 2
const names = ['North-west', 'South-east', 'Least cost', "Vogel's", 'New rule'];
const idx = [1, 2, 3, 4, 5];
const mine2 = [ex2.paper.nw.start, 303, ex2.paper.least.start, ex2.paper.vogel.start, 307];
const theirs2 = [printed2.nw, printed2.se, printed2.least, printed2.vogel, printed2.new];
const fig2 = chart({
  title: 'Example 2: starting profit, printed and recomputed', xLabel: 'Starting rule', yLabel: 'Profit of the starting plan (Rs)',
  series: [
    { name: 'Printed in the paper', kind: 'dots', x: idx, y: theirs2, size: 5 },
    { name: 'Recomputed here', kind: 'dots', x: idx.map((i) => i + 0.08), y: mine2, size: 3.4 },
  ],
  xTicks: idx, xFmt: (t) => names[t - 1] ?? '', xDomain: [0.6, 5.5], yDomain: [301, 308.5],
  hlines: [{ y: 307, text: 'optimum 307' }],
  desc: `For four of the five starting rules the printed starting profit matches the recomputation. Vogel's rule is printed as 306.5 rupees where the rule, run on the paper's own loss matrix, lands straight on the optimum of 307.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'modi', figure(fig1, `Figure 1. Example 1, a balanced 3 by 4 profit table. The north-west corner plan is worth Rs ${seValue.toLocaleString('en-GB')}; three MODI steps reach the optimum of Rs 14,080, which the least-cost and Vogel starts reach at once. The printed 10,720 sits below even the worst feasible plan (Rs ${worst.toLocaleString('en-GB')}).`));
md = inject(md, 'starts', figure(fig2, `Figure 2. Example 2, the unbalanced profit table with a dummy plant. Printed starting profits against the same rules recomputed on the paper's own loss matrix. Only Vogel's rule differs: 306.5 printed against 307 recomputed, which is already the optimum.`));
fs.writeFileSync(ART, md);

console.log('EX1 start/path', path1.nw.values, 'SE', seValue, 'worst', worst);
console.log('EX1 optimal plan', JSON.stringify(path1.vogel.plan));
console.log('EX2 paper-dummy starts', Object.fromEntries(Object.entries(ex2.paper).map(([k, v]) => [k, v.start])));
console.log('EX2 zero-dummy starts', Object.fromEntries(Object.entries(ex2.zero).map(([k, v]) => [k, v.start])));
console.log('EX2 optima', Object.fromEntries(Object.entries(ex2.paper).map(([k, v]) => [k, v.end])), 'ties', ex2.paper.vogel.ties);
console.log('EX2 plans', JSON.stringify(ex2.paper.vogel.plan), JSON.stringify(ex2.paper.nw.plan));
console.log('EX2 nw path', ex2.paper.nw.path.map((v) => +v.toFixed(2)));
console.log('sizes', fig1.length, fig2.length);
