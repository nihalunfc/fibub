// Figures for src/blog/discoveries/w-class-nonlocality-bound-needs-a-zero-amplitude.md, made with the maths of the
// Density matrices tool (src/lib/sci/density-matrices.ts). The Horodecki nonlocality parameter M is built here out
// of the tool's own complex-matrix primitives (fromRows, kron, mul, trace, eigH) and its partialTrace.
// Run: node scripts/blog-figures/w-class-nonlocality-bound-needs-a-zero-amplitude.mjs
import fs from 'node:fs';
import * as D from '../../src/lib/sci/density-matrices.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/w-class-nonlocality-bound-needs-a-zero-amplitude.md', import.meta.url);

// Closed forms stated in the paper: Kalaga, J. K., Leonski, W. and Perina, J. Jr (2024), Entropy 26(12): 1107,
// doi:10.3390/e26121107 (CC BY 4.0, licence from Crossref). For a single-excitation three-qubit state with
// populations P001, P010, P100, their Eqs. (12) and (13) give the pair nonlocality parameters, and Eq. (14)
// gives M_ij = 2 - M_jk. Bell-CHSH is violated when M > 1.
const Mpaper = (Pa, Pb, Pc) => Math.max((Pa - Pb - Pc) ** 2 + 4 * Pb * Pc, 8 * Pb * Pc); // the pair that excludes Pa
const M12p = (p1, p2, p3) => Mpaper(p1, p2, p3);
const M13p = (p1, p2, p3) => Mpaper(p2, p1, p3);
const M23p = (p1, p2, p3) => Mpaper(p3, p2, p1);

// --- the Horodecki parameter straight from the density matrix, with the tool's own primitives
const PAULI = [
  D.fromRows([[[0, 0], [1, 0]], [[1, 0], [0, 0]]]),   // sigma_x
  D.fromRows([[[0, 0], [0, -1]], [[0, 1], [0, 0]]]),  // sigma_y
  D.fromRows([[[1, 0], [0, 0]], [[0, 0], [-1, 0]]]),  // sigma_z
];
function horodeckiM(rho2) {
  const T = PAULI.map((a) => PAULI.map((b) => D.trace(D.mul(rho2, D.kron(a, b)))));
  const G = [0, 1, 2].map((i) => [0, 1, 2].map((j) => [0, 1, 2].reduce((s, k) => s + T[k][i] * T[k][j], 0)));
  const w = D.eigH(D.fromRows(G.map((r) => r.map((v) => [v, 0])))).values.slice().sort((a, b) => b - a);
  return w[0] + w[1];
}
// |psi> = c001|001> + c010|010> + c100|100>, amplitude index = 4 q1 + 2 q2 + q3
function stateOf(p1, p2, p3) {
  const amp = ['0', '0', '0', '0', '0', '0', '0', '0'];
  const cl = (x) => Math.sqrt(Math.max(0, x));
  amp[1] = String(cl(p1)); amp[2] = String(cl(p2)); amp[4] = String(cl(p3));
  return D.buildState(amp.join(' '), 'ket', 8);
}
const pairs = { '12': [0, 1], '13': [0, 2], '23': [1, 2] };
const pair = (rho, which) => D.partialTrace(rho, [2, 2, 2], pairs[which]);

// --- check the paper's closed forms against the density matrices, on a grid of states
const tests = [];
for (let i = 0; i <= 20; i++) for (let j = 0; i + j <= 20; j++) {
  const p1 = i / 20, p2 = j / 20, p3 = 1 - p1 - p2;
  const rho = stateOf(p1, p2, p3);
  tests.push({
    p: [p1, p2, p3],
    d12: Math.abs(horodeckiM(pair(rho, '12')) - M12p(p1, p2, p3)),
    d13: Math.abs(horodeckiM(pair(rho, '13')) - M13p(p1, p2, p3)),
    d23: Math.abs(horodeckiM(pair(rho, '23')) - M23p(p1, p2, p3)),
    c12: D.concurrence(pair(rho, '12')),
  });
}
const worst = Math.max(...tests.flatMap((t) => [t.d12, t.d13, t.d23]));
const worstC = Math.max(...tests.map((t) => Math.abs(t.c12 - 2 * Math.sqrt(Math.max(0, t.p[1]) * Math.max(0, t.p[2])))));

