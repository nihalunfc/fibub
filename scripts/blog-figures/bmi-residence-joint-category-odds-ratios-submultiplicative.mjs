// Figures for src/blog/discoveries/bmi-residence-joint-category-odds-ratios-submultiplicative.md
// The crude odds ratios come from src/lib/sci/glm-calculator.ts (the GLM calculator's own runGlm path) fitted to the
// paper's published cross-tabulation expanded one row per person. Run with --csv to print the expanded residence table.
import { readFileSync, writeFileSync } from 'node:fs';
import { runGlm } from '../../src/lib/sci/glm-calculator.ts';
import { chi2Sf } from '../../src/lib/sci/hyptest.ts';
import { chart, figure, inject } from './svg.mjs';

// Table 2 of the paper: [level, HbA1c < 6.5 %, HbA1c >= 6.5 %], with the reference level and the printed p.
export const TAB2 = {
  BMI: { ref: 'Normal', p: 0.0005, rows: [['Underweight', 816, 31], ['Normal', 3280, 187], ['Overweight', 1249, 208], ['Obese', 376, 84]] },
  Sex: { ref: 'Female', p: 0.438, rows: [['Female', 3118, 294], ['Male', 2603, 216]] },
  Age: { ref: '15-24', p: 0.0005, rows: [['15-24', 1176, 23], ['25-39', 1932, 87], ['40-59', 1524, 217], ['60+', 1089, 183]] },
  Hunger: { ref: 'Never', p: 0.002, rows: [['Never', 5217, 444], ['Ever', 504, 66]] },
  Activity: { ref: 'Sedentary', p: 0.002, rows: [['Sedentary', 3009, 295], ['Moderate', 1909, 172], ['Vigorous', 803, 43]] },
  Fried: { ref: 'under4', p: 0.0005, rows: [['under4', 2205, 152], ['from4', 3516, 358]] },
  Residence: { ref: 'Rural', p: 0.089, rows: [['Rural', 2431, 184], ['Urban', 3290, 326]] },
  Province: { ref: 'Java-Bali', p: 0.483, rows: [['Sumatera', 1206, 95], ['Java-Bali', 3592, 317], ['Kalimantan-Sulawesi-WNT', 923, 98]] },
};
// Table 3: the paper's adjusted odds ratios, by the level they belong to.
export const ADJUSTED = { Male: 1.31, '25-39': 1.63, '40-59': 5.10, '60+': 7.35, Ever: 1.11, Moderate: 0.82, Vigorous: 0.58, from4: 1.39, Urban: 1.21, Sumatera: 0.99, 'Kalimantan-Sulawesi-WNT': 1.47 };
// Table 3: the seven joint body-mass-index-by-residence odds ratios, with normal-rural as the reference.
export const JOINT = { Underweight: [1.01, 0.67], Normal: [1.00, 1.48], Overweight: [3.05, 3.97], Obese: [6.60, 4.92] };

const expand = (name, rows) => {
  const out = [];
  for (const [l, no, yes] of rows) { for (let i = 0; i < no; i++) out.push([l, '0']); for (let i = 0; i < yes; i++) out.push([l, '1']); }
  return { headers: [name, 'dm'], rows: out, numeric: [false, true] };
};
export function crude(name) {
  const d = TAB2[name];
  const { fit } = runGlm(expand(name, d.rows), { y: 'dm', xs: [name], categorical: [name], reference: { [name]: d.ref }, family: 'binomial', link: 'logit' });
  return fit;
}
export function pearson(name) {
  const rows = TAB2[name].rows.map((r) => [r[1], r[2]]);
  const rt = rows.map((r) => r[0] + r[1]), ct = [rows.reduce((s, r) => s + r[0], 0), rows.reduce((s, r) => s + r[1], 0)], n = ct[0] + ct[1];
  let x2 = 0;
  rows.forEach((r, i) => r.forEach((o, j) => { const e = (rt[i] * ct[j]) / n; x2 += (o - e) ** 2 / e; }));
  const df = rows.length - 1;
  return { x2, df, p: chi2Sf(x2, df), no: ct[0], yes: ct[1], n };
}

