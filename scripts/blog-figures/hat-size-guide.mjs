// Figure for src/blog/guides/hat-size.md, from src/lib/everyday/hat-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/hat-size-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { hatSize } from '../../src/lib/everyday/hat-size.ts';
const X = [], US = [], UK = [];
for (let c = 50; c <= 66; c += 0.25) { X.push(c); const r = hatSize(c); US.push(r.usEighths / 8); UK.push((r.usEighths - 1) / 8); }
console.log(hatSize(57).us, hatSize(57).uk, hatSize(55.9).us);
const fig = chart({ title: 'Fitted hat size against head circumference', xLabel: 'Head circumference (cm)', yLabel: 'Fitted size (inches)',
  series: [{ name: 'US fitted size', kind: 'step', x: X, y: US }, { name: 'UK fitted size', kind: 'step', x: X, y: UK, dash: '4 3' }], xDomain: [50, 66], yDomain: [6, 8.5], height: 300,
  desc: 'US and UK sizes rise about one eighth for every centimetre, and the UK line sits one eighth (0.125) below the US line.' });
const ART = new URL('../../src/blog/guides/hat-size.md', import.meta.url);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sizes', figure(fig, "From hatSize() in the hat size tool's code. Both scales climb by one eighth of an inch for about each centimetre of head circumference, and the UK line is always one eighth below the US line."));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
