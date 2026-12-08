// Figure for src/blog/guides/projector-throw-calculator.md, made with the tool's own maths (src/lib/everyday/projector-throw-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/projector-throw-calculator-guide.mjs
import fs from 'node:fs';
import { RATIOS, IN, widthFromDiagonal, distanceFor, fromDistance, fromWidth, lux } from '../../src/lib/everyday/projector-throw-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/projector-throw-calculator.md', import.meta.url);
const ar = RATIOS['16:9'];
// Worked-example numbers
const a = fromDistance(3.5, 1.4, ar), b = fromDistance(3.5, 1.6, ar);
const w100 = widthFromDiagonal(100 * IN, ar);
console.log('3.5 m at 1.4:', a.width.toFixed(2), a.height.toFixed(2), (a.diagonal / IN).toFixed(0), ' at 1.6:', b.width.toFixed(2), (b.diagonal / IN).toFixed(0));
console.log('100 in width', w100.toFixed(2), 'distance 1.4', distanceFor(w100, 1.4).toFixed(2), '1.6', distanceFor(w100, 1.6).toFixed(2));
console.log('lux 100 in', lux(2000, w100, ar).toFixed(0), '120 in', lux(2000, widthFromDiagonal(120 * IN, ar), ar).toFixed(0));

const TR = Array.from({ length: 22 }, (_, i) => +(0.4 + i * 0.1).toFixed(1));
const series = [80, 100, 120].map((d, i) => ({ name: d + ' inch', kind: 'line', x: TR, y: TR.map((t) => +distanceFor(widthFromDiagonal(d * IN, ar), t).toFixed(2)), dash: i === 0 ? '5 4' : undefined }));
const fig = chart({
  title: 'Distance for a 16:9 picture by throw ratio', xLabel: 'Throw ratio', yLabel: 'Distance, lens to screen (m)', series,
  xDomain: [0.4, 2.5], yDomain: [0, 6], vlines: [{ x: 1.5, text: 'ratio 1.5' }], height: 280,
  desc: `For a 100 inch 16:9 picture the projector sits ${distanceFor(w100, 0.5).toFixed(1)} m back at ratio 0.5, ${distanceFor(w100, 1.5).toFixed(1)} m at 1.5 and ${distanceFor(w100, 2.5).toFixed(1)} m at 2.5; 80 and 120 inch pictures scale in proportion.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'throw', figure(fig, 'Distance from lens to screen for three 16:9 picture sizes, from distanceFor() in the calculator. Each line is straight: distance = width x ratio. At ratio 1.5 a 100 inch picture needs 3.3 m; a 120 inch one needs 4.0 m.'));
fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