// --- the counterexample to the stated condition for Eq. (14)
const cx = stateOf(0.5, 0.25, 0.25);
const CX = {
  M12: horodeckiM(pair(cx, '12')), M13: horodeckiM(pair(cx, '13')), M23: horodeckiM(pair(cx, '23')),
  entropy12: D.entropy(pair(cx, '12')) / Math.LN2, concurrence12: D.concurrence(pair(cx, '12')),
};
// the family the relation really needs: one amplitude zero, so the pair state is pure
const FAM = Array.from({ length: 51 }, (_, i) => i / 50).map((q) => {
  const rho = stateOf(0, q, 1 - q);
  return { q, M12: horodeckiM(pair(rho, '12')), M23: horodeckiM(pair(rho, '23')), S12: D.entropy(pair(rho, '12')) / Math.LN2, C12: D.concurrence(pair(rho, '12')) };
});
const famWorst = Math.max(...FAM.map((f) => Math.abs(f.M12 - (2 - f.M23))));
const famPure = Math.max(...FAM.map((f) => f.S12));
const famPureC = Math.max(...FAM.map((f) => Math.abs(f.M12 - (1 + f.C12 ** 2))));

// --- the region: upper boundary 2 - M_jk, and the lower boundary found numerically
const NB = 160, lowBin = new Array(NB).fill(Infinity), hiBin = new Array(NB).fill(-Infinity);
const GR = 1200;
for (let i = 0; i <= GR; i++) for (let j = 0; i + j <= GR; j++) {
  const p1 = i / GR, p2 = j / GR, p3 = 1 - p1 - p2;
  const a = M12p(p1, p2, p3), b = M23p(p1, p2, p3), k = Math.min(NB - 1, Math.floor((b / 2) * NB));
  if (a < lowBin[k]) lowBin[k] = a;
  if (a > hiBin[k]) hiBin[k] = a;
}
const mid = Array.from({ length: NB }, (_, k) => ((k + 0.5) / NB) * 2);
const upperErr = Math.max(...mid.map((m, k) => (Number.isFinite(hiBin[k]) ? Math.abs(hiBin[k] - (2 - m)) : 0)));
const lowMax = Math.max(...lowBin.filter(Number.isFinite));
const fig1 = chart({
  title: 'Where a pair of W-class qubits can sit', xLabel: 'M for the other pair, M(j,k)', yLabel: 'M for this pair, M(i,j)',
  series: [
    { name: 'Highest', kind: 'line', x: mid, y: mid.map((m, k) => (Number.isFinite(hiBin[k]) ? hiBin[k] : NaN)) },
    { name: 'Lowest', kind: 'line', x: mid, y: mid.map((m, k) => (Number.isFinite(lowBin[k]) ? lowBin[k] : NaN)), colour: 'var(--c-tools)' },
    { name: '2 - M(j,k)', kind: 'dots', x: mid.filter((_, k) => k % 8 === 0), y: mid.filter((_, k) => k % 8 === 0).map((m) => 2 - m), colour: 'var(--ink)', size: 2.6 },
  ],
  xDomain: [0, 2], yDomain: [0, 2.05],
  hlines: [{ y: 1, text: 'CHSH violated above here' }],
  vlines: [{ x: 8 / 9, text: 'W state', left: true }],
  desc: 'The highest and lowest values the nonlocality parameter of one pair can take when the other pair is fixed. The highest coincides exactly with 2 minus the other pair value; the lowest never reaches zero and peaks at two ninths.',
  height: 300,
});

