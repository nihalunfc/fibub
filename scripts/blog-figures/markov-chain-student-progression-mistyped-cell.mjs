// Figures for src/blog/discoveries/markov-chain-student-progression-mistyped-cell.md, made with the maths of the
// Markov chains tool (src/lib/sci/markov-chains.ts): exact rational P^n, absorption probabilities and expected steps.
// Run: node scripts/blog-figures/markov-chain-student-progression-mistyped-cell.mjs
import fs from 'node:fs';
import { parseChain, normaliseRows, classesOf, stationaryDistributions, absorption, exactPower } from '../../src/lib/sci/markov-chains.ts';
import { chart, figure, inject } from './svg.mjs';

const NAMES = '1,2,3,4,W,G';
// Transition matrices exactly as printed in the paper (Tables 3 and 4), states: years 1-4, W = withdrawn, G = graduated.
const T3 = [['0.2041', '0.9320', '0', '0', '0.04762', '0'], ['0', '0.0143', '0.9643', '0', '0.02142', '0'], ['0', '0', '0.0072', '0.9856', '0.0072', '0'], ['0', '0', '0', '0.0088', '0.0175', '0.9737'], ['0', '0', '0', '0', '1', '0'], ['0', '0', '0', '0', '0', '1']];
const T4 = [['0.0076', '0.8588', '0', '0', '0.1336', '0'], ['0', '0.0041', '0.9836', '0', '0.0123', '0'], ['0', '0', '0.0038', '0.9885', '0.0077', '0'], ['0', '0', '0', '0.0311', '0.0117', '0.9572'], ['0', '0', '0', '0', '1', '0'], ['0', '0', '0', '0', '0', '1']];
// The paper's own n-step tables for the pure-science chain (Tables 13, 14, 15), transient rows only.
const NSTEP = {
  2: [[0.0004, 0.0323, 0.8987, 0, 0.0686, 0], [0, 0.0002, 0.0207, 0.9504, 0.0287, 0], [0, 0, 0, 0.0157, 0.0245, 0.9597], [0, 0, 0, 0, 0.0177, 0.9822]],
  3: [[0, 0.0009, 0.0376, 0.8858, 0.0757, 0], [0, 0, 0.0003, 0.0288, 0.0455, 0.9254], [0, 0, 0, 0.0001, 0.0248, 0.9750], [0, 0, 0, 0, 0.0177, 0.9823]],
  4: [[0, 0, 0.0011, 0.0449, 0.0916, 0.8624], [0, 0, 0, 0.0006, 0.0460, 0.9534], [0, 0, 0, 0, 0.0248, 0.9752], [0, 0, 0, 0, 0.0177, 0.9823]],
};
// Gender-split tables 5-8, as printed (transient rows only; the paper leaves the W and G rows out).
const SPLIT = {
  'Table 5, pure, male': [[0.0513, 0.8462, 0, 0, 0.1026, 0], [0, 0.0303, 0.9394, 0, 0.0303, 0], [0, 0, 0, 0.9630, 0.0370, 0], [0, 0, 0, 0, 0, 1]],
  'Table 6, pure, female': [[0.0093, 0.9630, 0, 0, 0.0278, 0], [0, 0.0093, 0.9720, 0, 0.0187, 0], [0, 0, 0.0089, 0.9911, 0, 0], [0, 0, 0, 0.0103, 0.0206, 0.9691]],
  'Table 7, applied, male': [[0, 0.8243, 0, 0, 0.1757, 0], [0, 0.0156, 0.9688, 0, 0.0156, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0.0286, 0, 0.9714]],
  'Table 8, applied, female': [[0.1064, 0.8723, 0, 0, 0.1170, 0], [0, 0, 0.9889, 0, 0.0111, 0], [0, 0, 0.0052, 0.9845, 0.0103, 0], [0, 0, 0, 0.0321, 0.0160, 0.9519]],
};

const txt = (M) => M.map((r) => r.join(' ')).join('\n');
const rowSum = (r) => r.reduce((a, b) => a + Number(b), 0);
const build = (M) => parseChain(NAMES, normaliseRows(txt(M)), false);

// ---- 1. Row sums, and what the tool says about the table as printed ----
console.log('Table 3 row sums :', T3.map((r) => rowSum(r).toFixed(5)).join('  '));
console.log('Table 4 row sums :', T4.map((r) => rowSum(r).toFixed(5)).join('  '));
for (const [label, M] of [['Table 3 as printed', T3], ['Table 4', T4]]) {
  try { parseChain(NAMES, txt(M), false); console.log(`${label}: accepted`); } catch (e) { console.log(`${label}: REFUSED -> ${e.message}`); }
}
for (const [label, M] of Object.entries(SPLIT)) console.log(`${label} row sums:`, M.map((r) => rowSum(r).toFixed(4)).join('  '));
console.log('Table 8 row 1: first cell forced by the row sum =', (1 - (0.8723 + 0.1170)).toFixed(4));

