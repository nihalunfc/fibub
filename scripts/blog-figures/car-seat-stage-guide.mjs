// Figure for src/blog/guides/car-seat-stage.md, made with src/lib/everyday/car-seat-stage.ts.
// Run: node --experimental-transform-types scripts/blog-figures/car-seat-stage-guide.mjs
import fs from 'node:fs';
import { stageFor } from '../../src/lib/everyday/car-seat-stage.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/car-seat-stage.md', import.meta.url);
const IDX = { rear: 0, forward: 1, booster: 2, belt: 3 };
const W = Array.from({ length: 34 }, (_, i) => 12 + i);
const s = (c, off) => ({ name: { ca: 'Canada', us: 'United States', uk: 'United Kingdom', in: 'India' }[c], kind: 'step', x: W, y: W.map((kg) => IDX[stageFor({ country: c, ageMonths: 48, kg, cm: 105 }).stage] + off) });
console.log(W.map((kg) => ['ca', 'uk'].map((c) => stageFor({ country: c, ageMonths: 48, kg, cm: 105 }).stage[0]).join('')).join(' '));
const names = ['Rear', 'Forward', 'Booster', 'Belt'];
const fig = chart({
  title: 'Stage for a 4-year-old, 105 cm, by weight', xLabel: 'Weight (kg)', yLabel: 'Stage',
  series: [s('ca', -0.06), s('us', -0.02), s('uk', 0.02), s('in', 0.06)],
  xDomain: [12, 45], yDomain: [-0.3, 3.3], yTicks: [0, 1, 2, 3], yFmt: (v) => names[v] ?? '',
  desc: 'For a 4-year-old of 105 cm the stage depends on the country. Canada moves to a booster at 18 kg and the UK at 15 kg; the US wording for age 4 is a forward-facing harness whatever the weight; India (general stages) moves at 18 kg.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'stages', figure(fig, 'Stage from stageFor() in src/lib/everyday/car-seat-stage.ts for a 4-year-old of 105 cm at weights from 12 to 45 kg. The US line is flat because the NHTSA wording goes by age. Lines are drawn slightly apart so they can be told apart. Always follow your seat\'s labels and check local law.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
