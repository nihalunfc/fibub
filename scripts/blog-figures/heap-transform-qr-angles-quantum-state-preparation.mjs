// Figures for src/blog/discoveries/heap-transform-qr-angles-quantum-state-preparation.md, made with the maths of
// the Quantum circuit simulator (src/lib/sci/phqc.ts: the OpenQASM 2.0 reader and the exact state-vector run).
// Run: node scripts/blog-figures/heap-transform-qr-angles-quantum-state-preparation.mjs
import fs from 'node:fs';
import { parseQasm, run, probabilities, outcomes, bits } from '../../src/lib/sci/phqc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/heap-transform-qr-angles-quantum-state-preparation.md', import.meta.url);
const DEG = 180 / Math.PI, RAD = Math.PI / 180;

// ---- Inputs from the paper: Grigoryan, Gomez, Espinoza and Agaian (2025), Information 16(6): 466,
// doi:10.3390/info16060466 (CC BY 4.0). Example 1 signal and the three printed angle sets (degrees).
const SIG = [1, -2, 3, 1];
const x = SIG.map((v) => v / Math.hypot(...SIG));
const PRINTED = {
  1: [63.4349, -53.3008, -14.9632],
  2: [75.0368, 57.6885, -18.4349],
  3: [-71.5651, 206.5651, -35.2644],
};
// The printed transform matrices H4;1 and H4;2, and H4;3 as printed (its rows are scaled by 1/sqrt(15)).
const PRINTED_H = {
  1: [[0.2582, -0.5164, 0.7746, 0.2582], [0.8944, 0.4472, 0, 0], [-0.3586, 0.7171, 0.5976, 0], [-0.0690, 0.1380, -0.2070, 0.9661]],
  2: [[0.2582, -0.5164, 0.7746, 0.2582], [0.9661, 0.1380, -0.2070, -0.0690], [0, 0.8452, 0.5071, 0.1690], [0, 0, -0.3162, 0.9487]],
  3: [[1, -2, 3, 1], [-0.7071, -2.8284, -2.1213, 1.4142], [-3.6742, 0, 1.2247, 0], [0, -1.7321, 0, -3.4641]].map((r) => r.map((v) => v / Math.sqrt(15))),
};

// ---- Plain plane (Givens) rotations, so the angle rule can be checked without any circuit.
const eye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const rotM = (n, i, j, th) => { const c = Math.cos(th), s = Math.sin(th), M = eye(n); M[i][i] = c; M[i][j] = -s; M[j][i] = s; M[j][j] = c; return M; };
const mm = (A, B) => A.map((r) => B[0].map((_, k) => r.reduce((s, v, q) => s + v * B[q][k], 0)));
const mv = (A, v) => A.map((r) => r.reduce((s, q, k) => s + q * v[k], 0));
const det4 = (M) => { const A = M.map((r) => r.slice()); let d = 1; for (let i = 0; i < 4; i++) { let p = i; for (let k = i; k < 4; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; if (p !== i) { [A[i], A[p]] = [A[p], A[i]]; d = -d; } d *= A[i][i]; for (let k = i + 1; k < 4; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < 4; j++) A[k][j] -= f * A[i][j]; } } return d; };
/**
 * One rule: each step rotates the plane (i, j) by the angle that zeroes component j. The angle has two
 * branches that both zero it: atan keeps the sign of component i, atan2 always leaves it positive, and the
 * two differ by exactly 180 degrees whenever component i is negative.
 */
const buildPath = (seq, branch, v0 = x) => {
  let v = v0.slice(), H = eye(v0.length); const angles = [];
  for (const [i, j] of seq) {
    const th = branch === 'atan' ? -Math.atan(v[j] / v[i]) : -Math.atan2(v[j], v[i]);
    angles.push(th * DEG); const R = rotM(v0.length, i, j, th); H = mm(R, H); v = mv(R, v);
  }
  return { angles, H, v };
};
const SEQ = { 1: [[0, 1], [0, 2], [0, 3]], 2: [[2, 3], [1, 2], [0, 1]], 3: [[0, 2], [1, 3], [0, 1]] };
const BRANCH = { 1: 'atan2', 2: 'atan', 3: 'atan2' };                 // the branch each printed path turns out to use
const dev360 = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
const appliedOrder = (k) => (k === 2 ? [...PRINTED[k]].reverse() : PRINTED[k]);   // path #2 is printed backwards

