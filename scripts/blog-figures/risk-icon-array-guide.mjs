// Figure for src/blog/guides/risk-icon-array.md: people per 1,000 spared by a 25 % relative reduction at different
// starting risks, from compare() in src/lib/sci/iconarray.ts (counts rounded as the tool rounds them).
// Run: node scripts/blog-figures/risk-icon-array-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { compare } from '../../src/lib/sci/iconarray.ts';

const ART = new URL('../../src/blog/guides/risk-icon-array.md', import.meta.url);
const base = [0.1, 0.2, 0.4, 0.6, 0.8, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50];
const fewer = base.map((p) => -compare(p / 100, (p / 100) * 0.75, 1000).diff);
const svg = chart({
  title: 'What "25 % lower risk" means per 1,000 people', xLabel: 'Starting risk (%)', yLabel: 'Fewer people with the event per 1,000',
  series: [{ name: '25 % relative reduction', kind: 'line', x: base, y: fewer }, { name: 'points', kind: 'dots', x: base, y: fewer }],
  xDomain: [0, 50], yDomain: [0, 130], vlines: [{ x: 8, text: '8 %' }],
  desc: 'People spared per 1,000 grow in a straight line with the starting risk: 1 at 0.4 per cent, 20 at 8 per cent and 125 at 50 per cent.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rel', figure(svg, 'The same 25 % relative reduction at starting risks from 0.1 % to 50 %, counted out of 1,000 with the tool\'s own rounding.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', fewer.join(' '));
