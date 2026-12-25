// Figures and numbers for src/blog/discoveries/runaway-black-holes-quasars-dust-velocity-correlation-0-13-line-width-and-half-merged-estimate-checked.md, made with the Correlation matrix
// (src/lib/sci/correlation-matrix.ts) and the Regression workbench (src/lib/sci/regression.ts).
// Run: node scripts/blog-figures/runaway-black-holes-quasars-dust-velocity-correlation-0-13-line-width-and-half-merged-estimate-checked.mjs
const SLUG = 'runaway-black-holes-quasars-dust-velocity-correlation-0-13-line-width-and-half-merged-estimate-checked';
import fs from 'node:fs';
import { corrMatrix, pearsonR, pT } from '../../src/lib/sci/correlation-matrix.ts';
import { ols, design, readTable } from '../../src/lib/sci/regression.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);
// From the paper (Becsy et al. 2026, MNRAS 550, stag1367, CC BY): sample sizes, correlations and the predicted 0.28.
const N = 104688, PRED = 0.28;
const p = (r, n) => pT(r * Math.sqrt((n - 2) / (1 - r * r)), n - 2);
const ci = (r, n) => [-1, 1].map((k) => Math.tanh(Math.atanh(r) + (k * 1.959964) / Math.sqrt(n - 3)).toFixed(4));
for (const [name, r, n] of [['Hb Spearman', 0.118, N], ['Hb Pearson', 0.133, N], ['[O III]', -0.0028, 58090], ['[O II]', -0.0035, 62978], ['Ca II', -0.107, 41937]]) console.log(name, r, 'p', p(r, n), 'ci', ci(r, n), 'r2 %', (100 * r * r).toFixed(2));
let rc = 0.001; while (p(rc, N) > 1e-10) rc += 1e-5; console.log('r giving p = 1e-10:', rc.toFixed(4));
const partial = (ab, ac, bc) => (ab - ac * bc) / Math.sqrt((1 - ac * ac) * (1 - bc * bc));
console.log('partial at 0.1..0.4', [0.1, 0.2, 0.3, 0.4].map((c) => [c, partial(0.133, 0.334, c).toFixed(3), partial(0.118, 0.327, c).toFixed(3)]), 'zero at', 0.133 / 0.334, 0.118 / 0.327);
console.log('share', 0.133 / PRED, 0.118 / PRED, 'rate', [1e7, 1e8].map((t) => 0.5 / t), 'kpc in 10 Myr at 1000 km/s', (1000 * 1e7 * 3.15576e7) / 3.0857e16, 'angstrom', [45, 70, 300, 2700].map((v) => ((4862.7 * v) / 299792.458).toFixed(1)));

// Made-up quasar populations: recoiling ones have r = 0.28 between speed and redness, the rest have none.
let seed = 1367; const u = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
const pop = (f, shift, noise) => { const x = [], y = []; for (let i = 0; i < N; i++) { const rec = u() < f, a = g(), b = rec ? PRED * a + Math.sqrt(1 - PRED * PRED) * g() : g(), d = rec ? 0 : shift; x.push(a - d + noise * g()); y.push(b - d); } return pearsonR(x, y); };
const fs0 = Array.from({ length: 11 }, (_, i) => i / 10), noiseSd = 1; // noise as large as the true spread
const theory = (f, d, nz) => { const w = f * (1 - f) * d * d; return (PRED * f + w) / Math.sqrt((1 + w + nz * nz) * (1 + w)); };
const solve = (d, nz) => { for (let f = 0; f <= 1; f += 0.0005) if (theory(f, d, nz) >= 0.133) return f; return NaN; };
const sims = { same: fs0.map((f) => pop(f, 0, 0)), slower: fs0.map((f) => pop(f, 0.5, 0)), noisy: fs0.map((f) => pop(f, 0, noiseSd)) };
console.log(Object.fromEntries(Object.entries(sims).map(([k, v]) => [k, v.map((r) => r.toFixed(3)).join(' ')])));
console.log('share giving 0.133: same', solve(0, 0), 'slower/bluer rest', solve(0.5, 0), 'noise SD half', solve(0, 0.5), 'noise SD equal', solve(0, 1));