// Which branch reproduces each printed path? (both angle lists and all 16 matrix cells)
const branchTable = [];
for (const k of [1, 2, 3]) for (const br of ['atan2', 'atan']) {
  const r = buildPath(SEQ[k], br);
  branchTable.push({
    path: k, branch: br, angles: r.angles.map((a) => +a.toFixed(4)),
    angleDev: +Math.max(...r.angles.map((a, i) => dev360(a, appliedOrder(k)[i]))).toFixed(5),
    cellDev: +Math.max(...r.H.flatMap((row, i) => row.map((v, j) => Math.abs(v - PRINTED_H[k][i][j])))).toExponential(2),
  });
}
const paths = {};
for (const k of [1, 2, 3]) {
  const r = buildPath(SEQ[k], BRANCH[k]);
  const printed = appliedOrder(k);
  const angleErr = Math.max(...r.angles.map((a, i) => dev360(a, printed[i])));
  const cellErr = Math.max(...r.H.flatMap((row, i) => row.map((v, j) => Math.abs(v - PRINTED_H[k][i][j]))));
  paths[k] = { ...r, printed, angleErr, cellErr, det: det4(r.H), end: r.v };
}

// ---- Is path #2's printed angle list really in reverse order? Search every ordering, sign and plane triple.
const planes = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) planes.push([i, j]);
const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
let tried = 0; const matches = [];
for (const p of perms) for (const s of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]])
  for (const a of planes) for (const b of planes) for (const c of planes) {
    tried++;
    const th = [PRINTED[2][p[0]] * s[0], PRINTED[2][p[1]] * s[1], PRINTED[2][p[2]] * s[2]].map((v) => v * RAD);
    let H = eye(4); const steps = [[a, th[0]], [b, th[1]], [c, th[2]]];
    for (const [[i, j], t] of steps) H = mm(rotM(4, i, j, t), H);
    if (H.every((row, i) => row.every((v, j) => Math.abs(v - PRINTED_H[2][i][j]) < 6e-4))) matches.push(steps.map(([pq, t]) => [pq, +(t * DEG).toFixed(4)]));
  }

// ---- The same rotations as a quantum circuit (the real OpenQASM reader and state-vector run).
const HEAD = 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[QN];\n';
/** A plane rotation on two basis states that differ in one bit, as gates: a controlled ry, with x gates for a 0-control. */
const planeGates = (n, p, q, thDeg0) => {
  const d = p ^ q, t = Math.log2(d);
  if (!Number.isInteger(t)) throw new Error(`plane (${p}, ${q}) is not one bit apart`);
  // The simulator's pair is always (bit t = 0, bit t = 1); a reversed pair is the same rotation backwards.
  const thDeg = ((p >> t) & 1) ? -thDeg0 : thDeg0;
  const ctrl = [...Array(n).keys()].filter((b) => b !== t);
  const zeros = ctrl.filter((b) => !((p >> b) & 1));
  const flip = zeros.map((b) => `x q[${b}];\n`).join('');
  const body = ctrl.length === 1 ? `cry(${(2 * thDeg * RAD).toFixed(12)}) q[${ctrl[0]}],q[${t}];\n`
    : `cry${ctrl.length}(${(2 * thDeg * RAD).toFixed(12)}) ${ctrl.map((b) => `q[${b}]`).join(',')},q[${t}];\n`;
  return flip + body + flip;
};
// Two controls need a gate definition: a ry split in half around two CNOTs is the standard doubly-controlled ry.
const CRY2 = 'gate cry2(a) c1,c2,t { cry(a/2) c1,t; cx c1,c2; cry(-a/2) c2,t; cx c1,c2; cry(a/2) c2,t; }\n';
const CRY3 = 'gate cry3(a) c1,c2,c3,t { cry2(a/2) c1,c2,t; cx c2,c3; cry2(-a/2) c1,c3,t; cx c2,c3; cry2(a/2) c1,c3,t; }\n';

