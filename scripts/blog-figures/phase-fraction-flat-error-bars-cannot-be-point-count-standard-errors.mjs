// Figures for src/blog/discoveries/phase-fraction-flat-error-bars-cannot-be-point-count-standard-errors.md, made with
// the maths of the Phase fraction tool (src/lib/sci/phasefrac.ts: pointCount) and src/lib/sci/stats.ts (tInv).
// Run: node scripts/blog-figures/phase-fraction-flat-error-bars-cannot-be-point-count-standard-errors.mjs
import fs from 'node:fs';
import { pointCount } from '../../src/lib/sci/phasefrac.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/phase-fraction-flat-error-bars-cannot-be-point-count-standard-errors.md', import.meta.url);

// From the paper: Pashangeh et al. (2021), Metals 11(6): 855, doi:10.3390/met11060855 (CC BY 4.0). Quadruple-step
// colour etch, light microscope: retained austenite 13.4 %, martensite 18.5 %, bainite 68.1 %, each quoted +/- 2.5;
// EBSD 15.3 +/- 1.5 %, XRD 18.0 +/- 1.0 %; at least five 200 x 200 micrometre fields, in the manner of ASTM E562.
const PHASES = [{ name: 'Retained austenite 13.4 %', p: 0.134 }, { name: 'Martensite 18.5 %', p: 0.185 }, { name: 'Bainite 68.1 %', p: 0.681 }];
const QUOTED_PP = 2.5; // the flat uncertainty the paper gives every light-microscopy number
const RA_TARGET = 10; // per cent relative accuracy, a common point-counting target (a convention, not a rule)
const Z = 1.96;

// The tool's own point count, run on a classified array whose grid points hit phase 0 the required number of times.
// Every standard error plotted below is a return value of pointCount, not a formula typed into the chart.
const W = 320, H = 320, R = { x0: 0, y0: 0, x1: W, y1: H };
function counted(p, nx, ny) {
  const N = nx * ny, hits = Math.round(p * N);
  const c = new Uint8Array(W * H).fill(1);
  let k = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (k < hits) c[Math.floor((j + 0.5) * (H / ny)) * W + Math.floor((i + 0.5) * (W / nx))] = 0;
    k++;
  }
  const pc = pointCount(c, W, R, 2, nx, ny);
  return { p: pc.p[0], se: pc.se[0], N: pc.N };
}
// A square grid with about N points, so pointCount sees a real nx x ny grid.
const gridFor = (N) => Math.max(2, Math.round(Math.sqrt(N)));
const seAt = (p, N) => { const g = gridFor(N); return counted(p, g, g); };

// Figure 1: the standard error against the phase fraction, for three grid sizes.
const FRACS = Array.from({ length: 97 }, (_, i) => 0.02 + i * 0.01);
const fig1 = chart({
  title: 'A point count’s error depends on the fraction it measures',
  xLabel: 'Phase fraction (%)', yLabel: 'Point-count standard error (percentage points)',
  series: [121, 361, 2500].map((N) => ({ name: `${gridFor(N) ** 2} points`, kind: 'line', x: FRACS.map((p) => 100 * p), y: FRACS.map((p) => +(100 * seAt(p, N).se).toFixed(4)) })),
  xDomain: [0, 100], yDomain: [0, 5.2],
  hlines: [{ y: QUOTED_PP, text: `the paper’s flat ± ${QUOTED_PP}` }],
  vlines: PHASES.map((q, i) => ({ x: 100 * q.p, text: `${(100 * q.p).toFixed(1)}`, dy: i * 16, left: i === 2 })),
  desc: 'The binomial standard error of a point count against the phase fraction, for 121, 361 and 2500 points. It peaks at 50 per cent and falls towards both ends, so one flat error bar cannot serve three different fractions measured on the same images.',
  height: 290,
});

