// Figures for src/blog/discoveries/elisa-endpoint-titre-logistic-cutoff-audit.md, made with the maths of the
// Antibody dilution tool (src/lib/sci/antibody.ts: cutoff() and the interpolated endpoint titre()).
// Run: node scripts/blog-figures/elisa-endpoint-titre-logistic-cutoff-audit.mjs   (rewrites the charts in the article)
import fs from 'node:fs';
import { cutoff, titre, serial } from '../../src/lib/sci/antibody.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/elisa-endpoint-titre-logistic-cutoff-audit.md', import.meta.url);

// The dilution ladder is the paper's mouse ladder: two-fold from 1:50 to 1:25600 (ten points).
const LADDER = [50, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];

// OUR made-up four-parameter curve, written exactly as the paper's Equation 1, with x = log2(dilution):
//   f(x) = (a - d) / (1 + (x / c)^b) + d
// a = top OD, d = bottom OD, c = the inflection point in log2-dilution units, b = the slope there.
const A = 2.40, D = 0.05, Cc = 9.0, B = 6;
const l2 = (dil) => Math.log2(dil);
const f4pl = (x) => (A - D) / (1 + (x / Cc) ** B) + D;

// The paper's Equation 2, the exact inverse of Equation 1 evaluated at an absorbance y (0.2 in the paper):
//   ET = c * ( ((a - d) / (y - d)) - 1 )^(1/b)
// Because x in Equation 1 is a log2 dilution, Equation 2 returns a LOG2 DILUTION, not a dilution.
const eq2 = (y) => Cc * ((A - D) / (y - D) - 1) ** (1 / B);

// Simulated duplicate ODs on the ladder: our curve plus a little repeatable noise (our assumption).
let seed = 1427526;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const rows = LADDER.map((dil) => ({ dil, ods: [0, 1].map(() => +(f4pl(l2(dil)) + 0.012 * gauss()).toFixed(3)) }));
const BLANKS = [0.049, 0.054, 0.047, 0.052, 0.045, 0.051]; // six blank wells, made up by us

const cutSD = cutoff(BLANKS, { kind: 'sd', k: 3 });
const cutFix = cutoff(BLANKS, { kind: 'fixed', od: 0.2 });
const maxMean = Math.max(...rows.map((r) => (r.ods[0] + r.ods[1]) / 2));
const cutOD50 = cutoff(BLANKS, { kind: 'fixed', od: +(maxMean / 2).toFixed(4) });

const tSD = titre(rows, cutSD.value);
const tFix = titre(rows, cutFix.value);
const t50 = titre(rows, cutOD50.value);

// The exact crossings of our own curve, for comparison with the tool's straight-line interpolation.
const exact = (y) => 2 ** eq2(y);

const fmtDil = (d) => (d >= 1e6 ? '1:' + (d / 1e6).toFixed(2) + 'M' : d >= 1000 ? '1:' + Math.round(d / 100) / 10 + 'k' : '1:' + Math.round(d));

// Figure 1: the series, the curve and the three cutoffs.
const XS = [];
for (let x = l2(40); x <= l2(1.2e7); x += 0.08) XS.push(x);
const fig1 = chart({
  title: 'One ELISA series, three endpoint rules',
  xLabel: 'Dilution (log scale)',
  yLabel: 'Absorbance (OD)',
  width: 560, height: 310,
  desc: 'A simulated two-fold ELISA dilution series from 1 in 50 to 1 in 25600 with its four-parameter curve. Three horizontal cutoff lines, at OD 0.068 (blank mean plus 3 SD), 0.2 (the fixed value inside the published formula) and 1.13 (half the top OD), cross the curve at dilutions more than two thousand-fold apart.',
  xDomain: [Math.log10(40), Math.log10(1.2e7)],
  xTicks: [100, 1000, 10000, 1e5, 1e6, 1e7].map(Math.log10),
  xFmt: (v) => fmtDil(10 ** v),
  series: [
    { name: 'Our four-parameter curve', x: XS.map((x) => (x * Math.LN2) / Math.LN10), y: XS.map(f4pl), kind: 'line' },
    { name: 'Simulated duplicate wells', x: rows.flatMap((r) => [Math.log10(r.dil), Math.log10(r.dil)]), y: rows.flatMap((r) => r.ods), kind: 'dots', size: 2.6 },
  ],
  hlines: [
    { y: cutOD50.value, text: 'half the top OD = ' + cutOD50.value.toFixed(2) },
    { y: 0.2, text: 'fixed OD 0.2 (the published formula)' },
    { y: cutSD.value, text: 'blank mean + 3 SD = ' + cutSD.value.toFixed(3) },
  ],
  vlines: [
    { x: Math.log10(exact(cutOD50.value)), text: fmtDil(exact(cutOD50.value)), left: true },
    { x: Math.log10(exact(0.2)), text: fmtDil(exact(0.2)) },
    { x: Math.log10(exact(cutSD.value)), text: fmtDil(exact(cutSD.value)), dy: 16 },
  ],
});

