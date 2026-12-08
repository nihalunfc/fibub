// Figure for src/blog/guides/px-to-pt-converter.md, from src/lib/everyday/px-to-pt-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/px-to-pt-converter-guide.mjs
import fs from 'node:fs';
import { convert, DEFAULTS } from '../../src/lib/everyday/px-to-pt-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/px-to-pt-converter.md', import.meta.url);
const P = []; for (let p = 0; p <= 48; p += 4) P.push(p);
const pt = (dpi) => P.map((p) => { const r = convert(p, 'px', { ...DEFAULTS, dpi }); return +r.values.pt.toFixed(3); });
const a = pt(72), b = pt(96), c = pt(150);
console.log(a.join(','), '|', b.join(','), '|', c.join(','), convert(12, 'pt', DEFAULTS).values.px);
const fig = chart({
  title: 'Points in a pixel size, by DPI', xLabel: 'Size in px', yLabel: 'Size in pt',
  series: [{ name: '72 DPI', kind: 'line', x: P, y: a }, { name: '96 DPI (CSS)', kind: 'line', x: P, y: b }, { name: '150 DPI', kind: 'line', x: P, y: c }],
  xDomain: [0, 48], yDomain: [0, 50], height: 280,
  desc: `A 16 px size is ${a[4]} pt at 72 DPI, ${b[4]} pt at 96 DPI and ${c[4]} pt at 150 DPI.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dpi', figure(fig, 'From convert() in the px to pt converter, 0 to 48 px at three DPI settings. Pixels per inch decide the slope: pt = px x 72 / DPI. At the web\'s 96 DPI the slope is 0.75, so 16 px is 12 pt.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
