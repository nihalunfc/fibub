// Figures for src/blog/discoveries/saudi-traditional-dishes-energy-atwater-factor-check-nutrient-planner.md.
// Maths: src/lib/sci/nutrients.ts (the Nutrient planner: macroEnergy with Atwater factors 4, 9, 4 kcal/g and optional fibre at 2).
// Inputs: Basaqr, Bakr, Ibrahim, Bujan, Alqasimi and Aljaadi (2025), Front. Nutr. 12:1658078, doi:10.3389/fnut.2025.1658078
// (CC BY 4.0), Tables 3: the mean per-100 g energy (kcal), protein, fat, carbohydrate and fibre (g) of 25 dishes, read from
// the article page. Columns below: name, energy, protein, fat, carbohydrate, fibre.
// Run: node scripts/blog-figures/saudi-traditional-dishes-energy-atwater-factor-check-nutrient-planner.mjs
import fs from 'node:fs';
import { macroEnergy } from '../../src/lib/sci/nutrients.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/saudi-traditional-dishes-energy-atwater-factor-check-nutrient-planner.md', import.meta.url);
const DISHES = [
  ['Areekah', 306.86, 5.63, 10.28, 50.16, 5.67],
  ['Southern Aseedah', 251.58, 4.24, 6.09, 48.22, 5.83],
  ['Saqu', 249.6, 9.91, 7.03, 37.1, 1.27],
  ['Jamriyah', 242.5, 5.24, 9.65, 35.67, 4.14],
  ['Mansaf', 239.86, 12.27, 13.25, 16.25, 0.56],
  ['Marasee', 230.91, 7.26, 4.49, 41.09, 3.95],
  ['Hininy', 196.22, 3.43, 5.06, 37.52, 2.8],
  ['Masoob', 180.47, 3.79, 4.05, 35.15, 4.7],
  ['Sayaddiyah', 172.52, 9.38, 2.76, 26.61, 1.33],
  ['Mantu', 160.7, 6.29, 5.35, 21.36, 1.3],
  ['Mutabbaq', 156.59, 7.01, 6.94, 15.95, 1.95],
  ['Meat Kabsah', 137.41, 7.28, 4.97, 15.56, 0.72],
  ['Hasawi Rice', 134.96, 7.08, 4.45, 16.97, 1.76],
  ['Kbebah Hail', 127.08, 5.01, 4.07, 18.01, 1.65],
  ['Shish Barak', 126.28, 4.63, 5.43, 13.83, 0.53],
  ['Madoos', 126.17, 3.99, 4.14, 18.34, 1.57],
  ['Haneeth', 125.47, 12.96, 1.96, 12.45, 0.37],
  ['Jareesh', 119.65, 5.06, 3.92, 15.72, 0.75],
  ['Temmn', 117.71, 5.71, 4.03, 14.67, 0.71],
  ['Raqsh', 115.59, 7.17, 7.19, 5.9, 1.06],
  ['Saleeq', 111.81, 6.51, 4.32, 11.08, 0.26],
  ['Chicken Kabsah', 108.43, 5.06, 3.26, 14.64, 0.68],
  ['Mandi', 104.27, 5.42, 3.9, 11.15, 0.33],
  ['Tharid', 99.47, 5.83, 4.53, 9.24, 0.82],
  ['Margoug', 89.21, 4.08, 3.6, 10.98, 1.82],
];
const T = (p, f, c, fb) => ({ energy: 0, protein: p, fat: f, carbs: c, fibre: fb, sugars: 0, sodium: 0 });
// Three readings of the same label: A = 4/9/4 on the carbohydrate as printed; B = the same plus fibre at 2 kcal/g on top
// (right only if the carbohydrate figure leaves fibre out); C = fibre taken out of the carbohydrate and counted at 2.
const A = ([, , p, f, c, fb]) => macroEnergy(T(p, f, c, fb), false).total;
const B = ([, , p, f, c, fb]) => macroEnergy(T(p, f, c, fb), true).total;
const Cc = ([, , p, f, c, fb]) => macroEnergy(T(p, f, c - fb, fb), true).total;
const pct = (fn) => DISHES.map((d) => (100 * (fn(d) - d[1])) / d[1]);
const stats = (fn) => { const d = DISHES.map((x) => fn(x) - x[1]), p = pct(fn); const n = d.length; return { meanKcal: +(d.reduce((a, b) => a + b) / n).toFixed(2), rmsKcal: +Math.sqrt(d.reduce((a, b) => a + b * b, 0) / n).toFixed(2), maxAbsKcal: +Math.max(...d.map(Math.abs)).toFixed(2), meanPct: +(p.reduce((a, b) => a + b) / n).toFixed(2), within5: p.filter((v) => Math.abs(v) <= 5).length }; };

