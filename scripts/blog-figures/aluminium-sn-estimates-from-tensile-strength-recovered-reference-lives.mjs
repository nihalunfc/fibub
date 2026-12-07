// Figures for src/blog/discoveries/aluminium-sn-estimates-from-tensile-strength-recovered-reference-lives.md,
// made with the maths of the Fatigue S-N calculator (src/lib/sci/fatigue.ts: fitBasquin, stressAt, lifeAt).
// Run: node scripts/blog-figures/aluminium-sn-estimates-from-tensile-strength-recovered-reference-lives.mjs
import fs from 'node:fs';
import { fitBasquin, stressAt, lifeAt } from '../../src/lib/sci/fatigue.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/aluminium-sn-estimates-from-tensile-strength-recovered-reference-lives.md', import.meta.url);

// Inputs from the paper: Strzelecki, Correia and Sempruch (2021), MATEC Web of Conferences 338, 01026,
// doi:10.1051/matecconf/202133801026 (CC BY 4.0). Table 1 gives the strengths; Table 2 gives, for each alloy
// and each method, the S-N line written as log N = mw log Sa + b, with the scatter sigma_s in MPa and Ve in %.
const ALLOY = {
  'AW-6063 T6': { Su: 243, Sy: 201 },
  '2017-T4': { Su: 545, Sy: 395 },
  '2024 T351': { Su: 473, Sy: 364 },
};
const T2 = {
  Experiment: { 'AW-6063 T6': [-7.1, 20.7, 9.2, 6.5], '2017-T4': [-6.2, 19.8, 13.8, 6.9], '2024 T351': [-8.1, 24.4, 9.8, 5.8] },
  FITNET: { 'AW-6063 T6': [-5, 15.3, 60.7, 43.4], '2017-T4': [-5, 17.1, 37.6, 18.9], '2024 T351': [-5, 16.8, 38.4, 23.1] },
  Schijve: { 'AW-6063 T6': [-13.2, 33.4, 34.3, 24.5], '2017-T4': [-13.2, 38.0, 93.3, 46.8], '2024 T351': [-13.2, 37.2, 43.5, 24.0] },
  'Lee & Taylor': { 'AW-6063 T6': [-16.2, 40.9, 36.4, 26.0], '2017-T4': [-16.2, 46.5, 144.2, 72.3], '2024 T351': [-16.2, 46.5, 86.8, 48.0] },
  Proposed: { 'AW-6063 T6': [-17.0, 44.1, 17.8, 12.7], '2017-T4': [-6.4, 22.6, 15.5, 7.8], '2024 T351': [-8.2, 24.6, 19.9, 12.0] },
};
// The fatigue-limit factors the paper's text quotes for the three literature methods, and the two reference
// lives it names: 1e6 for FITNET and 5e8 for the second knee point.
const FACTOR = { FITNET: 0.30, Schijve: 0.35, 'Lee & Taylor': 0.40 };
const METHODS = ['Experiment', 'FITNET', 'Schijve', 'Lee & Taylor', 'Proposed'];

// Put every printed line through the tool: two points on it, fitted with fitBasquin, so that every stress and
// life below comes out of the same function the Fatigue S-N calculator runs in the browser.
function toolLine(mw, b) {
  const Ns = [1e4, 1e5, 1e6], Ss = Ns.map((N) => 10 ** ((b - Math.log10(N)) / Math.abs(mw)));
  return fitBasquin(Ss, Ns);
}
const FIT = {};
for (const m of METHODS) { FIT[m] = {}; for (const a of Object.keys(ALLOY)) FIT[m][a] = toolLine(...T2[m][a]); }

// What fatigue limit, as a fraction of Su, does each printed line imply at each candidate reference life?
const implied = (m, a, N) => stressAt(FIT[m][a], N) / ALLOY[a].Su;
// And what b would the quoted factor give at that reference life?
const bFrom = (m, a, N) => Math.log10(N) - T2[m][a][0] * Math.log10(FACTOR[m] * ALLOY[a].Su);

