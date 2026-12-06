// Figure for src/blog/guides/word-cloud-maker.md, made with the maker's own size rule (src/lib/docs/wordcloud.ts: fontSize).
// Run: node scripts/blog-figures/word-cloud-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { fontSize } from '../../src/lib/docs/wordcloud.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/word-cloud-maker.md', import.meta.url);
const MIN = 14, MAX = 90, LO = 1, HI = 20; // the page's defaults: biggest word 90 px, smallest min(14, 90 / 2)
const counts = Array.from({ length: HI }, (_, i) => i + 1);
const sq = counts.map((c) => +fontSize(c, LO, HI, MIN, MAX).toFixed(1));
const lin = counts.map((c) => +(MIN + ((MAX - MIN) * (c - LO)) / (HI - LO)).toFixed(1)); // for comparison only, not used by the tool
console.log(JSON.stringify({ sq, ex: [1, 2, 3, 4].map((c) => fontSize(c, 1, 4, MIN, MAX).toFixed(1)) }));
const svg = chart({
  title: 'Font size against word count (lowest 1, highest 20)', xLabel: 'Times the word is used', yLabel: 'Font size (px)',
  series: [{ name: 'Word cloud maker (square root)', kind: 'line', x: counts, y: sq }, { name: 'Straight line, for comparison', kind: 'line', x: counts, y: lin, dash: '5 4' }],
  xDomain: [1, 20], yDomain: [0, 100],
  desc: `With counts from 1 to 20, a word used twice is drawn at ${sq[1]} px and one used 10 times at ${sq[9]} px; a straight-line scale would give ${lin[1]} and ${lin[9]} px.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(svg, 'Font size from the maker\'s fontSize() rule at its default sizes (14 to 90 px) when the least used word appears once and the most used 20 times. The dashed straight line is shown only for comparison.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
