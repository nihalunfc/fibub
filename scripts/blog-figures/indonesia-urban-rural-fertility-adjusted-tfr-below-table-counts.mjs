// Figures for src/blog/discoveries/indonesia-urban-rural-fertility-adjusted-tfr-below-table-counts.md
// Inputs: Nugroho, P. S., Matahari, R. and Sunarti, S. (2022), BIO Web of Conferences 54, 00011,
// doi:10.1051/bioconf/20225400011 (CC BY 4.0): Table 1 (women aged 15-49, children ever born and births
// in the past year, by five-year age group, urban and rural) and Table 2 (adjusted birth rate, adjusted
// total fertility and general fertility rate).
// Maths: src/lib/sci/ccproj.ts (Cohort-component projection), src/lib/sci/fertility.ts (Fertility rates).
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject, COLOURS } from './svg.mjs';
import { project } from '../../src/lib/sci/ccproj.ts';
import { fertility } from '../../src/lib/sci/fertility.ts';

const file = new URL('../../src/blog/discoveries/indonesia-urban-rural-fertility-adjusted-tfr-below-table-counts.md', import.meta.url);
let md = readFileSync(file, 'utf8');

// ---------------------------------------------------------------- the paper's counts
// [women, births in the past year] for urban and rural, by five-year age group from 15-19.
const AGES = ['15-19', '20-24', '25-29', '30-34', '35-39', '40-44', '45-49'];
const T = [
  [5412484, 224800, 117832, 4853944, 430960, 226486],
  [5487223, 2104335, 632096, 4516697, 3064824, 803169],
  [5694873, 5896600, 932080, 4984259, 6862743, 855722],
  [5189673, 8955161, 723789, 4691655, 9830145, 628816],
  [4701426, 10655654, 398881, 4466188, 11782507, 378104],
  [4151035, 11068675, 122641, 4051105, 12245485, 131786],
  [3455438, 10280166, 24574, 3552804, 11691086, 33350],
];
const PRINTED_TOTALS = [34092152, 49185391, 2951893, 31116652, 55907750, 3057433];
const PRINTED = { urban: { abr: 0.0501, atf: 2.5263, gfr: 0.1739 }, rural: { abr: 0.0512, atf: 2.8633, gfr: 0.1963 } };

console.log('--- do the six column totals of Table 1 add up? ---');
PRINTED_TOTALS.forEach((p, c) => {
  const s = T.reduce((t, r) => t + r[c], 0);
  console.log(`  column ${c + 1}: adds to ${s.toLocaleString('en-GB')}, printed ${p.toLocaleString('en-GB')} -> ${s === p ? 'exact' : 'differs by ' + (s - p)}`);
});

// ---------------------------------------------------------------- the rates the counts support
const sector = (wi, bi, name) => {
  const women = T.map((r) => r[wi]), births = T.map((r) => r[bi]);
  const f = fertility({ labels: AGES, ages: AGES.map((_, i) => 15 + 5 * i), widths: AGES.map(() => 5), women, births }, { srb: 1.05, radix: 1e5, pAM: 1, years: 1 });
  const asfr = T.map((r) => r[bi] / r[wi]);
  const tfr = 5 * asfr.reduce((s, x) => s + x, 0);
  const W = women.reduce((s, x) => s + x, 0), B = births.reduce((s, x) => s + x, 0);
  const parity = T[6][bi === 2 ? 1 : 4] / T[6][wi];
  let num = 0, den = 0;
  asfr.forEach((a, i) => { num += a * (17.5 + 5 * i); den += a; });
  console.log(`\n--- ${name}: the rates Table 1's own counts give ---`);
  AGES.forEach((a, i) => console.log(`  ${a}: ${(1000 * asfr[i]).toFixed(2)} births per 1,000 women per year`));
  console.log(`  total fertility rate = 5 x sum = ${tfr.toFixed(4)} (Fertility rates tool: ${f.tfr.toFixed(4)})`);
  console.log(`  general fertility rate = ${(1000 * B / W).toFixed(3)} per 1,000 women aged 15-49 (tool: ${f.gfr.toFixed(3)})`);
  console.log(`  gross reproduction rate ${f.grr.toFixed(4)}, net (mortality-free) ${f.nrr.toFixed(4)}, mean age at childbearing ${(num / den).toFixed(3)} (tool ${f.mac.toFixed(3)})`);
  console.log(`  completed fertility of women aged 45-49 (children ever born per woman) = ${parity.toFixed(4)}`);
  return { asfr, tfr, gfr: 1000 * B / W, parity, mac: num / den, W, B };
};
const urban = sector(0, 2, 'Urban');
const rural = sector(3, 5, 'Rural');

