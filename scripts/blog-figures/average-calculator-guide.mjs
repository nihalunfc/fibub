// Figure for src/blog/guides/average-calculator.md, made with the Average calculator's own code (src/lib/everyday/average-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/average-calculator-guide.mjs
import fs from 'node:fs';
import { parseNums, stats, weightedMean, fmt } from '../../src/lib/everyday/average-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/average-calculator.md', import.meta.url);
const s = stats(parseNums('4 8 8 15 16 23 42').nums);
console.log(fmt(s.mean), s.median, s.modes, s.range, s.sum);
const w = weightedMean([90, 60], [200, 800]); console.log(w.weighted, w.simple);
// Six marks and one outlier that grows: the mean follows it, the median does not.
const base = [4, 8, 8, 15, 16, 23], X = [], mean = [], med = [];
for (let x = 20; x <= 200; x += 10) { const r = stats([...base, x]); X.push(x); mean.push(r.mean); med.push(r.median); }
console.log(mean.map((v) => fmt(v, 2)).join(' '), med.join(' '));
const fig = chart({
  title: 'One big value pulls the mean, not the median', xLabel: 'The seventh value', yLabel: 'Average of the seven values', height: 280,
  series: [{ name: 'Mean', kind: 'line', x: X, y: mean }, { name: 'Median', kind: 'line', x: X, y: med }],
  desc: `With 4, 8, 8, 15, 16, 23 and a seventh value from 20 to 200, the mean rises from ${fmt(mean[0], 1)} to ${fmt(mean.at(-1), 1)} while the median stays at ${med[0]} and then ${med.at(-1)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'outlier', figure(fig, 'Six fixed numbers plus a seventh value that grows from 20 to 200, run through stats(). The mean climbs steadily; the median is the middle number once sorted, so it stays at 15 for every seventh value above 16.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
}
