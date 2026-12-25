// Figures for src/blog/discoveries/product-mix-optimum-inside-its-own-feasible-region.md.
// The feasible region, its corners and the best corner all come from the maths behind the Inequality plotter
// (src/lib/sci/inequality-plotter.ts: parseSystem, linearSystem, feasible, optimise), fed with the paper's own
// printed coefficient intervals. Everything else is arithmetic on the paper's printed tables.
// Run: node scripts/blog-figures/product-mix-optimum-inside-its-own-feasible-region.mjs
import fs from 'node:fs';
import { parseSystem, linearSystem, feasible, optimise } from '../../src/lib/sci/inequality-plotter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/product-mix-optimum-inside-its-own-feasible-region.md', import.meta.url);

// ---- the paper's printed tables
// Table 1, the fuzzy intervals, in the order facial, napkin, toilet, towel
const IV = {
  profit: [[4150, 4300], [3100, 3200], [16000, 16300], [9700, 9975]],      // IDR per pack
  cost: [[6150, 6325], [4625, 4800], [23500, 23825], [14000, 15000]],      // IDR per pack
  pm11: [[0.5, 1], [0.4, 0.8], [3, 3.5], [1, 1.5]],                        // seconds per pack
  pm5: [[0, 0], [0.7, 1.1], [0, 0], [2.6, 3.0]],                           // seconds per pack
  demand: [[400000, 450000], [775000, 800000], [300000, 350000], [650000, 675000]],
};
const CAP = [2484000, 2592000];                                            // available capacity, seconds
// Table 4, the two production plans and the figures printed beside them
const ROWS = {
  Existing: { X: [416944, 757031, 308750, 623675], profit: 15267727308, cost: 22533979984, pm11: 2465466, pm5: 2417812 },
  Proposed: { X: [424999, 791146, 325000, 662500], profit: 16052867645, cost: 23692800255, pm11: 2590176, pm5: 2556354 },
};
const DEV = { d1p: 53493160, d2m: 2005, d3m: 1, d4p: 3646, d7p: 111686.80, d8p: 29031.40, goal4: 140718.20 };

const at = (iv, th) => iv.map(([lo, hi]) => lo + th * (hi - lo));
const dot = (X, c) => X.reduce((s, x, i) => s + x * c[i], 0);
const mid = (iv) => at(iv, 0.5);

// ---- the fractional position inside every printed interval that reproduces each printed cell
const THETA = {};
for (const key of ['profit', 'cost', 'pm11', 'pm5']) {
  THETA[key] = {};
  for (const [name, r] of Object.entries(ROWS)) {
    const lo = dot(r.X, at(IV[key], 0)), hi = dot(r.X, at(IV[key], 1));
    THETA[key][name] = (r[key] - lo) / (hi - lo);
  }
}

// ---- PM5: two rows, two unknown coefficients, so they are determined exactly
const A = [[ROWS.Existing.X[1], ROWS.Existing.X[3]], [ROWS.Proposed.X[1], ROWS.Proposed.X[3]]];
const b = [ROWS.Existing.pm5, ROWS.Proposed.pm5];
const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
const t5 = [(b[0] * A[1][1] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - b[0] * A[1][0]) / det];

// ---- how far the fractional position can go before the proposed plan overruns PM11
const need11 = (th) => dot(ROWS.Proposed.X, at(IV.pm11, th));
const limit = (cap) => { let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (need11(m) < cap) lo = m; else hi = m; } return (lo + hi) / 2; };
const TH_UP = limit(CAP[1]), TH_LO = limit(CAP[0]);

// ---- the two-variable slice, with the real tool
const X1 = ROWS.Proposed.X[0], X3 = ROWS.Proposed.X[2];
const PROFIT = mid(IV.profit);                     // 4225, 3150, 16150, 9837.5 IDR per pack
function slice(th11) {
  const t = at(IV.pm11, th11);
  const left = CAP[1] - (X1 * t[0] + X3 * t[2]);
  const src = [
    `x >= ${IV.demand[1][0] / 1000}`, `x <= ${IV.demand[1][1] / 1000}`,
    `y >= ${IV.demand[3][0] / 1000}`, `y <= ${IV.demand[3][1] / 1000}`,
    `${t5[0]}*1000*x + ${t5[1]}*1000*y <= ${CAP[1]}`,
    `${t[1]}*1000*x + ${t[3]}*1000*y <= ${left}`,
  ].join('\n');
  const lin = linearSystem(parseSystem(src), []);
  const f = feasible(lin);
  const o = optimise(lin, f, PROFIT[1] * 1000, PROFIT[3] * 1000, true);
  return { th11, t, left, lin, f, o, src };
}
const PAPER = [ROWS.Proposed.X[1] / 1000, ROWS.Proposed.X[3] / 1000];
const paperValue = PROFIT[1] * ROWS.Proposed.X[1] + PROFIT[3] * ROWS.Proposed.X[3];
const S_PRINT = slice(THETA.pm11.Proposed), S_MID = slice(0.5), S_LOW = slice(0);

