// Figure for src/blog/guides/air-purifier-size.md, made with the tool's own maths (src/lib/everyday/air-purifier-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/air-purifier-size-guide.mjs
import fs from 'node:fs';
import { cadrNeeded, achFrom, twoThirds } from '../../src/lib/everyday/air-purifier-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/air-purifier-size.md', import.meta.url);
console.log(cadrNeeded(2400, 4), cadrNeeded(2400, 5), twoThirds(300), achFrom(150, 2400), cadrNeeded(2400, 2));
const A = Array.from({ length: 13 }, (_, i) => 100 + i * 50);
const line = (ach, name, dash) => ({ name, kind: 'line', x: A, y: A.map((a) => +cadrNeeded(a * 8, ach).toFixed(1)), dash });
const fig = chart({
  title: 'CADR needed by room size (8 ft ceiling)', xLabel: 'Floor area (sq ft)', yLabel: 'CADR needed (cfm)',
  series: [line(2, '2 changes an hour', '5 4'), line(4, '4 (allergies)'), line(5, '5 (smoke)')],
  xDomain: [100, 700], yDomain: [0, 400], height: 300,
  desc: 'CADR needed grows in a straight line with room size. At 300 sq ft it is 80 cfm for 2 air changes an hour, 160 for 4 and 200 for 5.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cadr', figure(fig, 'CADR in cfm from cadrNeeded() in src/lib/everyday/air-purifier-size.ts for rooms of 100 to 700 sq ft with an 8 ft ceiling. The five-changes line is the same as two thirds of the floor area, AHAM\'s rule of thumb for smoke CADR. Double the air changes and you double the CADR.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
