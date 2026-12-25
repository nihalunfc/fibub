// Figure for src/blog/guides/baby-teeth-chart.md, made with src/lib/everyday/baby-teeth-chart.ts.
// Run: node --experimental-transform-types scripts/blog-figures/baby-teeth-chart-guide.mjs
import fs from 'node:fs';
import { TEETH, throughBy } from '../../src/lib/everyday/baby-teeth-chart.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baby-teeth-chart.md', import.meta.url);
const M = Array.from({ length: 37 }, (_, i) => i);
const first = M.map((m) => TEETH.filter((t) => m >= t.erupt[0]).length);
const last = M.map((m) => TEETH.filter((t) => m >= t.erupt[1]).length);
console.log(first[12], last[12], last[24], first[24], first[36], last[36]);
const fig = chart({
  title: 'Baby teeth in the mouth by age', xLabel: 'Age (months)', yLabel: 'Teeth (of 20)',
  series: [{ name: 'Earliest typical', kind: 'line', x: M, y: first }, { name: 'Latest typical', kind: 'line', x: M, y: last, dash: '5 4' }],
  xDomain: [0, 36], yDomain: [0, 20], xTicks: [0, 6, 12, 18, 24, 30, 36],
  desc: 'The band between the lines is the normal spread. By 12 months between 4 and 8 teeth are typical; by 24 months between 16 and 18.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spread', figure(fig, 'Counts from TEETH in src/lib/everyday/baby-teeth-chart.ts: the solid line counts a tooth once the earliest age in its range is reached, the dashed line once the latest age is reached. Typical ages, not a diagnosis.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
