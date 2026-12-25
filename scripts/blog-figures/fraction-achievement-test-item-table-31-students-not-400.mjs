// Charts for src/blog/discoveries/fraction-achievement-test-item-table-31-students-not-400.md
// Maths: src/lib/sci/itemanalysis.ts (analyse, kr20) — the Item analysis tool.
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { analyse, kr20 } from '../../src/lib/sci/itemanalysis.ts';

const ART = new URL('../../src/blog/discoveries/fraction-achievement-test-item-table-31-students-not-400.md', import.meta.url);

// --- Table 5 of the paper: 43 trial items. pj = difficulty, rjx = discrimination index,
// rjy = Pearson item-total correlation. REP is the "number of replies" column where it is legible.
const P = [.87, .97, .65, .81, .97, .39, .87, .61, .61, .65, .42, .52, .45, .71, .16, .42, .16, .10, .55, .19, .29, .23, .13, .10, .16, .55, .71, .55, .58, .52, .55, .55, .71, .55, .58, .52, .55, .55, .71, .55, .58, .55, .71];
const RJX = [.74, .80, .61, .55, .62, .54, .74, .66, .59, .62, .70, .29, .39, .75, -.35, .60, -.32, .14, .72, -.04, .02, -.40, -.09, .20, .35, .31, .44, .76, .46, .74, .76, .31, .44, .76, .46, .74, .76, .31, .44, .76, .46, .31, .44];
const RJY = [.67, .57, .59, .51, .45, .53, .67, .65, .57, .60, .69, .29, .38, .72, -.35, .59, -.32, .14, .71, -.04, .02, -.40, -.09, .20, .35, .31, .42, .75, .45, .73, .75, .31, .42, .75, .45, .73, .75, .31, .42, .75, .45, .31, .42];
const REP = { 1: 27, 2: 30, 5: 30, 12: 16, 15: 5, 20: 6, 26: 17, 27: 22, 28: 17, 29: 18, 30: 16, 31: 17, 32: 17, 33: 22, 34: 17, 37: 17, 38: 17, 42: 17, 43: 22 };
// printed item variance and standard deviation, where legible
const PV = { 1: [0.11, 0.34], 2: [0.03, 0.18], 5: [0.03, 0.18], 12: [0.25, 0.50], 15: [0.14, 0.37], 20: [0.16, 0.40], 26: [0.25, 0.50], 27: [0.21, 0.45], 28: [0.25, 0.50], 29: [0.24, 0.49], 30: [0.25, 0.50] };
// printed item reliability index rj
const PRJ = { 1: 0.25, 2: 0.14, 5: 0.11, 12: 0.15, 15: -0.13, 20: -0.02, 26: 0.16, 27: 0.20, 28: 0.38, 29: 0.23, 30: 0.37, 31: 0.38, 32: 0.16, 33: 0.20, 34: 0.38, 37: 0.38, 38: 0.16, 42: 0.16, 43: 0.20 };

// --- how many students does the replies column imply?
const ids = Object.keys(REP).map(Number);
const err = (n) => Math.max(...ids.map((i) => Math.abs(REP[i] - n * P[i - 1])));
const ns = Array.from({ length: 41 }, (_, i) => 20 + i);
const bestN = ns.reduce((a, n) => (err(n) < err(a) ? n : a), ns[0]);
// the only n for which the replies are round(n*p) AND every printed p is a count over n
const exact = ns.filter((n) => ids.every((i) => Math.round(n * P[i - 1]) === REP[i] && Math.abs(Math.round(REP[i] / n * 100) / 100 - P[i - 1]) < 1e-9));

const N = bestN, COUNT = P.map((q) => Math.round(q * N)), PE = COUNT.map((c) => c / N);
const SJ = PE.map((q) => Math.sqrt(q * (1 - q)));
const varOk = Object.entries(PV).filter(([i, [v]]) => Math.abs(PE[i - 1] * (1 - PE[i - 1]) - v) <= 0.005).length;
const sdOk = Object.entries(PV).filter(([i, [, s]]) => Math.abs(SJ[i - 1] - s) <= 0.005).length;
const rjOk = Object.entries(PRJ).filter(([i, r]) => Math.abs(RJX[i - 1] * SJ[i - 1] - r) <= 0.005).length;