if (process.argv.includes('--csv')) {
  const t = expand('residence', TAB2.Residence.rows);
  console.log(t.headers.join(','));
  for (const r of t.rows) console.log(r.join(','));
  process.exit(0);
}

const lg = (v) => Math.log10(v);
const tenth = (t) => { const v = Math.pow(10, t); return v >= 1 ? String(+v.toPrecision(3)) : String(+v.toPrecision(2)); };

// ---- figure 1: crude against adjusted odds ratios ----
const pts = [];
for (const name of Object.keys(TAB2)) {
  const fit = crude(name);
  for (const c of fit.coefs.slice(1)) {
    const lab = c.name.replace(/.*\[|\]/g, '');
    if (ADJUSTED[lab] !== undefined) pts.push({ lab, crude: c.ratio, adj: ADJUSTED[lab] });
  }
}
const fig1 = chart({
  title: 'Crude odds ratios against the published adjusted ones',
  xLabel: 'Adjusted odds ratio (paper)',
  yLabel: 'Crude odds ratio (tool)',
  width: 560, height: 310,
  xDomain: [lg(0.4), lg(12)], yDomain: [lg(0.4), lg(12)],
  xTicks: [0.5, 1, 2, 5, 10].map(lg), xFmt: tenth,
  yTicks: [0.5, 1, 2, 5, 10].map(lg), yFmt: tenth,
  series: [
    { name: 'Equality', x: [lg(0.4), lg(12)], y: [lg(0.4), lg(12)], kind: 'line', dash: '5 4' },
    { name: 'Eleven rows', x: pts.map((p) => lg(p.adj)), y: pts.map((p) => lg(p.crude)), kind: 'dots', size: 4.5 },
  ],
  desc: 'Crude odds ratios from the published counts against the paper’s adjusted ones, on log axes. Most sit near the line of equality; sex sits on the far side of 1, so adjustment reverses its direction.',
});

// ---- figure 2: printed p-values against recomputed chi-square p-values ----
const names = Object.keys(TAB2);
const rec = names.map((n) => pearson(n).p), prt = names.map((n) => TAB2[n].p);
const fig2 = chart({
  title: "Table 2's p-values against its own counts",
  xLabel: 'Recomputed chi-square p (log scale)',
  yLabel: 'Printed p (log scale)',
  width: 560, height: 310,
  xDomain: [lg(1e-5), lg(1)], yDomain: [lg(1e-4), lg(1)],
  xTicks: [1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1].map(lg), xFmt: tenth,
  yTicks: [1e-4, 1e-3, 1e-2, 1e-1, 1].map(lg), yFmt: tenth,
  hlines: [{ y: lg(0.05), text: 'p = 0.05' }],
  vlines: [{ x: lg(0.05), text: '0.05', left: true }],
  series: [
    { name: 'Equality', x: [lg(1e-5), lg(1)], y: [lg(1e-5), lg(1)], kind: 'line', dash: '5 4' },
    { name: 'Eight rows', x: rec.map((v) => lg(Math.max(v, 1e-5))), y: prt.map((v) => lg(Math.max(v, 1e-4))), kind: 'dots', size: 4.5 },
  ],
  desc: 'Each characteristic as its printed p-value against the one its own counts give. Five sit on or near the line; sex, place of residence and province sit well above it, and all three printed values are larger.',
});

