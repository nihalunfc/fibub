// Figure for src/blog/guides/depth-of-field-calculator.md, made with the tool's own maths (src/lib/everyday/depth-of-field-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/depth-of-field-calculator-guide.mjs
import fs from 'node:fs';
import { SENSORS, cocFor, dof, hyperfocal } from '../../src/lib/everyday/depth-of-field-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/depth-of-field-calculator.md', import.meta.url);
const c = +cocFor(SENSORS[0][2]).toFixed(4); // the tool shows the circle of confusion to 4 decimals
console.log('coc', c);
const show = (f, N, s) => { const d = dof(f, N, s, c); console.log(f, N, s, 'near', (d.near / 1000).toFixed(2), 'far', (d.far / 1000).toFixed(2), 'total', (d.total / 1000).toFixed(2), 'H', (d.H / 1000).toFixed(2)); };
show(50, 1.8, 3000); show(50, 8, 3000); show(24, 8, 5000); show(85, 1.8, 3000);
const A = [1.4, 1.8, 2.8, 4, 5.6, 8, 11, 16];
const line = (s) => A.map((N) => { const d = dof(50, N, s, c); return d.far === Infinity ? NaN : +(d.total / 1000).toFixed(2); });
const fig = chart({
  title: 'Depth of field of a 50 mm lens by aperture', xLabel: 'Aperture (f-number)', yLabel: 'Total depth (m)',
  series: [{ name: 'Subject at 2 m', kind: 'line', x: A, y: line(2000) }, { name: 'Subject at 3 m', kind: 'line', x: A, y: line(3000), dash: '5 4' }, { name: 'Subject at 4 m', kind: 'line', x: A, y: line(4000), colour: 'var(--ink)' }],
  xDomain: [1.4, 16], yDomain: [0, 12], xTicks: [2, 4, 8, 16], xFmt: (t) => 'f/' + t, height: 290,
  desc: `On full frame, a 50 mm lens focused at 3 m is sharp over ${line(3000)[1]} m at f/1.8 and ${line(3000)[5]} m at f/8. The zone deepens quickly with the f-number and with distance.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', figure(fig, 'Total depth of field from dof() for a 50 mm lens on full frame (circle of confusion 0.0288 mm). Each line grows with the f-number and with distance. A line stops where the far limit reaches infinity.'));
fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
