// Figure for src/blog/guides/chicken-coop-size.md, from src/lib/everyday/chicken-coop-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/chicken-coop-size-guide.mjs
import fs from 'node:fs';
import { plan } from '../../src/lib/everyday/chicken-coop-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/chicken-coop-size.md', import.meta.url);
console.log(plan({ birds: 8, size: 'standard', run: true }), plan({ birds: 8, size: 'standard', run: false }).coop);
const N = Array.from({ length: 20 }, (_, i) => i + 1);
const line = (run, name, dash) => ({ name, kind: 'line', dash, x: N, y: N.map((n) => plan({ birds: n, size: 'standard', run }).coop) });
const fig = chart({
  title: 'Coop floor needed for standard hens', xLabel: 'Number of hens', yLabel: 'Coop floor (sq ft)',
  series: [line(true, 'With a run (3 sq ft each)'), line(false, 'No run (8 sq ft each)', '5 4')],
  xDomain: [1, 20], yDomain: [0, 170], height: 300,
  desc: 'Eight hens need a 24 sq ft coop with a run but 64 sq ft with no run.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'coop', figure(fig, 'Coop floor from plan() in src/lib/everyday/chicken-coop-size.ts: 3 sq ft per standard hen with a run, 8 sq ft with none (Oregon State University Extension, EC 1644). Both lines are straight, so the space needed grows in step with the flock.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