console.log('\n--- against what Table 2 prints ---');
for (const [name, s, p] of [['urban', urban, PRINTED.urban], ['rural', rural, PRINTED.rural]]) {
  console.log(`  ${name}: printed total fertility ${p.atf} against ${s.tfr.toFixed(4)} from the counts: ${(100 * (1 - p.atf / s.tfr)).toFixed(1)} % lower, and ${(100 * (1 - p.atf / s.parity)).toFixed(1)} % below the completed fertility of the oldest cohort in the same table.`);
  console.log(`  ${name}: printed general fertility rate ${p.gfr} is ${(p.gfr / (s.gfr / 1000)).toFixed(4)} times the ${s.gfr.toFixed(2)} per 1,000 the table's counts give.`);
  console.log(`  ${name}: a birth rate of ${p.abr} with ${s.B.toLocaleString('en-GB')} births implies a denominator of ${(s.B / p.abr / 1e6).toFixed(3)} million people.`);
}

// ---------------------------------------------------------------- the projection
// Eleven five-year groups, 0-4 up to 50 and over. Mortality is set aside: survival is 1 up to age 50 and
// 0 out of the open group, so the growth rate is the one the fertility schedule alone implies.
const K = 11, ages = Array.from({ length: K }, (_, i) => 5 * i);
const surv = new Array(K).fill(1); surv[K - 1] = 0;
const schedule = (asfr7, scale) => { const a = new Array(K).fill(0); for (let i = 0; i < 7; i++) a[i + 3] = asfr7[i] * scale; return a; };
const BASES = { flat: new Array(K).fill(1e6), young: ages.map((_, i) => (i < 3 ? 4e6 : i < 8 ? 1.5e6 : 3e5)), old: ages.map((_, i) => (i < 3 ? 2e5 : i < 8 ? 1e6 : 4e6)) };
const run = (asfr, base, steps) => project({ ages, female: [...base], male: [...base], sf: surv, sm: surv, sbf: 1, sbm: 1, asfr, srb: 1.05, migF: new Array(K).fill(0), migM: new Array(K).fill(0) }, steps, 2010);

const READINGS = [
  ['Rural, from the counts', rural.asfr, null, COLOURS[0]],
  ['Rural, as printed', rural.asfr, PRINTED.rural.atf, COLOURS[0]],
  ['Urban, from the counts', urban.asfr, null, COLOURS[1]],
  ['Urban, as printed', urban.asfr, PRINTED.urban.atf, COLOURS[1]],
];
console.log('\n--- long-run growth rate each reading implies (mortality set aside) ---');
const runs = READINGS.map(([name, a7, atf, colour]) => {
  const raw = 5 * a7.reduce((s, x) => s + x, 0);
  const asfr = schedule(a7, atf ? atf / raw : 1);
  const rs = Object.entries(BASES).map(([bn, b]) => { const r = run(asfr, b, 40); return [bn, r.steps[40].growth]; });
  const r = run(asfr, BASES.flat, 20);
  // Lotka's equation for the same schedule: the continuous root, as an independent check.
  const lot = (() => { const f = (x) => asfr.reduce((s, v, i) => s + (5 * v * Math.exp(-x * (5 * i + 2.5))) / (1 + 1.05), 0) - 1; let lo = -0.3, hi = 0.3; for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; })();
  console.log(`  ${name.padEnd(24)} TFR ${r.tfr.toFixed(4)}  growth ${(100 * rs[0][1]).toFixed(5)} %/yr  (from a young base ${(100 * rs[1][1]).toFixed(5)}, from an old base ${(100 * rs[2][1]).toFixed(5)})  Lotka root ${(100 * lot).toFixed(5)}  doubling ${(Math.LN2 / rs[0][1]).toFixed(1)} yr`);
  return { name, colour, dash: atf ? '5 4' : undefined, growth: rs[0][1], tfr: r.tfr, lotka: lot, steps: r.steps };
});
const after = (g, y = 100) => Math.exp(g * y);
console.log('\n--- after 100 years of each schedule ---');
runs.forEach((r) => console.log(`  ${r.name.padEnd(24)} x${after(r.growth).toFixed(3)}`));
console.log(`  urban: the counts give a population ${(100 * (after(runs[2].growth) / after(runs[3].growth) - 1)).toFixed(1)} % larger than the printed figure after 100 years`);
console.log(`  rural: ${(100 * (after(runs[0].growth) / after(runs[1].growth) - 1)).toFixed(1)} % larger`);
console.log(`  rural over urban after 100 years: from the counts ${(after(runs[0].growth) / after(runs[2].growth)).toFixed(3)}, as printed ${(after(runs[1].growth) / after(runs[3].growth)).toFixed(3)}`);

