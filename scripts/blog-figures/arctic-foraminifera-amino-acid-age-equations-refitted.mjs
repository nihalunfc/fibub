// Figures for src/blog/discoveries/arctic-foraminifera-amino-acid-age-equations-refitted.md, made with the maths of
// the Racemisation age tool (src/lib/sci/racemisation.ts: F, ageOf, ratioAt, calc).
// Run: node scripts/blog-figures/arctic-foraminifera-amino-acid-age-equations-refitted.mjs
import fs from 'node:fs';
import { F, ageOf, ratioAt, calc } from '../../src/lib/sci/racemisation.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/arctic-foraminifera-amino-acid-age-equations-refitted.md', import.meta.url);

// Table 2 of West, Kaufman, Jakobsson and O'Regan (2023), Geochronology 5, 285-299,
// doi:10.5194/gchron-5-285-2023 (CC BY 4.0): the Cibicidoides wuellerstorfi rows from the Greenland and Iceland
// seas, the two regions the paper's age equations were fitted to. Age in ka from the published age models.
// [label, core, age ka, Asp D/L, 1 sigma, Glu D/L, 1 sigma, stratigraphically reversed?]
const GIS = [
  ['Iceland 1.050 m', 'ODP 151/907A', 42, 0.166, 0.026, 0.059, 0.013, false],
  ['Iceland 1.870 m', 'ODP 151/907A', 107, 0.337, 0.015, 0.151, 0.010, false],
  ['Iceland 2.350 m', 'ODP 151/907A', 131, 0.160, 0.013, 0.064, 0.006, true],
  ['Iceland 3.060 m', 'ODP 151/907A', 168, 0.388, 0.025, 0.198, 0.026, false],
  ['Iceland 15.210 m', 'ODP 151/907A', 781, 0.549, 0.016, 0.345, 0.032, false],
  ['Greenland 0.150 m', 'PS17/1906-2', 10, 0.175, 0.009, 0.059, 0.004, false],
  ['Greenland 1.805 m', 'PS17/1906-2', 85, 0.328, 0.010, 0.144, 0.007, false],
  ['Greenland 2.005 m', 'PS17/1906-2', 111, 0.351, 0.016, 0.160, 0.007, false],
  ['Greenland 2.105 m', 'PS17/1906-2', 117, 0.357, 0.009, 0.171, 0.007, false],
  ['Greenland 2.205 m', 'PS17/1906-2', 122, 0.379, 0.016, 0.191, 0.015, false],
  ['Greenland 3.290 m', 'PS17/1906-2', 207, 0.443, 0.050, 0.258, 0.056, false],
  ['Greenland 3.605 m', 'PS17/1906-2', 225, 0.343, 0.014, 0.160, 0.023, true],
  ['Greenland 5.505 m', 'PS17/1906-2', 398, 0.517, 0.018, 0.331, 0.026, false],
];
// The paper's published equations (t in ka).
const PAPER = { asp: { A: 3827.6, n: 3.395 }, glu: { A: 4979.1, n: 2.138 } };
const tPaper = (r, e) => e.A * r ** e.n;

const ASP = 3, GLU = 5, SD = { 3: 4, 5: 6 };
// The paper's own exclusion rules: stratigraphically reversed samples, samples with a coefficient of variation
// above 10 %, and the window of "the past 400 ka".
const keep = (r) => !r[7] && r[2] <= 400 && r[SD[ASP]] / r[ASP] <= 0.1;
const fitSet = GIS.filter(keep);

/** Least squares of ln(age) on ln(D/L): age = A x (D/L)^n. */
function powerFit(rows, i) {
  const n = rows.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const r of rows) { const x = Math.log(r[i]), y = Math.log(r[2]); sx += x; sy += y; sxx += x * x; sxy += x * y; }
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  let ssr = 0, sst = 0; const ym = sy / n;
  for (const r of rows) { const x = Math.log(r[i]), y = Math.log(r[2]); ssr += (y - (a + b * x)) ** 2; sst += (y - ym) ** 2; }
  return { A: Math.exp(a), n: b, R2: 1 - ssr / sst, N: n };
}
/** The same fit the other way round: ln(D/L) on ln(age), then inverted. */
function powerFitInverse(rows, i) {
  const n = rows.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const r of rows) { const y = Math.log(r[i]), x = Math.log(r[2]); sx += x; sy += y; sxx += x * x; sxy += x * y; }
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  return { A: Math.exp(-a / b), n: 1 / b, N: n };
}
const fA = powerFit(fitSet, ASP), fG = powerFit(fitSet, GLU);
const iA = powerFitInverse(fitSet, ASP), iG = powerFitInverse(fitSet, GLU);