// Figure 2: relative accuracy against the number of points, for the paper's three fractions.
const NS = Array.from({ length: 60 }, (_, i) => Math.round(25 * 10 ** ((i * 2.3) / 59)));
const relAcc = (p, N) => (100 * Z * seAt(p, N).se) / p;
const fig2 = chart({
  title: 'How many points each phase needs',
  xLabel: 'Points counted (all fields together)', yLabel: 'Relative accuracy, 95 % (%)',
  series: PHASES.map((q) => ({ name: q.name.split(' ')[0], kind: 'line', x: NS.map((n) => Math.log10(gridFor(n) ** 2)), y: NS.map((n) => +relAcc(q.p, n).toFixed(4)) })),
  xDomain: [Math.log10(25), Math.log10(5000)], yDomain: [0, 42],
  xTicks: [25, 50, 100, 250, 500, 1000, 2500, 5000].map((v) => Math.log10(v)), xFmt: (v) => String(Math.round(10 ** v)),
  hlines: [{ y: RA_TARGET, text: `${RA_TARGET} % target` }],
  desc: 'Relative accuracy at 95 per cent confidence against the number of points counted, for phases at 13.4, 18.5 and 68.1 per cent. The 68 per cent phase reaches a 10 per cent relative accuracy at about 180 points, the 13.4 per cent phase only at about 2500.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'se', figure(fig1, `Figure 1. The point-count standard error the Phase fraction tool reports, against the fraction being measured, for three grid sizes. The dashed horizontal line is the flat ± 2.5 the paper quotes for every light-microscopy value; the vertical lines are its three quadruple-step fractions. No single grid puts all three on the flat line. Not the paper's data.`));
md = inject(md, 'points', figure(fig2, `Figure 2. Relative accuracy (the 95 % interval as a percentage of the fraction) against the number of points counted, from the same tool, for the paper's three phases. A minor phase costs an order of magnitude more points than a major one for the same relative accuracy.`));
fs.writeFileSync(ART, md);

const Nfor = (p, sePp) => (p * (1 - p)) / (sePp / 100) ** 2;
for (const q of PHASES) {
  const n1 = Nfor(q.p, QUOTED_PP), c = seAt(q.p, Math.round(n1));
  console.log(`${q.name}: ${n1.toFixed(1)} points for a ${QUOTED_PP} pp SE (tool at ${c.N} points: ${(100 * c.se).toFixed(3)} pp); relative accuracy at ${QUOTED_PP} pp = ${(QUOTED_PP / q.p).toFixed(2)} %; points for ${RA_TARGET} % = ${(Z ** 2 * (1 - q.p) / q.p / (RA_TARGET / 100) ** 2).toFixed(0)}`);
}
console.log('SE at 2500 points:', PHASES.map((q) => +(100 * seAt(q.p, 2500).se).toFixed(4)), 'ratio bainite/austenite', (seAt(0.681, 2500).se / seAt(0.134, 2500).se).toFixed(4));
console.log('SE at 68.1 % with 125 points (11x11=121):', (100 * counted(0.681, 11, 11).se).toFixed(3), 'pp; with a 9x9 grid on 5 fields (405 -> 20x20=400):', (100 * counted(0.681, 20, 20).se).toFixed(3), 'pp');
console.log('exact: 125 points ->', (100 * Math.sqrt(0.681 * 0.319 / 125)).toFixed(2), 'pp; 405 points ->', (100 * Math.sqrt(0.681 * 0.319 / 405)).toFixed(2), 'pp');
console.log('t(4, 0.975) =', tInv(0.975, 4).toFixed(5), '; a +/-2.5 interval over 5 fields needs s =', (2.5 * Math.sqrt(5) / tInv(0.975, 4)).toFixed(4), 'pp');
console.log('three independent 2.5 pp errors on a closed set would give', (2.5 * Math.sqrt(3)).toFixed(3), 'pp on a sum that is exactly 100');
const sig = (d, a, b) => d / Math.hypot(a, b);
console.log('method pairs in sigma: XRD-LOM', sig(18.0 - 13.4, 1, 2.5).toFixed(2), ', XRD-EBSD', sig(18.0 - 15.3, 1, 1.5).toFixed(2), ', EBSD-LOM', sig(15.3 - 13.4, 1.5, 2.5).toFixed(2));
console.log('row sums:', Object.entries({ 'nital': [91.8, 8.2], 'Marble': [66, 34], 'Double I': [10, 58, 32], 'Double II': [11.5, 51, 37.5], 'Triple': [12.8, 15, 72.2], 'Quadruple': [13.4, 18.5, 68.1], 'FE-SEM': [63.7, 36.3], 'EBSD': [15.3, 84.7], 'XRD': [18.0, 82.0] }).map(([k, v]) => `${k} ${v.reduce((a, b) => a + b, 0).toFixed(1)}`).join(', '));