// --- s_T = sum(r_jT * s_j) is an exact identity, so each correlation column implies a test SD
const SPQ = PE.reduce((s, q) => s + q * (1 - q), 0), K = P.length;
const sTx = RJX.reduce((s, r, j) => s + r * SJ[j], 0), sTy = RJY.reduce((s, r, j) => s + r * SJ[j], 0);
const krFrom = (sT) => (K / (K - 1)) * (1 - SPQ / (sT * sT));

// --- a 31 x 43 response matrix with the printed difficulties and that reliability, run through the tool
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const build = (lam) => {
  seed = 7;
  const ab = Array.from({ length: N }, (_, i) => i / (N - 1));
  const X = Array.from({ length: N }, () => new Array(K).fill(0));
  for (let j = 0; j < K; j++) {
    const u = ab.map((a) => lam * a + (1 - lam) * rnd());
    for (const [, i] of u.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, COUNT[j])) X[i][j] = 1;
  }
  return X;
};
const target = krFrom(sTx);
let best = null;
for (let lam = 0; lam <= 1.0001; lam += 0.005) { const X = build(lam), r = kr20(X); if (!best || Math.abs(r - target) < Math.abs(best.r - target)) best = { lam: +lam.toFixed(3), r, X }; }
const REC = analyse(best.X);
// the perfectly scalable (Guttman) test with the same difficulties
const GUT = analyse(Array.from({ length: N }, (_, i) => COUNT.map((c) => (i + 1 >= N + 1 - c ? 1 : 0))));
const gut = GUT.items.map((it) => it.rit);
const aboveX = RJX.map((r, j) => (r > gut[j] + 0.005 ? j + 1 : 0)).filter(Boolean);

// --- the final test: 28 items or 30? mean 20.06, variance 44.42, KR-20 0.90
const MEAN = 20.06, VAR = 44.42, SD = Math.sqrt(VAR), KR = 0.90, ALPHA = 0.901;
const floor = (k) => (k / (k - 1)) * (1 - (MEAN - MEAN * MEAN / k) / VAR);
const kk = Array.from({ length: 13 }, (_, i) => 24 + i);
const spread = (k) => { const spq = VAR * (1 - KR * (k - 1) / k), vp = (MEAN - spq) / k - (MEAN / k) ** 2; return vp; };

const fig1 = chart({
  title: 'The item table was computed on 31 students, not 400',
  xLabel: 'Number of students assumed', yLabel: 'Largest gap between a printed count and n × difficulty',
  series: [{ name: 'worst of the 19 legible rows', kind: 'line', x: ns, y: ns.map((n) => +err(n).toFixed(3)) }],
  xDomain: [20, 60], yDomain: [0, 12],
  hlines: [{ y: 0.5, text: 'half a student' }],
  vlines: [{ x: N, text: `n = ${N}`, left: false }],
  desc: `For each possible class size, the largest disagreement between a printed "number of replies" and that size times the printed difficulty. At 31 students the worst gap is ${err(31).toFixed(2)} of a student; at every other size from 20 to 60 it is at least ${Math.min(...ns.filter((n) => n !== 31).map((n) => err(n))).toFixed(2)}.`,
  height: 290,
});

const fig2 = chart({
  title: 'Eighteen of the 43 rows hold only five different value sets',
  xLabel: 'Item difficulty', yLabel: 'Discrimination index (rjx)',
  series: [
    { name: 'items 1 to 25', kind: 'dots', x: P.slice(0, 25), y: RJX.slice(0, 25), size: 3.4 },
    { name: 'items 26 to 43', kind: 'dots', x: P.slice(25), y: RJX.slice(25), size: 5.2, opacity: 0.45, colour: 'var(--ink)' },
    { name: 'perfectly scalable test, same difficulties', kind: 'dots', x: PE, y: gut.map((g) => +g.toFixed(4)), size: 2, colour: 'var(--muted)' },
  ],
  xDomain: [0, 1], yDomain: [-0.5, 1],
  hlines: [{ y: 0, text: '' }],
  desc: `Difficulty against discrimination for all 43 trial items. The last 18 rows (large faint markers) sit on only five distinct points. The small grey markers are what a perfectly scalable test with the same difficulties would give; the four easiest items are printed above it.`,
  height: 300,
});

