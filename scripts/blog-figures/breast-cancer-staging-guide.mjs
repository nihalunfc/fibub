// Figure for src/blog/guides/breast-cancer-staging.md: AJCC 8 T category against invasive size, from tCategory() in
// src/lib/sci/breast.ts. Run: node scripts/blog-figures/breast-cancer-staging-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { tCategory } from '../../src/lib/sci/breast.ts';

const ART = new URL('../../src/blog/guides/breast-cancer-staging.md', import.meta.url);
const CATS = ['T1mi', 'T1a', 'T1b', 'T1c', 'T2', 'T3'];
// Sample just either side of every boundary so the steps sit in the right place.
const xs = [];
for (let s = 0.5; s <= 60; s = +(s + 0.1).toFixed(1)) xs.push(s);
const ys = xs.map((s) => CATS.indexOf(tCategory(s)) + 1);
// Keep only the points where the category changes, plus the ends.
const px = [], py = [];
xs.forEach((x, i) => { if (i === 0 || i === xs.length - 1 || ys[i] !== ys[i - 1]) { px.push(x); py.push(ys[i]); } });
const svg = chart({
  title: 'T category against invasive tumour size', xLabel: 'Largest invasive size (mm)', yLabel: 'T category',
  series: [{ name: 'T category', kind: 'step', x: px, y: py }],
  xDomain: [0, 60], yDomain: [0.5, 6.5], yTicks: [1, 2, 3, 4, 5, 6], yFmt: (v) => CATS[v - 1] ?? '',
  vlines: [{ x: 20, text: '20 mm' }, { x: 50, text: '50 mm' }],
  desc: 'A step chart: T1mi up to 1 mm, T1a to 5 mm, T1b to 10 mm, T1c to 20 mm, T2 to 50 mm, T3 above, after rounding to whole millimetres.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 't', figure(svg, 'The T category the tool gives for every size from 0.5 to 60 mm in 0.1 mm steps. Steps fall where AJCC rounding puts them (5.4 mm is T1a, 5.5 mm is T1b). Chest wall or skin involvement would make any size T4.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', px.join(' '));
