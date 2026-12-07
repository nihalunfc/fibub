// Figures for src/blog/discoveries/removing-250-ml-wine-glass-421-ml-less-wine-a-day-is-5-uk-units-and-4-ten-gram-drinks.md,
// made with the Alcohol units calculator's own maths. That maths lives inside src/tools/alcohol-units-calculator/Tool.astro
// (lines 76-77, the calc() function), so it is copied here line for line in `tool()` below.
// Run: node scripts/blog-figures/removing-250-ml-wine-glass-421-ml-less-wine-a-day-is-5-uk-units-and-4-ten-gram-drinks.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/removing-250-ml-wine-glass-421-ml-less-wine-a-day-is-5-uk-units-and-4-ten-gram-drinks.md', import.meta.url);

// Copied from src/tools/alcohol-units-calculator/Tool.astro (calc):
//   const pure = rows.reduce((s, r) => s + r.ml * (r.abv / 100) * r.q, 0); // mL pure ethanol
//   const g = pure * 0.789, units = pure / 10, us = g / 14, ca = pure / 17.05;
export const tool = (rows) => {
  const pure = rows.reduce((s, r) => s + r.ml * (r.abv / 100) * r.q, 0);
  const g = pure * 0.789, units = pure / 10, us = g / 14, ca = pure / 17.05;
  return { pure, g, units, us, ca, kcal: g * 7 };
};
// The tool's display rounding: n(v, 1) = up to one decimal place.
const n1 = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 1 });

// Paper: Mantzari et al. (2024), PLOS Medicine 21(1): e1004313, doi:10.1371/journal.pmed.1004313 (CC BY 4.0).
const CUT = 420.8;                 // adjusted daily reduction in wine sold per premises, ml (95% CI 160.2 to 681.4)
const CI = [160.2, 681.4], PCT = [7.6, 2.9, 12.3];
const A = 5198.7, B = 4814.1;      // unadjusted mean wine sold per day, ml: nonintervention and intervention periods
const ABV = [12, 13, 14];          // the paper: wines sold ranged from 12 % to 14 % ABV

// Step 1: the paper's sentence "approximately 4 standard drinks or 5 units".
const rows = [];
for (const abv of ABV) {
  const t = tool([{ ml: CUT, abv, q: 1 }]);
  rows.push({ abv, ...t, ten: t.g / 10 });
  console.log(`${abv} %: pure ${t.pure.toFixed(2)} ml = ${t.g.toFixed(2)} g; UK units ${t.units.toFixed(3)}; 10 g drinks ${(t.g / 10).toFixed(3)}; US ${t.us.toFixed(3)}; Canada ${t.ca.toFixed(3)}; kcal ${t.kcal.toFixed(0)}`);
}
console.log('ABV that makes 420.8 ml exactly 5 units:', (5 * 1000 / CUT).toFixed(2), '%; grams per drink for 4 drinks at 12/13/14 %:', ABV.map((a) => (tool([{ ml: CUT, abv: a, q: 1 }]).g / 4).toFixed(2)).join(', '));
for (const abv of [12, 14]) console.log(`CI at ${abv} %: ${tool([{ ml: CI[0], abv, q: 1 }]).units.toFixed(2)} to ${tool([{ ml: CI[1], abv, q: 1 }]).units.toFixed(2)} units`);
// Step 2: the percentage. What baseline do -420.8 ml and -7.6 % imply, and do the CI ends agree?
console.log('raw B/A - 1:', ((B / A - 1) * 100).toFixed(2), '%; raw difference', (B - A).toFixed(1), 'ml; 420.8/5198.7 =', (CUT / A * 100).toFixed(2), '%');
console.log('implied reference volume: centre', (CUT / 0.076).toFixed(0), 'lower', (CI[0] / 0.029).toFixed(0), 'upper', (CI[1] / 0.123).toFixed(0), 'ml');
// Step 3: the glasses themselves.
for (const ml of [125, 175, 250]) console.log(`${ml} ml glass:`, ABV.map((a) => `${a}% ${tool([{ ml, abv: a, q: 1 }]).units.toFixed(3)} units`).join(', '));
console.log('420.8 ml = ', (CUT / 250).toFixed(2), 'large glasses, or', (CUT / 75).toFixed(2), 'swaps of 250 for 175 ml');
for (const [ml, abv] of [[A, 12], [A, 14], [B, 12], [B, 14]]) console.log(`daily ${ml} ml at ${abv} %: ${tool([{ ml, abv, q: 1 }]).units.toFixed(1)} units`);
// What the tool shows for "Check it yourself" (one decimal place).
for (const r of [rows[0], rows[2]]) console.log(`tool display at ${r.abv} %: ${n1(r.units)} UK units; ${n1(r.us)} US; ${n1(r.ca)} Canadian; pure ${n1(r.pure)} mL (${n1(r.g)} g); ${n1(r.kcal).replace(/\..*/, '')} kcal (rounded 0 dp: ${Math.round(r.kcal)})`);
const g250 = tool([{ ml: 250, abv: 13, q: 1 }]), g175 = tool([{ ml: 175, abv: 13, q: 1 }]);
console.log('tool 250 ml 13 %:', n1(g250.units), 'units;', '175 ml 13 %:', n1(g175.units));

