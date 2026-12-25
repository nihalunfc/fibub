// Figure for src/blog/guides/breast-pathology-report.md: Allred proportion score and ER status against the % of cells
// staining, from allredProportion() and erStatus() in src/lib/sci/breast.ts. Run: node scripts/blog-figures/breast-pathology-report-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { allredProportion, erStatus } from '../../src/lib/sci/breast.ts';

const ART = new URL('../../src/blog/guides/breast-pathology-report.md', import.meta.url);
// log10 of % from 0.1 % to 100 %, sampled finely, keeping only the change points.
const lx = Array.from({ length: 601 }, (_, i) => -1 + i * 0.005);
const pick = (f) => { const x = [], y = []; lx.forEach((v, i) => { const s = f(10 ** v); if (i === 0 || i === lx.length - 1 || s !== f(10 ** lx[i - 1])) { x.push(+v.toFixed(3)); y.push(s); } }); return { x, y }; };
const al = pick(allredProportion);
const er = pick((p) => ({ negative: 0, low: 1, positive: 2 })[erStatus(p)]);
const svg = chart({
  title: 'Allred proportion score and ER status by % of cells staining', xLabel: 'Cells staining (%, log scale)', yLabel: 'Score',
  series: [{ name: 'Allred proportion score (0-5)', kind: 'step', ...al }, { name: 'ER status (0 negative, 1 low, 2 positive)', kind: 'step', ...er, dash: '5 4' }],
  xDomain: [-1, 2], yDomain: [0, 5.5], xTicks: [-1, 0, 1, 2], xFmt: (v) => String(+(10 ** v).toPrecision(2)), yTicks: [0, 1, 2, 3, 4, 5],
  vlines: [{ x: 0, text: '1 %' }, { x: 1, text: '10 %' }],
  desc: 'The Allred proportion score steps up at 1, 10, 33 and 66 per cent; ER is low positive from 1 to 10 per cent and positive above.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'allred', figure(svg, 'Allred proportion score (solid) and ER status (dashed) that the tool gives for staining from 0.1 % to 100 %, on a log scale. The intensity part of the Allred score (0 to 3) is added separately.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', al.x.map((v) => (10 ** v).toFixed(2)).join(' '));
