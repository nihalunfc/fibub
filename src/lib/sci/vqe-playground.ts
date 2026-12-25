// Variational quantum eigensolver and QAOA playground: Pauli-sum Hamiltonians, exact state-vector simulation of up to
// 10 qubits, ansatze (hardware-efficient, UCC-like, QAOA), parameter-shift gradients, optimisers (Nelder-Mead, SPSA,
// Adam), shot noise, exact diagonalisation and QAOA landscapes. Plain TypeScript, no DOM.
import { eigH, cm } from './neutrino-oscillations.ts';

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const MAXQ = 10;

// ---------- Hamiltonians ----------
export type Term = { c: number; p: string };
export type Ham = { n: number; terms: Term[] };
/** Parse a Pauli sum such as "-1.0 ZZI + 0.5 XII - 0.25*IYY". Qubit 0 is the left letter. */
export function parseHam(text: string): Ham {
  const s = text.replace(/−/g, '-').replace(/[\n;]/g, ' + ').replace(/\s+/g, ' ').trim();
  if (!s) throw new Error('Write the Hamiltonian as a sum of Pauli strings, like  -1 ZZ + 0.5 XI.');
  const norm = s.replace(/(^|[^eE+\-*(])\s*-\s*/g, '$1 + -').replace(/(^|[^eE])\s*\+\s*\+/g, '$1 +');
  const parts = norm.split('+').map((x) => x.trim()).filter(Boolean), terms: Term[] = []; let n = 0;
  for (const part of parts) {
    const m = part.match(/^(-?\s*[0-9.]*(?:[eE][+-]?[0-9]+)?)\s*\*?\s*([IXYZixyz]+)$/);
    if (!m) throw new Error(`I could not read "${part}". Use a number and a Pauli string made of I, X, Y and Z, like 0.5 ZZI.`);
    const raw = m[1].replace(/\s+/g, ''), c = raw === '' ? 1 : raw === '-' ? -1 : Number(raw);
    if (!Number.isFinite(c)) throw new Error(`"${raw}" is not a number.`);
    const p = m[2].toUpperCase(); if (n && p.length !== n) throw new Error(`Every Pauli string must have the same length (${n} letters); "${p}" has ${p.length}.`); n = p.length; terms.push({ c, p });
  }
  if (n > MAXQ) throw new Error(`Up to ${MAXQ} qubits are supported here.`);
  return simplify({ n, terms });
}
export function simplify(h: Ham): Ham {
  const m = new Map<string, number>(); for (const t of h.terms) m.set(t.p, (m.get(t.p) ?? 0) + t.c);
  return { n: h.n, terms: [...m.entries()].filter(([, c]) => Math.abs(c) > 1e-14).map(([p, c]) => ({ c, p })) };
}
const op = (n: number, ops: [number, string][]) => { const a = Array(n).fill('I'); for (const [q, ch] of ops) a[q] = ch; return a.join(''); };
/** Transverse-field Ising chain H = -J sum Z Z - h sum X, optionally with a longitudinal field -hz sum Z (aligned with the ferromagnet). */
export function tfim(n: number, J: number, h: number, ring: boolean, hz = 0): Ham {
  const t: Term[] = []; if (hz) for (let i = 0; i < n; i++) t.push({ c: -hz, p: op(n, [[i, 'Z']]) }); for (let i = 0; i < (ring ? n : n - 1); i++) { if (n === 2 && i === 1) continue; t.push({ c: -J, p: op(n, [[i, 'Z'], [(i + 1) % n, 'Z']]) }); } for (let i = 0; i < n; i++) t.push({ c: -h, p: op(n, [[i, 'X']]) });
  return simplify({ n, terms: t });
}
/** Heisenberg chain H = J sum (XX + YY + ZZ), optionally with uniform fields + hz sum Z + hx sum X (the sign used by most variational-circuit papers: an odd ring with hz = 1 gains -1). */
export function heisenberg(n: number, J: number, ring: boolean, hz = 0, hx = 0): Ham {
  const t: Term[] = []; for (let i = 0; i < n; i++) { if (hz) t.push({ c: hz, p: op(n, [[i, 'Z']]) }); if (hx) t.push({ c: hx, p: op(n, [[i, 'X']]) }); } for (let i = 0; i < (ring ? n : n - 1); i++) { if (n === 2 && i === 1) continue; for (const ch of 'XYZ') t.push({ c: J, p: op(n, [[i, ch], [(i + 1) % n, ch]]) }); }
  return simplify({ n, terms: t });
}
export type Edge = [number, number, number];
export function graphEdges(kind: string, n: number): Edge[] {
  const e: Edge[] = [];
  if (kind === 'ring') for (let i = 0; i < n; i++) e.push([i, (i + 1) % n, 1]); else if (kind === 'path') for (let i = 0; i + 1 < n; i++) e.push([i, i + 1, 1]); else if (kind === 'complete') for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j, 1]);
  return n === 2 ? [[0, 1, 1]] : e;
}
export function parseEdges(text: string, n: number): Edge[] {
  const out: Edge[] = [];
  for (const part of text.split(/[;,\n]+/).map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*[-–: ]\s*(\d+)(?:\s*[:@ ]\s*(-?[0-9.]+))?$/); if (!m) throw new Error(`I could not read the edge "${part}". Write edges like 0-1, 1-2, 2-0 (an optional weight after a colon, 0-1:2.5).`);
    const a = Number(m[1]), b = Number(m[2]), w = m[3] === undefined ? 1 : Number(m[3]);
    if (a >= n || b >= n) throw new Error(`Edge ${part} uses a vertex number above ${n - 1}.`); if (a === b) throw new Error('An edge needs two different vertices.'); out.push([a, b, w]);
  }
  if (!out.length) throw new Error('Give at least one edge.'); return out;
}
/** MaxCut cost Hamiltonian to minimise: H = sum w/2 Z_i Z_j, so that cut value = (sum w)/2 - <H>. */
export function maxcutHam(n: number, edges: Edge[]): Ham { return simplify({ n, terms: edges.map(([a, b, w]) => ({ c: w / 2, p: op(n, [[a, 'Z'], [b, 'Z']]) })) }); }
export const cutOffset = (edges: Edge[]) => edges.reduce((s, e) => s + e[2] / 2, 0);
export function maxCutBrute(n: number, edges: Edge[]): { best: number; count: number } {
  let best = -Infinity, count = 0;
  for (let b = 0; b < 1 << n; b++) { let v = 0; for (const [i, j, w] of edges) if (((b >> (n - 1 - i)) & 1) !== ((b >> (n - 1 - j)) & 1)) v += w; if (v > best + 1e-12) { best = v; count = 1; } else if (Math.abs(v - best) < 1e-12) count++; }
  return { best, count };
}
export const isDiagonal = (h: Ham) => h.terms.every((t) => /^[IZ]+$/.test(t.p));

