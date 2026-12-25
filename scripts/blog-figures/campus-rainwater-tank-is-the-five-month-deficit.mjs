// Figures for src/blog/discoveries/campus-rainwater-tank-is-the-five-month-deficit.md.
// Maths: src/lib/gaps/rainwater-harvesting.ts (monthYield, tankNeeded, simulate), which powers the
// Rainwater harvesting calculator. Run: node scripts/blog-figures/campus-rainwater-tank-is-the-five-month-deficit.mjs
import fs from 'node:fs';
import { monthYield, tankNeeded, simulate, MONTHS, DAYS } from '../../src/lib/gaps/rainwater-harvesting.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/campus-rainwater-tank-is-the-five-month-deficit.md', import.meta.url);

// From the paper: Badriyyah et al. (2024), BIO Web of Conferences 148: 02031, doi:10.1051/bioconf/202414802031 (CC BY 4.0).
const AREA = 627.969, C = 0.95;                                   // Tables 4 and 6: roof area m2, runoff coefficient
const RAIN = [186, 205, 352, 218, 150, 61, 0, 26, 0, 37, 422, 262]; // Table 4, monthly rain (mm)
const PAPER_Y = [110.96, 122.30, 209.99, 130.05, 89.49, 36.39, 0, 15.51, 0, 22.07, 251.75, 156.30]; // Table 4 (m3)
const DEM23 = [73.77, 67.07, 77.13, 67.07, 77.13, 73.77, 70.42, 77.13, 70.42, 73.77, 73.77, 70.42]; // Table 6 (m3)
const DEM_FULL = [320.76, 291.6, 335.34, 291.6, 335.34, 320.76, 306.18, 335.34, 306.18, 320.76, 320.76, 306.18]; // Table 5
const RECORD = [205.167, 173.917, 159.917, 253.417, 190.500, 186.333, 222.583, 247.417, 235.250, 323.750, 186.750]; // Table 2, 2013-2023
const YEARS = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];

const m3 = (l) => l / 1000;
const yields = RAIN.map((r) => m3(monthYield(AREA, r, C, 0, 0).net));
const annual = yields.reduce((a, b) => a + b, 0);
const tank23 = tankNeeded(yields, DEM23), tankFull = tankNeeded(yields, DEM_FULL);
const dem23Yr = DEM23.reduce((a, b) => a + b, 0), demFullYr = DEM_FULL.reduce((a, b) => a + b, 0);
const sum = (a) => a.reduce((x, y) => x + y, 0);

// Figure 1: catch against demand, month by month.
const months = MONTHS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Roof catch against water use, month by month', xLabel: 'Month', yLabel: 'Cubic metres',
  series: [
    { name: 'Rain caught (tool)', kind: 'line', x: months, y: yields.map((v) => +v.toFixed(2)) },
    { name: 'Use served (23 % of demand)', kind: 'line', x: months, y: DEM23, dash: '5 4' },
  ],
  xDomain: [1, 12], yDomain: [0, 270], xTicks: months, xFmt: (v) => MONTHS[Math.round(v) - 1]?.[0] ?? '',
  bands: [{ x0: 6, x1: 10, text: 'five dry months' }],
  desc: 'Monthly rainwater catch from the 628 square metre roof against the monthly water use the system is meant to serve. From June to October the catch is below the use.',
  height: 290,
});

// Figure 2: how much tank it takes.
const sizes = Array.from({ length: 121 }, (_, i) => i * 5); // 0 to 600 m3
const fig2 = chart({
  title: 'Share of the served demand met, against tank size', xLabel: 'Tank size (m³)', yLabel: 'Share of that demand met (%)',
  series: [{ name: '', noLegend: true, kind: 'line', x: sizes, y: sizes.map((t) => +simulate(yields, DEM23, t).coverage.toFixed(2)) }],
  xDomain: [0, 600], yDomain: [60, 103],
  vlines: [{ x: +tank23.toFixed(2), text: `${tank23.toFixed(2)} m³`, left: true }, { x: 300, text: 'built: 300 m³', dy: 16 }],
  hlines: [{ y: 100, text: 'all of it' }],
  desc: 'The share of the served water use that the roof can cover rises from 67 per cent with no tank to 100 per cent at 291.54 cubic metres, and no further.',
  height: 280,
});

