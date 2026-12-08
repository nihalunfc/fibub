// Figure for src/blog/guides/gpa-calculator.md, made with the tool's own code (src/lib/everyday/gpa-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/gpa-calculator-guide.mjs
import fs from 'node:fs';
import { semester, cumulative, needed } from '../../src/lib/everyday/gpa-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/gpa-calculator.md', import.meta.url);
const o = { plusMinus: true, aPlus43: false };
const s = semester([{ grade: 'A', credits: 4 }, { grade: 'B+', credits: 3 }, { grade: 'C', credits: 3 }, { grade: 'A-', credits: 2 }], o);
console.log(s, cumulative(3.2, 60, s), needed(3.3, 3.2, 60, 15));
const x = [3, 6, 9, 12, 15, 18, 21, 24];
const line = (t) => x.map((c) => Math.min(4.6, needed(t, 3.2, 60, c).needed));
const fig = chart({
  title: 'GPA needed next term (3.20 over 60 credits now)', xLabel: 'Credits next term', yLabel: 'GPA needed',
  series: [
    { name: 'Target 3.30', kind: 'line', x, y: line(3.3) },
    { name: 'Target 3.50', kind: 'line', x, y: line(3.5) },
  ],
  xDomain: [3, 24], yDomain: [3, 4.6], hlines: [{ y: 4, text: 'top of the scale (4.0)' }], height: 280,
  desc: `To lift a 3.20 GPA over 60 credits to 3.30, a 15-credit term needs ${needed(3.3, 3.2, 60, 15).needed}. Aiming for 3.50 needs ${needed(3.5, 3.2, 60, 24).needed} even over 24 credits, which is above the top of the scale.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'need', figure(fig, 'The GPA you need next term for a target cumulative GPA of 3.30 or 3.50, starting from 3.20 over 60 credits, from the calculator\'s own code (values above 4.6 are cut off). More credits spread the climb, so the needed GPA falls.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