/** The state-preparation circuit: the path's rotations undone in reverse order, so |0...0> becomes the signal. */
const prepQasm = (n, seq, angles, decimals = null) => {
  const head = HEAD.replace('QN', String(n)) + (n > 2 ? CRY2 : '') + (n > 3 ? CRY3 : '');
  const round = (a) => (decimals === null ? a : +a.toFixed(decimals));
  let src = head;
  for (let k = seq.length - 1; k >= 0; k--) {
    const [i, j] = seq[k];
    if (Number.isInteger(Math.log2(i ^ j))) { src += planeGates(n, i, j, -round(angles[k])); continue; }
    // A plane whose two states differ in two bits: a CNOT brings them one bit apart, and undoes it after.
    const diff = (i ^ j), low = 31 - Math.clz32(diff & -diff), high = 31 - Math.clz32(diff);
    const cx = (m) => m ^ (((m >> low) & 1) << high);                 // what cx q[low],q[high] does to a basis index
    src += `cx q[${low}],q[${high}];\n` + planeGates(n, cx(i), cx(j), -round(angles[k])) + `cx q[${low}],q[${high}];\n`;
  }
  return src;
};
const ampsOf = (src) => { const st = run(parseQasm(src)); return [...st.re].map((r, i) => ({ re: r, im: st.im[i] })); };
const maxAmpErr = (src, target) => { const a = ampsOf(src); return Math.max(...target.map((t, i) => Math.hypot(a[i].re - t, a[i].im))); };

const circ = {};
for (const k of [1, 2, 3]) {
  const srcExact = prepQasm(2, SEQ[k], paths[k].angles);
  const srcPrinted = prepQasm(2, SEQ[k], appliedOrder(k));
  const c = parseQasm(srcPrinted);
  circ[k] = {
    gates: c.ops.length, rotations: c.ops.filter((o) => o.name === 'cry').length, cx: c.ops.filter((o) => o.name === 'cx').length,
    errExact: maxAmpErr(srcExact, x), errPrinted: maxAmpErr(srcPrinted, x), amps: ampsOf(srcPrinted).map((a) => a.re), src: srcPrinted,
  };
}
// Measured outcomes for the path #3 circuit.
const withMeas = circ[3].src + 'creg c[2];\nmeasure q -> c;\n';
const cm = parseQasm(withMeas), out = outcomes(cm, run(cm), 1000, 7);
const probs = [...Array(4).keys()].map((i) => out.probs.get(bits(i, 2)) ?? 0);
const counts = [...Array(4).keys()].map((i) => out.counts.get(bits(i, 2)) ?? 0);

// ---- How much the 4-decimal printed angles cost, decimal by decimal.
const DECS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const rounding = DECS.map((d) => ({ d, err: maxAmpErr(prepQasm(2, SEQ[3], paths[3].angles, d), x) }));

// ---- Our own 3-qubit (8-point) extension: the same rule, one more level of the tree.
const SIG8 = [1, -2, 3, 1, 2, -1, 4, 2];                       // our own made-up signal
const x8 = SIG8.map((v) => v / Math.hypot(...SIG8));
const SEQ8 = [[0, 4], [1, 5], [2, 6], [3, 7], [0, 2], [1, 3], [0, 1]];
const p8 = buildPath(SEQ8, 'atan2', x8);
const src8 = prepQasm(3, SEQ8, p8.angles), c8 = parseQasm(src8);
const a8 = ampsOf(src8).map((a) => a.re);
const err8 = maxAmpErr(src8, x8);
const tri = (n) => (n * (n - 1)) / 2;