// ---------------------------------------------------------------- Figure 1: the two schedules
{
  const x = AGES.map((_, i) => 17.5 + 5 * i);
  const svg = chart({
    title: 'Age-specific fertility, worked out from the census counts',
    xLabel: 'Age group (midpoint, years)', yLabel: 'Births per 1,000 women per year',
    xTicks: x, xFmt: (t) => AGES[Math.round((t - 17.5) / 5)] ?? '',
    series: [
      { name: 'Rural', x, y: rural.asfr.map((a) => 1000 * a), colour: COLOURS[0] },
      { name: 'Rural', x, y: rural.asfr.map((a) => 1000 * a), kind: 'dots', size: 3.5, colour: COLOURS[0], noLegend: true },
      { name: 'Urban', x, y: urban.asfr.map((a) => 1000 * a), colour: COLOURS[1] },
      { name: 'Urban', x, y: urban.asfr.map((a) => 1000 * a), kind: 'dots', size: 3.5, colour: COLOURS[1], noLegend: true },
    ],
    desc: 'Two humped curves peaking in the twenties. The rural curve is higher below age 30 and the two are almost on top of each other from 35 onwards.',
  });
  md = inject(md, 'schedule', figure(svg, `Figure 1. The age-specific fertility rates that follow from dividing the paper's own count of births in the past year by its own count of women, age group by age group. The rural schedule is younger: it peaks at 20-24 (${(1000 * rural.asfr[1]).toFixed(1)} per 1,000) where the urban one peaks at 25-29 (${(1000 * urban.asfr[2]).toFixed(1)}). Above 35 the two are within 0.2 per 1,000 of each other. Mean age at childbearing: ${rural.mac.toFixed(1)} years rural, ${urban.mac.toFixed(1)} urban.`));
}

// ---------------------------------------------------------------- Figure 2: three readings of fertility
{
  const xs = [0, 1];
  const svg = chart({
    title: 'Three fertility figures from one table',
    xLabel: 'Residence', yLabel: 'Children per woman',
    xDomain: [-0.4, 1.4], yDomain: [2.3, 3.5], xTicks: xs, xFmt: (t) => (t === 0 ? 'Urban' : 'Rural'),
    series: [
      { name: 'From the period counts', x: xs, y: [urban.tfr, rural.tfr], kind: 'dots', size: 6, colour: COLOURS[0] },
      { name: 'Completed, women 45-49', x: xs, y: [urban.parity, rural.parity], kind: 'dots', size: 6, colour: COLOURS[2] },
      { name: 'Printed in Table 2', x: xs, y: [PRINTED.urban.atf, PRINTED.rural.atf], kind: 'dots', size: 6, colour: COLOURS[3] },
    ],
    desc: 'For each of urban and rural, three dots. The period rate and the completed fertility of the oldest women sit close together, and the printed figure sits clearly below both.',
  });
  md = inject(md, 'three', figure(svg, `Figure 2. For each sector, the total fertility rate the period counts give, the completed fertility of the women aged 45-49 in the same table (children ever born per woman), and the figure Table 2 prints. The first two agree to ${(100 * Math.abs(rural.tfr / rural.parity - 1)).toFixed(1)} % in rural areas and ${(100 * Math.abs(urban.tfr / urban.parity - 1)).toFixed(1)} % in urban ones. The printed figure is below both in both sectors.`));
}

// ---------------------------------------------------------------- Figure 3: the projection
{
  const years = runs[0].steps.map((s) => s.year);
  const svg = chart({
    title: 'Where each reading of the same table leads',
    xLabel: 'Year', yLabel: 'Population, 2010 = 1',
    series: runs.map((r) => ({ name: r.name, x: years, y: r.steps.map((s) => s.total / r.steps[0].total), colour: r.colour, dash: r.dash })),
    desc: 'Four rising curves over a century. For each of urban and rural, the curve from the table counts rises clearly above the dashed curve from the printed fertility figure.',
    height: 320,
  });
  md = inject(md, 'project', figure(svg, `Figure 3. A closed cohort-component projection of a population whose fertility never changes, run with the Cohort-component projection tool. Solid lines use the schedule Table 1's counts give; dashed lines scale the same schedule to the total fertility Table 2 prints. Mortality is set aside (everyone survives to 50), so every curve is an upper bound; what matters is the gap between the pairs. After 100 years the counts give an urban population ${(100 * (after(runs[2].growth) / after(runs[3].growth) - 1)).toFixed(0)} % larger and a rural one ${(100 * (after(runs[0].growth) / after(runs[1].growth) - 1)).toFixed(0)} % larger than the printed figures do.`));
}

writeFileSync(file, md);
console.log('\nwritten:', file.pathname);
