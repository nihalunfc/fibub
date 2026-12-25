// Figure for src/blog/guides/json-compare.md, made with the JSON compare tool's own code (src/lib/dev/json.ts: diffJson).
// Run: node scripts/blog-figures/json-compare-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { diffJson } from '../../src/lib/dev/json.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/json-compare.md', import.meta.url);
// A list of 20 items; one new item is inserted at position k (0 = front, 20 = end).
const N = 20, A = Array.from({ length: N }, (_, i) => `item${i}`);
const ks = Array.from({ length: N + 1 }, (_, k) => k);
const counts = ks.map((k) => { const B = [...A.slice(0, k), 'new', ...A.slice(k)]; return diffJson({ list: A }, { list: B }); });
const total = counts.map((d) => d.length), changed = counts.map((d) => d.filter((x) => x.kind === 'changed').length);
console.log(JSON.stringify({ total, changed }));
const svg = chart({
  title: 'One item inserted into a list of 20', xLabel: 'Position of the new item (0 = front)', yLabel: 'Differences reported',
  series: [{ name: 'All differences', kind: 'dots', x: ks, y: total, size: 3.5 }, { name: 'Of which "changed"', kind: 'line', x: ks, y: changed }],
  xDomain: [0, 20], yDomain: [0, 22], desc: 'Inserting one item at the front of a 20-item list gives 21 differences; at the end, just 1.', height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'shift', figure(svg, 'One new item inserted at each position of a 20-item list, compared with diffJson() from the tool. Lists are compared by position, so every item after the insert counts as changed.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
