// Figures and numbers for src/blog/discoveries/older-women-deurenberg-body-fat-43-8-against-dxa-40-3-recomputed-from-mean-bmi.md,
// made with the Body fat calculator's own maths (src/lib/everyday/bodyfat.ts: deurenberg, navy, masses).
// Run: node scripts/blog-figures/older-women-deurenberg-body-fat-43-8-against-dxa-40-3-recomputed-from-mean-bmi.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { deurenberg, navy, masses } from '../../src/lib/everyday/bodyfat.ts';
const ART = new URL('../../src/blog/discoveries/older-women-deurenberg-body-fat-43-8-against-dxa-40-3-recomputed-from-mean-bmi.md', import.meta.url);

// Paper: Velazquez-Alva et al. (2022), Front. Nutr. 9: 978971, doi:10.3389/fnut.2022.978971 (CC BY 4.0).
// 121 women over 60: age 73.7 (SD 5.8), height 151 cm (6.0), weight 61.4 kg (8.8), BMI 26.9 (3.6), waist 91.7, hip 103.6.
// DXA 40.3 % (SD 4.7); Deurenberg 43.8 % (SD 4.5); mean difference 3.36 (SD 3.7); Lin's CCC 0.525.
// Taller subset (n = 103, height >= 145 cm): DXA 40.3, Deurenberg 43.7.
const P = { n: 121, age: 73.7, sAge: 5.8, ht: 151, wt: 61.4, bmi: 26.9, sBmi: 3.6, dxa: 40.3, sDxa: 4.7, deu: 43.8, sDeu: 4.5, dif: 3.36, sDif: 3.7, ccc: 0.525 };
const f = (v, d = 2) => v.toFixed(d);

// 1. The equation is linear in BMI and age, so the group mean of the predictions equals the prediction at the mean
// BMI and mean age (sex fixed). We give the tool the weight that makes BMI 26.9 at 151 cm, and also the mean weight and height.
const wFromBmi = P.bmi * (P.ht / 100) ** 2;
const dMean = deurenberg('f', wFromBmi, P.ht, P.age), dMeanWH = deurenberg('f', P.wt, P.ht, P.age);
console.log('Deurenberg at mean BMI 26.9 and age 73.7:', f(dMean, 3), '| at mean weight and height (BMI', f(P.wt / 1.51 ** 2, 3) + '):', f(dMeanWH, 3), '| paper 43.8');

// 2. Its SD: var = 1.2^2 var(BMI) + 0.23^2 var(age) + 2(1.2)(0.23) r sBMI sAge. With r = 0:
const sd0 = Math.sqrt((1.2 * P.sBmi) ** 2 + (0.23 * P.sAge) ** 2);
const rFor = (s) => (s * s - sd0 * sd0) / (2 * 1.2 * 0.23 * P.sBmi * P.sAge);
console.log('SD if BMI and age uncorrelated:', f(sd0, 3), '| paper 4.5; r(BMI, age) implied by 4.45, 4.50, 4.55:', [4.45, 4.5, 4.55].map((s) => f(rFor(s), 3)).join(', '));
console.log('share of variance from BMI:', f((1.2 * P.sBmi) ** 2 / sd0 ** 2 * 100, 1), '%');

// 3. Bias: difference of the printed means, with rounding (each mean +-0.05).
console.log('difference of means', f(P.deu - P.dxa, 2), 'range', f(P.deu - P.dxa - 0.1, 2), 'to', f(P.deu - P.dxa + 0.1, 2), '| printed paired mean difference', P.dif, '| from tool at mean inputs', f(dMean - P.dxa, 2));

// 4. Correlation between the two methods from the three SDs, then Lin's CCC (population form) with each bias.
const r = (P.sDeu ** 2 + P.sDxa ** 2 - P.sDif ** 2) / (2 * P.sDeu * P.sDxa);
const ccc = (d) => (2 * r * P.sDeu * P.sDxa) / (P.sDeu ** 2 + P.sDxa ** 2 + d * d);
console.log('Pearson r implied by SDs:', f(r, 3), '| CCC with bias 3.36:', f(ccc(3.36), 3), '| with 3.50:', f(ccc(3.5), 3), '| printed 0.525');
// Sensitivity of r and CCC to rounding of the three SDs (+-0.05 each).
let lo = 9, hi = -9, rl = 9, rh = -9;
for (const a of [-0.05, 0, 0.05]) for (const b of [-0.05, 0, 0.05]) for (const c of [-0.05, 0, 0.05]) {
  const s1 = P.sDeu + a, s2 = P.sDxa + b, s3 = P.sDif + c, rr = (s1 * s1 + s2 * s2 - s3 * s3) / (2 * s1 * s2);
  for (const d of [3.36, 3.5]) { const v = (2 * rr * s1 * s2) / (s1 * s1 + s2 * s2 + d * d); if (d === 3.36) { lo = Math.min(lo, v); hi = Math.max(hi, v); } else { rl = Math.min(rl, v); rh = Math.max(rh, v); } }
}
console.log('CCC range with SD rounding: bias 3.36 ->', f(lo, 3), 'to', f(hi, 3), '; bias 3.50 ->', f(rl, 3), 'to', f(rh, 3));
console.log('95 % limits of agreement 3.36 +- 1.96 x 3.7:', f(P.dif - 1.96 * P.sDif, 2), 'to', f(P.dif + 1.96 * P.sDif, 2));