// ---- Figure 1: the fractional position each printed column implies
const keys = ['profit', 'cost', 'pm11', 'pm5'];
const fig1 = chart({
  title: 'Where in its own interval each printed column sits',
  xLabel: 'Column', yLabel: 'Fractional position in the printed interval',
  xDomain: [0.5, 4.5], yDomain: [0.3, 0.6],
  xTicks: [1, 2, 3, 4], xFmt: (v) => ['', 'profit', 'cost', 'PD-PM11', 'PD-PM5'][Math.round(v)] ?? '',
  series: [
    { name: 'Existing plan', x: keys.map((_, i) => i + 1), y: keys.map((k) => THETA[k].Existing), kind: 'dots' },
    { name: 'Proposed plan', x: keys.map((_, i) => i + 1), y: keys.map((k) => THETA[k].Proposed), kind: 'dots' },
  ],
  hlines: [{ y: 0.5, text: 'the interval midpoint' }, { y: TH_UP, text: 'PD-PM11 capacity limit' }],
  desc: 'The fractional position inside the paper’s own printed coefficient intervals that reproduces each printed column, for both production plans. The two plans agree within about one part in a thousand for every column, but the four columns sit at four different positions, none of them all at the midpoint.',
});

// ---- Figure 2: the feasible region at the printed reading
const poly = S_PRINT.f.vertices.concat([S_PRINT.f.vertices[0]]);
const fig2 = chart({
  title: 'Napkin and towel, with facial and toilet fixed',
  xLabel: 'Napkin packs (thousands)', yLabel: 'Towel packs (thousands)',
  xDomain: [770, 805], yDomain: [645, 680],
  series: [
    { name: 'feasible region', x: poly.map((p) => p[0]), y: poly.map((p) => p[1]), kind: 'line' },
    { name: 'the paper’s plan', x: [PAPER[0]], y: [PAPER[1]], kind: 'dots' },
    { name: 'best corner', x: [S_PRINT.o.point[0]], y: [S_PRINT.o.point[1]], kind: 'dots' },
  ],
  desc: 'The feasible region for napkin and towel production with the other two products fixed at the paper’s values, using the machine times that reproduce the paper’s own printed capacity cells. The paper’s reported plan lies inside the region, not at a corner, and the best corner is at the lower napkin bound.',
});

