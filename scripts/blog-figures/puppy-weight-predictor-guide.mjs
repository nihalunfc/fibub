// Figure for src/blog/guides/puppy-weight-predictor.md, from src/lib/everyday/puppy-weight-predictor.ts.
// Run: node --experimental-transform-types scripts/blog-figures/puppy-weight-predictor-guide.mjs
import fs from 'node:fs';
import { CLASSES, fractionAt, predict } from '../../src/lib/everyday/puppy-weight-predictor.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/puppy-weight-predictor.md', import.meta.url);
console.log(predict('large', 16, 8), predict('medium', 16, 8).adult, 22.2 * fractionAt('large', 26), fractionAt('toy', 39), fractionAt('giant', 39));
const X = Array.from({ length: 49 }, (_, i) => 8 + i * 2);
const fig = chart({
  title: 'Share of adult weight reached by age', xLabel: 'Age (weeks)', yLabel: 'Share of adult weight (%)',
  series: CLASSES.map((c) => ({ name: c.id[0].toUpperCase() + c.id.slice(1), kind: 'line', x: X, y: X.map((w) => +(fractionAt(c.id, w) * 100).toFixed(1)) })).map((s, i) => (i === 4 ? { ...s, colour: 'var(--muted)' } : s)),
  xDomain: [8, 104], yDomain: [0, 100], height: 300,
  desc: 'Toy puppies reach most of their adult weight earliest; giant breeds are still near 80 percent at 9 months.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pup', figure(fig, 'Share of adult weight by age for five size classes, from fractionAt() in src/lib/everyday/puppy-weight-predictor.ts. These are fibub rule-of-thumb bands, not a veterinary table; real puppies vary by about 15 percent.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