const fig1 = chart({
  title: 'Energy printed against energy from protein, fat and carbohydrate',
  xLabel: 'Energy in the paper (kcal per 100 g)', yLabel: 'Energy from 4 / 9 / 4 (kcal per 100 g)',
  series: [
    { name: 'Same value', kind: 'line', x: [80, 320], y: [80, 320], colour: 'var(--muted)' },
    { name: '25 dishes', kind: 'dots', x: DISHES.map((d) => d[1]), y: DISHES.map((d) => +A(d).toFixed(1)), size: 3.5, colour: 'var(--ink)' },
  ],
  xDomain: [80, 320], yDomain: [80, 320],
  desc: 'For 25 Saudi dishes, the energy computed with Atwater factors 4, 9 and 4 kcal per gram against the energy the paper prints. Points hug the line of equality; the three most over-predicted dishes are carbohydrate-rich ones.',
  height: 290,
});
const fig2 = chart({
  title: 'Difference from the printed energy, by dish',
  xLabel: 'Energy in the paper (kcal per 100 g)', yLabel: 'Computed minus printed (%)',
  series: [
    { name: 'Carbohydrate as printed', kind: 'dots', x: DISHES.map((d) => d[1]), y: pct(A).map((v) => +v.toFixed(2)), size: 3.5, colour: 'var(--ink)' },
    { name: 'Fibre taken out, counted at 2', kind: 'dots', x: DISHES.map((d) => d[1]), y: pct(Cc).map((v) => +v.toFixed(2)), size: 3.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [80, 320], yDomain: [-10, 10],
  hlines: [{ y: 5, text: '+5 %' }, { y: -5, text: '-5 %' }],
  desc: 'The percentage difference between computed and printed energy for each dish under two readings of the carbohydrate figure. Taking the fibre out of the carbohydrate and counting it at 2 kcal per gram shrinks the spread; leaving it in overstates the carbohydrate-rich dishes.',
  height: 275,
});

// Least squares for the carbohydrate factor with protein and fat fixed at 4 and 9.
const resid = DISHES.map((d) => d[1] - 4 * d[2] - 9 * d[3]);
const k1 = resid.reduce((a, r, i) => a + r * DISHES[i][4], 0) / DISHES.reduce((a, d) => a + d[4] ** 2, 0);
const x1 = DISHES.map((d) => d[4] - d[5]), x2 = DISHES.map((d) => d[5]);
const s = (u, v) => u.reduce((a, w, i) => a + w * v[i], 0);
const det = s(x1, x1) * s(x2, x2) - s(x1, x2) ** 2;
const ka = (s(resid, x1) * s(x2, x2) - s(resid, x2) * s(x1, x2)) / det, kb = (s(resid, x2) * s(x1, x1) - s(resid, x1) * s(x1, x2)) / det;
const rms2 = Math.sqrt(resid.reduce((a, r, i) => a + (r - ka * x1[i] - kb * x2[i]) ** 2, 0) / DISHES.length);
const over = DISHES.map((d, i) => [d[0], +pct(A)[i].toFixed(1), +(A(d)).toFixed(1)]).sort((a, b) => b[1] - a[1]);
console.log(JSON.stringify({ A: stats(A), B: stats(B), C: stats(Cc), k1: +k1.toFixed(3), ka: +ka.toFixed(3), kb: +kb.toFixed(3), rms2: +rms2.toFixed(2), top: over.slice(0, 4), bottom: over.slice(-2), areekah: A(DISHES[0]).toFixed(1), areekahC: Cc(DISHES[0]).toFixed(1), kj: +(306.86 * 4.184).toFixed(0) }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'energy', figure(fig1, 'Figure 1. The paper\'s energy for each of 25 dishes against the energy rebuilt from its protein, fat and carbohydrate with the Atwater factors the Nutrient planner uses. Points on the grey line would be exact.'));
  md = inject(md, 'diff', figure(fig2, 'Figure 2. How far the rebuilt energy is from the printed one, in per cent, under two readings of the carbohydrate figure. Counting fibre separately (blue) pulls the spread in.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
