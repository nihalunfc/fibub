// Figure for src/blog/guides/paper-weight-converter.md, from src/lib/everyday/paper-weight-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/paper-weight-converter-guide.mjs
import fs from 'node:fs';
import { BASES, gsmToLb, base } from '../../src/lib/everyday/paper-weight-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/paper-weight-converter.md', import.meta.url);
const G = Array.from({ length: 35 }, (_, i) => 50 + i * 10); // 50 to 390 gsm
const ids = ['text', 'bond', 'cover'];
const s = ids.map((id) => ({ name: 'lb ' + id, kind: 'line', x: G, y: G.map((g) => +gsmToLb(g, base(id)).toFixed(2)) }));
console.log(BASES.map((b) => b.id + ' 100gsm=' + gsmToLb(100, b).toFixed(1)).join(' '));
const fig = chart({ title: 'The same gsm, three pound scales', xLabel: 'Paper weight (gsm)', yLabel: 'Pounds', series: s, xDomain: [50, 390], yDomain: [0, 260], height: 280,
  desc: `At 150 gsm paper is ${gsmToLb(150, base('bond')).toFixed(0)} lb bond, ${gsmToLb(150, base('cover')).toFixed(0)} lb cover and ${gsmToLb(150, base('text')).toFixed(0)} lb text.` });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scales', figure(fig, 'From gsmToLb() in the paper weight converter. Each line is one US paper type: the same sheet reads as a much bigger number in text pounds than in cover pounds, because the basic sheet is bigger.'));
fs.writeFileSync(ART, md); console.log('KB', (fig.length / 1024).toFixed(1));