const fig3 = chart({
  title: 'A KR-20 of 0.90 is impossible on 28 items with this mean and variance',
  xLabel: 'Items on the final test', yLabel: 'Lowest KR-20 the printed mean and variance allow',
  series: [
    { name: 'floor (all items equally difficult)', kind: 'line', x: kk, y: kk.map((k) => +floor(k).toFixed(5)) },
    { name: 'printed KR-20', kind: 'line', x: kk, y: kk.map(() => KR), colour: 'var(--muted)', dash: '5 3' },
  ],
  xDomain: [24, 36], yDomain: [0.85, 0.96], xTicks: [24, 26, 28, 30, 32, 34, 36],
  vlines: [{ x: 28, text: 'paper says 28', left: true }, { x: 30, text: 'statistics say 30' }],
  desc: `With a mean of 20.06 and a variance of 44.42, the smallest KR-20 a test of k items can have. At 28 items the floor is ${floor(28).toFixed(4)}, above the printed 0.90; at 30 items it is ${floor(30).toFixed(4)}, so 0.90 is reachable.`,
  height: 290,
});

console.log(JSON.stringify({
  recoveredN: N, exactN: exact, worstGap31: +err(31).toFixed(4),
  nextBest: ns.filter((n) => n !== 31).map((n) => +err(n).toFixed(3)).sort((a, b) => a - b).slice(0, 3),
  printedChecks: { variances: `${varOk}/${Object.keys(PV).length}`, sds: `${sdOk}/${Object.keys(PV).length}`, reliabilityIndex: `${rjOk}/${Object.keys(PRJ).length}` },
  sumPQ: +SPQ.toFixed(4), meanDifficulty: +(PE.reduce((s, q) => s + q, 0) / K).toFixed(4),
  sT: { fromRjx: +sTx.toFixed(4), fromRjy: +sTy.toFixed(4) },
  krImplied: { fromRjx: +krFrom(sTx).toFixed(4), fromRjy: +krFrom(sTy).toFixed(4) },
  reconstruction: { scalability: best.lam, n: REC.n, k: REC.k, mean: +REC.mean.toFixed(3), sd: +REC.sd.toFixed(4), kr20: +REC.kr20.toFixed(4), kr21: +REC.kr21.toFixed(4), sem: +REC.sem.toFixed(4), rit: [1, 2, 5, 7].map((i) => +REC.items[i - 1].rit.toFixed(3)) },
  guttman: { kr20: +GUT.kr20.toFixed(4), sd: +GUT.sd.toFixed(4), rit: [1, 2, 5, 7].map((i) => +gut[i - 1].toFixed(4)), aboveIt: aboveX },
  finalTest: {
    sd: +SD.toFixed(4), cv: +(100 * SD / MEAN).toFixed(2),
    semMeasurement: +(SD * Math.sqrt(1 - ALPHA)).toFixed(4), semOfMean: +(SD / Math.sqrt(115)).toFixed(4),
    reliabilityFromSem: +(1 - (2.08 / SD) ** 2).toFixed(4),
    floor28: +floor(28).toFixed(4), floor30: +floor(30).toFixed(4),
    meanOverK: { 28: +(MEAN / 28).toFixed(4), 30: +(MEAN / 30).toFixed(4) },
    difficultySpread: { 28: +spread(28).toFixed(5), 30: +Math.sqrt(spread(30)).toFixed(4) },
  },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'nstar', figure(fig1, 'Figure 1. The paper says 400 students answered the trial items. Dividing each printed count of correct answers by its printed difficulty gives 31 every time, and no other class size between 20 and 60 comes within nine tenths of a student of fitting all 19 legible rows.'));
  md = inject(md, 'items', figure(fig2, 'Figure 2. Difficulty against discrimination for the 43 trial items, with the last 18 rows picked out, and the same difficulties under a perfectly scalable test for comparison.'));
  md = inject(md, 'kr20', figure(fig3, 'Figure 3. The lowest KR-20 that the final test’s printed mean of 20.06 and variance of 44.42 permit, as a function of the number of items. The printed 0.90 sits below the floor for 28 items and comfortably above it for 30.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
