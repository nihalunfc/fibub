// Figures for src/blog/discoveries/social-anxiety-scale-cfa-second-order-chi-square-below-first-order.md
// Every number comes from src/lib/sci/cfa-model.ts (the Confirmatory factor analysis tool's maths) applied to the
// model-implied correlation matrix built from the paper's published standardised loadings and factor correlations.
import { readFileSync, writeFileSync } from 'node:fs';
import { analyse } from '../../src/lib/sci/cfa-model.ts';
import { chart, figure, inject } from './svg.mjs';

// ---- paper's published values (Tables 3 and 4) ----
const LOADINGS = { SCA: [0.78, 0.84, 0.77, 0.81, 0.64, 0.84, 0.84], PCA: [0.83, 0.88, 0.61, 0.70, 0.47], IA: [0.85, 0.84, 0.75, 0.80, 0.88, 0.78], SEA: [0.73, 0.85, 0.80] };
const PUB = { SCA: { ave: 0.62, cr: 0.88, alpha: 0.92, omega: 0.89 }, PCA: { ave: 0.51, cr: 0.73, alpha: 0.82, omega: 0.80 }, IA: { ave: 0.66, cr: 0.89, alpha: 0.92, omega: 0.89 }, SEA: { ave: 0.63, cr: 0.77, alpha: 0.83, omega: 0.79 } };
const FN = Object.keys(LOADINGS);
const PHI = [[1, 0.55, 0.55, 0.73], [0.55, 1, 0.36, 0.52], [0.55, 0.36, 1, 0.54], [0.73, 0.52, 0.54, 1]];
const N = 320;

// ---- our reconstruction: the correlation matrix the published model implies ----
export function impliedMatrix() {
  const names = [], fac = [], lam = [];
  let k = 0;
  for (const [f, L] of Object.entries(LOADINGS)) L.forEach((v) => { names.push('i' + ++k); fac.push(f); lam.push(v); });
  const p = names.length;
  const S = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => (a === b ? 1 : lam[a] * lam[b] * PHI[FN.indexOf(fac[a])][FN.indexOf(fac[b])])));
  const model = FN.map((f) => `${f} =~ ${names.filter((_, i) => fac[i] === f).join(' + ')}`).join('\n');
  return { names, S, model, lam, fac };
}

const imp = impliedMatrix();
const first = analyse(imp.model, { cov: { names: imp.names, S: imp.S, N } }, { scaling: 'std', correlated: true });
const second = analyse('G =~ SCA + PCA + IA + SEA', { cov: { names: FN, S: PHI, N } }, { scaling: 'std', correlated: true });
const rel = Object.fromEntries(first.rel.map((r) => [r.factor, r]));

// ---- figure 1: reliability coefficients per dimension ----
const x = [1, 2, 3, 4];
const fig1 = chart({
  title: 'Reliability of the four dimensions',
  xLabel: 'Dimension (items in brackets)',
  yLabel: 'Coefficient',
  width: 560, height: 300,
  xDomain: [0.7, 4.3], yDomain: [0.68, 0.96],
  xTicks: x, xFmt: (t) => ['share (7)', 'privacy (5)', 'interact (6)', 'self (3)'][t - 1] ?? '',
  yTicks: [0.7, 0.75, 0.8, 0.85, 0.9, 0.95],
  series: [
    { name: 'Tool omega', x, y: FN.map((f) => rel[f].omega), kind: 'dots', size: 4.5 },
    { name: 'Paper omega', x, y: FN.map((f) => PUB[f].omega), kind: 'dots', size: 3.4 },
    { name: 'Paper CR', x, y: FN.map((f) => PUB[f].cr), kind: 'dots', size: 3.4 },
    { name: 'Paper alpha', x, y: FN.map((f) => PUB[f].alpha), kind: 'dots', size: 3.4 },
  ],
  desc: 'For each of the four dimensions, the omega implied by the published loadings sits above the paper’s own omega, CR and alpha columns.',
});

