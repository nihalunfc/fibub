// Figures for src/blog/discoveries/seven-outlier-tests-dam-piezometers-counts-and-percentages.md
// Made with the maths of the Outlier test tool (src/lib/sci/outlier-test.ts: grubbs, grubbsCritical,
// generalizedEsd, iqrFences, modifiedZ).
// Run: node scripts/blog-figures/seven-outlier-tests-dam-piezometers-counts-and-percentages.mjs
import fs from 'node:fs';
import { grubbs, grubbsCritical, generalizedEsd, iqrFences, modifiedZ } from '../../src/lib/sci/outlier-test.ts';
import { chart, figure, inject, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/seven-outlier-tests-dam-piezometers-counts-and-percentages.md', import.meta.url);

// ---------------------------------------------------------------- inputs, all printed in the paper
// Lach, S. (2018), E3S Web of Conferences 45: 00045, doi:10.1051/e3sconf/20184500045 (CC BY 4.0).
// Table 1: outliers flagged per piezometer by each of eight procedures, in the paper's column order.
const TESTS = ['Dixon Q, N9', 'Dixon Q, N13', 'Grubbs', 'Hampel', 'Rosner', 'Iglewicz-Hoaglin', 'Tietjen-Moore', 'Quartile'];
const T1 = {
  PO3: [0, 0, 0, 0, 0, 0, 0, 0], PO4: [0, 0, 0, 0, 0, 0, 0, 0], PO5: [0, 0, 0, 23, 0, 0, 0, 23],
  PO7: [1, 2, 1, 1, 1, 1, 1, 1], PO9: [2, 4, 2, 3, 3, 3, 2, 4], PO10: [0, 0, 1, 5, 5, 5, 1, 5],
  PO11: [0, 2, 2, 4, 2, 2, 2, 4], PO12: [0, 2, 2, 2, 2, 2, 2, 2], PO13: [1, 2, 1, 1, 1, 1, 1, 5],
  PO14: [0, 0, 1, 3, 2, 2, 1, 10], PO15: [0, 0, 1, 7, 2, 2, 1, 9], PO16: [0, 4, 2, 5, 5, 5, 2, 6],
  PO17: [1, 2, 1, 1, 1, 1, 1, 0], PO19: [2, 4, 2, 2, 2, 2, 2, 2], PO20: [0, 0, 0, 0, 0, 0, 0, 0],
  PO21: [0, 0, 7, 10, 9, 9, 7, 10], PO22: [1, 2, 1, 1, 1, 1, 1, 1], PO24: [1, 2, 0, 32, 0, 0, 0, 0],
  PO25: [2, 2, 2, 2, 2, 2, 2, 6], PO26: [0, 0, 0, 0, 0, 0, 0, 0], PO27: [0, 0, 0, 0, 0, 0, 0, 1],
  PO28: [2, 4, 2, 2, 2, 2, 2, 3], PO29: [0, 0, 0, 2, 0, 0, 0, 2],
};
const PIEZO = Object.keys(T1);
const PER = 121, NTOT = 2783;
// The totals and percentages stated in the Discussion.
const STATED = { 'Dixon Q, N9': [13, 0.47], 'Dixon Q, N13': [16, 1.15], Grubbs: [28, 1.01], Hampel: [106, 3.81],
  Rosner: [32, 1.44], 'Iglewicz-Hoaglin': [32, 1.44], 'Tietjen-Moore': [28, 1.01], Quartile: [null, null] };

// ---------------------------------------------------------------- 1. does the table add up to the text?
const sums = TESTS.map((_, j) => PIEZO.reduce((s, k) => s + T1[k][j], 0));
const bookkeeping = PER * PIEZO.length === NTOT;
const rows = TESTS.map((t, j) => ({
  test: t, sum: sums[j], pct: (100 * sums[j]) / NTOT,
  statedN: STATED[t][0], statedPct: STATED[t][1],
  impliedN: STATED[t][1] === null ? null : (STATED[t][1] * NTOT) / 100,
}));
// Grubbs in one pass can flag at most one point per series; Dixon's paired variant at most two.
const overCeiling = { Grubbs: PIEZO.filter((k) => T1[k][2] > 1), 'Dixon Q, N13': PIEZO.filter((k) => T1[k][1] > 2) };
// Which piezometers carry the Hampel total?
const hampel = PIEZO.map((k) => [k, T1[k][3]]).sort((a, b) => b[1] - a[1]);
const top2 = hampel[0][1] + hampel[1][1];

// ---------------------------------------------------------------- 2. what each procedure flags on clean data
// Our own simulation: Gaussian series of the paper's own length, no outliers at all.
// mulberry32: exact 32-bit arithmetic through Math.imul, so the stream is reproducible and unbiased.
let seed = 45000450;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const HAMPEL_CUT = 4.5 * 0.6745;                        // Hampel's 4.5 MAD rule as the tool's modified-z cut
const REP = 4000;
const clean = { grubbs: 0, esd: 0, hampel: 0, iqr15: 0, iqr30: 0, anyG: 0, anyH: 0, anyQ: 0 };
for (let r = 0; r < REP; r++) {
  const x = Array.from({ length: PER }, gauss);
  const g = grubbs(x, 0.05, 'both', false).flagged.length;
  const e = generalizedEsd(x, 10, 0.05).flagged.length;
  const hm = modifiedZ(x, HAMPEL_CUT).flagged.length;
  const q = iqrFences(x, 1.5).flagged.length;
  clean.grubbs += g; clean.esd += e; clean.hampel += hm; clean.iqr15 += q; clean.iqr30 += iqrFences(x, 3).flagged.length;
  if (g) clean.anyG++; if (hm) clean.anyH++; if (q) clean.anyQ++;
}
const cleanPct = (v) => (100 * v) / REP / PER;

// ---------------------------------------------------------------- 3. a level shift, not an outlier
// A series of 121 readings where the last fraction f sits d units higher. This is what PO24 looks like.
const stepRun = (f, d, R = 400) => {
  let hm = 0, g = 0, e = 0, q = 0;
  for (let r = 0; r < R; r++) {
    const cut = Math.round(PER * (1 - f));
    const x = Array.from({ length: PER }, (_, i) => gauss() + (i >= cut ? d : 0));
    hm += modifiedZ(x, HAMPEL_CUT).flagged.length;
    g += grubbs(x, 0.05, 'both', false).flagged.length;
    e += generalizedEsd(x, 10, 0.05).flagged.length;
    q += iqrFences(x, 1.5).flagged.length;
  }
  return { f, d, hampel: hm / R, grubbs: g / R, esd: e / R, iqr: q / R };
};
const FRACS = [0.05, 0.1, 0.15, 0.2, 0.22, 0.24, 0.26, 0.28, 0.3];
const steps = FRACS.map((f) => stepRun(f, 10));
// One worked series matching PO24's pattern.
seed = 24;
const po24 = Array.from({ length: PER }, (_, i) => +((i >= 89 ? 6 : 0) + 0.5 * gauss()).toFixed(3));
const w = { h: modifiedZ(po24, HAMPEL_CUT), g: grubbs(po24, 0.05, 'both', false), e: generalizedEsd(po24, 10, 0.05), q: iqrFences(po24, 1.5) };

// ---------------------------------------------------------------- 4. how big an outlier Grubbs needs at n = 121
const power = [3, 3.5, 4, 4.5, 5, 5.5].map((d) => {
  let hit = 0; const R = 800;
  for (let r = 0; r < R; r++) { const x = Array.from({ length: PER - 1 }, gauss); x.push(d); if (grubbs(x, 0.05, 'both', false).flagged.length) hit++; }
  return { d, pct: (100 * hit) / R };
});

// ---------------------------------------------------------------- figures
const fig1 = chart({
  title: 'Table 1 added up, against the totals in the text',
  xLabel: 'procedure, in the paper’s column order', yLabel: 'observations flagged',
  width: 560, height: 310,
  xDomain: [0.5, 8.5], yDomain: [0, 115],
  xTicks: [1, 2, 3, 4, 5, 6, 7, 8], xFmt: (v) => ['DxN9', 'DxN13', 'Grubbs', 'Hampel', 'Rosner', 'Igl-H', 'Tie-M', 'Quart'][v - 1] ?? '',
  series: [
    { name: 'our sum of Table 1', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.sum), kind: 'dots', size: 4.5 },
    { name: 'count stated in the text', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.statedN ?? NaN), kind: 'dots', size: 3 },
    { name: 'count its own percentage implies', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.impliedN ?? NaN), kind: 'dots', size: 2, colour: 'var(--ink)' },
  ],
  desc: 'For each of the eight procedures, the sum of the per-piezometer counts in Table 1, the total stated in the Discussion, and the count that the stated percentage implies. They agree except for Rosner and Iglewicz-Hoaglin.',
});
const fig2 = chart({
  title: 'What each rule flags when there is nothing to find',
  xLabel: 'rate as a percentage of all readings', yLabel: 'procedure',
  width: 560, height: 300,
  xDomain: [0, 4.2], yDomain: [0.4, 4.6],
  yTicks: [1, 2, 3, 4], yFmt: (v) => ['Grubbs', 'gen. ESD', 'Hampel', 'quartile'][v - 1] ?? '',
  series: [
    { name: 'clean Gaussian series (our simulation)', x: [cleanPct(clean.grubbs), cleanPct(clean.esd), cleanPct(clean.hampel), cleanPct(clean.iqr15)], y: [1, 2, 3, 4], kind: 'dots', size: 4.5 },
    { name: 'the paper’s own rate', x: [rows[2].pct, rows[4].pct, rows[3].pct, rows[7].pct], y: [1, 2, 3, 4], kind: 'dots', size: 4.5 },
  ],
  desc: 'The fraction of readings each procedure flags on 4,000 simulated clean Gaussian series of 121 readings, against the fraction it flagged in the paper. Every procedure flags far more in the paper than on clean data.',
});
const fig3 = chart({
  title: 'A level shift is not an outlier, but the Hampel rule calls it one',
  xLabel: 'share of the record sitting at the higher level', yLabel: 'readings flagged out of 121',
  width: 560, height: 310,
  xDomain: [0.04, 0.305], yDomain: [0, 40],
  xFmt: (v) => `${Math.round(v * 100)} %`,
  series: [
    { name: 'Hampel, 4.5 MAD', x: FRACS, y: steps.map((s) => s.hampel) },
    { name: 'quartile fences, 1.5 IQR', x: FRACS, y: steps.map((s) => s.iqr) },
    { name: 'generalised ESD', x: FRACS, y: steps.map((s) => s.esd) },
    { name: 'Grubbs, one pass', x: FRACS, y: steps.map((s) => s.grubbs) },
  ],
  desc: 'Simulated records of 121 readings in which a share of the record sits ten noise units higher. The Hampel rule flags every shifted reading once the shift covers a quarter of the record, while Grubbs and the generalised ESD flag none.',
});

