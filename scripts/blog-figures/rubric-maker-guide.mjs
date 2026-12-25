// Figure for src/blog/guides/rubric-maker.md. The scoring lives only inside src/tools/rubric-maker/Tool.astro,
// so max() and calc() are copied here line for line from that file (with levels and sel passed in).
// Run: node scripts/blog-figures/rubric-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/rubric-maker.md', import.meta.url);
// --- copied from src/tools/rubric-maker/Tool.astro ---
const max = (levels) => Math.max(0, ...levels.map((l) => l.pts));
function calc(levels, crit, sel) {
  const m = max(levels); let got = 0, n = 0;
  sel.forEach((s) => { if (s >= 0 && s < levels.length) { got += levels[s].pts; n++; } });
  const maxTotal = m * crit.length;
  return { got, n, maxTotal, pct: maxTotal > 0 ? (got / maxTotal) * 100 : 0 };
}
// --- end of copy ---
const L = (pts) => ['Excellent', 'Good', 'Fair', 'Needs work'].map((name, i) => ({ name, pts: pts[i] }));
const A = L([4, 3, 2, 1]), Z = L([3, 2, 1, 0]), crit = [1, 2, 3, 4];
const pct1 = (r) => Math.round(r.pct * 10) / 10;
console.log(JSON.stringify({ ex: calc(A, crit, [0, 1, 1, 2]), exZ: pct1(calc(Z, crit, [0, 1, 1, 2])), half: pct1(calc(A, crit, [0, 1, -1, -1])) }));
// Same level j in every row; x = 1 (Needs work) to 4 (Excellent).
const xs = [1, 2, 3, 4], idx = (x) => 4 - x;
const svg = chart({
  title: 'Score when every row gets the same level (4 criteria)', xLabel: 'Level reached in every row', yLabel: 'Percentage',
  series: [
    { name: 'Points 4-3-2-1', kind: 'line', x: xs, y: xs.map((x) => pct1(calc(A, crit, crit.map(() => idx(x))))) },
    { name: 'Points 3-2-1-0', kind: 'line', x: xs, y: xs.map((x) => pct1(calc(Z, crit, crit.map(() => idx(x))))), dash: '5 4' },
  ],
  xTicks: xs, xFmt: (t) => ['', 'Needs work', 'Fair', 'Good', 'Excellent'][t], xDomain: [0.7, 4.3], yDomain: [0, 100], yTicks: [0, 25, 50, 75, 100],
  desc: 'On a 4-3-2-1 scale the levels give 25, 50, 75 and 100 %; on a 3-2-1-0 scale 0, 33.3, 66.7 and 100 %.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'floor', figure(svg, 'calc() copied from the tool, for a four-criterion rubric where the student reaches the same level in every row, on two common point scales.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
