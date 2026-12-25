// Figures for src/blog/discoveries/grade-control-panel-3038-composites-imply-0-81-m-samples.md,
// made with the maths of the Drill hole composites tool (src/lib/sci/drillhole.ts: weighted, composites,
// clean, validate and intercepts).
// Run: node scripts/blog-figures/grade-control-panel-3038-composites-imply-0-81-m-samples.mjs
import fs from 'node:fs';
import { weighted, composites, validate, intercepts, fmtIntercept } from '../../src/lib/sci/drillhole.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/grade-control-panel-3038-composites-imply-0-81-m-samples.md', import.meta.url);

// Inputs: Liu J, Wang X, Zhang H (2015), Mineral Resource Estimation In Grade Control Panel Using Conditional
// Simulation - Case Study on the Gold Mine, MATEC Web of Conferences 31: 13004, doi:10.1051/matecconf/20153113004.
const HOLES = 916, ASSAYS = 7538, COMPS = 3038, LEN = 2;      // 916 holes, 7,538 assays, 2 m composites, 3,038 composites
const MEAN = 7.69, SD = 6.90, CV = 0.90, MIN = 0, MAX = 74.20; // composite statistics after top cutting
const SIM_MEAN = 8.68, SIM_SD = 6.64, SIM_LO = 8.27, SIM_HI = 8.95; // conditional simulation results

// ---- 1. The statistics the paper prints, checked against each other ----------------------------
const cvCheck = SD / MEAN;
const popoviciu = (MEAN - MIN) * (MAX - MEAN);     // variance can be no larger than this
const sdCeiling = Math.sqrt(popoviciu);

// ---- 2. The over-determined triple -------------------------------------------------------------
const assaysPerHole = ASSAYS / HOLES, compsPerHole = COMPS / HOLES;
const coreComposited = LEN * compsPerHole;                 // metres of core behind each hole's composites
const impliedSample = (LEN * COMPS) / ASSAYS;              // average raw sample length the counts imply
const expectedComps = ASSAYS / 2;                          // if every assay really were 1 m
const shortfall = 1 - COMPS / expectedComps;

// ---- 3. A simulated hole set, so the tool can be run on something ------------------------------
// OUR SIMULATION: 916 holes of 6 to 11 one-metre samples, grades lognormal with the paper's composite mean and
// spread. Nothing here is the paper's data; it exists only so the real compositing code has holes to work on.
let seed = 13004; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const s2 = Math.log(1 + (SD / MEAN) ** 2), mu = Math.log(MEAN) - s2 / 2;
const grade = () => Math.exp(mu + Math.sqrt(s2) * gauss());
const makeSet = (gapFraction) => {
  const set = []; let assays = 0, core = 0;
  for (let k = 0; k < HOLES; k++) {
    const L = 6 + Math.floor(rnd() * 6), ints = [];
    for (let d = 0; d < L; d++) { core += 1; if (rnd() < gapFraction) continue; ints.push({ hole: 'H' + k, from: d, to: d + 1, g: grade() }); }
    if (ints.length) { set.push(ints); assays += ints.length; }
  }
  return { set, assays, core };
};
const clean = makeSet(0), gappy = makeSet(0.2);
const perHole = (set, rule, cover) => set.reduce((s, h) => s + composites(h, LEN, rule, cover).length, 0) / HOLES;
const RULES = ['keep', 'drop', 'merge', 'half', 'equal'];
const COVERS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const byRule = RULES.map((r) => ({ rule: r, clean: +perHole(clean.set, r, 0.5).toFixed(3) }));
const byCover = COVERS.map((c) => ({ cover: c, clean: +perHole(clean.set, 'half', c).toFixed(3), gappy: +perHole(gappy.set, 'half', c).toFixed(3) }));
// Sweep the unsampled fraction, at two coverage rules, to see which combination gives the paper's count.
const FRACS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
const bySets = FRACS.map((f) => { const s = makeSet(f); return { frac: f, assays: s.assays, c50: +perHole(s.set, 'half', 0.5).toFixed(3), c75: +perHole(s.set, 'half', 0.75).toFixed(3) }; });
// The holes with gaps are checked by the tool's own validator too.
const gaps = gappy.set.reduce((s, h) => s + validate(h).filter((i) => i.kind === 'gap').length, 0);

