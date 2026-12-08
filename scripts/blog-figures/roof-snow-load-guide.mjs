// Figure for src/blog/guides/roof-snow-load.md, from src/lib/everyday/roof-snow-load.ts.
// Run: node --experimental-transform-types scripts/blog-figures/roof-snow-load-guide.mjs
import fs from 'node:fs';
import { TYPES, loadKgM2, kgM2ToPsf, IN } from '../../src/lib/everyday/roof-snow-load.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/roof-snow-load.md', import.meta.url);
const D = [0, 2, 4, 6, 8, 10, 12];
const psf = (rho, d) => +kgM2ToPsf(loadKgM2([{ depthM: d * IN, rho }])).toFixed(1);
const mix = kgM2ToPsf(loadKgM2([{ depthM: 12 * IN, rho: 200 }, { depthM: 3 * IN, rho: 917 }]));
console.log(TYPES.map((t) => t.id + ' ' + psf(t.rho, 12)).join(', '), 'mix', mix.toFixed(1));
const fig = chart({
  title: 'Weight of snow on a roof by depth and type', xLabel: 'Depth of snow on the roof (in)', yLabel: 'Pounds per sq ft of roof',
  series: TYPES.map((t, i) => ({ name: t.name.split(',')[0], kind: 'line', x: D, y: D.map((d) => psf(t.rho, d)), dash: i === 0 ? '5 4' : undefined })),
  xDomain: [0, 12], yDomain: [0, 60], height: 300,
  desc: `The same 12 in of snow weighs ${psf(80, 12)} lb per sq ft if fresh, ${psf(200, 12)} settled, ${psf(400, 12)} wet and ${psf(917, 12)} as ice.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'types', figure(fig, 'Pounds per square foot from loadKgM2() and kgM2ToPsf() in src/lib/everyday/roof-snow-load.ts, using typical densities of 80, 200, 400 and 917 kg per m³. Real snow varies a lot, so treat each line as a typical value, not a measurement of your roof.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