// --- the symmetric slice P010 = P100 = (1 - p)/2
const PS = Array.from({ length: 101 }, (_, i) => i / 100);
const slice = PS.map((p) => {
  const q = (1 - p) / 2, rho = stateOf(p, q, q), r12 = pair(rho, '12'), r13 = pair(rho, '13');
  return { p, M12: horodeckiM(r12), M13: horodeckiM(r13), C12: D.concurrence(r12), N12: D.negativity(r12, [2, 2], [0]), S12: D.entropy(r12) / Math.LN2, tau: D.threeTangle(rho, [2, 2, 2]).tau };
});
const THRESH = 1 - Math.SQRT1_2;
const fig2 = chart({
  title: 'One excitation shared three ways', xLabel: 'Population of the lone qubit, P(001)', yLabel: 'Nonlocality parameter M',
  series: [
    { name: 'M(1,2)', kind: 'line', x: PS, y: slice.map((s) => s.M12) },
    { name: 'M(1,3)', kind: 'line', x: PS, y: slice.map((s) => s.M13), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 1], yDomain: [0, 2.05],
  hlines: [{ y: 1, text: 'CHSH violated above here' }],
  vlines: [{ x: THRESH, text: '1 - 1/√2' }, { x: 1 / 3, text: 'W', dy: 18 }],
  desc: 'Along the symmetric slice, the pair that holds the two shared qubits violates the CHSH inequality only while the lone qubit carries less than 1 - 1/root 2 of the excitation. The W state at one third just misses it.',
  height: 290,
});

const fig3 = chart({
  title: 'Entanglement outlasts nonlocality', xLabel: 'Population of the lone qubit, P(001)', yLabel: 'Value',
  series: [
    { name: 'Concurrence', kind: 'line', x: PS, y: slice.map((s) => s.C12) },
    { name: 'Negativity', kind: 'line', x: PS, y: slice.map((s) => s.N12), colour: 'var(--c-tools)' },
    { name: 'Entropy/bit', kind: 'line', x: PS, y: slice.map((s) => s.S12), colour: 'var(--ink)', dash: '4 3' },
  ],
  xDomain: [0, 1], yDomain: [0, 1.05],
  vlines: [{ x: THRESH, text: '1 - 1/√2' }, { x: 1 / 3, text: 'W', dy: 18 }],
  hlines: [{ y: Math.SQRT1_2, text: '1/√2' }],
  desc: 'Concurrence, negativity and the entropy of the two-qubit pair along the same slice. The pair is still entangled far past the point where it stops violating the CHSH inequality.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'region', figure(fig1, `Figure 1. The region the two pair nonlocality parameters of a single-excitation three-qubit state can occupy, from ${(((GR + 1) * (GR + 2)) / 2 / 1000).toFixed(0)} thousand states on a grid. The upper boundary follows the paper's 2 − M(j,k), to within the ${(2 / NB).toFixed(4)} width of a grid bin; the lower boundary never reaches zero and peaks at exactly 2/9 = ${(2 / 9).toFixed(4)} when the other pair is at 8/9.`));
md = inject(md, 'slice', figure(fig2, 'Figure 2. The symmetric slice, in which the two "shared" qubits hold equal populations. The dashed line at 1 − 1/√2 = 0.29289 is where the CHSH violation of the shared pair switches off, computed exactly rather than read off the graph.'));
md = inject(md, 'ent', figure(fig3, 'Figure 3. The same slice measured by the Density matrices tool’s own entanglement quantities. Concurrence passes 1/√2 exactly where the nonlocality parameter passes 1.'));
fs.writeFileSync(ART, md);

console.log(JSON.stringify({
  worstMdiff: worst, worstConcurrenceDiff: worstC, statesTested: tests.length,
  counterexample: CX, eq14worstOnZeroFamily: famWorst, pairEntropyOnZeroFamily: famPure, eq14asPureHorodecki: famPureC,
  upperBoundaryErr: upperErr, lowerBoundaryMax: lowMax, twoNinths: 2 / 9,
  Wstate: slice.find((s) => Math.abs(s.p - 1 / 3) < 1e-9) ?? 'n/a',
  wState: (() => { const r = stateOf(1 / 3, 1 / 3, 1 / 3), r12 = pair(r, '12'); return { M: horodeckiM(r12), C: D.concurrence(r12), N: D.negativity(r12, [2, 2], [0]), S: D.entropy(r12) / Math.LN2, tau: D.threeTangle(r, [2, 2, 2]).tau }; })(),
  peak: (() => { const r = stateOf(2 / 3, 1 / 6, 1 / 6); return { M12: horodeckiM(pair(r, '12')), M13: horodeckiM(pair(r, '13')), M23: horodeckiM(pair(r, '23')), C12: D.concurrence(pair(r, '12')) }; })(),
  threshold: THRESH, printedThreshold: (1 - Math.sqrt(8 * Math.SQRT2 - 11)) / 2,
}, null, 1));
console.log('sizes', fig1.length, fig2.length, fig3.length);