const T3fix = T3.map((r) => [...r]); T3fix[0][0] = '0.0204';
console.log('Table 3 repaired row sums:', T3fix.map((r) => rowSum(r).toFixed(6)).join('  '));
try { parseChain(NAMES, txt(T3fix), false); } catch (e) { console.log('Table 3 repaired, unscaled: REFUSED ->', e.message); }

const chains = { printed: build(T3), repaired: build(T3fix), applied: build(T4) };

// ---- 2. P^n against the paper's own n-step tables ----
const gaps = { printed: [], repaired: [] };
for (const n of [2, 3, 4]) {
  for (const key of ['printed', 'repaired']) {
    const Pn = exactPower(chains[key].P, n);
    let worst = 0, cells = 0;
    NSTEP[n].forEach((row, i) => row.forEach((v, j) => { cells++; const d = Math.abs(Pn[i][j].toNumber() - v); if (d > worst) worst = d; }));
    gaps[key].push(worst);
    console.log(`P^${n} (${key}): ${cells} cells, largest gap ${worst.toExponential(2)}`);
  }
}

// ---- 3. Absorption probabilities and expected years ----
const PAPER_G = { repaired: [90.76, 95.40, 97.52, 98.23], applied: [83.80, 96.82, 98.04, 98.80] };
const abs = {};
for (const [key, c] of Object.entries(chains)) {
  const cls = classesOf(c), st = stationaryDistributions(c, cls), ab = absorption(c, cls, st);
  const kG = ab.closedClasses.findIndex((s) => s.includes(5));
  abs[key] = { grad: ab.probs.map((r) => r[kG].toNumber() * 100), steps: ab.steps.map((q) => q.toNumber()) };
  console.log(`${key}: graduation % ${abs[key].grad.map((x) => x.toFixed(2)).join(' ')} | expected years ${abs[key].steps.map((x) => x.toFixed(4)).join(' ')}`);
}
for (const key of ['repaired', 'applied']) console.log(`${key}: largest gap to the paper's printed graduation percentages = ${Math.max(...abs[key].grad.map((g, i) => Math.abs(g - PAPER_G[key][i]))).toFixed(3)} percentage points`);

// ---- figures ----
const years = [1, 2, 3, 4];
let md = fs.readFileSync(new URL('../../src/blog/discoveries/markov-chain-student-progression-mistyped-cell.md', import.meta.url), 'utf8');

md = inject(md, 'nstep', figure(chart({
  title: 'Which reading of the matrix reproduces the paper\'s own n-step tables',
  xLabel: 'n (years ahead)', yLabel: 'largest gap, log scale',
  xTicks: [2, 3, 4], xFmt: (v) => String(v),
  yDomain: [-5, -0.5], yTicks: [-5, -4, -3, -2, -1], yFmt: (v) => (v === -5 ? '10⁻⁵' : v === -4 ? '10⁻⁴' : v === -3 ? '10⁻³' : v === -2 ? '10⁻²' : '10⁻¹'),
  series: [
    { name: 'cell = 0.2041', x: [2, 3, 4], y: gaps.printed.map((g) => Math.log10(g)), kind: 'line' },
    { name: 'cell = 0.0204', x: [2, 3, 4], y: gaps.repaired.map((g) => Math.log10(g)), kind: 'line', dash: '5 3' },
  ],
  hlines: [{ y: Math.log10(5e-5), text: 'half a unit in the last printed place' }],
  desc: 'Largest difference between the tool\'s exact P^n and the paper\'s printed n-step tables, for the two readings of the first cell.',
}), 'Largest difference between the tool’s exact P², P³ and P⁴ and the paper’s own printed n-step tables (24 cells each). Reading the first cell as 0.0204 lands inside the printed rounding; reading it as 0.2041 misses by more than a tenth.'));

md = inject(md, 'absorb', figure(chart({
  title: 'Chance of graduating, by the year a student is in',
  xLabel: 'year of study at the start', yLabel: 'probability of graduating',
  xTicks: years, xFmt: (v) => String(v), yDomain: [0.82, 1],
  series: [
    { name: 'pure, tool', x: years, y: abs.repaired.grad.map((x) => x / 100), kind: 'line' },
    { name: 'applied, tool', x: years, y: abs.applied.grad.map((x) => x / 100), kind: 'line', dash: '5 3' },
    { name: 'paper', x: [...years, ...years], y: [...PAPER_G.repaired, ...PAPER_G.applied].map((x) => x / 100), kind: 'dots', size: 3 },
  ],
  desc: 'Absorption probabilities into the graduated state from each year of study, for both programmes, with the paper\'s printed percentages as dots.',
}), 'Absorption probabilities into “graduated”, worked out from the repaired matrices by the tool, against the percentages the paper prints (dots). Every pair agrees to 0.02 percentage points.'));

fs.writeFileSync(new URL('../../src/blog/discoveries/markov-chain-student-progression-mistyped-cell.md', import.meta.url), md);
console.log('charts written');