// ---- figure 3: the eight joint odds ratios, and where multiplicativity would put the urban ones ----
const cats = ['Underweight', 'Normal', 'Overweight', 'Obese'], xs = [1, 2, 3, 4];
const U = JOINT.Normal[1];
const fig3 = chart({
  title: 'Residence does not simply multiply',
  xLabel: 'Body-mass-index category',
  yLabel: 'Adjusted odds ratio (log scale)',
  width: 560, height: 320,
  xDomain: [0.7, 4.3], yDomain: [lg(0.55), lg(12)],
  xTicks: xs, xFmt: (t) => ['under', 'normal', 'over', 'obese'][t - 1] ?? '',
  yTicks: [0.6, 1, 2, 3, 5, 10].map(lg), yFmt: tenth,
  hlines: [{ y: 0, text: 'reference' }],
  series: [
    { name: 'Rural', x: xs, y: cats.map((c) => lg(JOINT[c][0])), kind: 'dots', size: 4.5 },
    { name: 'Urban', x: xs, y: cats.map((c) => lg(JOINT[c][1])), kind: 'dots', size: 4.5 },
    { name: 'If x1.48', x: xs, y: cats.map((c) => lg(JOINT[c][0] * U)), kind: 'line', dash: '5 4' },
  ],
  desc: 'The paper’s eight joint odds ratios. The dashed line is where the urban points would fall if urban residence multiplied the odds by 1.48 at every weight category. The underweight and obese urban points fall far below it.',
});

const file = new URL('../../src/blog/discoveries/bmi-residence-joint-category-odds-ratios-submultiplicative.md', import.meta.url);
let md = readFileSync(file, 'utf8');
md = inject(md, 'crude', figure(fig1, `Figure 1. The crude odds ratio the GLM calculator gets from each of the paper's own cross-tabulations, against the adjusted odds ratio the paper reports, on log axes. Points near the dashed line are unaffected by adjustment. The point at an adjusted 1.31 with a crude 0.88 is sex, where adjustment reverses the direction.`));
md = inject(md, 'pvals', figure(fig2, `Figure 2. Each of Table 2's eight p-values against the Pearson chi-square p-value its own counts give. Five agree. Sex, place of residence and province are printed larger than their counts allow — and the printed column holds three values above 0.05 where the counts can produce only one, so the mismatch survives any reading of the row order.`));
md = inject(md, 'joint', figure(fig3, `Figure 3. The eight joint body-mass-index-and-residence odds ratios from the paper's Table 3, with normal weight in a rural area as the reference. The dashed line shows where the urban points would sit if urban residence multiplied the odds by the same 1.48 at every weight category. Underweight and obese fall to about half that, which are the interaction ratios 0.448 and 0.504.`));
writeFileSync(file, md);

console.log('--- margins');
for (const n of names) { const q = pearson(n); console.log(n.padEnd(10), 'no', q.no, 'yes', q.yes, 'total', q.n, q.no === 5721 && q.yes === 510 ? 'CLOSES' : '*** MISMATCH', '| chi2', q.x2.toFixed(3), 'df', q.df, 'p', q.p.toExponential(3), '| printed', TAB2[n].p); }
console.log('--- crude odds ratios');
for (const n of names) { const fit = crude(n); for (const c of fit.coefs.slice(1)) console.log(' ', n.padEnd(10), c.name.replace(/.*\[|\]/g, '').padEnd(24), 'OR', c.ratio.toFixed(4), 'CI', c.rlo.toFixed(4), c.rhi.toFixed(4), 'z', c.stat.toFixed(4), 'p', c.p.toFixed(6)); console.log('    LR', fit.lr.stat.toFixed(4), 'df', fit.lr.df, 'p', fit.lr.p.toFixed(6)); }
console.log('--- interaction ratios');
for (const c of ['Underweight', 'Overweight', 'Obese']) console.log(' ', c.padEnd(12), 'rural', JOINT[c][0], 'urban', JOINT[c][1], 'multiplicative', (JOINT[c][0] * U).toFixed(3), 'ratio', (JOINT[c][1] / (JOINT[c][0] * U)).toFixed(4));
console.log('obese: urban multiplier at obesity', (JOINT.Obese[1] / JOINT.Obese[0]).toFixed(4));
console.log('figures written');