// 5. The short women (n = 18) by subtraction, with the rounding budget (each printed mean +-0.05).
const short = (all, tall) => (P.n * all - 103 * tall) / 18, budget = 0.05 * (P.n + 103) / 18;
console.log('short women: Deurenberg', f(short(43.8, 43.7), 2), 'DXA', f(short(40.3, 40.3), 2), '+-', f(budget, 2), '; bias', f(short(43.8, 43.7) - short(40.3, 40.3), 2), '+-', f(2 * budget, 2), '; tall bias', f(43.7 - 40.3, 2));

// 6. What BMI (or age) would make the equation agree with DXA for the average woman.
const bmiNeeded = (P.dxa + 5.4 - 0.23 * P.age) / 1.2, ageEq = (dMean - P.dxa) / 0.23;
console.log('BMI at which Deurenberg gives 40.3 % at 73.7 y:', f(bmiNeeded, 2), '| bias in BMI units', f((dMean - P.dxa) / 1.2, 2), '| in years of age', f(ageEq, 1));
// Fat mass at the mean weight.
const mD = masses(P.wt, dMeanWH), mX = masses(P.wt, P.dxa);
console.log('fat mass at 61.4 kg: Deurenberg', f(mD.fat, 2), 'kg, DXA', f(mX.fat, 2), 'kg, difference', f(mD.fat - mX.fat, 2), 'kg');
// 7. Check-it-yourself: the tool needs a neck for the Navy line; with an assumed 33 cm neck (our assumption) the Navy
// estimate is printed as well. Tool display rounds to 1 decimal.
for (const neck of [31, 33, 35]) console.log('Navy, woman 151 cm, waist 91.7, hip 103.6, neck', neck, ':', f(navy('f', P.ht, neck, 91.7, 103.6), 2));
console.log('tool line: BMI', (P.wt / 1.51 ** 2).toLocaleString('en-US', { maximumFractionDigits: 1 }), 'Deurenberg', dMeanWH.toLocaleString('en-US', { maximumFractionDigits: 1 }));

// Figure: Deurenberg prediction against BMI for women aged 65, 73.7 and 85, with the paper's DXA mean.
const bs = Array.from({ length: 41 }, (_, i) => 18 + i * 0.5);
const at = (b, a) => deurenberg('f', b * (P.ht / 100) ** 2, P.ht, a);
const fig1 = chart({
  title: 'Deurenberg body fat by BMI for women, against the DXA mean',
  xLabel: 'BMI (kg/m²)', yLabel: 'Body fat (%)',
  series: [
    { name: 'Age 65', kind: 'line', x: bs, y: bs.map((b) => +at(b, 65).toFixed(2)), dash: '6 4' },
    { name: 'Age 73.7 (paper mean)', kind: 'line', x: bs, y: bs.map((b) => +at(b, P.age).toFixed(2)) },
    { name: 'Age 85', kind: 'line', x: bs, y: bs.map((b) => +at(b, 85).toFixed(2)), dash: '2 3' },
    { name: 'Paper', kind: 'dots', x: [P.bmi, P.bmi], y: [P.deu, P.dxa], size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [18, 38], yDomain: [20, 60], xTicks: [18, 22, 26, 30, 34, 38], yTicks: [20, 30, 40, 50, 60],
  hlines: [{ y: P.dxa, text: 'DXA mean 40.3 %' }], vlines: [{ x: P.bmi, text: 'mean BMI 26.9' }],
  desc: `Deurenberg equation lines for women aged 65, 73.7 and 85 years. At the paper's mean BMI of 26.9 and age 73.7 it gives ${f(dMean, 1)} per cent, 3.5 points above the DXA mean of 40.3; it would need a BMI of ${f(bmiNeeded, 1)} to give 40.3.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bmi', figure(fig1, `Figure 1. The Body fat calculator's Deurenberg line for women at three ages. The black dots are the paper's two group means at BMI 26.9: the equation's 43.8 % and DXA's 40.3 %. For the average woman in the study the equation would need a BMI of ${f(bmiNeeded, 1)} to match DXA.`));
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length);