// ---- Figures
const IX = [0, 1, 2, 3];
const fig1 = chart({
  title: 'Two qubits: the amplitudes the circuit prepares', xLabel: 'Basis state', yLabel: 'Amplitude',
  series: [
    { name: "Paper's signal", kind: 'step', x: IX, y: x.map((v) => +v.toFixed(6)) },
    { name: 'Path #3 circuit', kind: 'dots', x: IX, y: circ[3].amps.map((v) => +v.toFixed(6)), size: 5 },
    { name: 'Path #1 circuit', kind: 'dots', x: IX, y: circ[1].amps.map((v) => +v.toFixed(6)), size: 3 },
  ],
  xDomain: [-0.3, 3.3], yDomain: [-0.7, 0.95], xTicks: IX, xFmt: (v) => `|${bits(Math.round(v), 2)}⟩`,
  hlines: [{ y: 0, text: '' }],
  desc: `The four amplitudes of the state the two-qubit preparation circuit makes from the paper's printed rotation angles, against the paper's own signal vector. Both paths land on the same four numbers.`, height: 270,
});
const fig2 = chart({
  title: 'What rounding the angles costs', xLabel: 'Decimal places kept in each angle (degrees)', yLabel: 'Largest amplitude error',
  series: [{ name: '', noLegend: true, kind: 'line', x: rounding.map((r) => r.d), y: rounding.map((r) => Math.log10(Math.max(r.err, 1e-17))) }],
  xDomain: [0, 8], yDomain: [-17, 0], xTicks: DECS, yTicks: [-16, -14, -12, -10, -8, -6, -4, -2, 0], yFmt: (v) => `1e${Math.round(v)}`,
  vlines: [{ x: 4, text: 'as printed', left: false }],
  desc: `The largest error in any amplitude of the prepared two-qubit state when the path #3 angles are rounded to each number of decimal places. At the paper's four decimals the error is under one part in a million.`, height: 260,
});
const IX8 = [...Array(8).keys()];
const fig3 = chart({
  title: 'Three qubits: the same rule prepares an eight-point signal', xLabel: 'Basis state', yLabel: 'Amplitude',
  series: [
    { name: 'Target signal', kind: 'step', x: IX8, y: x8.map((v) => +v.toFixed(6)) },
    { name: 'Seven rotations', kind: 'dots', x: IX8, y: a8.map((v) => +v.toFixed(6)), size: 4 },
  ],
  xDomain: [-0.3, 7.3], yDomain: [-0.3, 0.7], xTicks: IX8, xFmt: (v) => `|${bits(Math.round(v), 3)}⟩`,
  hlines: [{ y: 0, text: '' }],
  desc: `An eight-point signal of our own prepared by seven controlled rotations on three qubits, built with the same angle rule as the paper's four-point example. The circuit's amplitudes sit on the target to fifteen decimal places.`, height: 270,
});

const report = {
  x: x.map((v) => +v.toFixed(6)),
  branchTable,
  angles: Object.fromEntries([1, 2, 3].map((k) => [k, { applied: paths[k].angles.map((a) => +a.toFixed(4)), printed: PRINTED[k], printedInAppliedOrder: appliedOrder(k), branch: BRANCH[k], angleErr: +paths[k].angleErr.toFixed(6), cellErr: +paths[k].cellErr.toExponential(2), det: +paths[k].det.toFixed(12), end: paths[k].end.map((v) => +v.toFixed(12)) }])),
  closedForms: { p1: [Math.atan(2) * DEG, -Math.atan(3 / Math.sqrt(5)) * DEG, -Math.atan(1 / Math.sqrt(14)) * DEG].map((v) => +v.toFixed(4)), p2: [Math.atan(Math.sqrt(14)) * DEG, Math.atan(Math.sqrt(2.5)) * DEG, -Math.atan(1 / 3) * DEG].map((v) => +v.toFixed(4)), p3: [-Math.atan(3) * DEG, -(180 - Math.atan(0.5) * DEG), -Math.atan(Math.SQRT1_2) * DEG].map((v) => +v.toFixed(4)) },
  search: { tried, matches },
  circuits: Object.fromEntries([1, 2, 3].map((k) => [k, { gates: circ[k].gates, rotations: circ[k].rotations, cx: circ[k].cx, errPrinted: +circ[k].errPrinted.toExponential(2), errExact: +circ[k].errExact.toExponential(2) }])),
  probs: probs.map((p) => +p.toFixed(8)), counts, exactProbs: SIG.map((v) => `${v * v}/15`),
  rounding: rounding.map((r) => ({ d: r.d, err: +r.err.toExponential(2) })),
  eight: { signal: SIG8, planeRotations: SEQ8.length, cryGates: c8.ops.filter((o) => o.name.startsWith('cry')).length, gates: c8.ops.length, err: +err8.toExponential(2), qrRotations: tri(8), qr4: tri(4) },
  qasm3: circ[3].src,
};
console.log(JSON.stringify(report, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'amps', figure(fig1, "Figure 1. The two-qubit state prepared by the paper's own rotation angles, read out of fibub's quantum circuit simulator, against the paper's signal vector (1, −2, 3, 1)/√15. Path #1 and path #3 use different planes and different angles and arrive at the same state."));
  md = inject(md, 'rounding', figure(fig2, 'Figure 2. The cost of rounding. Each angle of the path #3 circuit was rounded to the number of decimal places on the x-axis; the y-axis is the largest error in any of the four amplitudes. The paper prints four decimals, which is already better than one part in a million.'));
  md = inject(md, 'eight', figure(fig3, 'Figure 3. Our own three-qubit extension: an eight-point signal (our numbers, not the paper\'s) prepared by seven controlled rotations built with the same rule, and simulated exactly.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
