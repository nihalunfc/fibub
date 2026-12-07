// Figures for src/blog/discoveries/telangana-groundwater-meq-charge-balance-sar-check.md, made with the maths of
// the Concentration converter (src/lib/sci/concconv.ts: mg/L to equivalents per litre through the mass fraction,
// with molar masses read from the formula by the Molar mass calculator's parser).
// Run: node scripts/blog-figures/telangana-groundwater-meq-charge-balance-sar-check.mjs
import fs from 'node:fs';
import { convert, readMolarMass } from '../../src/lib/sci/concconv.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/telangana-groundwater-meq-charge-balance-sar-check.md', import.meta.url);

// --- From the paper: Chandragiri R, Pandit VB, Reddy RU (2026), Front. Environ. Sci. 14: 1882612,
// doi:10.3389/fenvs.2026.1882612 (CC BY). Table 1 descriptive statistics of 58 pre-monsoon samples, in mg/L.
const RHO = 1.0;  // g/mL for the solution density: dilute groundwater, OUR assumption (TDS mean 638 mg/L)
const IONS = [
  { id: 'Ca', formula: 'Ca', z: 2, sign: +1, min: 12.10, max: 112.10, mean: 61.84 },
  { id: 'Mg', formula: 'Mg', z: 2, sign: +1, min: 3.04, max: 60.08, mean: 25.99 },
  { id: 'Na', formula: 'Na', z: 1, sign: +1, min: 93.33, max: 646.27, mean: 255.34 },
  { id: 'K', formula: 'K', z: 1, sign: +1, min: 3.46, max: 12.65, mean: 8.50 },
  { id: 'HCO3', formula: 'HCO3', z: 1, sign: -1, min: 12.20, max: 552.05, mean: 270.44 },
  { id: 'Cl', formula: 'Cl', z: 1, sign: -1, min: 86.12, max: 666.46, mean: 205.37 },
  { id: 'SO4', formula: 'SO4', z: 2, sign: -1, min: 49.56, max: 348.79, mean: 134.22 },
  { id: 'NO3', formula: 'NO3', z: 1, sign: -1, min: 0.00, max: 9.45, mean: 3.52 },
];
const PAPER = { sarMean: 6.97, sarMin: 2.17, sarMax: 14.15, cbeLo: -4.05, cbeHi: 3.15, tds: 638.23, ec: 0.99, cvTds: 86.21, cvEc: 86.21 };

const M = Object.fromEntries(IONS.map((i) => [i.id, readMolarMass(i.formula).M]));
/** mg/L to milliequivalents per litre, straight through the Concentration converter's own unit table. */
const meqL = (id, mgL) => convert('liquid', 'mgL', 'N', mgL, { M: M[id], rho: RHO, z: IONS.find((i) => i.id === id).z }) * 1000;

function row(which) {
  const q = Object.fromEntries(IONS.map((i) => [i.id, meqL(i.id, i[which])]));
  const cat = IONS.filter((i) => i.sign > 0).reduce((a, i) => a + q[i.id], 0);
  const an = IONS.filter((i) => i.sign < 0).reduce((a, i) => a + q[i.id], 0);
  const sar = q.Na / Math.sqrt((q.Ca + q.Mg) / 2);
  return { which, q, cat, an, cbe: (100 * (cat - an)) / (cat + an), sar,
    rsc: q.HCO3 - (q.Ca + q.Mg), kr: q.Na / (q.Ca + q.Mg), mar: (100 * q.Mg) / (q.Ca + q.Mg), naPct: (100 * q.Na) / cat,
    mgSum: IONS.reduce((a, i) => a + i[which], 0) };
}
const mean = row('mean'), min = row('min'), max = row('max');

// --- What sodium would it take to balance the mean sample, and what sodium gives the paper's own mean SAR?
const caMg = mean.q.Ca + mean.q.Mg;
const naBalance = mean.an - caMg - mean.q.K;                       // meq/L
const naForPaperSar = PAPER.sarMean * Math.sqrt(caMg / 2);          // meq/L
const missingAnion = mean.cat - mean.an;                            // meq/L