// Figure 2: the endpoint titre against the cutoff that defines it.
const CUTS = [];
for (let y = 0.06; y <= 1.6; y *= 1.03) CUTS.push(y);
const fig2 = chart({
  title: 'The endpoint titre is a choice, not a measurement',
  xLabel: 'Cutoff absorbance (OD)',
  yLabel: 'Endpoint titre, 1:N (log scale)',
  width: 560, height: 300,
  desc: 'Endpoint titre against the cutoff absorbance used to define it, for one simulated ELISA curve. The titre falls from about 1 in 1.2 million at a blank-based cutoff of 0.068 to about 1 in 600 at half the top absorbance, a span of about two thousand-fold.',
  yFmt: (v) => fmtDil(10 ** v),
  series: [
    { name: 'Exact crossing of our curve', x: CUTS, y: CUTS.map((y) => Math.log10(exact(y))), kind: 'line' },
  ],
  vlines: [
    { x: cutSD.value, text: 'blank + 3 SD' },
    { x: 0.2, text: 'OD 0.2' },
    { x: cutOD50.value, text: 'half the top OD', left: true },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'series', figure(fig1, 'Figure 1. A simulated two-fold ELISA series on the paper’s own mouse ladder (1:50 to 1:25,600), generated from a four-parameter curve of our choosing and read back with the Antibody dilution tool’s maths. The three cutoff rules cross the same curve at dilutions over two thousand-fold apart. Simulated data, not the paper’s.'));
md = inject(md, 'cutoff', figure(fig2, 'Figure 2. The same curve’s endpoint titre as a function of the cutoff absorbance that defines it. A rule chosen without being stated moves the published titre by orders of magnitude.'));
fs.writeFileSync(ART, md);

// Every number the article quotes.
console.log('curve: a=%s d=%s c=%s b=%s (x = log2 dilution)', A, D, Cc, B);
console.log('top mean OD on the ladder:', maxMean.toFixed(4), ' OD at 1:25600:', ((rows[9].ods[0] + rows[9].ods[1]) / 2).toFixed(4));
console.log('cutoffs: blank mean %s SD %s -> +3SD %s ; fixed 0.2 ; half-top %s',
  cutSD.mean.toFixed(4), cutSD.sd.toFixed(5), cutSD.value.toFixed(4), cutOD50.value.toFixed(4));
console.log('tool titre, blank+3SD:', tSD.status, tSD.titre, tSD.warn.join(' | '));
console.log('tool titre, fixed 0.2:', tFix.status, Math.round(tFix.titre), 'log10', tFix.log10.toFixed(4), '| exact curve crossing', Math.round(exact(0.2)));
console.log('tool titre, half top OD:', t50.status, Math.round(t50.titre), '| exact', Math.round(exact(cutOD50.value)));
console.log('exact crossing at blank+3SD:', exact(cutSD.value).toExponential(4));
console.log('Equation 2 at OD 0.2 returns (log2 dilution):', eq2(0.2).toFixed(4), '-> as a dilution 1:', Math.round(2 ** eq2(0.2)));
console.log('ratio if the log2 value is read as a dilution:', (2 ** eq2(0.2) / eq2(0.2)).toFixed(0));
console.log('span between the blank-based and half-top endpoints:', (exact(cutSD.value) / exact(cutOD50.value)).toFixed(0), 'fold');
console.log('rows for Check it yourself:');
for (const r of rows) console.log(`   ${r.dil}\t${r.ods[0]}\t${r.ods[1]}`);
const sr = serial({ start: 50, fold: 2, tubes: 10, volUl: 200 });
console.log('serial plan 1:50 two-fold 10 tubes 200 uL: transfer', sr.transferUl, 'uL; last factor 1:' + sr.rows[9].factor);
console.log('figure sizes (bytes):', fig1.length, fig2.length);