// ---- Figure 3: the PD-PM11 requirement against the fractional position
const THS = Array.from({ length: 101 }, (_, i) => i / 100);
const fig3 = chart({
  title: 'PD-PM11: what the plan needs, against what is available',
  xLabel: 'Fractional position in the printed time intervals', yLabel: 'Seconds needed',
  xDomain: [0, 1], yDomain: [2100000, 3250000],
  series: [{ name: 'seconds the proposed plan needs', x: THS, y: THS.map(need11), kind: 'line' }],
  hlines: [{ y: CAP[1], text: 'capacity 2,592,000' }, { y: CAP[0], text: 'capacity 2,484,000' }],
  vlines: [{ x: THETA.pm11.Proposed, text: 'the printed cell' }, { x: 0.5, text: 'midpoint' }],
  desc: 'The seconds of PD-PM11 time the paper’s proposed plan needs, as a function of where in the printed time intervals the coefficients are taken. It crosses the upper available capacity at a fractional position of 0.4161, just above the 0.4143 that reproduces the paper’s own printed cell, and is well above both capacities at the midpoint.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'theta', figure(fig1, 'Figure 1. Each of the paper’s four derived columns, read back as a position inside its own printed coefficient intervals. Both plans give the same position for a given column, so each column used one fixed coefficient set — but the four sets are different, and only the demand goals sit exactly at the midpoint.'));
md = inject(md, 'region', figure(fig2, `Figure 2. The feasible region worked out by the Inequality plotter's maths, in thousands of packs, at the coefficients that reproduce the paper's own capacity cells. The paper's plan is inside it; the best corner earns ${((S_PRINT.o.value - paperValue) / 1e6).toFixed(2)} million IDR more on these two products alone.`));
md = inject(md, 'pm11', figure(fig3, 'Figure 3. The same plan, priced in machine seconds against the paper’s own stated capacity. There is no reading of the printed intervals at or above the midpoint that lets the plan run.'));
fs.writeFileSync(ART, md);

// ---- console report
console.log('fractional position (theta) that reproduces each printed cell:');
for (const k of keys) console.log(`  ${k.padEnd(7)} Existing ${THETA[k].Existing.toFixed(6)}  Proposed ${THETA[k].Proposed.toFixed(6)}`);
console.log(`\nPD-PM5 times solved from the two rows: napkin ${t5[0].toFixed(6)} s, towel ${t5[1].toFixed(6)} s; ratio ${(t5[1] / t5[0]).toFixed(6)}`);
console.log(`  rounded to 0.92 and 2.76: Existing ${(0.92 * ROWS.Existing.X[1] + 2.76 * ROWS.Existing.X[3]).toFixed(2)} (printed ${ROWS.Existing.pm5}), Proposed ${(0.92 * ROWS.Proposed.X[1] + 2.76 * ROWS.Proposed.X[3]).toFixed(2)} (printed ${ROWS.Proposed.pm5})`);
console.log(`  the printed interval midpoints would give 0.9 and 2.8`);
console.log('\nthe demand goals: every reported quantity against the midpoint of its own printed demand interval');
for (let i = 0; i < 4; i++) console.log(`  product ${i + 1}: X = ${ROWS.Proposed.X[i]}, demand midpoint ${(IV.demand[i][0] + IV.demand[i][1]) / 2}, difference ${ROWS.Proposed.X[i] - (IV.demand[i][0] + IV.demand[i][1]) / 2}`);
console.log(`  printed deviations: d3- = ${DEV.d3m}, d4+ = ${DEV.d4p}`);
console.log('\nthe capacity deviations:');
const mid5 = ROWS.Proposed.X[1] * mid(IV.pm5)[1] + ROWS.Proposed.X[3] * mid(IV.pm5)[3];
const mid11 = dot(ROWS.Proposed.X, mid(IV.pm11));
const midCap = (CAP[0] + CAP[1]) / 2;
console.log(`  PD-PM5 at the midpoints ${mid5.toFixed(1)} minus the midpoint capacity ${midCap} = ${(mid5 - midCap).toFixed(1)} (printed d8+ ${DEV.d8p})`);
console.log(`  PD-PM11 at the midpoints ${mid11.toFixed(1)} minus the midpoint capacity ${midCap} = ${(mid11 - midCap).toFixed(1)} (printed d7+ ${DEV.d7p})`);
console.log(`  d7+ plus d8+ = ${(DEV.d7p + DEV.d8p).toFixed(2)} (the text's goal-4 underachievement ${DEV.goal4})`);
console.log(`  PD-PM11 at the midpoints exceeds the upper capacity by ${(mid11 - CAP[1]).toFixed(1)} s, which is ${((mid11 / CAP[1] - 1) * 100).toFixed(2)} %`);
console.log(`\nfeasibility limits: theta <= ${TH_UP.toFixed(6)} against capacity ${CAP[1]}, theta <= ${TH_LO.toFixed(6)} against ${CAP[0]}; the printed cell's own theta is ${THETA.pm11.Proposed.toFixed(6)}`);
console.log('\nthe slice, with the tool:');
for (const [nm, S] of [['printed reading', S_PRINT], ['midpoints', S_MID], ['lower ends', S_LOW]]) {
  console.log(`  ${nm} (theta ${S.th11.toFixed(6)}): empty ${S.f.empty}, corners ${S.f.vertices.map((p) => `(${p[0].toFixed(3)}, ${p[1].toFixed(3)})`).join(' ')}`);
  if (!S.f.empty) console.log(`      best corner ${S.o.kind} at (${S.o.point[0].toFixed(3)}, ${S.o.point[1].toFixed(3)}), profit ${S.o.value.toFixed(0)} against the paper's ${paperValue.toFixed(0)} (+${(S.o.value - paperValue).toFixed(0)}, +${((S.o.value / paperValue - 1) * 100).toFixed(4)} %)`);
}
console.log(`\nthe paper's point inside the printed-reading region? ${S_PRINT.lin.every((L) => L.A * PAPER[0] + L.B * PAPER[1] + L.C >= -1e-9)}; PD-PM11 used there ${(X1 * S_PRINT.t[0] + X3 * S_PRINT.t[2] + ROWS.Proposed.X[1] * S_PRINT.t[1] + ROWS.Proposed.X[3] * S_PRINT.t[3]).toFixed(1)} of ${CAP[1]}`);
console.log('\nthe profit and cost deviations, which do not reconcile:');
console.log(`  profit at the midpoints ${dot(ROWS.Proposed.X, mid(IV.profit)).toFixed(1)}; minus the 16,000 M target = ${(dot(ROWS.Proposed.X, mid(IV.profit)) - 16e9).toFixed(1)} (printed d1+ ${DEV.d1p})`);
console.log(`  printed profit minus the 16,000 M target = ${(ROWS.Proposed.profit - 16e9).toFixed(1)}`);
console.log(`  cost at the midpoints ${dot(ROWS.Proposed.X, mid(IV.cost)).toFixed(1)}; the 23,675 M target minus it = ${(23.675e9 - dot(ROWS.Proposed.X, mid(IV.cost))).toFixed(1)} (printed d2- ${DEV.d2m})`);
console.log('charts written');