// --- Figure 1: the three printed statistics rows on a cations-against-anions plot.
const lim = 42;
const f1 = chart({
  title: 'Cations against anions, in milliequivalents per litre',
  xLabel: 'Sum of cations (meq/L)', yLabel: 'Sum of anions (meq/L)',
  series: [
    { name: 'Perfect balance', kind: 'line', x: [0, lim], y: [0, lim], colour: 'var(--muted)' },
    { name: '±5 % charge-balance error', kind: 'line', dash: '5 3', colour: 'var(--c-tools)', x: [0, lim], y: [0, (lim * 0.95) / 1.05] },
    { name: '', noLegend: true, kind: 'line', dash: '5 3', colour: 'var(--c-tools)', x: [0, (lim * 0.95) / 1.05], y: [0, lim] },
    { name: 'Table 1 rows', kind: 'dots', size: 4.2, colour: 'var(--ink)', x: [min.cat, mean.cat, max.cat].map((v) => +v.toFixed(3)), y: [min.an, mean.an, max.an].map((v) => +v.toFixed(3)) },
  ],
  xDomain: [0, lim], yDomain: [0, lim],
  desc: 'The minimum, mean and maximum rows of the paper’s Table 1, converted from milligrams per litre to milliequivalents per litre and plotted as anion sum against cation sum. All three sit below the perfect-balance line and outside the five per cent band the paper says its samples meet.',
  height: 300,
});

// --- Figure 2: how the sodium ion ties the two checks together.
const NA = Array.from({ length: 121 }, (_, i) => 80 + i * 5);   // mg/L
const f2 = chart({
  title: 'Sodium: the irrigation index and the charge balance disagree',
  xLabel: 'Sodium in the mean sample (mg/L)', yLabel: 'Value',
  series: [
    { name: 'Sodium adsorption ratio', kind: 'line', x: NA, y: NA.map((na) => +(meqL('Na', na) / Math.sqrt(caMg / 2)).toFixed(4)) },
    { name: 'Charge-balance error (%)', kind: 'line', x: NA, y: NA.map((na) => { const c = caMg + mean.q.K + meqL('Na', na); return +((100 * (c - mean.an)) / (c + mean.an)).toFixed(4); }) },
    { name: 'Printed sodium, 255.34', kind: 'dots', size: 4.2, colour: 'var(--ink)', x: [255.34, 255.34], y: [+mean.sar.toFixed(3), +mean.cbe.toFixed(3)] },
  ],
  xDomain: [80, 680], yDomain: [0, 20],
  hlines: [{ y: PAPER.sarMean, text: 'paper’s mean SAR, 6.97' }, { y: 5, text: '5 % balance limit' }],
  vlines: [{ x: +(naBalance * M.Na).toFixed(1), text: 'sodium that would balance', dy: 0 }],
  desc: 'With calcium, magnesium, potassium and all four anions held at their printed means, the sodium adsorption ratio and the charge-balance error both rise with sodium. The printed sodium of 255 milligrams per litre matches the paper’s own mean index but leaves the balance 12 per cent out; balancing it would need about 176.',
  height: 300,
});

const r3 = (x) => +x.toFixed(3);
const dump = (r) => ({ which: r.which, meq: Object.fromEntries(Object.entries(r.q).map(([k, v]) => [k, r3(v)])), cat: r3(r.cat), an: r3(r.an), cbe: r3(r.cbe), sar: r3(r.sar), rsc: r3(r.rsc), kr: r3(r.kr), mar: r3(r.mar), naPct: r3(r.naPct), mgSum: r3(r.mgSum) });
console.log(JSON.stringify({
  molarMasses: Object.fromEntries(Object.entries(M).map(([k, v]) => [k, +v.toFixed(4)])),
  equivalentWeights: Object.fromEntries(IONS.map((i) => [i.id, +(M[i.id] / i.z).toFixed(4)])),
  mean: dump(mean), min: dump(min), max: dump(max),
  sodium: { balanceMeq: r3(naBalance), balanceMgL: r3(naBalance * M.Na), forPaperSarMeq: r3(naForPaperSar), forPaperSarMgL: r3(naForPaperSar * M.Na), printed: 255.34, sarPrinted: r3(mean.sar), sarGapPct: r3((100 * (mean.sar - PAPER.sarMean)) / PAPER.sarMean) },
  missing: { meq: r3(missingAnion), asHCO3: r3(missingAnion * M.HCO3), asCl: r3(missingAnion * M.Cl), asSO4: r3((missingAnion * M.SO4) / 2) },
  tds: { ionSum: r3(mean.mgSum), printed: PAPER.tds, ratio: r3(mean.mgSum / PAPER.tds), tdsPerEc: r3(PAPER.tds / PAPER.ec), ecFromCations: r3(mean.cat * 100) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'balance', figure(f1, 'Figure 1. The three statistics rows of the paper’s Table 1, converted to milliequivalents per litre by the Concentration converter’s own unit table and plotted against each other. The grey line is perfect charge balance and the dashed lines the ±5 % error the paper reports meeting. All three rows have a cation excess.'));
  md = inject(md, 'sodium', figure(f2, 'Figure 2. Holding every other printed mean fixed, sodium decides both numbers. The printed 255 mg/L reproduces the paper’s own mean sodium adsorption ratio of 6.97 almost exactly, while leaving the charge balance 11.7 % out; about 176 mg/L would balance the charges but would put the index at 4.7.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
