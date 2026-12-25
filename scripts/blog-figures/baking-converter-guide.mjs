// Figure for src/blog/guides/baking-converter.md, made with the Baking converter's own maths
// (src/lib/everyday/baking.ts: EGG_SIZES, eggG). Run: node scripts/blog-figures/baking-converter-guide.mjs
import fs from 'node:fs';
import { EGG_SIZES, eggG } from '../../src/lib/everyday/baking.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/baking-converter.md', import.meta.url);
const keys = ['small', 'medium', 'large', 'xl', 'jumbo'];
const g = keys.map((k) => +eggG(k).toFixed(1));
const shell = keys.map((k) => +EGG_SIZES[k].shell.toFixed(1));
const svg = chart({
  title: 'One egg by US size class, in grams', xLabel: 'USDA size class', yLabel: 'Grams per egg',
  series: [
    { name: 'In the shell (minimum)', kind: 'dots', x: keys.map((_, i) => i + 1), y: shell, size: 4 },
    { name: 'Out of the shell (88%)', kind: 'dots', x: keys.map((_, i) => i + 1), y: g, size: 5 },
  ],
  xTicks: [1, 2, 3, 4, 5], xFmt: (t) => EGG_SIZES[keys[t - 1]]?.name ?? '', xDomain: [0.5, 5.5], yDomain: [30, 75],
  desc: `Out of the shell, a small egg is ${g[0]} g, medium ${g[1]} g, large ${g[2]} g, extra large ${g[3]} g and jumbo ${g[4]} g.`, height: 260,
});
console.log(JSON.stringify({ g, shell }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'eggs', figure(svg, 'One egg in each US size class: the USDA minimum weight in the shell (a dozen divided by 12) and the 88% the converter counts as egg. Worked out with eggG() from the tool.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
