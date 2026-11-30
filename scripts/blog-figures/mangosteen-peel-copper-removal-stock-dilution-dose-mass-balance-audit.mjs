// Figures for src/blog/discoveries/mangosteen-peel-copper-removal-stock-dilution-dose-mass-balance-audit.md, made with the maths of
// the Dilution calculator (src/lib/sci/solution.ts: C1V1 and mass-to-concentration).
// Run: node scripts/blog-figures/mangosteen-peel-copper-removal-stock-dilution-dose-mass-balance-audit.mjs   (rewrites the charts inside the article)
// Paper (Anee and Krishnan 2025, E3S Web of Conferences 603, 01017, doi:10.1051/e3sconf/202560301017, CC BY 4.0): Cu(II) stock 1000 mg/L from anhydrous
// copper nitrate in one litre; batch runs of 47.24 mL stock + 52.76 mL distilled water (100 mL); working concentrations 50 and 150 mg/L;
// adsorbent doses 50, 100, 150 mg; removal 99.95 % (contact time, acid-treated); Langmuir capacity about 25 mg/g; pseudo-first-order qe 8.36 mg/g.
// Ours: standard atomic masses (Cu 63.546, N 14.007, O 15.999 g/mol) and the mass-balance arithmetic. Nothing is assumed about the lab.
import { readFileSync, writeFileSync } from 'node:fs';
import { c1v1 } from '../../src/lib/sci/solution.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mangosteen-peel-copper-removal-stock-dilution-dose-mass-balance-audit.md', import.meta.url);
const f = (v, d = 2) => +v.toFixed(d);
const M_CU = 63.546, M_CUNO32 = 63.546 + 2 * (14.007 + 3 * 15.999), M_TRI = M_CUNO32 + 3 * 18.015;

// 1. The stated mixture: 47.24 mL of 1000 mg/L stock made up to 100 mL.
const stated = c1v1(1000, 47.24, NaN, 100);
// What volume of stock gives the stated working concentrations?
const v150 = c1v1(1000, NaN, 150, 100), v50 = c1v1(1000, NaN, 50, 100);
// Mass of Cu(NO3)2 for a 1 L, 1000 mg/L (as Cu) stock.
const mSalt = (1000 / 1000) * M_CUNO32 / M_CU, mTri = M_TRI / M_CU;
// 2. Mass balance: Cu in a 100 mL batch, and the uptake per gram if nearly all of it sticks to the dose.
const cuMg = (c, vmL) => c * (vmL / 1000);
const qIf = (c, vmL, doseMg, removed = 0.9995) => (cuMg(c, vmL) * removed) / (doseMg / 1000);
const doses = Array.from({ length: 20 }, (_, i) => 10 + i * 10);

const fig1 = chart({
  title: 'Copper concentration made from 1000 mg/L stock in 100 mL', xLabel: 'Stock added to the flask (mL)', yLabel: 'Cu(II) in the 100 mL (mg/L)',
  series: [{ name: 'C1V1 = C2V2', kind: 'line', x: [0, 60], y: [0, 600] }],
  hlines: [{ y: 150, text: '150 mg/L (stated working level)' }, { y: 50, text: '50 mg/L' }],
  vlines: [{ x: 47.24, text: '47.24 mL as printed', left: true }, { x: 15, text: '15 mL' }], xDomain: [0, 60], yDomain: [0, 520], height: 250,
  desc: 'Concentration of copper after adding stock to a 100 mL flask. 15 mL gives 150 mg/L; the printed 47.24 mL gives 472.4 mg/L.',
});
const fig2 = chart({
  title: 'Uptake if nearly all the copper sticks to the dose (100 mL batch)', xLabel: 'Adsorbent dose (mg)', yLabel: 'Uptake per gram (mg/g)',
  series: [
    { name: 'Start 150 mg/L', kind: 'line', x: doses, y: doses.map((d) => f(qIf(150, 100, d), 1)) },
    { name: 'Start 472.4 mg/L', kind: 'line', x: doses, y: doses.map((d) => f(qIf(stated.c2, 100, d), 1)), colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 25, text: 'Reported capacity about 25 mg/g' }], xDomain: [10, 200], yDomain: [0, 500], height: 270,
  desc: 'If nearly all the copper in a 100 mL batch is removed, the uptake per gram falls as the dose rises. At 100 mg it is about 150 mg/g for 150 mg/L and about 472 mg/g for 472.4 mg/L, far above the reported 25 mg/g.',
});

let md = readFileSync(ART, 'utf8');
md = inject(md, 'dilution', figure(fig1, 'Figure 1. The Dilution calculator\'s C1V1 arithmetic for a 1000 mg/L stock in a 100 mL flask. Our calculation from the volumes printed in the paper.'));
md = inject(md, 'massbalance', figure(fig2, 'Figure 2. Our mass balance: copper in a 100 mL batch (at either starting level) divided by the adsorbent dose, assuming 99.95 % removal as reported. Not a measurement.'));
writeFileSync(ART, md);

console.log('stated mix', f(stated.c2, 2), 'mg/L; for 150:', f(v150.v1, 3), 'mL, diluent', f(v150.diluent, 2), '; for 50:', f(v50.v1, 3));
console.log('M Cu(NO3)2', f(M_CUNO32, 3), 'trihydrate', f(M_TRI, 3), 'salt for 1 g Cu', f(mSalt, 4), 'g', f(mTri, 4), 'g trihydrate');
console.log('Cu mg per batch at 150 mg/L', f(cuMg(150, 100), 2), 'at 472.4', f(cuMg(stated.c2, 100), 2), 'at 50', f(cuMg(50, 100), 2));
console.log('qe at 100 mg dose: 150 ->', f(qIf(150, 100, 100), 1), '472.4 ->', f(qIf(stated.c2, 100, 100), 1), '50 ->', f(qIf(50, 100, 100), 1), '; at 150 mg dose 150 ->', f(qIf(150, 100, 150), 1), '; at 50 mg', f(qIf(150, 100, 50), 1));
console.log('dose needed for 25 mg/g at 150 mg/L 100 mL', f(cuMg(150, 100) * 0.9995 / 25 * 1000, 1), 'mg; for 8.36', f(cuMg(150, 100) * 0.9995 / 8.36 * 1000, 1));
console.log('volume at which 100 mg dose gives 25 mg/g, 150 mg/L', f(25 * 0.1 / 0.9995 / 150 * 1000, 2), 'mL; at 8.36 mg/g', f(8.36 * 0.1 / 0.9995 / 150 * 1000, 2));
console.log('sizes', fig1.length, fig2.length);
