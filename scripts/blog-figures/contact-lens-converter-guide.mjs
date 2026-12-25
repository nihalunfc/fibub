// Figure for src/blog/guides/contact-lens-converter.md, made with the tool's own maths (src/lib/everyday/contact-lens-converter.ts).
// Run: node --experimental-transform-types scripts/blog-figures/contact-lens-converter-guide.mjs
import fs from 'node:fs';
import { vertexConvert, convertEye, roundStep } from '../../src/lib/everyday/contact-lens-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/contact-lens-converter.md', import.meta.url);
console.log(vertexConvert(-8, 12), roundStep(vertexConvert(-8, 12)), vertexConvert(10, 12), roundStep(vertexConvert(10, 12)), JSON.stringify(convertEye({ sph: -6, cyl: -1.5, axis: 180 })));
const P = Array.from({ length: 25 }, (_, i) => -12 + i);
const line = (d, name, dash) => ({ name, kind: 'line', x: P, y: P.map((p) => +(vertexConvert(p, d) - p).toFixed(3)), dash });
const fig = chart({
  title: 'Contact lens power minus glasses power', xLabel: 'Glasses power (dioptres)', yLabel: 'Change (dioptres)',
  series: [line(10, '10 mm', '5 4'), line(12, '12 mm'), line(14, '14 mm')],
  xDomain: [-12, 12], yDomain: [-1.5, 3], height: 300,
  desc: 'The change in power when a glasses lens moves onto the eye. At minus 8 dioptres and 12 millimetres it is plus 0.70. At plus 10 it is plus 1.36. Both grow faster as the power gets larger.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'vertex', figure(fig, 'Change in dioptres from vertexConvert() in src/lib/everyday/contact-lens-converter.ts for glasses at 10, 12 and 14 mm from the eye, before rounding. Minus lenses get weaker (a positive change), plus lenses get stronger. The tool leaves powers under 4.00 D unchanged, where the change is below about 0.2.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
