// Figure for src/blog/guides/hydroponic-nutrient-calculator.md, made with src/lib/everyday/hydroponic-nutrient-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/hydroponic-nutrient-calculator-guide.mjs
import fs from 'node:fs';
import { doseMl } from '../../src/lib/everyday/hydroponic-nutrient-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/hydroponic-nutrient-calculator.md', import.meta.url);
const ecs = Array.from({ length: 29 }, (_, i) => +(0.6 + i * 0.1).toFixed(1));
const line = (rise) => ecs.map((t) => +doseMl(t, 0.2, rise, 1).mlPerL.toFixed(3));
const fig = chart({
  title: 'Nutrient needed for a target EC (water at EC 0.2)', xLabel: 'Target EC (mS/cm)', yLabel: 'mL per litre',
  series: [0.3, 0.5, 0.8].map((r) => ({ name: `Rise ${r} per mL/L`, kind: 'line', x: ecs, y: line(r) })),
  xDomain: [0.6, 3.4], yDomain: [0, 11], desc: 'A stronger nutrient (bigger EC rise per mL per litre) needs a smaller dose for the same target EC; each line is straight.', height: 300,
});
console.log(JSON.stringify({ d: doseMl(1.4, 0.2, 0.5, 20) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dose', figure(fig, 'Figure 1. mL of nutrient per litre for target ECs from 0.6 to 3.4 mS/cm, for three nutrient strengths. The 0.5 line gives 2.4 mL per litre at EC 1.4. Recomputed from the tool\'s own code; the strengths are examples, not products.'));
  fs.writeFileSync(ART, md); console.log('Chart written', (fig.length / 1024).toFixed(1), 'KB');
}