// ---- 4. Support: the mean is invariant, the spread is not --------------------------------------
// One long hole of 1 m samples, composited at a range of lengths with the real function.
let s3 = 777; const rnd3 = () => ((s3 = (s3 * 1103515245 + 12345) % 2147483648) / 2147483648);
const g3 = () => { const u = Math.sqrt(-2 * Math.log(rnd3() + 1e-12)) * Math.cos(2 * Math.PI * rnd3()); return Math.exp(mu + Math.sqrt(s2) * u); };
const LONG = Array.from({ length: 400 }, (_, i) => ({ hole: 'DDH-1', from: i, to: i + 1, g: g3() }));
const rawMean = weighted(LONG, 0, 400).g;
const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];
const support = LENGTHS.map((L) => {
  const c = composites(LONG, L, 'merge', 0.5);
  const tot = c.reduce((s, x) => s + x.len, 0), m = c.reduce((s, x) => s + x.g * x.len, 0) / tot;
  const sd = Math.sqrt(c.reduce((s, x) => s + (x.g - m) ** 2, 0) / (c.length - 1));
  return { L, n: c.length, mean: m, ratio: +(m / rawMean).toFixed(12), cv: +(sd / m).toFixed(4), drift: m - rawMean };
});
const maxDrift = Math.max(...support.map((r) => Math.abs(r.drift)));
const cvAt2 = support.find((r) => r.L === 2).cv, cvAt1 = support.find((r) => r.L === 1).cv;

// ---- 5. What the composite CV implies for the raw assays ---------------------------------------
// var(2 m composite) = var(1 m sample) x (1 + rho)/2, so the raw CV is at least the composite CV, and
// CV x sqrt(2) if metre-to-metre grades are uncorrelated.
const rawCvFloor = cvCheck, rawCvIndependent = cvCheck * Math.SQRT2;

// ---- 6. An intercept example, with the tool's own formatter ------------------------------------
const DEMO = [[0, 2, 0.8], [2, 4, 3.1], [4, 6, 9.4], [6, 8, 0.4], [8, 10, 6.2], [10, 12, 2.9]]
  .map(([from, to, g]) => ({ hole: 'DDH-01', from, to, g }));
const demoInt = intercepts(DEMO, 2, 2, 4).map((x) => ({ text: fmtIntercept(x, 'g/t'), dilution: x.dilution, gxm: +x.gxm.toFixed(2) }));

// ---- Charts ------------------------------------------------------------------------------------
const fig1 = chart({
  title: 'Composites per hole against how much core is unsampled',
  xLabel: 'Core left unsampled (%)', yLabel: 'Composites per hole',
  series: [
    { name: 'Coverage rule 50 %', kind: 'line', x: bySets.map((r) => r.frac * 100), y: bySets.map((r) => r.c50), colour: 'var(--c-tools)' },
    { name: 'Coverage rule 75 %', kind: 'line', x: bySets.map((r) => r.frac * 100), y: bySets.map((r) => r.c75), colour: 'var(--c-blog)' },
  ],
  xDomain: [0, 40], yDomain: [1.5, 5],
  hlines: [{ y: +compsPerHole.toFixed(3), text: 'the paper: 3.317 composites per hole' }],
  desc: 'Composites per hole from the real compositing function, against the fraction of core left unsampled, under a 50 per cent and a 75 per cent minimum-coverage rule.',
  height: 290,
});

const fig2 = chart({
  title: 'Compositing keeps the mean and loses the spread',
  xLabel: 'Composite length (m)', yLabel: 'Composite mean ÷ raw mean, and coefficient of variation',
  series: [
    { name: 'Mean ÷ raw mean', kind: 'line', x: support.map((r) => r.L), y: support.map((r) => r.ratio), colour: 'var(--c-tools)' },
    { name: 'Coefficient of variation', kind: 'line', x: support.map((r) => r.L), y: support.map((r) => r.cv), colour: 'var(--c-blog)' },
  ],
  xDomain: [0, 21], yDomain: [0, 1.2],
  vlines: [{ x: 2, text: 'the paper composited at 2 m' }],
  hlines: [{ y: CV, text: 'the paper: CV 0.90 at 2 m' }],
  desc: 'On a simulated 400 metre hole of one-metre samples, the length-weighted mean is identical at every composite length while the coefficient of variation falls from 0.88 to 0.16.',
  height: 290,
});

