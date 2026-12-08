// Figures for src/blog/discoveries/replicator-dynamics-electricity-bidding-dominant-strategy.md,
// made with the maths of the Replicator dynamics tool (src/lib/sci/replicator-dynamics.ts).
// Run: node scripts/blog-figures/replicator-dynamics-electricity-bidding-dominant-strategy.mjs
import fs from 'node:fs';
import * as R from '../../src/lib/sci/replicator-dynamics.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/replicator-dynamics-electricity-bidding-dominant-strategy.md', import.meta.url);

// The paper's eight case-study payoffs, in CNY per hour (Zeng et al. 2020, E3S Web Conf. 194, 03009, CC BY 4.0).
// Rows = that generator's own strategy (high quote SH, low quote SL); columns = the other generator's strategy.
const a = 32432, b = 97177.6, c = 20628, d = 36400, e = 17656.2, f = 79962.4, g = 11031.8, h = 27745.6;
const A = [[a, c], [e, g]];            // generator A's payoffs
const B = [[b, f], [d, h]];            // generator B's payoffs
const G = { g1: a - c - e + g, g2: c - g, g3: b - f - d + h, g4: f - h };
const PAPER = { g1: 5179.6, g2: 9596.2, g3: 8563.9, g4: 52219.85 };

// Figure 1: the payoff advantage of quoting high over quoting low, against the other generator's share of high quotes.
const ys = Array.from({ length: 121 }, (_, i) => i / 120);
const adv = (M) => ys.map((y) => { const p = R.payoffs(M, [y, 1 - y]); return +(p[0] - p[1]).toFixed(2); });
const advA = adv(A), advB = adv(B);

const fig1 = chart({
  title: 'Advantage of quoting high, against the rival’s share',
  xLabel: 'Share of the other generator quoting high', yLabel: 'Extra payoff for quoting high (CNY/h)',
  series: [{ name: 'Generator A', kind: 'line', x: ys, y: advA }, { name: 'Generator B', kind: 'line', x: ys, y: advB }],
  xDomain: [0, 1], yDomain: [0, 65000], hlines: [{ y: 0, text: 'break-even' }],
  desc: `For both generators the extra payoff from quoting high stays above zero for every share of the rival, from ${Math.min(...advA)} to ${Math.max(...advB)} CNY per hour, so quoting low is strictly dominated.`,
  height: 270,
});

// Figure 2: the tool's own replicator path for each generator, started from a 1 % share of high quotes.
const T = 0.0012, hstep = 1e-7;
const run = (M) => { const tr = R.trajectory(M, [0.01, 0.99], T, hstep, 'rk4'); const st = Math.max(1, Math.floor(tr.t.length / 200));
  const t = [], x = []; for (let i = 0; i < tr.t.length; i += st) { t.push(+(tr.t[i] * 1000).toFixed(4)); x.push(+tr.x[i][0].toFixed(5)); }
  return { t, x, last: tr.x[tr.x.length - 1][0], left: tr.left }; };
const rA = run(A), rB = run(B);

const fig2 = chart({
  title: 'How fast the paper’s own payoffs drive the change',
  xLabel: 'Model time (thousandths of a time unit)', yLabel: 'Share quoting high',
  series: [{ name: 'Generator A', kind: 'line', x: rA.t, y: rA.x }, { name: 'Generator B', kind: 'line', x: rB.t, y: rB.x }],
  xDomain: [0, 1.2], yDomain: [0, 1],
  desc: 'Both shares climb from 1 per cent to almost 1 inside about one thousandth of a time unit, so on an axis running to 5 time units the change would be a vertical line.',
  height: 250,
});

// Numbers quoted in the article.
const tlog = (k) => (2 * Math.log(99)) / k;                       // logistic 0.01 -> 0.99 at constant rate k
const rest = (M) => R.restPoints(M).points.map((p) => ({ x: +p.x[0].toFixed(6), kind: p.kind, ess: p.ess, eig: +p.eig[0][0].toFixed(1) }));
const out = {
  gammas: G, paper: PAPER,
  gapG3: +(PAPER.g3 - G.g3).toFixed(4), gapG4: +(PAPER.g4 - G.g4).toFixed(4),
  bMinusD: +(b - d).toFixed(4), paperSum: +(PAPER.g3 + PAPER.g4).toFixed(4), sumExcess: +(PAPER.g3 + PAPER.g4 - (b - d)).toFixed(4),
  aMinusC: a - c, paperSumA: +(PAPER.g1 + PAPER.g2).toFixed(4),
  xstarPaper: +(-PAPER.g4 / PAPER.g3).toFixed(4), xstarOurs: +(-G.g4 / G.g3).toFixed(4), ystar: +(-PAPER.g2 / PAPER.g1).toFixed(4),
  dominatedA: R.dominated(A), dominatedB: R.dominated(B), restA: rest(A), restB: rest(B),
  advA: [advA[0], advA[advA.length - 1]], advB: [advB[0], advB[advB.length - 1]],
  tA: tlog(G.g2).toExponential(3), tAfast: tlog(G.g1 + G.g2).toExponential(3),
  tB: tlog(G.g4).toExponential(3), tBfast: tlog(G.g3 + G.g4).toExponential(3),
  pctOfAxis: +((tlog(G.g2) / 5) * 100).toPrecision(3),
  scaleNeeded: +(G.g2 / ((2 * Math.log(99)) / 2)).toFixed(0),
  rk4Step: +(2.78 / (b - d)).toExponential(3), rk4Steps: Math.ceil(5 / (2.78 / (b - d))),
  endA: +rA.last.toFixed(6), endB: +rB.last.toFixed(6),
  sizes: [fig1.length, fig2.length].map((n) => +(n / 1024).toFixed(1)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'advantage', figure(fig1, 'Figure 1. Recomputed from the paper’s eight payoff values with the Replicator dynamics tool’s payoff routine. For each generator the line is the extra money per hour from quoting high rather than low, as the other generator’s share of high quotes runs from none to all. Neither line touches zero.'));
  md = inject(md, 'speed', figure(fig2, 'Figure 2. The tool’s Runge-Kutta 4 replicator path for each generator’s own payoff matrix, started from a 1 per cent share of high quotes. The horizontal axis is in thousandths of a time unit; the paper’s own figures run to 5 time units.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', out.sizes.map((n) => n + ' KB').join(', '));
}