// How far the fit can move because Table 2 prints D/L to three decimal places (+-0.0005 on every value).
function roundingRange(rows, i) {
  let A = [Infinity, -Infinity], n = [Infinity, -Infinity];
  for (let m = 0; m < 1 << rows.length; m++) {
    const p = rows.map((r, j) => { const q = [...r]; q[i] = r[i] + ((m >> j) & 1 ? 5e-4 : -5e-4); return q; });
    const f = powerFit(p, i);
    A = [Math.min(A[0], f.A), Math.max(A[1], f.A)]; n = [Math.min(n[0], f.n), Math.max(n[1], f.n)];
  }
  return { A, n };
}
const rrA = roundingRange(fitSet, ASP), rrG = roundingRange(fitSet, GLU);

// Do the two published equations agree with each other? Setting them equal gives Glu = c x Asp^e.
const cc = (PAPER.asp.A / PAPER.glu.A) ** (1 / PAPER.glu.n), ee = PAPER.asp.n / PAPER.glu.n;

// The apparent first-order rate constant each sample implies, with K' = 1 (aspartic acid) and D/L = 0 at time zero
// (what the power law assumes). k = [F(r) - F(0)] / ((1 + K') t).
const kOf = (r, i) => F(r[i], 1) / (2 * r[2]);
const kAsp = GIS.map((r) => kOf(r, ASP)), kGlu = GIS.map((r) => kOf(r, GLU));
const kFit = fitSet.map((r) => kOf(r, ASP));

// The tool's own job: calibrate k on one sample of known age, then date another at the same temperature.
const base = { mode: 'cal', Kp: 1, r0: { v: 0, u: 0 }, Ts: { v: 0, u: 0 }, Ea: { v: 120, u: 0 }, k: { v: 0, u: 0 }, Tk: { v: 0, u: 0 }, Tcal: { v: 0, u: 0 } };
const dateWith = (calRow, tgtRow) => ageOf({ r: tgtRow[ASP], r0: 0, Ts: 0, Ea: 120, rCal: calRow[ASP], tCal: calRow[2], Tcal: 0 }, 'cal', 1);
const young = GIS[5], old = GIS[12], near1 = GIS[8], near2 = GIS[9];
const farCal = dateWith(young, old), nearCal = dateWith(near1, near2), backCal = dateWith(old, young);

// Charts.
const rr = Array.from({ length: 121 }, (_, i) => 0.05 + i * (0.60 - 0.05) / 120);
const kCal = F(old[ASP], 1) / (2 * old[2]);
const fig1 = chart({
  title: 'Age against aspartic acid D/L in Arctic C. wuellerstorfi',
  xLabel: 'D/L aspartic acid', yLabel: 'Age from the published age model (ka)',
  series: [
    { name: 'Paper’s equation', kind: 'line', x: rr, y: rr.map((r) => tPaper(r, PAPER.asp)), colour: 'var(--c-blog)' },
    { name: 'First order, k from 398 ka', kind: 'line', x: rr, y: rr.map((r) => F(r, 1) / (2 * kCal)), colour: 'var(--c-tools)', dash: '5 4' },
    { name: 'In the fit (8)', kind: 'dots', x: fitSet.map((r) => r[ASP]), y: fitSet.map((r) => r[2]), size: 4, colour: 'var(--ink)' },
    { name: 'Excluded (5)', kind: 'dots', x: GIS.filter((r) => !keep(r)).map((r) => r[ASP]), y: GIS.filter((r) => !keep(r)).map((r) => r[2]), size: 3.2, colour: 'var(--muted)' },
  ],
  xDomain: [0.05, 0.6], yDomain: [0, 800],
  desc: 'The paper’s power law bends sharply upward near a D/L of 0.55, while reversible first-order kinetics calibrated on the 398 ka sample rises almost in a straight line and is far too slow at young ages.',
  height: 290,
});

