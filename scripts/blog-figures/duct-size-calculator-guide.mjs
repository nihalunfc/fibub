// Figure for src/blog/guides/duct-size-calculator.md, from src/lib/everyday/duct-size-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/duct-size-calculator-guide.mjs
import fs from 'node:fs';
import { diameterFromFriction } from '../../src/lib/everyday/duct-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/duct-size-calculator.md', import.meta.url);
const Q = [50, 100, 200, 300, 400, 500, 600, 800, 1000];
const d = (fr) => Q.map((q) => +diameterFromFriction(q, fr).toFixed(2));
const lo = d(0.06), mid = d(0.1), hi = d(0.15);
console.log(lo.join(','), mid.join(','), hi.join(','));
const fig = chart({
  title: 'Round duct needed as airflow grows', xLabel: 'Airflow (CFM)', yLabel: 'Round diameter (in)',
  series: [{ name: '0.06 in. w.g. / 100 ft', kind: 'line', x: Q, y: lo }, { name: '0.10', kind: 'line', x: Q, y: mid }, { name: '0.15', kind: 'line', x: Q, y: hi }],
  xDomain: [0, 1000], yDomain: [0, 18], height: 280,
  desc: `At 400 CFM the round duct is ${lo[4]} in at 0.06, ${mid[4]} in at 0.10 and ${hi[4]} in at 0.15 in. w.g. per 100 ft.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'diameter', figure(fig, `From diameterFromFriction() in the duct size calculator, for three friction rates (inches of water per 100 ft). The curve flattens: going from 100 to 1000 CFM, ten times the air, needs only about 2.4 times the diameter at 0.10 (${mid[1]} in to ${mid[8]} in).`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
