// Figures for src/blog/discoveries/transport-problem-potential-method-optimum-confirmed.md, made with the maths of the
// Optimal transport tool (src/lib/sci/optimal-transport.ts: exactPlan, planCost, sinkhorn).
// Run: node scripts/blog-figures/transport-problem-potential-method-optimum-confirmed.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { exactPlan, planCost, sinkhorn } from '../../src/lib/sci/optimal-transport.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/transport-problem-potential-method-optimum-confirmed.md', import.meta.url);

// Inputs from the paper: Liaskovska et al. (2024), MATEC Web of Conferences 390, 03015, doi:10.1051/matecconf/202439003015
// (CC BY 4.0). Cost matrix (its equation 18), stocks a and needs b as printed in the text.
const C = [[4, 5, 5, 7], [8, 7, 5, 4], [9, 6, 4, 5], [3, 2, 9, 3]];
const a = [100, 120, 150, 130];
const b = [140, 130, 90, 140];
// The paper's own two plans, read off its Tables 3 and 5 (flows only).
const INITIAL = [[100, 0, 0, 0], [40, 80, 0, 0], [0, 50, 90, 10], [0, 0, 0, 130]];
const FINAL = [[100, 0, 0, 0], [0, 0, 0, 120], [0, 40, 90, 20], [40, 90, 0, 0]];

const opt = exactPlan(a, b, C);
const positive = opt.plan.flat().filter((v) => v > 1e-9).length;
const same = opt.plan.every((row, i) => row.every((v, j) => Math.abs(v - FINAL[i][j]) < 1e-9));

// Optimality certificate: potentials u, v from the basic cells, then the reduced costs.
const basic = [];
opt.plan.forEach((row, i) => row.forEach((v, j) => { if (v > 1e-9) basic.push([i, j]); }));
const u = new Array(4).fill(null), v = new Array(4).fill(null); u[0] = 0;
for (let k = 0; k < 20; k++) for (const [i, j] of basic) { if (u[i] != null && v[j] == null) v[j] = C[i][j] - u[i]; if (v[j] != null && u[i] == null) u[i] = C[i][j] - v[j]; }
const red = C.map((row, i) => row.map((c, j) => c - u[i] - v[j]));
const zeros = red.flat().filter((z) => Math.abs(z) < 1e-9).length;

// Figure 1: how the optimum moves with the cost of one route (supplier 4 to consumer 1, printed as 3).
const cs = [], fs1 = [];
for (let t = 0; t <= 240; t++) { const c = t / 20; const M = C.map((r) => r.slice()); M[3][0] = c; cs.push(c); fs1.push(exactPlan(a, b, M).cost); }
// kinks: where the slope changes
const kinks = [];
for (let i = 1; i < cs.length - 1; i++) {
  const s1 = (fs1[i] - fs1[i - 1]) / (cs[i] - cs[i - 1]), s2 = (fs1[i + 1] - fs1[i]) / (cs[i + 1] - cs[i]);
  if (Math.abs(s2 - s1) > 1e-6) kinks.push({ c: +cs[i].toFixed(2), from: +s1.toFixed(3), to: +s2.toFixed(3), f: fs1[i] });
}

const fig1 = chart({
  title: 'Least total cost as one route gets dearer',
  xLabel: 'Cost per unit on the route supplier 4 to consumer 1',
  yLabel: 'Least total cost',
  xDomain: [0, 12],
  series: [{ name: 'Least total cost', x: cs, y: fs1, kind: 'line' }],
  vlines: [{ x: 3, text: "paper's value 3", dy: 0 }],
  hlines: [{ y: 1880, text: '1880' }],
  desc: 'The least total cost rises in straight pieces from 1670 at zero to 1960 at a cost of 5 per unit, then stays flat because the route is no longer used. The paper uses 3, where the total is 1880.',
});

// Figure 2: entropic regularisation (Sinkhorn) against the exact optimum.
const an = a.map((x) => x / 500), bn = b.map((x) => x / 500);
const eps = [], excess = [], offShare = [];
const exactCells = opt.plan.flat().map((m) => m > 1e-9);
for (let k = 0; k <= 60; k++) {
  const e = Math.pow(10, -2 + (3 * k) / 60);
  const s = sinkhorn(an, bn, C, e, { maxIter: 200000, tol: 1e-12 });
  eps.push(Math.log10(e));
  excess.push(Math.max(1e-6, s.cost * 500 - opt.cost));
  offShare.push(100 * s.plan.flat().reduce((t, m, i) => t + (exactCells[i] ? 0 : m), 0));
}
const crossing = (th) => { for (let k = 0; k < eps.length; k++) if (excess[k] > th) return +Math.pow(10, eps[k]).toFixed(3); return null; };

const fig2 = chart({
  title: 'Entropy smoothing: what it costs you',
  xLabel: 'Regularisation strength (log scale)',
  yLabel: 'Extra cost over the exact optimum',
  series: [
    { name: 'Extra cost', x: eps, y: excess, kind: 'line' },
    { name: 'Mass off plan, %', x: eps, y: offShare, kind: 'line', dash: '5 3' },
  ],
  xFmt: (t) => (Math.abs(t - Math.round(t)) < 1e-9 ? String(+Math.pow(10, t).toPrecision(2)) : ''),
  desc: 'With a regularisation strength below about 0.13 the smoothed plan costs the same 1880 as the exact optimum and puts no mass on other routes. Above 1 it costs hundreds more and spreads a quarter of the load onto routes the optimum never uses.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sens', figure(fig1, "Figure 1. The least possible total cost when only one number in the cost table changes: the price per unit on the route from supplier 4 to consumer 1, printed as 3 in the paper. Computed with the Optimal transport tool's exact solver, one run per step."));
md = inject(md, 'sinkhorn', figure(fig2, 'Figure 2. Entropic (Sinkhorn) smoothing of the same problem, as the regularisation strength rises. Solid: how much more the smoothed plan costs than the exact optimum of 1880. Dashed: the percentage of the 500 units it puts on routes the exact optimum leaves empty.'));
fs.writeFileSync(ART, md);

console.log('exact optimum', opt.cost, 'positive cells', positive, 'matches the paper cell for cell:', same);
console.log("paper's first plan", planCost(INITIAL, C), "paper's final plan", planCost(FINAL, C));
console.log('potentials u =', u, 'v =', v);
console.log('reduced costs\n' + red.map((r) => r.map((z) => String(z).padStart(3)).join('')).join('\n'));
console.log('zero reduced costs', zeros, 'basic cells', basic.length, '-> unique optimum:', zeros === basic.length);
console.log('kinks', JSON.stringify(kinks));
console.log('sinkhorn: extra cost passes 1 at eps', crossing(1), ', 10 at', crossing(10), ', 100 at', crossing(100));
console.log('sinkhorn at eps 0.1:', (sinkhorn(an, bn, C, 0.1, { maxIter: 200000, tol: 1e-12 }).cost * 500).toFixed(4));
console.log('sinkhorn at eps 1:', (sinkhorn(an, bn, C, 1, { maxIter: 200000, tol: 1e-12 }).cost * 500).toFixed(3));