// ---- figure 2: chi-square against degrees of freedom for the two nested models ----
const floor = first.df === 183 ? 381 : 381; // the first-order model's published chi-square
const dfs = [183, 184, 185, 186];
const fig2 = chart({
  title: 'A nested model cannot fall below 381',
  xLabel: 'Degrees of freedom',
  yLabel: 'Chi-square',
  width: 560, height: 300,
  xDomain: [182.5, 186], yDomain: [340, 395],
  xTicks: [183, 184, 185, 186],
  yTicks: [340, 350, 360, 370, 380, 390],
  series: [
    { name: 'Floor', x: dfs, y: dfs.map(() => floor), kind: 'line', dash: '5 4' },
    { name: 'Published', x: [183, 185], y: [381, 351], kind: 'dots', size: 5 },
    { name: 'Tool', x: [185], y: [381 + second.chi2], kind: 'dots', size: 5 },
  ],
  desc: 'The first-order model sits at 381 on 183 degrees of freedom. The published hierarchical model is plotted at 351 on 185, below the floor that nesting imposes, while the tool puts it at about 382.',
});

// ---- figure 3: Fornell-Larcker, root AVE against the largest correlation ----
const maxR = FN.map((_, i) => Math.max(...PHI[i].filter((_, j) => j !== i)));
const fig3 = chart({
  title: 'Discriminant validity: root AVE against the largest correlation',
  xLabel: 'Dimension',
  yLabel: 'Value',
  width: 560, height: 300,
  xDomain: [0.7, 4.3], yDomain: [0.3, 0.9],
  xTicks: x, xFmt: (t) => ['share', 'privacy', 'interact', 'self'][t - 1] ?? '',
  yTicks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
  series: [
    { name: 'Root AVE', x, y: FN.map((f) => rel[f].sqrtAve), kind: 'dots', size: 4.5 },
    { name: 'Largest r', x, y: maxR, kind: 'dots', size: 4.5 },
  ],
  desc: 'Each dimension’s square root of average variance extracted sits above the largest correlation it has with another dimension, most tightly for shared-content and self-evaluation anxiety.',
});

const file = new URL('../../src/blog/discoveries/social-anxiety-scale-cfa-second-order-chi-square-below-first-order.md', import.meta.url);
let md = readFileSync(file, 'utf8');
md = inject(md, 'rel', figure(fig1, `Figure 1. Reliability of the four dimensions. The filled points are the coefficient omega that the paper's own standardised loadings imply, computed by the Confirmatory factor analysis tool on the model-implied correlation matrix (our reconstruction). The smaller points are the paper's printed omega, CR and ordinal alpha columns. Omega and CR are the same formula, and neither can fall below alpha for the model that was fitted.`));
md = inject(md, 'nest', figure(fig2, `Figure 2. Chi-square against degrees of freedom for the two nested models. The dashed line is the first-order model's published chi-square of 381, which the hierarchical model cannot go below because it only adds constraints. The published hierarchical value of 351 lies beneath it; fitting the second-order layer to the paper's published factor correlations puts it at ${(381 + second.chi2).toFixed(1)}.`));
md = inject(md, 'fl', figure(fig3, `Figure 3. The Fornell-Larcker comparison drawn. Each dimension's square root of average variance extracted (from the tool) against the largest correlation it has with another dimension (from the paper). All four pass; shared-content and self-evaluation anxiety pass by about 0.06.`));
writeFileSync(file, md);

console.log('first-order on implied matrix: df', first.df, 'chi2', first.chi2.toExponential(2), 'srmr', first.srmr.toExponential(2));
console.log('second-order layer: chi2', second.chi2.toFixed(4), 'df', second.df, 'p', second.p.toFixed(4), 'loadings', second.rows.filter((r) => r.group === 'loading').map((r) => r.std.toFixed(4)).join(' '));
for (const f of FN) console.log(f, 'omega', rel[f].omega.toFixed(4), 'alpha', rel[f].alpha.toFixed(4), 'ave', rel[f].ave.toFixed(4), 'sqrtAve', rel[f].sqrtAve.toFixed(4));
console.log('figures written');