// ---------- state vector ----------
export type State = { n: number; re: Float64Array; im: Float64Array };
export const zeroState = (n: number): State => { const re = new Float64Array(1 << n); re[0] = 1; return { n, re, im: new Float64Array(1 << n) }; };
const masks = (p: string) => { const n = p.length; let x = 0, z = 0, ny = 0; for (let i = 0; i < n; i++) { const bit = 1 << (n - 1 - i); if (p[i] === 'X') x |= bit; else if (p[i] === 'Z') z |= bit; else if (p[i] === 'Y') { x |= bit; z |= bit; ny++; } } return { x, z, ny }; };
const pop = (v: number) => { v = v - ((v >> 1) & 0x55555555); v = (v & 0x33333333) + ((v >> 2) & 0x33333333); return (((v + (v >> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
const IPOW = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** out = P psi for a Pauli string (no coefficient). */
export function applyPauli(p: string, s: State, outRe: Float64Array, outIm: Float64Array) {
  const { x, z, ny } = masks(p), [pr, pi] = IPOW[ny & 3], d = 1 << s.n;
  for (let b = 0; b < d; b++) { const sgn = pop(b & z) & 1 ? -1 : 1, t = b ^ x, r = s.re[b] * sgn, i = s.im[b] * sgn; outRe[t] = pr * r - pi * i; outIm[t] = pr * i + pi * r; }
}
/** <psi|P|psi> (real). */
export function expectP(p: string, s: State): number {
  const { x, z, ny } = masks(p), d = 1 << s.n; let sum = 0;
  // <psi|P|psi> = sum_b conj(psi[b^x]) * phase * (-1)^{pop(b&z)} psi[b]
  const [pr, pi] = IPOW[ny & 3];
  for (let b = 0; b < d; b++) { const sgn = pop(b & z) & 1 ? -1 : 1, t = b ^ x, r = s.re[b] * sgn, i = s.im[b] * sgn, ar = pr * r - pi * i, ai = pr * i + pi * r; sum += s.re[t] * ar + s.im[t] * ai; }
  return sum;
}
/** psi <- exp(-i angle/2 P) psi. */
export function rotate(s: State, p: string, angle: number) {
  const d = 1 << s.n, c = Math.cos(angle / 2), sn = Math.sin(angle / 2), tr = new Float64Array(d), ti = new Float64Array(d);
  if (/^I*$/.test(p)) { // global phase
    const cr = Math.cos(-angle / 2), ci = Math.sin(-angle / 2); for (let b = 0; b < d; b++) { const r = s.re[b], i = s.im[b]; s.re[b] = cr * r - ci * i; s.im[b] = cr * i + ci * r; } return;
  }
  applyPauli(p, s, tr, ti);
  // psi' = c psi - i sn P psi
  for (let b = 0; b < d; b++) { const r = c * s.re[b] + sn * ti[b], i = c * s.im[b] - sn * tr[b]; s.re[b] = r; s.im[b] = i; }
}
export function hadamardAll(s: State) { const n = s.n, d = 1 << n, k = Math.SQRT1_2; for (let q = 0; q < n; q++) { const bit = 1 << (n - 1 - q); for (let b = 0; b < d; b++) if (!(b & bit)) { const a = b | bit, r0 = s.re[b], i0 = s.im[b], r1 = s.re[a], i1 = s.im[a]; s.re[b] = k * (r0 + r1); s.im[b] = k * (i0 + i1); s.re[a] = k * (r0 - r1); s.im[a] = k * (i0 - i1); } } }
export function cnot(s: State, c: number, t: number) { const n = s.n, d = 1 << n, cb = 1 << (n - 1 - c), tb = 1 << (n - 1 - t); for (let b = 0; b < d; b++) if ((b & cb) && !(b & tb)) { const a = b | tb, r = s.re[b], i = s.im[b]; s.re[b] = s.re[a]; s.im[b] = s.im[a]; s.re[a] = r; s.im[a] = i; } }
export function flip(s: State, q: number) { const n = s.n, d = 1 << n, bit = 1 << (n - 1 - q); for (let b = 0; b < d; b++) if (!(b & bit)) { const a = b | bit, r = s.re[b], i = s.im[b]; s.re[b] = s.re[a]; s.im[b] = s.im[a]; s.re[a] = r; s.im[a] = i; } }
export function energy(h: Ham, s: State): number { let e = 0; for (const t of h.terms) e += t.c * expectP(t.p, s); return e; }

// ---------- ansatze ----------
export type Op = { kind: 'rot'; p: string; k: number; scale: number } | { kind: 'cnot'; c: number; t: number } | { kind: 'flip'; q: number } | { kind: 'hall' };
export type Ansatz = { name: string; nParams: number; names: string[]; ops: Op[]; init: number[]; help: string };
const kronZ = (n: number, i: number, j: number, ch: [string, string]) => { const a = Array(n).fill('I'); for (let k = i + 1; k < j; k++) a[k] = 'Z'; a[i] = ch[0]; a[j] = ch[1]; return a.join(''); };
export function hardwareEfficient(n: number, layers: number): Ansatz {
  const ops: Op[] = [], names: string[] = []; let k = 0;
  const rotLayer = (tag: string) => { for (let q = 0; q < n; q++) { names.push(`${tag}.RY${q}`); ops.push({ kind: 'rot', p: op(n, [[q, 'Y']]), k: k++, scale: 1 }); names.push(`${tag}.RZ${q}`); ops.push({ kind: 'rot', p: op(n, [[q, 'Z']]), k: k++, scale: 1 }); } };
  for (let l = 0; l < layers; l++) { rotLayer(`L${l + 1}`); for (let q = 0; q + 1 < n; q++) ops.push({ kind: 'cnot', c: q, t: q + 1 }); }
  rotLayer(`L${layers + 1}`);
  return { name: `Hardware-efficient, ${layers} layer${layers === 1 ? '' : 's'}`, nParams: k, names, ops, init: [], help: 'Each layer turns every qubit about Y and Z, then a ladder of CNOT gates entangles neighbours.' };
}
/** Jordan-Wigner single and double excitations from the Hartree-Fock-like state with the first n/2 qubits set to 1. */
export function uccLike(n: number): Ansatz {
  if (n < 2 || n > 4) throw new Error('The UCC-like ansatz is for 2 to 4 qubits.');
  const occ = n / 2, ops: Op[] = [], names: string[] = []; let k = 0;
  for (let q = 0; q < occ; q++) ops.push({ kind: 'flip', q });
  const lo = Array.from({ length: occ }, (_, i) => i), hi = Array.from({ length: n - occ }, (_, i) => occ + i);
  for (const i of lo) for (const a of hi) { // single: theta/2 (X_i Z..Z Y_a - Y_i Z..Z X_a)
    names.push(`single ${i}→${a}`); const kk = k++; ops.push({ kind: 'rot', p: kronZ(n, i, a, ['X', 'Y']), k: kk, scale: 0.5 }, { kind: 'rot', p: kronZ(n, i, a, ['Y', 'X']), k: kk, scale: -0.5 }); }
  for (let x = 0; x < lo.length; x++) for (let y = x + 1; y < lo.length; y++) for (let u = 0; u < hi.length; u++) for (let v = u + 1; v < hi.length; v++) {
    const [i, j, a, b] = [lo[x], lo[y], hi[u], hi[v]]; names.push(`double ${i}${j}→${a}${b}`); const kk = k++;
    const mk = (ch: string[]) => { const arr = Array(n).fill('I'); [i, j, a, b].forEach((q, t) => (arr[q] = ch[t])); for (let q = i + 1; q < j; q++) arr[q] = 'Z'; for (let q = a + 1; q < b; q++) arr[q] = 'Z'; return arr.join(''); };
    const t: [string, number][] = [['XXXY', 1], ['XXYX', 1], ['XYYY', 1], ['YXYY', 1], ['XYXX', -1], ['YXXX', -1], ['YYXY', -1], ['YYYX', -1]];
    for (const [s, sg] of t) ops.push({ kind: 'rot', p: mk(s.split('')), k: kk, scale: sg / 8 * 2 });
  }
  return { name: 'UCC-like (singles and doubles)', nParams: k, names, ops, init: [], help: 'Starts from the first n/2 qubits set to 1 and applies Pauli rotations built from fermionic excitations (Jordan-Wigner), the usual quantum-chemistry ansatz.' };
}
export function qaoa(h: Ham, p: number): Ansatz {
  if (!isDiagonal(h)) throw new Error('QAOA needs a cost Hamiltonian made only of Z and I (like MaxCut). Use another ansatz for this Hamiltonian.');
  const ops: Op[] = [{ kind: 'hall' }], names: string[] = []; let k = 0;
  for (let l = 0; l < p; l++) {
    const g = k++, b = k++; names.push(`γ${l + 1}`, `β${l + 1}`);
    for (const t of h.terms) ops.push({ kind: 'rot', p: t.p, k: g, scale: -2 * t.c }); // the cost to maximise is -H, so the layer is exp(+i gamma c P): rotation angle -2 c gamma
    for (let q = 0; q < h.n; q++) ops.push({ kind: 'rot', p: op(h.n, [[q, 'X']]), k: b, scale: 2 }); // exp(-i beta X)
  }
  return { name: `QAOA, p = ${p}`, nParams: k, names, ops, init: [], help: 'Start in an equal superposition, then alternate the cost Hamiltonian (angle γ) and an X mixer (angle β).' };
}
/** Build the state for parameters theta. If shiftOp >= 0, that operation's angle is shifted by delta. */
export function runAnsatz(a: Ansatz, n: number, theta: ArrayLike<number>, shiftOp = -1, delta = 0): State {
  const s = zeroState(n);
  a.ops.forEach((o, i) => {
    if (o.kind === 'rot') rotate(s, o.p, o.scale * theta[o.k] + (i === shiftOp ? delta : 0)); else if (o.kind === 'cnot') cnot(s, o.c, o.t); else if (o.kind === 'flip') flip(s, o.q); else hadamardAll(s);
  });
  return s;
}
export const costOf = (a: Ansatz, h: Ham, theta: ArrayLike<number>) => energy(h, runAnsatz(a, h.n, theta));

// ---------- gradients ----------
/** Exact gradient by the parameter-shift rule: every rotation gate has the form exp(-i angle P / 2), so dE/dangle = [E(angle + pi/2) - E(angle - pi/2)] / 2. Shared parameters sum over their gates. */
export function paramShiftGrad(a: Ansatz, h: Ham, theta: ArrayLike<number>): number[] {
  const g = new Array(a.nParams).fill(0);
  a.ops.forEach((o, i) => { if (o.kind !== 'rot' || o.scale === 0 || /^I*$/.test(o.p)) return; const hi = energy(h, runAnsatz(a, h.n, theta, i, Math.PI / 2)), lo = energy(h, runAnsatz(a, h.n, theta, i, -Math.PI / 2)); g[o.k] += (o.scale * (hi - lo)) / 2; });
  return g;
}
export function finiteDiffGrad(a: Ansatz, h: Ham, theta: ArrayLike<number>, eps = 1e-5): number[] {
  const t = Array.from(theta), g: number[] = [];
  for (let k = 0; k < t.length; k++) { const p = t.slice(), m = t.slice(); p[k] += eps; m[k] -= eps; g.push((costOf(a, h, p) - costOf(a, h, m)) / (2 * eps)); }
  return g;
}

// ---------- shot noise ----------
/** Estimate the energy from `shots` measurements of each Pauli term (every term measured on its own; a simplification of grouping). */
export function noisyEnergy(h: Ham, s: State, shots: number, r: () => number): number {
  let e = 0; for (const t of h.terms) { if (/^I*$/.test(t.p)) { e += t.c; continue; } const m = expectP(t.p, s), p1 = (1 + m) / 2; let ones = 0; for (let i = 0; i < shots; i++) if (r() < p1) ones++; e += t.c * (2 * ones / shots - 1); } return e;
}

// ---------- exact diagonalisation ----------
export function hamMatrixApply(h: Ham, s: State): State {
  const d = 1 << h.n, out: State = { n: h.n, re: new Float64Array(d), im: new Float64Array(d) }, tr = new Float64Array(d), ti = new Float64Array(d);
  for (const t of h.terms) { applyPauli(t.p, s, tr, ti); for (let b = 0; b < d; b++) { out.re[b] += t.c * tr[b]; out.im[b] += t.c * ti[b]; } }
  return out;
}
/** Ground energy, the ground space (orthonormal vectors) and the spectrum's lowest values. Dense Jacobi up to 7 qubits, Lanczos above. */
export function exactGround(h: Ham): { e0: number; vectors: State[]; low: number[]; method: string } {
  const n = h.n, d = 1 << n;
  if (n <= 7) {
    const M = cm(d), s = zeroState(n);
    for (let c = 0; c < d; c++) { s.re.fill(0); s.im.fill(0); s.re[c] = 1; const o = hamMatrixApply(h, s); for (let r = 0; r < d; r++) { M.re[r * d + c] = o.re[r]; M.im[r * d + c] = o.im[r]; } }
    const { w, V } = eigH(M), idx = Array.from(w, (_, i) => i).sort((a, b) => w[a] - w[b]), e0 = w[idx[0]], vecs: State[] = [];
    for (const i of idx) { if (w[i] > e0 + 1e-8) break; const re = new Float64Array(d), im = new Float64Array(d); for (let r = 0; r < d; r++) { re[r] = V.re[r * d + i]; im[r] = V.im[r * d + i]; } vecs.push({ n, re, im }); }
    return { e0, vectors: vecs, low: idx.slice(0, 6).map((i) => w[i]), method: 'full diagonalisation' };
  }
  // Lanczos with full reorthogonalisation
  const m = Math.min(d, 120), Q: State[] = [], alpha: number[] = [], beta: number[] = [];
  const rr = rng(7); let v: State = { n, re: Float64Array.from({ length: d }, () => rr() - 0.5), im: Float64Array.from({ length: d }, () => rr() - 0.5) };
  const nrm = (a: State) => Math.sqrt(a.re.reduce((s, x, i) => s + x * x + a.im[i] * a.im[i], 0));
  const dot = (a: State, b: State) => { let r = 0, i = 0; for (let k = 0; k < d; k++) { r += a.re[k] * b.re[k] + a.im[k] * b.im[k]; i += a.re[k] * b.im[k] - a.im[k] * b.re[k]; } return [r, i]; };
  let nv = nrm(v); for (let k = 0; k < d; k++) { v.re[k] /= nv; v.im[k] /= nv; } Q.push(v);
  for (let j = 0; j < m; j++) {
    const w = hamMatrixApply(h, Q[j]), [a] = dot(Q[j], w); alpha.push(a);
    for (const q of Q) { const [pr, pi] = dot(q, w); for (let k = 0; k < d; k++) { w.re[k] -= pr * q.re[k] - pi * q.im[k]; w.im[k] -= pr * q.im[k] + pi * q.re[k]; } }
    const b = nrm(w); if (b < 1e-10 || j === m - 1) break; beta.push(b); for (let k = 0; k < d; k++) { w.re[k] /= b; w.im[k] /= b; } Q.push(w);
  }
  const k = alpha.length, T = cm(k); for (let i = 0; i < k; i++) { T.re[i * k + i] = alpha[i]; if (i + 1 < k) { T.re[i * k + i + 1] = beta[i]; T.re[(i + 1) * k + i] = beta[i]; } }
  const { w, V } = eigH(T), idx = Array.from(w, (_, i) => i).sort((a, b) => w[a] - w[b]), i0 = idx[0], re = new Float64Array(d), im = new Float64Array(d);
  for (let j = 0; j < k; j++) { const c = V.re[j * k + i0]; for (let x = 0; x < d; x++) { re[x] += c * Q[j].re[x]; im[x] += c * Q[j].im[x]; } }
  return { e0: w[i0], vectors: [{ n, re, im }], low: idx.slice(0, 4).map((i) => w[i]), method: 'Lanczos (single lowest vector; degenerate ground states are not detected)' };
}
export function fidelity(vectors: State[], s: State): number {
  let tot = 0; for (const g of vectors) { let r = 0, i = 0; for (let k = 0; k < s.re.length; k++) { r += g.re[k] * s.re[k] + g.im[k] * s.im[k]; i += g.re[k] * s.im[k] - g.im[k] * s.re[k]; } tot += r * r + i * i; } return tot;
}

// ---------- optimisers ----------
export type Hist = { it: number; est: number; exact: number; evals: number }[];
export type OptSpec = { opt: 'nm' | 'spsa' | 'adam'; iters: number; lr: number; shots: number; seed: number; x0: number[] };
export type OptResult = { theta: number[]; hist: Hist; evals: number; best: number; bestTheta: number[] };
export function optimise(a: Ansatz, h: Ham, o: OptSpec, progress?: (it: number, hist: Hist) => boolean | void): OptResult {
  const r = rng(o.seed), np = a.nParams; let evals = 0; const hist: Hist = [];
  const est = (t: number[]) => { evals++; const s = runAnsatz(a, h.n, t); return o.shots > 0 ? noisyEnergy(h, s, o.shots, r) : energy(h, s); };
  let theta = o.x0.slice(), best = Infinity, bestTheta = theta.slice();
  const record = (it: number, e: number) => { const ex = costOf(a, h, theta); hist.push({ it, est: e, exact: ex, evals }); if (ex < best) { best = ex; bestTheta = theta.slice(); } };
  if (np === 0) { record(0, est(theta)); return { theta, hist, evals, best, bestTheta }; }
  if (o.opt === 'spsa') {
    const A = o.iters / 10, aa = o.lr * Math.pow(A + 1, 0.602), c0 = o.shots > 0 ? 0.2 : 0.1; record(0, est(theta));
    for (let k = 0; k < o.iters; k++) {
      const ak = aa / Math.pow(k + 1 + A, 0.602), ck = c0 / Math.pow(k + 1, 0.101), delta = theta.map(() => (r() < 0.5 ? -1 : 1));
      const fp = est(theta.map((v, i) => v + ck * delta[i])), fm = est(theta.map((v, i) => v - ck * delta[i]));
      theta = theta.map((v, i) => v - (ak * (fp - fm)) / (2 * ck * delta[i])); record(k + 1, (fp + fm) / 2);
      if (progress && (k % 5 === 4) && progress(k + 1, hist) === false) break;
    }
  } else if (o.opt === 'adam') {
    let m = new Array(np).fill(0), v = new Array(np).fill(0); const b1 = 0.9, b2 = 0.999; record(0, est(theta));
    for (let k = 1; k <= o.iters; k++) {
      let g = paramShiftGrad(a, h, theta); evals += 2 * a.ops.filter((x) => x.kind === 'rot').length;
      if (o.shots > 0) { const sd = 1 / Math.sqrt(o.shots); g = g.map((x) => x + sd * gauss(r) * Math.max(0.2, Math.hypot(...g) / Math.sqrt(np))); }
      m = m.map((x, i) => b1 * x + (1 - b1) * g[i]); v = v.map((x, i) => b2 * x + (1 - b2) * g[i] * g[i]);
      theta = theta.map((x, i) => x - (o.lr * (m[i] / (1 - b1 ** k))) / (Math.sqrt(v[i] / (1 - b2 ** k)) + 1e-8)); record(k, costOf(a, h, theta));
      if (progress && (k % 5 === 0) && progress(k, hist) === false) break;
    }
  } else { // Nelder-Mead with an initial step of 0.4
    const n = np, sim: number[][] = [theta.slice()]; for (let i = 0; i < n; i++) { const y = theta.slice(); y[i] += 0.4; sim.push(y); }
    let fs = sim.map(est), k = 0; record(0, Math.min(...fs));
    const sortS = () => { const idx = fs.map((_, i) => i).sort((x, y) => fs[x] - fs[y]); const s2 = idx.map((i) => sim[i]), f2 = idx.map((i) => fs[i]); for (let i = 0; i <= n; i++) { sim[i] = s2[i]; fs[i] = f2[i]; } };
    sortS(); theta = sim[0].slice(); record(0, fs[0]);
    while (k < o.iters) {
      k++; const cen = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cen[j] += sim[i][j] / n;
      const pt = (c: number) => cen.map((v, j) => v + c * (sim[n][j] - v)), refl = pt(-1), fr = est(refl);
      if (fr < fs[0]) { const ex = pt(-2), fe = est(ex); if (fe < fr) { sim[n] = ex; fs[n] = fe; } else { sim[n] = refl; fs[n] = fr; } }
      else if (fr < fs[n - 1]) { sim[n] = refl; fs[n] = fr; }
      else { const con = fr < fs[n] ? pt(-0.5) : pt(0.5), fc = est(con); if (fc < Math.min(fr, fs[n])) { sim[n] = con; fs[n] = fc; } else { for (let i = 1; i <= n; i++) { sim[i] = sim[i].map((v, j) => sim[0][j] + 0.5 * (v - sim[0][j])); fs[i] = est(sim[i]); } } }
      sortS(); theta = sim[0].slice(); record(k, fs[0]);
      if (progress && (k % 5 === 0) && progress(k, hist) === false) break;
    }
  }
  return { theta: bestTheta.slice(), hist, evals, best, bestTheta };
}
function gauss(r: () => number) { let a = 0; while (a === 0) a = r(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * r()); }
export function initialParams(a: Ansatz, kind: 'random' | 'zero', seed: number, isQaoa: boolean): number[] {
  const r = rng(seed * 31 + 5);
  if (kind === 'zero') return new Array(a.nParams).fill(0);
  return Array.from({ length: a.nParams }, (_, i) => (isQaoa ? (i % 2 === 0 ? 0.1 + 0.8 * r() : 0.1 + 0.6 * r()) : (r() - 0.5) * 0.6));
}

// ---------- QAOA helpers ----------
/** p = 1 QAOA energy of the cost Hamiltonian H (as built above) over a grid of (gamma, beta). */
export function qaoaLandscape(h: Ham, ng: number, nb: number, gMax = Math.PI, bMax = Math.PI / 2): { g: number[]; b: number[]; E: number[][] } {
  const a = qaoa(h, 1), g = Array.from({ length: ng }, (_, i) => (gMax * i) / (ng - 1)), b = Array.from({ length: nb }, (_, i) => (bMax * i) / (nb - 1)), E = b.map((bb) => g.map((gg) => costOf(a, h, [gg, bb])));
  return { g, b, E };
}
/** Closed form for p = 1 QAOA on a ring (triangle-free, 2-regular, unit weights), cut value C = sum (1 - Z Z)/2 and layers exp(-i gamma C), exp(-i beta sum X): <C> = nEdges (1/2 + 1/4 sin(4 beta) sin(2 gamma)) (Wang, Hadfield, Jiang and Rieffel 2018). The energy of the tool's H is nEdges/2 minus this. */
export function ringQaoaCut(nEdges: number, gamma: number, beta: number): number { return nEdges * (0.5 + 0.25 * Math.sin(4 * beta) * Math.sin(2 * gamma)); }
export function sampleCuts(s: State, n: number, edges: Edge[], shots: number, r: () => number): { best: number; mean: number } {
  const d = 1 << n, cdf = new Float64Array(d); let acc = 0; for (let b = 0; b < d; b++) { acc += s.re[b] * s.re[b] + s.im[b] * s.im[b]; cdf[b] = acc; }
  let best = 0, tot = 0; for (let k = 0; k < shots; k++) { const u = r() * acc; let lo = 0, hi = d - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m + 1; else hi = m; } let v = 0; for (const [i, j, w] of edges) if (((lo >> (n - 1 - i)) & 1) !== ((lo >> (n - 1 - j)) & 1)) v += w; best = Math.max(best, v); tot += v; }
  return { best, mean: tot / shots };
}
