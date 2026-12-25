// Figure for src/blog/guides/treadmill-pace.md, from src/lib/everyday/treadmill-pace.ts.
// Run: node --experimental-transform-types scripts/blog-figures/treadmill-pace-guide.mjs
import fs from 'node:fs';
import { toMmin, flatEquivalent, paceMile } from '../../src/lib/everyday/treadmill-pace.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/treadmill-pace.md', import.meta.url);
const G = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const line = (mph) => G.map((g) => +(paceMile(flatEquivalent(toMmin(mph, 'mph'), g / 100)) / 60).toFixed(2));
const a = line(6), b = line(7.5);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'Flat-equivalent pace as the incline rises', xLabel: 'Treadmill incline (%)', yLabel: 'Pace (min per mile)',
  series: [{ name: '6 mph', kind: 'line', x: G, y: a }, { name: '7.5 mph', kind: 'line', x: G, y: b }],
  xDomain: [0, 10], yDomain: [5, 10], xFmt: (t) => t + '%', height: 280,
  desc: `At 6 mph a 5% incline costs the same as flat running at ${a[5]} minutes per mile; at 7.5 mph, ${b[5]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'incline', figure(fig, 'From flatEquivalent() in the treadmill pace tool, which follows the ACSM running equation: flat speed = speed x (1 + 4.5 x grade). Lower is faster. The 5% point at 6 mph is 8:10 per mile (8.16 minutes).'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