// Figure 1: the five lines for 2017-T4, drawn through the tool.
const lg = []; for (let x = 4; x <= 9.0001; x += 0.0625) lg.push(x);
const fig1 = chart({
  title: 'Five S-N lines for 2017-T4, all from the paper\'s Table 2',
  xLabel: 'Cycles to failure N', yLabel: 'Stress amplitude (MPa)',
  series: METHODS.map((m) => ({ name: m, kind: 'line', x: lg, y: lg.map((x) => Math.log10(stressAt(FIT[m]['2017-T4'], 10 ** x))), dash: m === 'Experiment' ? undefined : '5 3', colour: m === 'Experiment' ? 'var(--ink)' : undefined })),
  xDomain: [4, 9], yDomain: [Math.log10(30), Math.log10(650)],
  xTicks: [4, 5, 6, 7, 8, 9], xFmt: (v) => `1e${Math.round(v)}`,
  yTicks: [50, 100, 200, 400].map(Math.log10), yFmt: (v) => String(Math.round(10 ** v)),
  hlines: [{ y: Math.log10(545), text: 'Su = 545 MPa' }, { y: Math.log10(395), text: 'Sy = 395 MPa' }],
  desc: 'The experimental regression line for 2017-T4 and the four estimated lines, on log-log axes. The three literature estimates and the proposed one all sit above the measured line, the proposed one by more than a factor of two in stress.',
  height: 300,
});

// Figure 2: the fatigue limit factor each printed row implies at its own recovered reference life.
const ax = Object.keys(ALLOY);
const fig2 = chart({
  title: 'Fatigue limit each printed row implies, as a fraction of Su',
  xLabel: 'Alloy (1 AW-6063 T6, 2 2017-T4, 3 2024 T351)', yLabel: 'Implied Sf ÷ Su',
  series: [
    { name: 'FITNET at 1e6', kind: 'dots', size: 5, x: [1, 2, 3], y: ax.map((a) => implied('FITNET', a, 1e6)) },
    { name: 'Schijve at 5e8', kind: 'dots', size: 5, x: [1, 2, 3], y: ax.map((a) => implied('Schijve', a, 5e8)) },
    { name: 'Lee & Taylor at 5e8', kind: 'dots', size: 5, x: [1, 2, 3], y: ax.map((a) => implied('Lee & Taylor', a, 5e8)) },
  ],
  xDomain: [0.6, 3.4], yDomain: [0.26, 0.49], xTicks: [1, 2, 3],
  hlines: [{ y: 0.30, text: 'quoted 0.30' }, { y: 0.35, text: 'quoted 0.35' }, { y: 0.40, text: 'quoted 0.40' }],
  desc: 'The fatigue limit implied by each printed regression line, divided by the alloy tensile strength. FITNET lands on 0.30 at a million cycles and Lee & Taylor on 0.40 at five hundred million, but the Schijve rows land on 0.305 rather than the 0.35 the text quotes, and the third Lee & Taylor point sits at 0.456.',
  height: 290,
});

// Figure 3: sigma_s divided by Ve recovers the mean test stress amplitude.
const fig3 = chart({
  title: 'σs ÷ Ve: the mean test stress amplitude each row used',
  xLabel: 'Alloy (1 AW-6063 T6, 2 2017-T4, 3 2024 T351)', yLabel: 'Recovered mean amplitude (MPa)',
  series: METHODS.map((m) => ({ name: m, kind: 'dots', size: 4.5, x: [1, 2, 3], y: ax.map((a) => T2[m][a][2] / (T2[m][a][3] / 100)) })),
  xDomain: [0.6, 3.4], yDomain: [130, 192], xTicks: [1, 2, 3],
  desc: 'Each row scatter in MPa divided by the same row percentage. The five rows agree to about one per cent for the first two alloys, but for 2024 T351 the Schijve and Lee and Taylor rows sit near 181 MPa while the other three sit near 167.',
  height: 290,
});