const fig2 = chart({
  title: 'The apparent rate constant falls as the samples get older',
  xLabel: 'Age from the published age model (ka)', yLabel: 'Apparent k (per ka, log scale)',
  series: [
    { name: 'Aspartic acid', kind: 'dots', x: GIS.map((r) => r[2]), y: kAsp.map((k) => Math.log10(k)), size: 4, colour: 'var(--c-blog)' },
    { name: 'Glutamic acid', kind: 'dots', x: GIS.map((r) => r[2]), y: kGlu.map((k) => Math.log10(k)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 800], yDomain: [-3.5, -1.5], yFmt: (v) => (10 ** v).toPrecision(2),
  desc: 'Each sample’s age and D/L inverted into a first-order rate constant. The constant falls by more than a factor of ten from the youngest to the oldest sample, which is why a straight-line kinetic model cannot fit the set.',
  height: 290,
});

const fig3 = chart({
  title: 'The two published equations against each other',
  xLabel: 'Age from the aspartic acid equation (ka)', yLabel: 'Age from the glutamic acid equation (ka)',
  series: [
    { name: 'Equal ages', kind: 'line', x: [0, 560], y: [0, 560], colour: 'var(--muted)', dash: '4 4' },
    { name: 'In the fit (8)', kind: 'dots', x: fitSet.map((r) => tPaper(r[ASP], PAPER.asp)), y: fitSet.map((r) => tPaper(r[GLU], PAPER.glu)), size: 4.2, colour: 'var(--c-blog)' },
    { name: 'Excluded (5)', kind: 'dots', x: GIS.filter((r) => !keep(r)).map((r) => tPaper(r[ASP], PAPER.asp)), y: GIS.filter((r) => !keep(r)).map((r) => tPaper(r[GLU], PAPER.glu)), size: 4.2, colour: 'var(--muted)' },
  ],
  xDomain: [0, 560], yDomain: [0, 560],
  desc: 'For the eight samples in the fit the two equations agree within about 13 per cent. For the five the paper left out they disagree by up to a factor of 1.8.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'power', figure(fig1, 'Figure 1. The paper’s aspartic acid age equation and, for comparison, reversible first-order kinetics with the rate constant calibrated on the 398 ka sample, using the Racemisation age tool’s maths. Points are the paper’s Greenland and Iceland Sea C. wuellerstorfi samples.'));
md = inject(md, 'rate', figure(fig2, 'Figure 2. The first-order rate constant each sample implies, from the tool’s kinetic expression with K′ = 1 and D/L = 0 at time zero. If racemisation were first order these would all be the same.'));
md = inject(md, 'twoeq', figure(fig3, 'Figure 3. The age the aspartic acid equation gives against the age the glutamic acid equation gives, for the same thirteen samples.'));
fs.writeFileSync(ART, md);

const f = (x) => x.toFixed(1), g = (x) => x.toFixed(3);
console.log('fit set:', fitSet.length, fitSet.map((r) => r[0]).join('; '));
console.log('excluded:', GIS.filter((r) => !keep(r)).map((r) => r[0] + (r[7] ? ' (reversed)' : r[2] > 400 ? ' (over 400 ka)' : ' (CV ' + (100 * r[SD[ASP]] / r[ASP]).toFixed(1) + ' %)')).join('; '));
console.log(`Asp refit A ${f(fA.A)} n ${g(fA.n)} R2 ${fA.R2.toFixed(4)}  | paper 3827.6, 3.395 | rounding range A ${f(rrA.A[0])}-${f(rrA.A[1])}, n ${g(rrA.n[0])}-${g(rrA.n[1])}`);
console.log(`Glu refit A ${f(fG.A)} n ${g(fG.n)} R2 ${fG.R2.toFixed(4)}  | paper 4979.1, 2.138 | rounding range A ${f(rrG.A[0])}-${f(rrG.A[1])}, n ${g(rrG.n[0])}-${g(rrG.n[1])}`);
console.log(`reverse regression instead: Asp A ${f(iA.A)} n ${g(iA.n)}; Glu A ${f(iG.A)} n ${g(iG.n)}`);
console.log(`two equations agree when Glu = ${cc.toFixed(4)} x Asp^${ee.toFixed(4)}`);
const ratios = GIS.map((r) => tPaper(r[ASP], PAPER.asp) / tPaper(r[GLU], PAPER.glu));
const inFit = GIS.map((r, i) => keep(r) ? ratios[i] : null).filter((x) => x !== null);
const outFit = GIS.map((r, i) => keep(r) ? null : ratios[i]).filter((x) => x !== null);
console.log('age ratio Asp/Glu, fit set:', Math.min(...inFit).toFixed(3), 'to', Math.max(...inFit).toFixed(3), '| excluded:', Math.min(...outFit).toFixed(3), 'to', Math.max(...outFit).toFixed(3));
console.log('residuals of the Asp equation against the age model (fit set):');
for (const r of fitSet) console.log(' ', r[0].padEnd(18), 'model', String(r[2]).padStart(3), 'ka -> equation', f(tPaper(r[ASP], PAPER.asp)), 'ka (', ((tPaper(r[ASP], PAPER.asp) / r[2] - 1) * 100).toFixed(1), '%)');
console.log('apparent k_Asp: youngest (10 ka)', kOf(young, ASP).toExponential(3), 'oldest in fit (398 ka)', kOf(old, ASP).toExponential(3), '-> factor', (kOf(young, ASP) / kOf(old, ASP)).toFixed(1));
console.log('tool, calibrate on 10 ka and date the 398 ka sample:', f(farCal), 'ka (true 398)');
console.log('tool, calibrate on 398 ka and date the 10 ka sample:', backCal.toFixed(2), 'ka (true 10)');
console.log('tool, calibrate on 117 ka and date the 122 ka sample:', f(nearCal), 'ka (true 122)');
const u = calc({ ...base, r: { v: near2[ASP], u: 0.016 }, rCal: { v: near1[ASP], u: 0.009 }, tCal: { v: near1[2], u: 5 } }, 0);
console.log('  with the printed 1 sigma on both D/L and 5 ka on the calibration age:', f(u.age), '+-', f(u.ageU), 'ka; biggest term', u.budget.sort((a, b) => b.share - a.share)[0].label, (100 * u.budget[0].share).toFixed(0) + ' %');
console.log('D/L reached after 122 ka at that k:', ratioAt(122, F(near1[ASP], 1) / (2 * near1[2]), 1, 0).toFixed(4), '(printed 0.379)');