// Figure 3: the rainfall record behind the design.
const fig3 = chart({
  title: 'The rainfall record, as yearly totals', xLabel: 'Year', yLabel: 'Rainfall (mm a year)',
  series: [
    { name: 'Table 2 value × 12', kind: 'line', x: YEARS, y: RECORD.map((v) => +(v * 12).toFixed(1)) },
    { name: '', noLegend: true, kind: 'dots', x: YEARS, y: RECORD.map((v) => +(v * 12).toFixed(1)), size: 4 },
  ],
  xDomain: [2013, 2023], yDomain: [1800, 4000], xTicks: [2013, 2015, 2017, 2019, 2021, 2023], xFmt: (v) => String(Math.round(v)),
  hlines: [{ y: +(sum(RAIN)).toFixed(0), text: `${sum(RAIN)} mm used in the design` }, { y: +(sum(RECORD) / RECORD.length * 12).toFixed(0), text: 'eleven-year mean' }],
  desc: 'Each year of the station record read as a yearly total, against the 1919 millimetres the design uses. The design figure equals the lowest year in the record, and the eleven-year mean is 36 per cent higher.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'monthly', figure(fig1, 'Figure 1. The monthly catch recomputed by the Rainwater harvesting calculator from the paper’s roof area, runoff coefficient and monthly rainfall, against the monthly use the system is sized to serve. The shaded band is the stretch the tank has to bridge.'));
md = inject(md, 'tank', figure(fig2, 'Figure 2. The tool’s month-by-month tank simulation, run for every tank size from empty to 600 m³. The first size that covers the whole served demand is 291.54 m³; the paper calculated 291.55 and built 300.'));
md = inject(md, 'record', figure(fig3, 'Figure 3. The paper’s eleven-year rainfall record, each value multiplied by twelve, against the 1919 mm the design uses. Reading the record this way makes the design year the driest of the eleven.'));
fs.writeFileSync(ART, md);

console.log('tool monthly m3 :', yields.map((v) => v.toFixed(2)).join(' '));
console.log('paper monthly m3:', PAPER_Y.join(' '));
console.log('biggest month gap:', Math.max(...yields.map((v, i) => Math.abs(v - PAPER_Y[i]))).toFixed(4), 'm3');
console.log('annual tool', annual.toFixed(2), 'paper 1144.82');
console.log('rain total', sum(RAIN), 'mm; /12 =', (sum(RAIN) / 12).toFixed(4), '; record min', Math.min(...RECORD), '; 11-yr mean', (sum(RECORD) / 11).toFixed(3), '-> annual', (sum(RECORD) / 11 * 12).toFixed(1));
console.log('ratio mean/design', (sum(RECORD) / 11 * 12 / sum(RAIN)).toFixed(4));
console.log('tankNeeded 23 % demand', tank23.toFixed(2), '(paper 291.55);  full demand', tankFull.toFixed(2), '(paper 2645.98)');
console.log('annual full demand', demFullYr.toFixed(2), '- supply', annual.toFixed(2), '=', (demFullYr - annual).toFixed(2));
console.log('annual served demand', dem23Yr.toFixed(2), '; supply/served', (annual / dem23Yr * 100).toFixed(1), '%; supply/full', (annual / demFullYr * 100).toFixed(2), '%');
for (const t of [0, 100, 200, 291.54, 300, 2645.98]) { const s = simulate(yields, DEM23, t); console.log('tank', t, '-> coverage', s.coverage.toFixed(2), '% overflow', s.overflow.toFixed(1), 'm3'); }
console.log('full-demand tank 2645.98 coverage', simulate(yields, DEM_FULL, 2645.98).coverage.toFixed(2), '%');
console.log('working days implied by Table 5:', DEM_FULL.map((d) => +(d / 14.58).toFixed(3)).join(' '), 'total', sum(DEM_FULL.map((d) => d / 14.58)).toFixed(1));
const perDay = dem23Yr / sum(DAYS);
console.log('even daily use', perDay.toFixed(4), 'm3 =', Math.round(perDay * 1000), 'L/day; tankNeeded on calendar days', tankNeeded(yields, DAYS.map((d) => perDay * d)).toFixed(2));
for (const ff of [1, 2, 3]) { const yf = RAIN.map((r) => m3(monthYield(AREA, r, C, r > 0 ? 10 : 0, ff).net)); console.log('first flush', ff, 'mm x 10 events: annual', sum(yf).toFixed(1), 'tank', tankNeeded(yf, DEM23).toFixed(1), 'm3'); }
console.log('sizes:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' kB').join(' '));
