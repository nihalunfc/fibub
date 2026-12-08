// Figure for src/blog/guides/slope-calculator.md, from src/lib/everyday/slope-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/slope-calculator-guide.mjs
import fs from 'node:fs';
import { fromAngle, slope } from '../../src/lib/everyday/slope-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/slope-calculator.md', import.meta.url);
const A = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45];
const grade = A.map((a) => +fromAngle(a).gradePct.toFixed(2));
console.log('grade by angle', grade.join(','), 'check 1:12', JSON.stringify(slope(0, 0, 12, 1).angle), slope(0, 0, 12, 1).gradePct);
const fig = chart({
  title: 'Grade (%) for each angle', xLabel: 'Angle (degrees)', yLabel: 'Grade (%)',
  series: [{ name: 'Real grade = 100 × tan(angle)', kind: 'line', x: A, y: grade }, { name: 'If grade equalled angle', kind: 'line', x: A, y: A }],
  xDomain: [0, 45], yDomain: [0, 100], xFmt: (t) => t + '°', height: 280,
  desc: `Grade is ${grade[2]}% at 10 degrees, ${grade[6]}% at 30 degrees and 100% at 45 degrees; the two lines agree only for gentle slopes.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'grade', figure(fig, 'From slope() and fromAngle() in the slope calculator code. For gentle slopes grade and angle look alike (5 degrees is 8.75%) but they drift apart fast: 30 degrees is 57.74%, and 45 degrees is a 100% grade.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
