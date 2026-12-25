// Figures for src/blog/guides/high-altitude-baking.md, made with the tool's own maths (src/lib/everyday/high-altitude-baking.ts).
// Run: node --experimental-transform-types scripts/blog-figures/high-altitude-baking-guide.mjs
import fs from 'node:fs';
import { adjustmentsAt, boilF, adjustRecipe } from '../../src/lib/everyday/high-altitude-baking.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/high-altitude-baking.md', import.meta.url);
const r = adjustRecipe(5000, { bpTsp: 2, sodaTsp: 0, sugarCups: 1, liquidCups: 1, flourCups: 2, tempF: 350, minutes: 30 });
console.log(r.bp.use, r.sugar.useCups, r.liquid.useCups, r.tempF, r.minutes, r.boilF, adjustRecipe(7000, { bpTsp: 2, sodaTsp: 0, sugarCups: 1, liquidCups: 1, flourCups: 0, tempF: 350, minutes: 30 }).bp.use);
const X = Array.from({ length: 15 }, (_, i) => 2000 + i * 500);
const A = X.map((x) => adjustmentsAt(x));
const f1 = chart({
  title: 'Changes per cup by altitude', xLabel: 'Altitude (ft)', yLabel: 'Tablespoons per cup',
  series: [
    { name: 'Liquid to add (high)', kind: 'line', x: X, y: A.map((a) => a.liquid[1]) },
    { name: 'Liquid to add (low)', kind: 'line', x: X, y: A.map((a) => a.liquid[0]), dash: '5 4' },
    { name: 'Sugar to take off (high)', kind: 'line', x: X, y: A.map((a) => a.sugar[1]), colour: 'var(--ink)' },
  ],
  xDomain: [2000, 9000], yDomain: [0, 5], height: 300,
  desc: 'Nothing changes below 3,000 ft. At 5,000 ft add 2 to 4 tablespoons of liquid and take off up to 2 tablespoons of sugar per cup; from 7,000 ft the chart is held at 3 to 4 and up to 3.',
});
const B = Array.from({ length: 11 }, (_, i) => i * 1000);
const f2 = chart({
  title: 'Boiling point of water by altitude', xLabel: 'Altitude (ft)', yLabel: 'Boiling point (°F)',
  series: [{ name: 'Water boils at', kind: 'line', x: B, y: B.map(boilF) }],
  xDomain: [0, 10000], yDomain: [190, 215], height: 280,
  desc: 'Water boils at 212 °F at sea level, 202 °F at 5,000 ft and 192 °F at 10,000 ft.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'adjust', figure(f1, 'Tablespoons per cup from adjustmentsAt() in src/lib/everyday/high-altitude-baking.ts, 2,000 to 9,000 ft. The chart steps are at 3,000, 5,000 and 7,000 ft with straight lines between; above 7,000 ft the 7,000 ft row is held.'));
  md = inject(md, 'boil', figure(f2, 'Boiling point from boilF(): 212 minus altitude in feet over 500, in °F, for 0 to 10,000 ft.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', (f1.length / 1024).toFixed(1), (f2.length / 1024).toFixed(1), 'KB');
}