// Figure 1: the paper's 420.8 ml as drink counts under four definitions, across the 12 to 14 % ABV range it reports.
const xs = Array.from({ length: 41 }, (_, i) => 12 + i * 0.05);
const at = (f) => xs.map((a) => +f(tool([{ ml: CUT, abv: a, q: 1 }])).toFixed(3));
const fig1 = chart({
  title: '420.8 ml less wine a day, counted four ways',
  xLabel: 'Strength of the wine, ABV (%)', yLabel: 'Drinks saved a day per venue',
  series: [
    { name: 'UK units (8 g)', kind: 'line', x: xs, y: at((t) => t.units) },
    { name: '10 g drinks', kind: 'line', x: xs, y: at((t) => t.g / 10), dash: '6 4' },
    { name: 'Canada (13.45 g)', kind: 'line', x: xs, y: at((t) => t.ca), colour: 'var(--muted)', dash: '2 3' },
    { name: 'US (14 g)', kind: 'line', x: xs, y: at((t) => t.us), colour: 'var(--ink)' },
  ],
  xDomain: [12, 14], yDomain: [2, 6.5], xTicks: [12, 12.5, 13, 13.5, 14], yTicks: [2, 3, 4, 5, 6],
  hlines: [{ y: 5, text: 'paper: 5 units' }, { y: 4, text: 'paper: 4 standard drinks' }],
  desc: 'At 12 % ABV the 420.8 ml cut is 5.05 UK units and 3.98 drinks of 10 g, matching the paper\'s 5 units and 4 standard drinks; it is only 2.85 US drinks of 14 g and 2.96 Canadian drinks. At 14 % it is 5.89 units.',
});
// Figure 2: UK units in one glass of each size the venues offered, across the wine strengths.
const ws = Array.from({ length: 41 }, (_, i) => 11 + i * 0.1);
const fig2 = chart({
  title: 'UK units in one glass of wine',
  xLabel: 'Strength of the wine, ABV (%)', yLabel: 'UK units in the glass',
  series: [250, 175, 125].map((ml, i) => ({ name: `${ml} ml`, kind: 'line', x: ws, y: ws.map((a) => +tool([{ ml, abv: a, q: 1 }]).units.toFixed(3)), dash: i === 1 ? '6 4' : undefined })),
  xDomain: [11, 15], yDomain: [1, 4], xTicks: [11, 12, 13, 14, 15], yTicks: [1, 1.5, 2, 2.5, 3, 3.5, 4],
  bands: [{ x0: 12, x1: 14, text: 'wines in the trial' }],
  desc: 'A 250 ml glass holds 3.0 to 3.5 UK units at 12 to 14 % ABV, a 175 ml glass 2.1 to 2.45 and a 125 ml glass 1.5 to 1.75.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ways', figure(fig1, 'Figure 1. The trial\'s average cut in wine sold, 420.8 ml per venue per day, turned into drinks by the Alcohol units calculator\'s own formula under four definitions of a drink. The paper\'s "4 standard drinks or 5 units" fits the 12 % end of its ABV range and a 10 g drink.'));
md = inject(md, 'glass', figure(fig2, 'Figure 2. UK units in one glass of each size the venues sold, from the calculator\'s formula (volume × ABV ÷ 1000). The shaded band is the 12 to 14 % ABV the paper reports for the wines sold.'));
fs.writeFileSync(ART, md);
