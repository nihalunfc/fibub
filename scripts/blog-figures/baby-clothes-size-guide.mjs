// Figure for src/blog/guides/baby-clothes-size.md, made with src/lib/everyday/baby-clothes-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/baby-clothes-size-guide.mjs
import fs from 'node:fs';
import { SIZES, byAge, byHeight } from '../../src/lib/everyday/baby-clothes-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baby-clothes-size.md', import.meta.url);
// Size number (1 = NB ... 11 = 5T) by age and by the height of a median child (here: the middle of each size's height range)
const M = Array.from({ length: 37 }, (_, i) => i);
const byA = M.map((m) => byAge(m) + 1);
const mid = (i) => (i === 0 ? SIZES[0].cm - 3 : (SIZES[i - 1].cm + SIZES[i].cm) / 2);
const tall = M.map((m) => byHeight(mid(byAge(m)) + 4) + 1);
console.log(byA[12], tall[12], byA[24], tall[24]);
const fig = chart({
  title: 'Size by age, and for a child 4 cm taller than the middle', xLabel: 'Age (months)', yLabel: 'Size step (1 = NB)',
  series: [{ name: 'By age', kind: 'step', x: M, y: byA }, { name: 'By height (+4 cm)', kind: 'step', x: M, y: tall, dash: '5 4' }],
  xDomain: [0, 36], yDomain: [0, 11], xTicks: [0, 6, 12, 18, 24, 30, 36], yTicks: [1, 3, 5, 7, 9, 11],
  desc: `A child 4 cm taller than the middle of the range is one size ahead of the age label at 12 months (step ${byA[12]} by age, ${tall[12]} by height).`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'steps', figure(fig, 'Made with byAge() and byHeight() in src/lib/everyday/baby-clothes-size.ts. Steps: 1 = Newborn, 2 = 0-3M, 3 = 3-6M, 4 = 6-9M, 5 = 9-12M, 6 = 12-18M, 7 = 18-24M, 8 = 2T, 9 = 3T, 10 = 4T, 11 = 5T.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
