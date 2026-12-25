// Figure for src/blog/guides/ielts-band-calculator.md, from src/lib/everyday/ielts-band-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/ielts-band-calculator-guide.mjs
import fs from 'node:fs';
import { rawToBand, overall } from '../../src/lib/everyday/ielts-band-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ielts-band-calculator.md', import.meta.url);
const X = Array.from({ length: 31 }, (_, i) => i + 10);
const y = (k) => X.map((r) => rawToBand(k, r) ?? 3.5);
console.log(overall(6.5, 6.5, 6, 6), overall(6.5, 6.5, 6.5, 6), overall(7, 7, 6.5, 6.5), rawToBand('listening', 30), rawToBand('academic', 27), rawToBand('general', 27));
const fig = chart({
  title: 'Correct answers (out of 40) to approximate band', xLabel: 'Correct answers', yLabel: 'Band',
  series: [{ name: 'Listening', kind: 'step', x: X, y: y('listening') }, { name: 'Academic reading', kind: 'step', x: X, y: y('academic') }, { name: 'General reading', kind: 'step', x: X, y: y('general') }],
  xDomain: [10, 40], yDomain: [3.5, 9], height: 300,
  desc: `At 27 correct, listening is band ${rawToBand('listening', 27)}, academic reading ${rawToBand('academic', 27)} and general reading ${rawToBand('general', 27)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'raw', figure(fig, 'From rawToBand() in the IELTS band calculator. The curves are the approximate practice-test conversions, not an official table: below 10 correct the tool shows "3.5 or lower" (drawn here at 3.5). General reading is harsher at the same score.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
