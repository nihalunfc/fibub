// Figure for src/blog/guides/ira-calculator.md, made with the IRA calculator's own maths (src/lib/money/ira-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/ira-calculator-guide.mjs
import fs from 'node:fs';
import { rothRoom, compare } from '../../src/lib/money/ira-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ira-calculator.md', import.meta.url);
const ex = compare({ age: 35, retire: 65, magi: 90000, status: 'single', covered: false, put: 7500, ret: 6, taxNow: 22, taxLater: 22, gainsTax: 15 });
console.log(ex.rothAfter.toFixed(2), ex.tradAfter.toFixed(2), ex.diff.toFixed(2), rothRoom(35, 160000, 'single'), rothRoom(35, 248000, 'joint'));
const M = Array.from({ length: 41 }, (_, i) => 140000 + i * 3000);
const single = M.map((m) => rothRoom(35, m, 'single')), joint = M.map((m) => rothRoom(35, m, 'joint'));
const X = M.map((x) => x / 1000);
const fig = chart({
  title: 'Roth IRA limit by income (under age 50)', xLabel: 'Modified AGI', yLabel: 'Roth limit ($)',
  series: [{ name: 'Single', kind: 'line', x: X, y: single }, { name: 'Married filing jointly', kind: 'line', x: X, y: joint, dash: '5 4' }],
  xDomain: [140, 260], yDomain: [0, 8000], xFmt: (t) => '$' + t + 'k', height: 280,
  desc: `The Roth limit is $7,500 up to $153,000 (single) or $242,000 (joint) and falls to zero at $168,000 or $252,000; at $160,000 a single filer has $${rothRoom(35, 160000, 'single')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'phaseout', figure(fig, 'The 2026 Roth IRA limit for someone under 50 across the IRS phase-out ranges, from rothRoom() in the IRA calculator. The limit falls in steps of $10 (with a $200 minimum) once income passes the bottom of each range. Check the official source for the current ranges.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
