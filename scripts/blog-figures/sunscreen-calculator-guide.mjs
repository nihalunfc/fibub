// Figure for src/blog/guides/sunscreen-calculator.md, made with the tool's own maths (src/lib/everyday/sunscreen-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/sunscreen-calculator-guide.mjs
import fs from 'node:fs';
import { calc, PRESETS } from '../../src/lib/everyday/sunscreen-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/sunscreen-calculator.md', import.meta.url);
const parts = PRESETS.swim.parts;
const ml = (h, w) => +calc({ heightCm: h, weightKg: w, parts, bottleMl: 200, hoursOut: 6, everyMin: 120, startMin: 600 }).ml.toFixed(1);
const X = Array.from({ length: 17 }, (_, i) => 40 + i * 5);
console.log(ml(170, 70), ml(155, 50), ml(185, 95), ml(120, 25));
const fig = chart({
  title: 'Sunscreen for the whole body, by weight and height', xLabel: 'Weight (kg)', yLabel: 'mL each time',
  series: [185, 170, 155].map((h, i) => ({ name: `${h} cm tall`, kind: 'line', x: X, y: X.map((w) => ml(h, w)), dash: i === 1 ? undefined : i === 0 ? '6 3' : '2 3' })),
  xDomain: [40, 120], yDomain: [0, 60], height: 300,
  desc: `Whole-body sunscreen at 2 mg per square centimetre: 170 cm and 70 kg needs ${ml(170, 70)} mL; 155 cm and 50 kg ${ml(155, 50)} mL; 185 cm and 95 kg ${ml(185, 95)} mL. The amount rises with the square root of weight.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'amount', figure(fig, 'From calc() in src/lib/everyday/sunscreen-calculator.ts: Mosteller skin area, 99% of it covered (swimsuit), 2 mg per square centimetre, 1 g per mL. An estimate, not medical advice.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
