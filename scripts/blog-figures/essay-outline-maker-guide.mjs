// Figure for src/blog/guides/essay-outline-maker.md, made with the Essay outline maker's own code (src/lib/docs/essay.ts: budget).
// Run: node scripts/blog-figures/essay-outline-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { budget } from '../../src/lib/docs/essay.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/essay-outline-maker.md', import.meta.url);
const targets = Array.from({ length: 26 }, (_, i) => 500 + i * 100);
const series = [3, 4, 5].map((n) => ({ name: `${n} body paragraphs`, kind: 'line', x: targets, y: targets.map((t) => budget(t, n, true).bodies[0]) }));
console.log(JSON.stringify(series.map((s) => [s.name, s.y[0], s.y[10], s.y[25]])));
const svg = chart({
  title: 'Words for each body paragraph (with a counter-argument)', xLabel: 'Essay target (words)', yLabel: 'Words per body paragraph',
  series, xDomain: [500, 3000], yDomain: [0, 750],
  desc: 'With a counter-argument, each body paragraph gets 70 % of the target divided by the number of paragraphs: at 1,500 words, 350, 263 or 210.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'budget', figure(svg, 'Words for the first body paragraph from budget() in the tool, for essay targets of 500 to 3,000 words. Introduction, counter-argument and conclusion take 10 % each.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
