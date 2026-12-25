// Figures and numbers for src/blog/discoveries/low-tidal-volume-ventilation-women-and-short-patients-devine-ideal-weight-500-ml-check.md,
// made with the Ideal weight tool's own maths (src/lib/health/ideal-weight.ts: formulas, FORMULAS).
// Run: node scripts/blog-figures/low-tidal-volume-ventilation-women-and-short-patients-devine-ideal-weight-500-ml-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { formulas, FORMULAS } from '../../src/lib/health/ideal-weight.ts';
const ART = new URL('../../src/blog/discoveries/low-tidal-volume-ventilation-women-and-short-patients-devine-ideal-weight-500-ml-check.md', import.meta.url);

// Paper: Self et al. (2023), West J Emerg Med 24(3): 502-510, doi:10.5811/westjem.59291 (CC BY 4.0).
// 1,029 ventilated ED patients; LTVV = initial Vt <= 8 mL/kg IBW (Devine). Vt set most often at 500 mL (36.5 %) or 450 mL (28.2 %);
// 400, 450 or 500 mL in 81.9 %. Table 1: female 321 (160 over 8 mL/kg), male 708 (51); height quartiles (max 1.65 / 1.73 / 1.80 m / above)
// 315 (174), 258 (28), 253 (8), 203 (1). Mean Vt/IBW: female 8.0 (SD 1.14), male 6.7 (0.89); first height quartile 8.1, others 6.7.
const f = (v, d = 1) => v.toFixed(d);
const dev = (cm, sex) => formulas(cm, sex).find((x) => x.id === 'devine').kg;
const ardsnet = (cm, sex) => (sex === 'm' ? 50 : 45.5) + 0.91 * (cm - 152.4);

// 1. The tool's Devine line is the ventilation "predicted body weight": 2.3 kg per inch = 0.9055 kg per cm (ARDSNet rounds to 0.91).
console.log('Devine kg per cm:', f(2.3 / 2.54, 4), '| tool vs ARDSNet PBW at 150, 165, 180 cm (f):', [150, 165, 180].map((c) => f(dev(c, 'f') - ardsnet(c, 'f'), 3)).join(', '));
// 2. Height below which a set volume is more than 8 mL/kg IBW: IBW < V/8.
const hFor = (V, sex) => { const [b, p] = FORMULAS.devine[sex]; return (60 + (V / 8 - b) / p) * 2.54; };
for (const V of [400, 450, 500]) console.log(`${V} mL exceeds 8 mL/kg for women under ${f(hFor(V, 'f'))} cm, men under ${f(hFor(V, 'm'))} cm`);
// mL/kg at the quartile edges.
for (const cm of [152, 160, 165, 166, 173, 180, 181]) console.log(cm, 'cm: IBW f', f(dev(cm, 'f')), 'm', f(dev(cm, 'm')), '| 450 mL ->', f(450 / dev(cm, 'f'), 2), '/', f(450 / dev(cm, 'm'), 2), '| 500 mL ->', f(500 / dev(cm, 'f'), 2), '/', f(500 / dev(cm, 'm'), 2));
// Same height, women vs men: the 4.5 kg offset alone.
console.log('at 165 cm, 500 mL: woman', f(500 / dev(165, 'f'), 2), 'man', f(500 / dev(165, 'm'), 2), 'mL/kg');
// 3. Shares above 8 mL/kg from Table 1 counts.
const T = { female: [160, 321], male: [51, 708], Q1: [174, 315], Q2: [28, 258], Q3: [8, 253], Q4: [1, 203] };
for (const [k, [a, n]] of Object.entries(T)) console.log(k, 'over 8 mL/kg:', f(100 * a / n), '%');
console.log('column check: female share of the over-8 group', f(100 * 160 / 211), '% (printed 75.8); Q1 share', f(100 * 174 / 211), '% (82.5)');
// 4. What mean volume do the mean mL/kg values imply? Our assumption: typical heights 162 cm (women) and 176 cm (men).
const hf = 162, hm = 176;
console.log('IBW at assumed heights: f', f(dev(hf, 'f')), 'm', f(dev(hm, 'm')), '| implied mean Vt: f', f(8.0 * dev(hf, 'f'), 0), 'm', f(6.7 * dev(hm, 'm'), 0), 'mL');
console.log('mL/kg if both got the same 500 mL: f', f(500 / dev(hf, 'f'), 2), 'm', f(500 / dev(hm, 'm'), 2), '| ratio', f(dev(hm, 'm') / dev(hf, 'f'), 3), 'vs observed 8.0/6.7 =', f(8.0 / 6.7, 3));
// sensitivity of the implied volumes to the assumed heights (+-3 cm).
for (const d of [-3, 3]) console.log('heights', d > 0 ? '+3' : '-3', 'cm: implied f', f(8.0 * dev(hf + d, 'f'), 0), 'm', f(6.7 * dev(hm + d, 'm'), 0));
// 5. Check it yourself numbers: tool rows for a 160 cm woman and a 160 cm man, and the other three formulas.
for (const [cm, s] of [[160, 'f'], [160, 'm'], [171, 'f']]) console.log('tool', cm, s, formulas(cm, s).map((x) => `${x.name} ${f(Math.round(x.kg * 10) / 10)}`).join(', '));
// Other formulas at 160 cm woman: mL/kg for 500 mL.
console.log('500 mL / formula, woman 160 cm:', formulas(160, 'f').map((x) => `${x.name} ${f(500 / x.kg, 2)}`).join(', '));

