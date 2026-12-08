// Figure for src/blog/guides/ramp-calculator.md, from src/lib/everyday/ramp-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/ramp-calculator-guide.mjs
import fs from 'node:fs';
import { ramp } from '../../src/lib/everyday/ramp-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ramp-calculator.md', import.meta.url);
const R = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60];
const len = (n) => R.map((r) => (r === 0 ? 0 : +(ramp({ rise: r, slopeN: n }).footprint / 12).toFixed(1)));
const a = len(12), b = len(16), c = len(20);
console.log('1:12', a.join(','), '1:16', b.join(','), '1:20', c.join(','), JSON.stringify(ramp({ rise: 24, slopeN: 12 })));
const fig = chart({
  title: 'Ramp length along the floor by rise', xLabel: 'Rise (inches)', yLabel: 'Length (feet)',
  series: [{ name: '1:12', kind: 'line', x: R, y: a }, { name: '1:16', kind: 'line', x: R, y: b }, { name: '1:20', kind: 'line', x: R, y: c }],
  xDomain: [0, 60], yDomain: [0, 105], xFmt: (t) => t + '"', height: 290,
  desc: `A 24 in rise needs ${a[4]} ft at 1:12, ${b[4]} ft at 1:16 and ${c[4]} ft at 1:20. Past 30 in a 5 ft landing is added.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(fig, 'From ramp() in the ramp calculator code: floor length including a 5 ft landing between runs. The small step at 30 in of rise is the first landing, added when the ramp has to be split into two runs.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