// The table for "Check it yourself" (made up; width drives both columns).
const TABLE = "width,speed,redness\n20,200,-0.12\n25,80,0.12\n30,180,-0.21\n35,210,-0.19\n40,280,-0.09\n45,160,-0.22\n50,220,-0.17\n55,240,0.25\n60,270,0.23\n65,320,0.36\n70,250,0.31\n75,270,0.09";
const t = readTable(TABLE), cols = t.headers.map((_, j) => t.rows.map((r) => +r[j]));
const M = corrMatrix(t.headers, cols, 'pearson', 'none'); console.log(t.headers, M.r.map((r) => r.map((v) => v.toFixed(3))), M.p.map((r) => r.map((v) => v.toFixed(3))));
for (const xs of [['speed'], ['speed', 'width']]) console.log(xs, ols(design(t, { kind: 'linear', y: 'redness', xs, intercept: true })).coefs.map((c) => [c.name, c.est.toPrecision(3), c.p.toFixed(3)]));

const cs = Array.from({ length: 51 }, (_, i) => i / 100);
const fig1 = chart({
  title: 'What is left once line width is held fixed', xLabel: 'Correlation of redness with line width (not reported)', yLabel: 'Speed–redness correlation left',
  series: [{ name: 'from Pearson 0.133', x: cs, y: cs.map((c) => partial(0.133, 0.334, c)), colour: 'var(--c-blog)' }, { name: 'from Spearman 0.118', x: cs, y: cs.map((c) => partial(0.118, 0.327, c)), colour: 'var(--c-tools)', dash: '6 4' }],
  xDomain: [0, 0.5], yDomain: [-0.06, 0.16], yTicks: [-0.05, 0, 0.05, 0.1, 0.15], xTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], hlines: [{ y: 0, text: '' }],
  desc: 'Partial correlation between speed and redness after holding line width fixed, for every possible correlation between redness and width. It starts at 0.14 and 0.12 and reaches zero at 0.40 and 0.36.', height: 290,
});
const fine = Array.from({ length: 21 }, (_, i) => i / 20), mk = (name, d, nz, colour, dash, sim) => [{ name, x: fine.map((v) => v * 100), y: fine.map((f) => theory(f, d, nz)), colour, dash }, { x: fs0.map((v) => v * 100), y: sim, kind: 'dots', size: 3, colour }];
const fig2 = chart({
  title: 'How many recoiling quasars does 0.13 need?', xLabel: 'Share of quasars that are recoiling (%)', yLabel: 'Correlation of the whole sample',
  series: [...mk('others slower, bluer', 0.5, 0, 'var(--c-blog)', '2 3', sims.slower), ...mk('others alike', 0, 0, 'var(--ink)', undefined, sims.same), ...mk('noisy speeds', 0, noiseSd, 'var(--c-tools)', '6 4', sims.noisy)],
  xDomain: [0, 100], yDomain: [-0.01, 0.3], xTicks: [0, 20, 40, 60, 80, 100], yTicks: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3], hlines: [{ y: 0.133, text: '' }],
  desc: 'Correlation of a made-up quasar sample against the share that is recoiling, in three cases. The measured 0.133 (dashed grey line) needs 47.5 percent if the other quasars are alike, fewer if they are slower and bluer, more if the speeds are noisy.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'partial', figure(fig1, 'Figure 1. Our calculation from the paper’s correlations. If redder quasars also had broader lines, with a correlation near 0.36 to 0.40, line width alone would account for the whole signal. The paper does not report that number.'));
md = inject(md, 'share', figure(fig2, 'Figure 2. Made-up samples of 104,688 quasars (dots) and the formula (lines). The grey dashed line is the measured 0.133. The share it implies depends on what the quasars that are not recoiling look like.'));
fs.writeFileSync(ART, md);
