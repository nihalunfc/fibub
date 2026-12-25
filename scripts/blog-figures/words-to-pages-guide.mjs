// Figure for src/blog/guides/words-to-pages.md, from src/lib/everyday/words-to-pages.ts.
// Run: node --experimental-transform-types scripts/blog-figures/words-to-pages-guide.mjs
import fs from 'node:fs';
import { wordsPerPage, pagesFor } from '../../src/lib/everyday/words-to-pages.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/words-to-pages.md', import.meta.url);
const S = [10, 10.5, 11, 11.5, 12, 12.5, 13, 14];
const base = { font: 'times', margin: 1, paper: 'letter' };
const y = (sp) => S.map((size) => pagesFor(2000, wordsPerPage({ ...base, size, spacing: sp }).perPage));
const a = y(1), b = y(1.5), c = y(2);
console.log(wordsPerPage({ ...base, size: 12, spacing: 2 }).perPage, c[4].toFixed(2), b[4].toFixed(2), a[4].toFixed(2));
const fig = chart({
  title: 'Pages for a 2,000-word essay', xLabel: 'Font size (points, Times New Roman, 1 inch margins)', yLabel: 'Pages',
  series: [{ name: 'Single', kind: 'line', x: S, y: a.map((v) => +v.toFixed(2)) }, { name: '1.5 spacing', kind: 'line', x: S, y: b.map((v) => +v.toFixed(2)) }, { name: 'Double', kind: 'line', x: S, y: c.map((v) => +v.toFixed(2)) }],
  xDomain: [10, 14], yDomain: [0, 10], height: 300,
  desc: `At 12 points a 2,000-word essay is ${a[4].toFixed(1)} pages single spaced, ${b[4].toFixed(1)} at 1.5 and ${c[4].toFixed(1)} double spaced.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(fig, 'From wordsPerPage() in the words to pages tool, US Letter. Because lines get fewer and shorter at the same time, going from 12 to 13 points costs more pages than the size change alone suggests.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