const ruleSeries = RULES.map((r) => ({
  name: r === 'half' ? 'half length or merge' : r === 'keep' ? 'keep the short piece' : r === 'drop' ? 'drop it' : r === 'merge' ? 'merge it up' : 'equal pieces',
  kind: 'line', x: [6, 7, 8, 9, 10, 11], y: [6, 7, 8, 9, 10, 11].map((L) => composites(Array.from({ length: L }, (_, i) => ({ hole: 'X', from: i, to: i + 1, g: 1 })), LEN, r, 0.5).length),
}));
const fig3 = chart({
  title: 'What the unstated rule for the short last piece does',
  xLabel: 'Hole length (metres of one-metre samples)', yLabel: 'Composites the tool makes',
  series: ruleSeries,
  xDomain: [5.5, 11.5], yDomain: [2.5, 6.5], xTicks: [6, 7, 8, 9, 10, 11],
  hlines: [{ y: +compsPerHole.toFixed(3), text: 'the paper: 3.317 per hole' }, { y: 4, text: '' }],
  desc: 'The number of two-metre composites the tool makes from a hole, under each of its five rules for the short last piece. Odd-length holes differ by one composite between rules.',
  height: 300,
});

// ---- Numbers for the article -------------------------------------------------------------------
console.log(JSON.stringify({
  cvCheck: +cvCheck.toFixed(4), cvPrinted: CV,
  popoviciu: +popoviciu.toFixed(2), sdCeiling: +sdCeiling.toFixed(2), sdPrinted: SD,
  assaysPerHole: +assaysPerHole.toFixed(3), compsPerHole: +compsPerHole.toFixed(3),
  coreComposited: +coreComposited.toFixed(2), impliedSample: +impliedSample.toFixed(3),
  expectedComps, shortfall: +(100 * shortfall).toFixed(1),
  cleanSet: { assays: clean.assays, core: clean.core }, gappySet: { assays: gappy.assays, core: gappy.core, gaps },
  byRule, byCover, bySets,
  support: support.map((r) => ({ L: r.L, n: r.n, ratio: r.ratio, cv: r.cv, drift: r.drift.toExponential(1) })),
  maxDrift: maxDrift.toExponential(1), cvAt1, cvAt2,
  rawCvFloor: +rawCvFloor.toFixed(3), rawCvIndependent: +rawCvIndependent.toFixed(3),
  simGap: +(100 * (SIM_MEAN / MEAN - 1)).toFixed(1), simSdGap: +(100 * (SIM_SD / SD - 1)).toFixed(1),
  simCv: +(SIM_SD / SIM_MEAN).toFixed(3), simRange: [SIM_LO, SIM_HI], simSpread: +(100 * (SIM_HI - SIM_LO) / SIM_MEAN).toFixed(1),
  demoInt,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cover', figure(fig1, 'Figure 2. Composites per hole from the Drill hole composites tool\'s own function, for 916 simulated holes of 6 to 11 one-metre samples, against how much of the core is left unsampled. Complete holes never fall below 4 composites per hole; under a 75 per cent coverage rule the count crosses the paper\'s 3.32 between 15 and 20 per cent unsampled.'));
  md = inject(md, 'support', figure(fig2, 'Figure 3. One simulated 400 m hole of one-metre samples, composited at eleven lengths by the real function. The length-weighted mean is unchanged to 15 decimal places; the coefficient of variation falls by a factor of five.'));
  md = inject(md, 'rules', figure(fig3, 'Figure 1. The five rules the tool offers for the short last piece, on holes of 6 to 11 m. For odd-length holes the choice changes the count by one composite, which papers almost never state.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
