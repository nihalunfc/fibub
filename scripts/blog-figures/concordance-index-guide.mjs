// Figure for src/blog/guides/concordance-index.md: Harrell's and Uno's C as censoring rises, from harrell(), uno() and
// rng() in src/lib/sci/cindex.ts. Simulated: score x ~ N(0,1), event time exponential with hazard 0.1 exp(0.8 x),
// censoring uniform on (0, cmax). 400 people, 20 studies per point. Run: node scripts/blog-figures/concordance-index-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { harrell, uno, rng } from '../../src/lib/sci/cindex.ts';

const ART = new URL('../../src/blog/guides/concordance-index.md', import.meta.url);
function sim(n, cmax, seed) {
  const R = rng(seed), rows = [];
  for (let i = 0; i < n; i++) {
    const x = Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
    const t = -Math.log(1 - R()) / (0.1 * Math.exp(0.8 * x)), c = R() * cmax;
    rows.push({ t: Math.min(t, c), e: t <= c ? 1 : 0, s: x });
  }
  return rows;
}
const levels = [1e9, 60, 30, 20, 12, 8, 5, 3.5], K = 20, pts = [];
for (const cmax of levels) {
  let h = 0, u = 0, cen = 0;
  for (let k = 0; k < K; k++) { const r = sim(400, cmax, k + 1); h += harrell(r).c; u += uno(r, 2.5).c; cen += r.filter((x) => !x.e).length / r.length; }
  pts.push({ cen: +(100 * cen / K).toFixed(1), h: +(h / K).toFixed(4), u: +(u / K).toFixed(4) });
}
const svg = chart({
  title: "Harrell's and Uno's C as censoring rises", xLabel: 'People censored (%)', yLabel: 'C-index (mean of 20 studies)',
  series: [{ name: "Harrell's C", kind: 'line', x: pts.map((p) => p.cen), y: pts.map((p) => p.h) }, { name: "Uno's C (tau 2.5)", kind: 'line', x: pts.map((p) => p.cen), y: pts.map((p) => p.u), dash: '5 4' }, { name: 'points', kind: 'dots', x: pts.map((p) => p.cen), y: pts.map((p) => p.h) }],
  xDomain: [0, 90], yDomain: [0.68, 0.73], yTicks: [0.68, 0.69, 0.7, 0.71, 0.72, 0.73], yFmt: (v) => v.toFixed(2),
  desc: "Harrell's C rises from about 0.695 to about 0.713 as censoring goes from 0 to 80 per cent; Uno's C stays near 0.709.", height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cens', figure(svg, 'Mean C over 20 simulated studies of 400 people at each censoring level, computed with the tool\'s own code. Simulated data with a known true model, not a real study.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', JSON.stringify(pts));
