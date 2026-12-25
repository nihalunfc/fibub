// Figures for src/blog/discoveries/convex-hull-expected-output-size.md, made with the maths of the
// Convex hull tool (src/lib/sci/convex-hull.ts: meanHullSize, expectedHull, the five algorithms, kettnerGrid).
// Run: node scripts/blog-figures/convex-hull-expected-output-size.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { meanHullSize, expectedHull, randomPoints, hullOf, dedupe, ALGOS, naiveScan, kettnerGrid, area, perimeter } from '../../src/lib/sci/convex-hull.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/convex-hull-expected-output-size.md', import.meta.url);

// --- 1. expected output size against the three orders the paper quotes -----------------------
const NS = [100, 300, 1000, 3000, 10000, 30000, 100000];
const TRIALS = (n) => (n <= 1000 ? 400 : n <= 10000 ? 120 : 40);
const KINDS = ['square', 'disc', 'gauss'];
const measured = {}, ratios = {};
for (const k of KINDS) {
  measured[k] = NS.map((n) => meanHullSize(k, n, TRIALS(n), 1));
  ratios[k] = NS.map((n, i) => measured[k][i] / expectedHull(k, n));
}
const lin = (x, y) => { const n = x.length, sx = x.reduce((a, b) => a + b, 0), sy = y.reduce((a, b) => a + b, 0), sxx = x.reduce((a, b) => a + b * b, 0), sxy = x.reduce((a, b, i) => a + b * y[i], 0); const s = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { slope: s, icpt: (sy - s * sx) / n }; };
const fits = {
  discLogLog: lin(NS.map(Math.log), measured.disc.map(Math.log)),
  squareVsLn: lin(NS.map(Math.log), measured.square),
  gaussVsSqrtLn: lin(NS.map((n) => Math.sqrt(Math.log(n))), measured.gauss),
};
const consts = { square: 8 / 3, disc: (2 * Math.PI) ** (2 / 3), gauss: 2 * Math.sqrt(2 * Math.PI) };

// --- 2. primitive-operation counts, small output against large output ------------------------
const CNS = [200, 500, 1000, 2000, 5000];
const counts = {};
for (const kind of ['square', 'circle']) {
  counts[kind] = CNS.map((n) => {
    const P = randomPoints(kind, n, 3), h = hullOf(P).length, out = { n, h };
    for (const [id, A] of Object.entries(ALGOS)) out[id] = A.run(P, false).tests;
    return out;
  });
}
// do the five agree?
const Pchk = randomPoints('square', 2000, 7);
const hulls = Object.entries(ALGOS).map(([id, A]) => [id, A.run(Pchk, false)]);
const key = (h) => h.map((p) => p.join(',')).sort().join(' ');
const allAgree = hulls.every(([, r]) => key(r.hull) === key(hulls[0][1].hull));

// --- 3. degenerate inputs: a careless scan against a careful one -----------------------------
const degenerate = ['line', 'dupes', 'circle'].map((kind) => {
  const P = randomPoints(kind, 60, 5);
  return { kind, points: P.length, distinct: dedupe(P).length, careful: hullOf(P).length, careless: naiveScan(P).hull.length };
});
const kettner = [16, 32, 64, 128].map((s) => { const k = kettnerGrid(s); return { size: s, cases: s * s, wrong: k.wrong, pct: +((100 * k.wrong) / (s * s)).toFixed(1) }; });

// --- charts ----------------------------------------------------------------------------------
const NAME = { square: 'square', disc: 'disc', gauss: 'bell' };
const fig1 = chart({
  title: 'Measured hull size ÷ the leading-term formula', xLabel: 'n (points), log scale', yLabel: 'measured ÷ formula',
  series: KINDS.map((k) => ({ name: NAME[k], kind: 'line', x: NS.map((n) => +Math.log10(n).toFixed(3)), y: ratios[k].map((v) => +v.toFixed(3)) })),
  xDomain: [2, 5], yDomain: [0.75, 1.05], xFmt: (t) => '1e' + t, hlines: [{ y: 1, text: 'formula exact' }],
  desc: 'Measured mean hull size divided by the leading asymptotic term, for n from 100 to 100,000. The square and disc sets sit within about 3 per cent of 1; the bell set is 8 to 19 per cent below it everywhere.',
  height: 265,
});
const fig2 = chart({
  title: 'Orientation tests per point, all points on a circle', xLabel: 'n (points)', yLabel: 'tests per point (log scale)',
  series: [
    { name: 'Jarvis', kind: 'line', x: CNS, y: counts.circle.map((r) => +Math.log10(r.jarvis / r.n).toFixed(3)) },
    { name: 'Chan', kind: 'line', x: CNS, y: counts.circle.map((r) => +Math.log10(r.chan / r.n).toFixed(3)) },
    { name: 'Quickhull', kind: 'line', x: CNS, y: counts.circle.map((r) => +Math.log10(r.quickhull / r.n).toFixed(3)) },
    { name: 'Monotone', kind: 'line', x: CNS, y: counts.circle.map((r) => +Math.log10(r.monotone / r.n).toFixed(3)), colour: 'var(--muted)' },
  ],
  xDomain: [200, 5000], yDomain: [0, 4], yFmt: (t) => (Number.isInteger(t) ? '1e' + t : ''),
  desc: 'With every point on the hull, gift wrapping and Chan both need thousands of orientation tests per point by n = 5000, while the monotone chain stays at three.',
  height: 265,
});

console.log(JSON.stringify({
  table: KINDS.map((k) => ({ kind: k, rows: NS.map((n, i) => ({ n, measured: +measured[k][i].toFixed(2), formula: +expectedHull(k, n).toFixed(2), pct: +((ratios[k][i] - 1) * 100).toFixed(1) })) })),
  fits: { discSlope: +fits.discLogLog.slope.toFixed(4), squareSlope: +fits.squareVsLn.slope.toFixed(4), squareIcpt: +fits.squareVsLn.icpt.toFixed(3), gaussSlope: +fits.gaussVsSqrtLn.slope.toFixed(4), gaussIcpt: +fits.gaussVsSqrtLn.icpt.toFixed(3) },
  consts: { square: +consts.square.toFixed(4), disc: +consts.disc.toFixed(4), gauss: +consts.gauss.toFixed(4) },
  counts, allAgree, degenerate, kettner, toolPage: ['square','disc','gauss'].flatMap((k) => [2000, 3000].map((n) => ({ kind: k, n, sim: +meanHullSize(k, n, 40, 100).toFixed(1), formula: +expectedHull(k, n).toFixed(1) }))),
}, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sizes', figure(fig1, 'Figure 1. The measured average number of hull corners divided by the leading term of the classical asymptotic formula, for the paper\'s three kinds of point set. Each point is an average over 40 to 400 random sets drawn by the Convex hull tool. A value of 1 means the formula is exact.'));
  md = inject(md, 'tests', figure(fig2, 'Figure 2. Orientation tests per input point when every point is a hull corner, counted by the tool\'s own counters. The two output-sensitive algorithms are the two that suffer; the monotone chain is flat at about three tests per point.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
