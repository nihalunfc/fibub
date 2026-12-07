// Figures for src/blog/guides/ideal-weight-calculator.md, made with the Ideal weight calculator's own code
// (src/lib/health/ideal-weight.ts: ideal, bmi, bmiBand).
// Run: node scripts/blog-figures/ideal-weight-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { ideal, bmi, bmiBand } from '../../src/lib/health/ideal-weight.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ideal-weight-calculator.md', import.meta.url);
const lin = ideal(160, 'f', true), b = bmi(62, 160);
console.log(JSON.stringify({ range: lin.range, std: ideal(160, 'f', false).range, f: lin.formulas.map((x) => [x.name, +x.kg.toFixed(2)]), bmi: b, asian: bmiBand(b, true), std2: bmiBand(b, false) }));

// Figure: women, 150 to 185 cm: the four formulas against the BMI 18.5 to 24.9 range.
const cm = Array.from({ length: 36 }, (_, i) => 150 + i);
const all = cm.map((c) => ideal(c, 'f', false));
const ser = [
  ...all[0].formulas.map((f, j) => ({ name: f.name, kind: 'line', x: cm, y: all.map((r) => +r.formulas[j].kg.toFixed(2)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)'][j] })),
  { name: '', kind: 'line', x: cm, y: all.map((r) => +r.range.lo.toFixed(2)), colour: 'var(--muted)', dash: '4 4', label: { text: 'BMI 18.5', dx: -4, dy: 16, anchor: 'end' } },
  { name: '', kind: 'line', x: cm, y: all.map((r) => +r.range.hi.toFixed(2)), colour: 'var(--muted)', dash: '4 4', label: { text: 'BMI 24.9', dx: -4, dy: -6, anchor: 'end' } },
];
const fig = chart({
  title: 'Four formulas inside the BMI range (women)', xLabel: 'Height (cm)', yLabel: 'Weight (kg)',
  series: ser, xDomain: [150, 185], yDomain: [35, 90], height: 280,
  desc: 'For women from 150 to 185 centimetres the Devine, Robinson, Miller and Hamwi formulas all sit inside the BMI 18.5 to 24.9 weight range, and they disagree by about 8.5 kilograms at 150 centimetres but only about 4.5 at 185.',
});
console.log(JSON.stringify([150, 185].map((c) => { const r = ideal(c, 'f', false); return [c, r.range, r.formulaLow, r.formulaHigh]; })));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'heights', figure(fig, 'ideal() run for women at every centimetre from 150 to 185. Dashed lines: the standard BMI 18.5 and 24.9 weights. An estimate, not medical advice.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
