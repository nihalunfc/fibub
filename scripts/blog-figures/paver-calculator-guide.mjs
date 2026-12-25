// Figure for src/blog/guides/paver-calculator.md, made with the Paver calculator's own maths
// (src/lib/everyday/paver-calculator.ts: areaPerim, pavers).
// Run: node scripts/blog-figures/paver-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { areaPerim, pavers } from '../../src/lib/everyday/paver-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/paver-calculator.md', import.meta.url);
// Worked example (our own): a 4 m x 3 m patio, 200 x 100 mm pavers, 3 mm joints, herringbone (10% waste),
// 100 mm gravel base with 20% compaction allowance, 25 mm sand, the tool's default densities.
const base = { pl: 0.2, pw: 0.1, baseD: 0.1, sandD: 0.025, compact: 20, baseDens: 1.5, sandDens: 1.6 };
const ap = areaPerim('rect', 4, 3, 0, 0);
const r = pavers({ ...ap, ...base, joint: 0.003, waste: 10 });
console.log(ap, r, 'no joint', pavers({ ...ap, ...base, joint: 0, waste: 10 }).count, 'straight 5%', pavers({ ...ap, ...base, joint: 0.003, waste: 5 }).count);
const ell = areaPerim('ell', 5, 4, 2, 1.5);
console.log('L', ell, pavers({ ...ell, ...base, joint: 0.003, waste: 10 }).count);

// Figure: pavers to buy for the same patio as the joint widens, for the three waste levels.
const js = Array.from({ length: 11 }, (_, i) => i); // mm
const fig = chart({
  title: 'Pavers to buy for a 4 m × 3 m patio (200 × 100 mm pavers)', xLabel: 'Joint width (mm)', yLabel: 'Pavers to buy',
  series: [15, 10, 5, 0].map((w) => ({ name: w ? `${w}% waste` : 'No waste (exact fill)', kind: 'line', dash: w ? undefined : '4 4', x: js, y: js.map((j) => w ? pavers({ ...ap, ...base, joint: j / 1000, waste: w }).count : +pavers({ ...ap, ...base, joint: j / 1000, waste: 0 }).exact.toFixed(1)) })),
  xDomain: [0, 10], yDomain: [500, 720], height: 280,
  desc: 'With no joint the patio needs 600 pavers before waste; with 10 mm joints it needs about 519. Waste for cuts adds 5 to 15 percent on top.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'joints', figure(fig, 'Figure 1. Pavers to buy for the example patio as the joint between them widens, worked out with the calculator\'s own formula: area ÷ ((length + joint) × (width + joint)), plus waste, rounded up. Wider joints and straighter patterns both mean fewer pavers.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB', pavers({ ...ap, ...base, joint: 0.01, waste: 0 }).exact);