// Numbers quoted in the article.
const report = {
  toolRecoversTheLine: Object.fromEntries(ax.map((a) => [a, { oneOverB: +(1 / FIT.Experiment[a].b).toFixed(4), A: +FIT.Experiment[a].A.toFixed(3), r2: +FIT.Experiment[a].r2.toFixed(8) }])),
  measured: Object.fromEntries(ax.map((a) => [a, {
    at1e6: +stressAt(FIT.Experiment[a], 1e6).toFixed(1), at2e6: +stressAt(FIT.Experiment[a], 2e6).toFixed(1), at5e8: +stressAt(FIT.Experiment[a], 5e8).toFixed(1),
    frac1e6: +implied('Experiment', a, 1e6).toFixed(3), frac2e6: +implied('Experiment', a, 2e6).toFixed(3), frac5e8: +implied('Experiment', a, 5e8).toFixed(3),
    lifeAtHalfSu: Math.round(lifeAt(FIT.Experiment[a], ALLOY[a].Su / 2)),
  }])),
  anchors: ['FITNET', 'Schijve', 'Lee & Taylor'].flatMap((m) => ax.map((a) => ({
    method: m, alloy: a, printedB: T2[m][a][1],
    bAt1e6: +bFrom(m, a, 1e6).toFixed(3), bAt5e8: +bFrom(m, a, 5e8).toFixed(3),
    impliedAt1e6: +implied(m, a, 1e6).toFixed(4), impliedAt5e8: +implied(m, a, 5e8).toFixed(4),
  }))),
  leeTaylorCapReading: ax.map((a) => ({ alloy: a, Su: ALLOY[a].Su, bIf130MPa: +(Math.log10(5e8) + 16.2 * Math.log10(130)).toFixed(3), bIf04Su: +(Math.log10(5e8) + 16.2 * Math.log10(0.4 * ALLOY[a].Su)).toFixed(3), printed: T2['Lee & Taylor'][a][1] })),
  meanAmplitude: Object.fromEntries(ax.map((a) => [a, Object.fromEntries(METHODS.map((m) => [m, +(T2[m][a][2] / (T2[m][a][3] / 100)).toFixed(2)]))])),
  errorAgainstMeasured: ax.flatMap((a) => ['FITNET', 'Schijve', 'Lee & Taylor', 'Proposed'].map((m) => ({
    alloy: a, method: m, pct: [1e5, 1e6, 2e6, 1e7].map((N) => +((stressAt(FIT[m][a], N) / stressAt(FIT.Experiment[a], N) - 1) * 100).toFixed(1)),
  }))),
  scatterConsistency: ax.flatMap((a) => ['FITNET', 'Schijve', 'Lee & Taylor', 'Proposed'].map((m) => {
    const Sbar = T2.Experiment[a][2] / (T2.Experiment[a][3] / 100), Nbar = lifeAt(FIT.Experiment[a], Sbar);
    const offset = stressAt(FIT[m][a], Nbar) - Sbar, need = Math.sqrt(Math.max(T2[m][a][2] ** 2 - T2.Experiment[a][2] ** 2, 0));
    return { alloy: a, method: m, offsetAtMidLife: +offset.toFixed(1), impliedByScatter: +need.toFixed(1), ratio: +(Math.abs(offset) / need).toFixed(2) };
  })),
  meanVe: Object.fromEntries(METHODS.map((m) => [m, +(ax.reduce((s, a) => s + T2[m][a][3], 0) / 3).toFixed(2)])),
};
console.log(JSON.stringify(report, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'lines', figure(fig1, 'Figure 1. The five S-N lines Table 2 gives for 2017-T4, each rebuilt through the Fatigue S-N calculator\'s Basquin fit from its printed slope and intercept. The solid line is the regression on the measured specimens; the four dashed ones are the estimates from tensile strength.'));
  md = inject(md, 'factor', figure(fig2, 'Figure 2. Reading each printed estimate backwards: the stress its line gives at a candidate reference life, divided by that alloy\'s tensile strength. The horizontal lines are the three factors the paper\'s text quotes.'));
  md = inject(md, 'amp', figure(fig3, 'Figure 3. Each row\'s scatter in MPa divided by its own percentage, which recovers the mean stress amplitude of the test programme the comparison was made against.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
