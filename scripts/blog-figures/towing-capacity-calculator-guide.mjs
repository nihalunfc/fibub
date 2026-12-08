// Figure for src/blog/guides/towing-capacity-calculator.md, from src/lib/everyday/towing-capacity-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/towing-capacity-calculator-guide.mjs
import fs from 'node:fs';
import { tow } from '../../src/lib/everyday/towing-capacity-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/towing-capacity-calculator.md', import.meta.url);
const base = { towRating: 7500, gcwr: 12500, curb: 5000, payload: 1500, trailer: 5000, tonguePct: 12, people: 350, cargo: 100 };
const P = [0, 100, 200, 300, 400, 500, 600, 700, 800];
const max = (pay) => P.map((cargo) => tow({ ...base, people: 350, cargo: 100 + cargo, payload: pay }).maxTrailer);
const a = max(1500), b = max(1000);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'Heaviest trailer as you load the vehicle', xLabel: 'Extra weight in the vehicle (lb)', yLabel: 'Heaviest trailer (lb)',
  series: [{ name: 'Payload rating 1,500 lb', kind: 'line', x: P, y: a }, { name: 'Payload rating 1,000 lb', kind: 'line', x: P, y: b }],
  xDomain: [0, 800], yDomain: [0, 8000], height: 280, hlines: [{ y: 7500, text: 'tow rating 7,500' }],
  desc: `With 1,500 lb payload the heaviest trailer falls from ${a[0]} lb to ${a[8]} lb as 800 lb is added; with 1,000 lb payload it falls from ${b[0]} to ${b[8]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'load', figure(fig, 'From tow() in the towing calculator: tow rating 7,500 lb, GCWR 12,500 lb, curb weight 5,000 lb, 12% tongue weight. The line is the lowest of the three limits (tow rating, GCWR, payload). Every pound of people and cargo lowers the heaviest trailer by 1 lb under the GCWR, and by more than 8 lb once payload is the limit.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