// ---------------------------------------------------------------- write
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sums', figure(fig1, 'Six of the eight columns add up to the totals in the text. For Rosner and for Iglewicz-Hoaglin the table sums to 40 while the text says 32 — and 1.44 % of 2,783 readings is 40.08, so the percentage printed beside the 32 is the one that belongs to 40.'));
md = inject(md, 'clean', figure(fig2, 'Each procedure applied to 4,000 simulated clean Gaussian series of the paper’s own length. Grubbs flags ' + cleanPct(clean.grubbs).toFixed(3) + ' % of readings when there is nothing there, against ' + rows[2].pct.toFixed(2) + ' % in the paper; the Hampel rule flags ' + cleanPct(clean.hampel).toFixed(3) + ' % against ' + rows[3].pct.toFixed(2) + ' %.'));
md = inject(md, 'step', figure(fig3, 'Our own simulation of a record with a level shift rather than outliers. Beyond about a fifth of the record the Hampel rule flags the whole shifted block, which is what the paper’s PO24 column looks like: 32 flags from Hampel and none from five of the other seven procedures.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- console report
console.log('bookkeeping: 23 piezometers x 121 readings =', PER * PIEZO.length, '= stated total?', bookkeeping);
console.log('\ntest                 table sum   % of 2783   text says   its % implies');
rows.forEach((r) => console.log(`${r.test.padEnd(20)} ${String(r.sum).padStart(8)} ${r.pct.toFixed(3).padStart(10)} %  ${String(r.statedN ?? '-').padStart(8)} ${r.impliedN === null ? '       -' : r.impliedN.toFixed(2).padStart(8)}`));
console.log('\nGrubbs one-pass ceiling for 23 series:', PIEZO.length, '- table gives', sums[2]);
console.log('  piezometers above the Grubbs one-pass ceiling:', overCeiling.Grubbs.map((k) => `${k}=${T1[k][2]}`).join(' '));
console.log('  piezometers above the Dixon paired ceiling of 2:', overCeiling['Dixon Q, N13'].map((k) => `${k}=${T1[k][1]}`).join(' '));
console.log('\nHampel column, largest first:', hampel.slice(0, 5).map(([k, v]) => `${k}=${v}`).join(' '), ' top two are', top2, 'of', sums[3], `(${((100 * top2) / sums[3]).toFixed(1)} %)`);
console.log('  PO24 row:', TESTS.map((t, j) => `${t}=${T1.PO24[j]}`).join(' '));
console.log('\nclean Gaussian series, n = 121, 4000 replicates (our simulation):');
console.log('  Grubbs one pass      ', (clean.grubbs / REP).toFixed(4), 'per series =', cleanPct(clean.grubbs).toFixed(4), '% of readings; at least one flag in', ((100 * clean.anyG) / REP).toFixed(1), '% of series');
console.log('  generalised ESD      ', (clean.esd / REP).toFixed(4), 'per series =', cleanPct(clean.esd).toFixed(4), '%');
console.log('  Hampel 4.5 MAD       ', (clean.hampel / REP).toFixed(4), 'per series =', cleanPct(clean.hampel).toFixed(4), '%; at least one flag in', ((100 * clean.anyH) / REP).toFixed(1), '% of series');
console.log('  quartile 1.5 IQR     ', (clean.iqr15 / REP).toFixed(4), 'per series =', cleanPct(clean.iqr15).toFixed(4), '%; at least one flag in', ((100 * clean.anyQ) / REP).toFixed(1), '% of series');
console.log('  quartile 3.0 IQR     ', (clean.iqr30 / REP).toFixed(4), 'per series =', cleanPct(clean.iqr30).toFixed(4), '%');
console.log('\nlevel-shift simulation, shift of 10 noise units:');
steps.forEach((s) => console.log(`  ${(100 * s.f).toFixed(0).padStart(3)} % of the record: Hampel ${s.hampel.toFixed(2)}  quartile ${s.iqr.toFixed(2)}  ESD ${s.esd.toFixed(2)}  Grubbs ${s.grubbs.toFixed(2)}`));
console.log('\none worked PO24-like series (89 readings near 0, 32 readings 6 units higher, noise 0.5):');
console.log('  median', w.h.median.toFixed(4), 'MAD', w.h.mad.toFixed(4));
console.log('  Hampel 4.5 MAD flags', w.h.flagged.length, '| Grubbs flags', w.g.flagged.length, 'with G =', w.g.steps[0].stat.toFixed(4), 'against critical', w.g.steps[0].crit.toFixed(4));
console.log('  generalised ESD flags', w.e.flagged.length, '| quartile fences flag', w.q.flagged.length, 'with fences', w.q.lo.toFixed(3), 'to', w.q.hi.toFixed(3));
console.log('\nGrubbs critical values at n = 121:', 'two-sided 5 %', grubbsCritical(121, 0.05, 2).toFixed(6), '| one-sided 5 %', grubbsCritical(121, 0.05, 1).toFixed(6), '| two-sided 1 %', grubbsCritical(121, 0.01, 2).toFixed(6));
console.log('how big an outlier Grubbs needs at n = 121 (our simulation):');
power.forEach((p) => console.log(`  a reading ${p.d.toFixed(1)} SD out is caught in ${p.pct.toFixed(1)} % of series`));
console.log('chart bytes:', fig1.length, fig2.length, fig3.length);
