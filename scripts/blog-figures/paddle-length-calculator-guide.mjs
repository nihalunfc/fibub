// Figure for src/blog/guides/paddle-length-calculator.md, from src/lib/everyday/paddle-length-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/paddle-length-calculator-guide.mjs
import fs from 'node:fs';
import { kayakPaddle } from '../../src/lib/everyday/paddle-length-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/paddle-length-calculator.md', import.meta.url);
const W = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36];
const len = (hIn, angle) => W.map((w) => kayakPaddle(hIn * 2.54, w * 2.54, angle).cm);
const a = len(63, 'low'), b = len(75, 'low'), c = len(75, 'high');
console.log(a.join(','), b.join(','), c.join(','));
const fig = chart({
  title: 'Kayak paddle length by boat width', xLabel: 'Boat width (inches)', yLabel: 'Paddle length (cm)',
  series: [{ name: '5 ft 3 in, low angle', kind: 'step', x: W, y: a }, { name: '6 ft 3 in, low angle', kind: 'step', x: W, y: b }, { name: '6 ft 3 in, high angle', kind: 'step', x: W, y: c }],
  xDomain: [20, 36], yDomain: [190, 260], height: 280,
  desc: `Low angle, 5 ft 3: ${a[0]} cm in a 20 inch boat, ${a[16]} cm in a 36 inch boat. 6 ft 3 low angle: ${b[0]} to ${b[16]} cm; high angle is 10 cm less.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'width', figure(fig, 'From kayakPaddle() in the Paddle length calculator. The length steps up at 23, 28 and 32 inches of boat width, the lines of the published chart; a taller paddler needs about 10 cm more, and a high-angle paddle about 10 cm less.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
