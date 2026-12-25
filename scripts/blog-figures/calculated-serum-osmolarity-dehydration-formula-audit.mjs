// Figures for src/blog/discoveries/calculated-serum-osmolarity-dehydration-formula-audit.md, made with the maths of
// the Osmolarity calculator (src/lib/sci/osmolar.ts: osmolarity, effective osmolarity, molar masses from formulas),
// with the 2 x 2 audit from src/lib/sci/diagtest.ts and src/lib/sci/reliability.ts.
// Run: node scripts/blog-figures/calculated-serum-osmolarity-dehydration-formula-audit.mjs
import fs from 'node:fs';
import { osmolarity, toMmolL, formulaMass, solute, osmoticKPa } from '../../src/lib/sci/osmolar.ts';
import { fromTable } from '../../src/lib/sci/diagtest.ts';
import { cohen } from '../../src/lib/sci/reliability.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/calculated-serum-osmolarity-dehydration-formula-audit.md', import.meta.url);

// ---------------------------------------------------------------------------
// The paper's formula, exactly as printed: 1.86 x (Na + K) + 1.15 x glucose + urea + 14, all in mmol/L.
const paperOsm = (na, k, glu, urea) => 1.86 * (na + k) + 1.15 * glu + urea + 14;
const THRESHOLD = 295; // the paper's cut-off for "high calculated osmolarity", mOsmol/L

// A plausible mid-normal adult plasma panel. OUR assumption: the paper's Table 2 was not readable.
const NA = 140, K = 4.2, GLU = 5.5, UREA = 6.5; // mmol/L

// The same panel through the tool: Na and K as their chloride salts (i = 2, phi = 0.93 for salts near
// physiological strength), glucose ideal, urea ideal and penetrating (it crosses cell membranes).
const panel = (na = NA, k = K, glu = GLU, urea = UREA) => [
  { name: 'NaCl', mmolL: na, i: 2, phi: 0.93, penetrating: false },
  { name: 'KCl', mmolL: k, i: 2, phi: 0.93, penetrating: false },
  { name: 'Glucose', mmolL: glu, i: 1, phi: 1, penetrating: false },
  { name: 'Urea', mmolL: urea, i: 1, phi: 1, penetrating: true },
];
const base = osmolarity(panel());

console.log('--- where the coefficients come from ---');
console.log('1 mmol/L of NaCl at i = 2, phi = 0.93 gives', osmolarity([{ name: 'NaCl', mmolL: 1, i: 2, phi: 0.93, penetrating: false }]).total.toFixed(4), 'mOsm/L');
console.log('1 mmol/L of glucose gives', osmolarity([{ name: 'Glucose', mmolL: 1, i: 1, phi: 1, penetrating: false }]).total.toFixed(4), 'mOsm/L (the formula uses 1.15)');
console.log('glucose molar mass from the formula C6H12O6:', formulaMass('C6H12O6').toFixed(3), 'g/mol; urea CH4N2O:', formulaMass('CH4N2O').toFixed(3));
console.log('urea penetrates?', solute('urea').penetrating);

console.log('\n--- the mid-normal panel ---');
console.log('tool total osmolarity      ', base.total.toFixed(3), 'mOsm/L');
console.log('tool effective (tonicity)  ', base.effective.toFixed(3), 'mOsm/L');
console.log("van 't Hoff pressure at 37 C", osmoticKPa(base.total, 37).toFixed(1), 'kPa');
console.log('paper formula              ', paperOsm(NA, K, GLU, UREA).toFixed(3), 'mOsmol/L  (threshold', THRESHOLD + ')');
console.log('formula minus tool total   ', (paperOsm(NA, K, GLU, UREA) - base.total).toFixed(3), '= 14 + 0.15 x glucose =', (14 + 0.15 * GLU).toFixed(3));
console.log('urea at which the formula reaches 295:', (THRESHOLD - (1.86 * (NA + K) + 1.15 * GLU + 14)).toFixed(2), 'mmol/L');
console.log('sodium at which the formula reaches 295 (urea 6.5):', ((THRESHOLD - 1.15 * GLU - UREA - 14) / 1.86 - K).toFixed(2), 'mmol/L');

// ---------------------------------------------------------------------------
// The glucose unit audit. The formula says mmol/L; the paper's results report glucose in mg/dL.
const mgdl = (v) => toMmolL(v, 'mgdl'.replace('mgdl', 'mgdL'), formulaMass('C6H12O6'));
const GL = [137.07, 118.02, 149.51, 112.17]; // mg/dL, the four group means the paper prints
console.log('\n--- the glucose unit audit ---');
for (const g of GL) console.log(`  ${g} mg/dL = ${mgdl(g).toFixed(4)} mmol/L -> 1.15 x it = ${(1.15 * mgdl(g)).toFixed(3)} mOsmol/L; 1.15 x the mg/dL number = ${(1.15 * g).toFixed(2)}`);
console.log('true-positive minus false-negative glucose:', (mgdl(GL[2]) - mgdl(GL[3])).toFixed(4), 'mmol/L ->', (1.15 * (mgdl(GL[2]) - mgdl(GL[3]))).toFixed(3), 'mOsmol/L');
console.log('the same gap read as mg/dL:', (1.15 * (GL[2] - GL[3])).toFixed(2), 'mOsmol/L');
console.log('false-positive minus true-negative:', (1.15 * (mgdl(GL[0]) - mgdl(GL[1]))).toFixed(3), 'vs', (1.15 * (GL[0] - GL[1])).toFixed(2), 'mOsmol/L');