// Figure: mL/kg IBW for 450 and 500 mL by height and sex, with the 8 mL/kg line and the first-quartile edge.
const hs = Array.from({ length: 49 }, (_, i) => 150 + i * 1);
const fig1 = chart({
  title: 'A fixed tidal volume in mL per kg of ideal body weight',
  xLabel: 'Height (cm)', yLabel: 'mL per kg IBW (Devine)',
  series: [
    { name: 'Woman, 500 mL', kind: 'line', x: hs, y: hs.map((c) => +(500 / dev(c, 'f')).toFixed(3)) },
    { name: 'Man, 500 mL', kind: 'line', x: hs, y: hs.map((c) => +(500 / dev(c, 'm')).toFixed(3)), dash: '6 4' },
    { name: 'Woman, 450 mL', kind: 'line', x: hs, y: hs.map((c) => +(450 / dev(c, 'f')).toFixed(3)), colour: 'var(--ink)' },
    { name: 'Man, 450 mL', kind: 'line', x: hs, y: hs.map((c) => +(450 / dev(c, 'm')).toFixed(3)), colour: 'var(--ink)', dash: '2 3' },
  ],
  xDomain: [150, 198], yDomain: [5, 11.5], xTicks: [150, 160, 170, 180, 190], yTicks: [5, 6, 7, 8, 9, 10, 11],
  hlines: [{ y: 8, text: '8 mL/kg limit' }], vlines: [{ x: 165.5, text: 'shortest quartile ends 1.65 m' }],
  desc: `Tidal volume per kilogram of Devine ideal body weight for fixed settings of 450 and 500 mL. 500 mL passes 8 mL/kg for women under ${f(hFor(500, 'f'))} cm and men under ${f(hFor(500, 'm'))} cm; 450 mL for women under ${f(hFor(450, 'f'))} cm and men under ${f(hFor(450, 'm'))} cm.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'vt', figure(fig1, `Figure 1. The two most common starting volumes in the study, 500 and 450 mL, divided by the Ideal weight tool's Devine weight. Every line falls as height rises; the women's lines sit higher at every height because the formula starts women 4.5 kg lower. Everyone shorter than 1.65 m on 500 mL is over the 8 mL/kg limit.`));
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length);