// ---------------------------------------------------------------------------
// The 2 x 2 audit. The paper prints sensitivity 48.6 % (51/105) and specificity 65.1 % (226/347).
const TP = 51, FN = 105 - 51, TN = 226, FP = 347 - 226;
const t = fromTable(TP, FP, FN, TN);
console.log('\n--- the 2 x 2 audit (TP', TP, 'FP', FP, 'FN', FN, 'TN', TN, 'n', t.n, ') ---');
for (const k of ['sens', 'spec', 'ppv', 'npv', 'lrp', 'lrn', 'acc', 'prev']) {
  const m = t.get(k);
  console.log('  ', m.name.padEnd(28), (m.kind === 'prop' ? (100 * m.est).toFixed(1) + ' %' : m.est.toFixed(3)).padStart(9),
    ' 95% CI', m.kind === 'prop' ? `${(100 * m.ci[0]).toFixed(1)} to ${(100 * m.ci[1]).toFixed(1)} %` : `${m.ci[0].toFixed(3)} to ${m.ci[1].toFixed(3)}`);
}
const kap = cohen([[TP, FN], [FP, TN]]);
console.log('   Cohen kappa', kap.kappa.toFixed(4), '(paper 0.112); observed agreement', kap.po.toFixed(4), 'expected', kap.pe.toFixed(4));
console.log('   AUC a single cut-point can reach, (sens + spec) / 2:', ((t.get('sens').est + t.get('spec').est) / 2).toFixed(4), '(paper 0.567)');
console.log('   NPV with 281 normal instead of 280:', (226 / 281 * 100).toFixed(1), '% (paper 80.7 %, which needs 280)');

// ---------------------------------------------------------------------------
// Figure 1: urea moves the formula but not tonicity.
const UREAS = [];
for (let u = 2; u <= 26; u += 0.25) UREAS.push(u);
const fig1 = chart({
  title: 'Urea moves the published formula but not tonicity',
  xLabel: 'Blood urea (mmol/L)',
  yLabel: 'Osmolarity (mOsm/L)',
  width: 560, height: 300,
  desc: 'With sodium, potassium and glucose held at mid-normal values, the published calculated-osmolarity formula rises one unit for every millimole of urea and crosses the 295 threshold at 6.5 mmol/L, while the effective osmolarity that actually pulls water out of cells stays flat at 274.',
  series: [
    { name: 'Published formula', x: UREAS, y: UREAS.map((u) => paperOsm(NA, K, GLU, u)), kind: 'line' },
    { name: 'Tool: total osmolarity', x: UREAS, y: UREAS.map((u) => osmolarity(panel(NA, K, GLU, u)).total), kind: 'line' },
    { name: 'Tool: effective (tonicity)', x: UREAS, y: UREAS.map((u) => osmolarity(panel(NA, K, GLU, u)).effective), kind: 'line', dash: '5 4', colour: 'var(--ink)' },
  ],
  hlines: [{ y: THRESHOLD, text: 'the paper’s 295 threshold' }],
  vlines: [{ x: THRESHOLD - (1.86 * (NA + K) + 1.15 * GLU + 14), text: 'urea 6.5' }],
});

// Figure 2: the glucose unit slip.
const GS = [];
for (let g = 4; g <= 22; g += 0.25) GS.push(g);
const fig2 = chart({
  title: 'What happens if glucose goes in as mg/dL',
  xLabel: 'True blood glucose (mmol/L)',
  yLabel: 'Calculated osmolarity (mOsmol/L)',
  width: 560, height: 300,
  desc: 'The published formula with glucose in millimoles per litre rises gently from 295 to 314 across the glucose range, while the same formula fed the millgrams-per-decilitre number rises from about 371 to about 1116.',
  yFmt: (v) => String(Math.round(10 ** v)),
  series: [
    { name: 'Glucose in mmol/L, as the formula says', x: GS, y: GS.map((g) => Math.log10(paperOsm(NA, K, g, UREA))), kind: 'line' },
    { name: 'The same number read as mg/dL', x: GS, y: GS.map((g) => Math.log10(paperOsm(NA, K, g * formulaMass('C6H12O6') / 10, UREA))), kind: 'line' },
  ],
  hlines: [{ y: Math.log10(THRESHOLD), text: '295' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'urea', figure(fig1, 'Figure 1. Sodium 140, potassium 4.2 and glucose 5.5 mmol/L held fixed (our mid-normal panel), with blood urea swept from 2 to 26 mmol/L. The published formula and the tool’s total osmolarity both rise one unit per millimole of urea; effective osmolarity, the part that holds water inside cells, does not move at all.'));
md = inject(md, 'glucose', figure(fig2, 'Figure 2. The same formula on a log scale, with glucose entered as the formula specifies (millimoles per litre) and with the millgrams-per-decilitre number the paper’s results section reports. The conversion factor is the glucose molar mass the tool works out from C₆H₁₂O₆, 180.156 g/mol, divided by 10.'));
fs.writeFileSync(ART, md);
console.log('\nfigure sizes (bytes):', fig1.length, fig2.length);
