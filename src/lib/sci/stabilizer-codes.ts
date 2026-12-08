// Stabilizer codes: Aaronson-Gottesman tableau simulation, small codes (repetition, Shor 9, Steane 7, five-qubit,
// rotated surface code), noise models, decoders (lookup, union-find, minimum-weight perfect matching with Edmonds'
// blossom algorithm) and Monte Carlo logical error rates. Plain TypeScript, no DOM.

// ---------- random numbers ----------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- Aaronson-Gottesman tableau ----------
/** CHP tableau: rows 0..n-1 destabilizers, n..2n-1 stabilizers, row 2n scratch. x, z are bit arrays, r the sign bit. */
export class Tableau {
  n: number; x: Uint8Array[]; z: Uint8Array[]; r: Uint8Array;
  constructor(n: number) {
    this.n = n; this.x = []; this.z = []; this.r = new Uint8Array(2 * n + 1);
    for (let i = 0; i < 2 * n + 1; i++) { this.x.push(new Uint8Array(n)); this.z.push(new Uint8Array(n)); }
    for (let i = 0; i < n; i++) { this.x[i][i] = 1; this.z[n + i][i] = 1; }
  }
  clone() { const t = new Tableau(this.n); for (let i = 0; i < 2 * this.n + 1; i++) { t.x[i].set(this.x[i]); t.z[i].set(this.z[i]); } t.r.set(this.r); return t; }
  h(a: number) { for (let i = 0; i < 2 * this.n; i++) { this.r[i] ^= this.x[i][a] & this.z[i][a]; const t = this.x[i][a]; this.x[i][a] = this.z[i][a]; this.z[i][a] = t; } }
  s(a: number) { for (let i = 0; i < 2 * this.n; i++) { this.r[i] ^= this.x[i][a] & this.z[i][a]; this.z[i][a] ^= this.x[i][a]; } }
  cnot(a: number, b: number) { for (let i = 0; i < 2 * this.n; i++) { this.r[i] ^= this.x[i][a] & this.z[i][b] & (this.x[i][b] ^ this.z[i][a] ^ 1); this.x[i][b] ^= this.x[i][a]; this.z[i][a] ^= this.z[i][b]; } }
  sdg(a: number) { this.s(a); this.s(a); this.s(a); }
  px(a: number) { this.h(a); this.s(a); this.s(a); this.h(a); }
  pz(a: number) { this.s(a); this.s(a); }
  py(a: number) { this.pz(a); this.px(a); }
  cz(a: number, b: number) { this.h(b); this.cnot(a, b); this.h(b); }
  swap(a: number, b: number) { this.cnot(a, b); this.cnot(b, a); this.cnot(a, b); }
  /** Exponent g of i when multiplying Pauli (x1,z1) by (x2,z2), in {-1,0,1}. */
  private static g(x1: number, z1: number, x2: number, z2: number) {
    if (x1 === 0 && z1 === 0) return 0;
    if (x1 === 1 && z1 === 1) return z2 - x2;
    if (x1 === 1 && z1 === 0) return z2 * (2 * x2 - 1);
    return x2 * (1 - 2 * z2);
  }
  /** row h <- row h * row i (with sign). */
  rowsum(h: number, i: number) {
    let e = 2 * this.r[h] + 2 * this.r[i];
    for (let j = 0; j < this.n; j++) e += Tableau.g(this.x[i][j], this.z[i][j], this.x[h][j], this.z[h][j]);
    this.r[h] = (((e % 4) + 4) % 4) === 2 ? 1 : 0;
    for (let j = 0; j < this.n; j++) { this.x[h][j] ^= this.x[i][j]; this.z[h][j] ^= this.z[i][j]; }
  }
  /** Measure qubit a in the Z basis. Returns the result and whether it was random. */
  measure(a: number, rand: () => number): { bit: number; random: boolean } {
    const n = this.n; let p = -1;
    for (let i = n; i < 2 * n; i++) if (this.x[i][a]) { p = i; break; }
    if (p >= 0) {
      for (let i = 0; i < 2 * n; i++) if (i !== p && this.x[i][a]) this.rowsum(i, p);
      this.x[p - n].set(this.x[p]); this.z[p - n].set(this.z[p]); this.r[p - n] = this.r[p];
      this.x[p].fill(0); this.z[p].fill(0); this.z[p][a] = 1;
      const bit = rand() < 0.5 ? 0 : 1; this.r[p] = bit; return { bit, random: true };
    }
    const s = 2 * n; this.x[s].fill(0); this.z[s].fill(0); this.r[s] = 0;
    for (let i = 0; i < n; i++) if (this.x[i][a]) this.rowsum(s, i + n);
    return { bit: this.r[s], random: false };
  }
  /** Reset a qubit to |0>. */
  reset(a: number, rand: () => number) { if (this.measure(a, rand).bit) this.px(a); }
  /** Stabilizer generators as strings like "+XZZXI". */
  stabilizers(): string[] {
    const n = this.n, out: string[] = [];
    for (let i = n; i < 2 * n; i++) { let s = this.r[i] ? '-' : '+'; for (let j = 0; j < n; j++) s += 'IXZY'[(this.x[i][j] ? 1 : 0) + (this.z[i][j] ? 2 : 0)]; out.push(s); }
    return out;
  }
  /** <P> for a Pauli string without sign (chars IXYZ): +1, -1 or 0. */
  expectation(pauli: string): number {
    const n = this.n, px = new Uint8Array(n), pz = new Uint8Array(n);
    for (let j = 0; j < n; j++) { const c = pauli[j]; if (c === 'X' || c === 'Y') px[j] = 1; if (c === 'Z' || c === 'Y') pz[j] = 1; }
    // P is in the stabilizer group iff it commutes with every stabilizer generator (it is then a product of generators or a logical of a stabilizer state, which for a pure state means +-1 expectation)
    for (let i = n; i < 2 * n; i++) { let c = 0; for (let j = 0; j < n; j++) c ^= (px[j] & this.z[i][j]) ^ (pz[j] & this.x[i][j]); if (c) return 0; }
    // multiply the stabilizers whose destabilizer anticommutes with P
    const s = 2 * n; this.x[s].fill(0); this.z[s].fill(0); this.r[s] = 0;
    for (let i = 0; i < n; i++) { let c = 0; for (let j = 0; j < n; j++) c ^= (px[j] & this.z[i][j]) ^ (pz[j] & this.x[i][j]); if (c) this.rowsum(s, i + n); }
    // now scratch row holds +-P (as Pauli with sign r). Compare with P (sign +, with Y = i X Z counted in rowsum arithmetic)
    for (let j = 0; j < n; j++) if (this.x[s][j] !== px[j] || this.z[s][j] !== pz[j]) return 0;
    return this.r[s] ? -1 : 1;
  }
}

export type Gate = { g: string; q: number[] };
/** Parse a Clifford circuit: gates H S SDG X Y Z CNOT (CX) CZ SWAP, MEASURE (M) and RESET (R); separated by newlines or semicolons. */
export function parseCircuit(text: string, maxQubits = 40): { n: number; gates: Gate[] } {
  const gates: Gate[] = []; let n = 0;
  const lines = text.split(/[\n;]/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  const arity: Record<string, number> = { H: 1, S: 1, SDG: 1, X: 1, Y: 1, Z: 1, CNOT: 2, CX: 2, CZ: 2, SWAP: 2, M: 1, MEASURE: 1, R: 1, RESET: 1 };
  lines.forEach((l, k) => {
    const parts = l.split(/[\s,]+/), g = parts[0].toUpperCase();
    if (!(g in arity)) throw new Error(`Line ${k + 1}: "${parts[0]}" is not a gate I know. Use H, S, SDG, X, Y, Z, CNOT, CZ, SWAP, M (measure) or R (reset).`);
    const q = parts.slice(1).map(Number);
    if (q.length !== arity[g] || q.some((v) => !Number.isInteger(v) || v < 0)) throw new Error(`Line ${k + 1}: ${g} needs ${arity[g]} qubit number${arity[g] > 1 ? 's' : ''} (whole numbers from 0).`);
    if (q.length === 2 && q[0] === q[1]) throw new Error(`Line ${k + 1}: the two qubits must differ.`);
    if (q.some((v) => v >= maxQubits)) throw new Error(`Line ${k + 1}: qubit numbers must be below ${maxQubits}.`);
    for (const v of q) n = Math.max(n, v + 1);
    gates.push({ g: g === 'CX' ? 'CNOT' : g === 'MEASURE' ? 'M' : g === 'RESET' ? 'R' : g, q });
  });
  return { n, gates };
}
export function applyGate(t: Tableau, g: Gate, rand: () => number): number | null {
  const [a, b] = g.q;
  switch (g.g) { case 'H': t.h(a); break; case 'S': t.s(a); break; case 'SDG': t.sdg(a); break; case 'X': t.px(a); break; case 'Y': t.py(a); break; case 'Z': t.pz(a); break;
    case 'CNOT': t.cnot(a, b); break; case 'CZ': t.cz(a, b); break; case 'SWAP': t.swap(a, b); break; case 'R': t.reset(a, rand); break; case 'M': return t.measure(a, rand).bit; }
  return null;
}
export function runCircuit(c: { n: number; gates: Gate[] }, seed: number) {
  const t = new Tableau(c.n), r = rng(seed), m: { q: number; bit: number }[] = [];
  for (const g of c.gates) { const v = applyGate(t, g, r); if (v !== null) m.push({ q: g.q[0], bit: v }); }
  return { tableau: t, measurements: m };
}

// ---------- Pauli helpers ----------
export type Pauli = { x: Uint8Array; z: Uint8Array };
export const pauliFromString = (s: string): Pauli => { const x = new Uint8Array(s.length), z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === 'X' || c === 'Y') x[i] = 1; if (c === 'Z' || c === 'Y') z[i] = 1; } return { x, z }; };
export const pauliToString = (p: Pauli) => Array.from(p.x, (x, i) => 'IXZY'[x + 2 * p.z[i]]).join('');
/** 1 if the two Paulis anticommute. */
export function anti(a: Pauli, b: Pauli): number { let c = 0; for (let i = 0; i < a.x.length; i++) c ^= (a.x[i] & b.z[i]) ^ (a.z[i] & b.x[i]); return c; }
export const weight = (p: Pauli) => { let w = 0; for (let i = 0; i < p.x.length; i++) if (p.x[i] | p.z[i]) w++; return w; };

// ---------- codes ----------
export type Code = {
  id: string; name: string; n: number; stabs: string[]; logX: string; logZ: string;
  /** Which error types the code is asked to protect: bit flips only (repetition) or everything. */
  protect: 'X' | 'all';
  d: number; css: boolean;
  /** Surface and repetition codes: data qubit positions for drawing and the stabilizer supports. */
  lattice?: { cols: number; rows: number; pos: [number, number][]; plaq: { qubits: number[]; type: 'X' | 'Z'; pos: [number, number] }[] };
};
const strOf = (n: number, ops: [number, string][]) => { const a = Array(n).fill('I'); for (const [q, c] of ops) a[q] = c; return a.join(''); };

export function repetitionCode(n: number): Code {
  if (!Number.isInteger(n) || n < 2 || n > 25) throw new Error('The repetition code needs 2 to 25 qubits.');
  const stabs = Array.from({ length: n - 1 }, (_, i) => strOf(n, [[i, 'Z'], [i + 1, 'Z']]));
  return { id: 'rep', name: `Repetition code, ${n} qubits`, n, stabs, logX: 'X'.repeat(n), logZ: strOf(n, [[0, 'Z']]), protect: 'X', d: n, css: true,
    lattice: { cols: n, rows: 1, pos: Array.from({ length: n }, (_, i) => [i, 0] as [number, number]), plaq: stabs.map((_, i) => ({ qubits: [i, i + 1], type: 'Z' as const, pos: [i + 0.5, 0] as [number, number] })) } };
}
export const SHOR9: Code = { id: 'shor9', name: 'Shor code [[9,1,3]]', n: 9, protect: 'all', d: 3, css: true,
  stabs: ['ZZIIIIIII', 'IZZIIIIII', 'IIIZZIIII', 'IIIIZZIII', 'IIIIIIZZI', 'IIIIIIIZZ', 'XXXXXXIII', 'IIIXXXXXX'], logX: 'ZZZZZZZZZ', logZ: 'XXXXXXXXX' };
export const STEANE7: Code = { id: 'steane7', name: 'Steane code [[7,1,3]]', n: 7, protect: 'all', d: 3, css: true,
  stabs: ['XIXIXIX', 'IXXIIXX', 'IIIXXXX', 'ZIZIZIZ', 'IZZIIZZ', 'IIIZZZZ'], logX: 'XXXXXXX', logZ: 'ZZZZZZZ' };
export const FIVE_QUBIT: Code = { id: 'five', name: 'Five-qubit code [[5,1,3]]', n: 5, protect: 'all', d: 3, css: false,
  stabs: ['XZZXI', 'IXZZX', 'XIXZZ', 'ZXIXZ'], logX: 'XXXXX', logZ: 'ZZZZZ' };

/** Rotated surface code [[d^2, 1, d]]: data qubits on a d x d grid, X and Z plaquettes in a checkerboard. */
export function surfaceCode(d: number): Code {
  if (!Number.isInteger(d) || d < 3 || d > 11 || d % 2 === 0) throw new Error('The surface code distance must be an odd number from 3 to 11.');
  const q = (r: number, c: number) => r * d + c, n = d * d;
  const plaq: { qubits: number[]; type: 'X' | 'Z'; pos: [number, number] }[] = [];
  for (let i = -1; i < d; i++) for (let j = -1; j < d; j++) {
    const inI = i >= 0 && i < d - 1, inJ = j >= 0 && j < d - 1, type: 'X' | 'Z' = (i + j) % 2 === 0 ? 'X' : 'Z';
    const qs: number[] = []; for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]]) if (a >= 0 && a < d && b >= 0 && b < d) qs.push(q(a, b));
    if (inI && inJ) plaq.push({ qubits: qs, type, pos: [j + 0.5, i + 0.5] });
    else if (qs.length === 2) { // boundary half plaquettes: X on the top and bottom edges, Z on the left and right edges
      const topBottom = !inI && inJ; if ((topBottom && type === 'X') || (!topBottom && inI && !inJ && type === 'Z')) plaq.push({ qubits: qs, type, pos: [j + 0.5, i + 0.5] });
    }
  }
  const plq2 = plaq;
  const stabs = plq2.map((p) => strOf(n, p.qubits.map((x) => [x, p.type] as [number, string])));
  // logical operators: look for a row or column of Z (or X) that commutes with every stabilizer
  const ps = stabs.map(pauliFromString), cands = (ch: string) => { const out: string[] = []; for (let k = 0; k < d; k++) { out.push(strOf(n, Array.from({ length: d }, (_, i) => [q(k, i), ch] as [number, string]))); out.push(strOf(n, Array.from({ length: d }, (_, i) => [q(i, k), ch] as [number, string]))); } return out; };
  const ok = (s: string) => ps.every((p) => anti(p, pauliFromString(s)) === 0);
  const lz = cands('Z').find(ok), lx = cands('X').find(ok);
  if (!lz || !lx) throw new Error('internal: no logical operator found');
  return { id: 'surface', name: `Rotated surface code, distance ${d}`, n, stabs, logX: lx, logZ: lz, protect: 'all', d, css: true,
    lattice: { cols: d, rows: d, pos: Array.from({ length: n }, (_, i) => [i % d, Math.floor(i / d)] as [number, number]), plaq: plq2 } };
}
export function getCode(id: string, size = 3): Code {
  if (id === 'rep') return repetitionCode(size); if (id === 'surface') return surfaceCode(size);
  if (id === 'shor9') return SHOR9; if (id === 'steane7') return STEANE7; if (id === 'five') return FIVE_QUBIT;
  throw new Error('Unknown code.');
}

/** Checks that stabilizers commute, are independent and that the logicals work. Returns messages (empty = fine). */
export function verifyCode(c: Code): string[] {
  const m: string[] = [], S = c.stabs.map(pauliFromString), lx = pauliFromString(c.logX), lz = pauliFromString(c.logZ);
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) if (anti(S[i], S[j])) m.push(`stabilizers ${i} and ${j} anticommute`);
  for (const s of S) { if (anti(s, lx)) m.push('logical X anticommutes with a stabilizer'); if (anti(s, lz)) m.push('logical Z anticommutes with a stabilizer'); }
  if (c.protect === 'all' && !anti(lx, lz)) m.push('the logical operators commute');
  // independence: rank over GF(2)
  const rows = S.map((p) => [...p.x, ...p.z]); let rank = 0; const W = 2 * c.n;
  for (let col = 0; col < W && rank < rows.length; col++) { let piv = -1; for (let r = rank; r < rows.length; r++) if (rows[r][col]) { piv = r; break; } if (piv < 0) continue; [rows[rank], rows[piv]] = [rows[piv], rows[rank]]; for (let r = 0; r < rows.length; r++) if (r !== rank && rows[r][col]) for (let k = 0; k < W; k++) rows[r][k] ^= rows[rank][k]; rank++; }
  if (rank !== S.length) m.push('stabilizers are not independent');
  return m;
}
/** Brute-force distance for small codes (n <= 10): the smallest weight of a Pauli that commutes with all stabilizers but is not a stabilizer. */
export function bruteDistance(c: Code): number {
  const S = c.stabs.map(pauliFromString), lx = pauliFromString(c.logX), lz = pauliFromString(c.logZ), n = c.n; let best = n + 1;
  const total = 4 ** n; const x = new Uint8Array(n), z = new Uint8Array(n);
  for (let code = 1; code < total; code++) {
    let w = 0, t = code; for (let i = 0; i < n; i++) { const v = t & 3; t >>= 2; x[i] = v & 1; z[i] = v >> 1; if (v) w++; }
    if (w >= best) continue; const P = { x, z };
    if (S.some((s) => anti(s, P))) continue;
    if (c.protect === 'X' ? anti(lz, P) : anti(lx, P) || anti(lz, P)) best = w;
  }
  return best;
}

// ---------- syndromes and lookup decoding ----------
export function syndromeOf(c: Code, e: Pauli, stabs?: Pauli[]): Uint8Array { const S = stabs ?? c.stabs.map(pauliFromString); return Uint8Array.from(S.map((s) => anti(s, e))); }
const key = (s: ArrayLike<number>) => { let k = 0n; for (let i = 0; i < s.length; i++) if (s[i]) k |= 1n << BigInt(i); return k; };
/** Table from syndrome to a minimum-weight Pauli with that syndrome (weights up to maxW). */
export function lookupTable(c: Code, maxW = 4): Map<bigint, Pauli> {
  const S = c.stabs.map(pauliFromString), n = c.n, T = new Map<bigint, Pauli>();
  const want = c.protect === 'X' ? ['X'] : ['X', 'Y', 'Z'];
  T.set(0n, { x: new Uint8Array(n), z: new Uint8Array(n) });
  const total = 2 ** S.length;
  const rec = (start: number, left: number, x: Uint8Array, z: Uint8Array) => {
    if (left === 0) return;
    for (let q = start; q < n; q++) for (const ch of want) {
      x[q] = ch === 'X' || ch === 'Y' ? 1 : 0; z[q] = ch === 'Z' || ch === 'Y' ? 1 : 0;
      const k = key(syndromeOf(c, { x, z }, S)); if (!T.has(k)) T.set(k, { x: x.slice(), z: z.slice() });
      rec(q + 1, left - 1, x, z); x[q] = 0; z[q] = 0;
    }
  };
  for (let w = 1; w <= maxW && T.size < total; w++) { // iterate weights in order so lighter errors win
    const rec2 = (start: number, left: number, x: Uint8Array, z: Uint8Array) => {
      for (let q = start; q < n; q++) for (const ch of want) {
        x[q] = ch === 'X' || ch === 'Y' ? 1 : 0; z[q] = ch === 'Z' || ch === 'Y' ? 1 : 0;
        if (left === 1) { const k = key(syndromeOf(c, { x, z }, S)); if (!T.has(k)) T.set(k, { x: x.slice(), z: z.slice() }); } else rec2(q + 1, left - 1, x, z);
        x[q] = 0; z[q] = 0;
      }
    };
    rec2(0, w, new Uint8Array(n), new Uint8Array(n));
  }
  void rec; return T;
}
export function lookupDecode(T: Map<bigint, Pauli>, syn: ArrayLike<number>, n: number): Pauli { return T.get(key(syn)) ?? { x: new Uint8Array(n), z: new Uint8Array(n) }; }
/** True if the residual Pauli (error times correction, with zero syndrome) acts as a logical error. */
export function isLogical(c: Code, residual: Pauli): boolean {
  const lx = pauliFromString(c.logX), lz = pauliFromString(c.logZ);
  return c.protect === 'X' ? anti(lz, residual) === 1 : anti(lx, residual) === 1 || anti(lz, residual) === 1;
}
export const mul = (a: Pauli, b: Pauli): Pauli => { const x = new Uint8Array(a.x.length), z = new Uint8Array(a.x.length); for (let i = 0; i < x.length; i++) { x[i] = a.x[i] ^ b.x[i]; z[i] = a.z[i] ^ b.z[i]; } return { x, z }; };

export type Noise = 'X' | 'Z' | 'dep';
export function sampleError(n: number, p: number, noise: Noise, r: () => number): Pauli {
  const x = new Uint8Array(n), z = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const u = r(); if (noise === 'X') { if (u < p) x[i] = 1; } else if (noise === 'Z') { if (u < p) z[i] = 1; } else if (u < p) { const v = Math.floor((u / p) * 3); if (v === 0) x[i] = 1; else if (v === 1) z[i] = 1; else { x[i] = 1; z[i] = 1; } } }
  return { x, z };
}

// ---------- matching graphs (CSS codes with qubits in at most two checks of one type) ----------
export type GEdge = { a: number; b: number; q: number };
/** b = -1 means the boundary. q = data qubit (or -1 for a measurement-error edge). */
export type Graph = { nNodes: number; edges: GEdge[]; adj: number[][]; nData: number; nChecks: number; layers: number; test: Uint8Array };
/** Build the decoding graph for one error sector. checks: lists of qubits per check; test: logical support to test against. rounds = 0 gives code capacity. */
export function buildGraph(checks: number[][], nData: number, test: number[], rounds = 0): Graph {
  const per: number[][] = Array.from({ length: nData }, () => []); checks.forEach((qs, ci) => qs.forEach((q) => per[q].push(ci)));
  const nc = checks.length, layers = rounds + 1, edges: GEdge[] = [];
  for (let t = 0; t < (rounds === 0 ? 1 : rounds); t++) for (let q = 0; q < nData; q++) {
    const cs = per[q]; if (cs.length === 0) continue; if (cs.length > 2) throw new Error('A qubit is in more than two checks of one type: no matching graph.');
    edges.push({ a: t * nc + cs[0], b: cs.length === 2 ? t * nc + cs[1] : -1, q });
  }
  if (rounds > 0) for (let t = 0; t < rounds; t++) for (let ci = 0; ci < nc; ci++) edges.push({ a: t * nc + ci, b: (t + 1) * nc + ci, q: -1 });
  const nNodes = nc * layers, adj: number[][] = Array.from({ length: nNodes + 1 }, () => []);
  edges.forEach((e, i) => { adj[e.a].push(i); if (e.b >= 0) adj[e.b].push(i); else adj[nNodes].push(i); });
  const tt = new Uint8Array(nData); for (const q of test) tt[q] = 1;
  return { nNodes, edges, adj, nData, nChecks: nc, layers, test: tt };
}
const other = (g: Graph, e: GEdge, v: number) => (e.a === v ? (e.b < 0 ? g.nNodes : e.b) : e.a);

/** BFS distances from a node (the boundary has index g.nNodes and is never passed through). */
function bfs(g: Graph, src: number) {
  const N = g.nNodes + 1, dist = new Int32Array(N).fill(-1), par = new Int32Array(N).fill(-1); dist[src] = 0; const qu = [src];
  for (let h = 0; h < qu.length; h++) { const v = qu[h]; if (v === g.nNodes) continue; for (const ei of g.adj[v]) { const e = g.edges[ei], w = other(g, e, v); if (dist[w] < 0) { dist[w] = dist[v] + 1; par[w] = ei; qu.push(w); } } }
  return { dist, par };
}
function walkBack(g: Graph, par: Int32Array, from: number, to: number, corr: Uint8Array) {
  let v = to;
  while (v !== from) { const ei = par[v], e = g.edges[ei]; if (e.q >= 0) corr[e.q] ^= 1; const a = e.a, b = e.b < 0 ? g.nNodes : e.b; v = v === a ? b : a; }
}
export function decodeMWPM(g: Graph, defects: number[]): Uint8Array {
  const corr = new Uint8Array(g.nData), m = defects.length; if (m === 0) return corr;
  const res = defects.map((d) => bfs(g, d)), bd = res.map((r, i) => r.dist[g.nNodes]);
  const edges: WEdge[] = [];
  for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) { const dij = res[i].dist[defects[j]]; if (dij >= 0 && (bd[i] < 0 || bd[j] < 0 || dij <= bd[i] + bd[j])) edges.push([i, j, dij]); }
  for (let i = 0; i < m; i++) if (bd[i] >= 0) edges.push([i, m + i, bd[i]]);
  for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) edges.push([m + i, m + j, 0]);
  const mate = minWeightPerfectMatching(2 * m, edges);
  if (!mate) return corr;
  for (let i = 0; i < m; i++) { const j = mate[i]; if (j < m) { if (i < j) walkBack(g, res[i].par, defects[i], defects[j], corr); } else if (j === m + i) walkBack(g, res[i].par, defects[i], g.nNodes, corr); }
  return corr;
}
import { minWeightPerfectMatching, type WEdge } from './stabilizer-codes-matching.ts';

/** Union-find decoder (Delfosse and Nickerson 2021): grow odd clusters by half an edge, merge, then peel a spanning forest. */
export function decodeUF(g: Graph, defects: number[]): Uint8Array {
  const corr = new Uint8Array(g.nData); if (defects.length === 0) return corr;
  const N = g.nNodes, B = N, par = new Int32Array(N + 1), parity = new Uint8Array(N + 1), touch = new Uint8Array(N + 1), members: number[][] = Array.from({ length: N + 1 }, (_, i) => [i]);
  for (let i = 0; i <= N; i++) par[i] = i;
  const find = (a: number): number => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const syn = new Uint8Array(N + 1); for (const d of defects) { syn[d] ^= 1; parity[d] ^= 1; }
  const sup = new Uint8Array(g.edges.length), grown: number[] = [];
  const union = (a: number, b: number) => { let ra = find(a), rb = find(b); if (ra === rb) return; if (members[ra].length < members[rb].length) [ra, rb] = [rb, ra]; par[rb] = ra; parity[ra] ^= parity[rb]; touch[ra] |= touch[rb]; members[ra].push(...members[rb]); members[rb] = []; };
  for (let guard = 0; guard < 4 * (N + 2); guard++) {
    const roots: number[] = []; for (let v = 0; v < N; v++) if (find(v) === v && parity[v] && !touch[v]) roots.push(v);
    if (!roots.length) break;
    const inc = new Map<number, number>();
    for (const r of roots) for (const v of members[r]) for (const ei of g.adj[v]) { if (sup[ei] >= 2) continue; const e = g.edges[ei], w = e.b < 0 ? B : (e.a === v ? e.b : e.a); if (w !== B && find(w) === r) continue; inc.set(ei, (inc.get(ei) ?? 0) + 1); }
    for (const [ei, k] of inc) { const e = g.edges[ei]; sup[ei] = Math.min(2, sup[ei] + k); if (sup[ei] === 2) grown.push(ei); void e; }
    for (const ei of grown) { const e = g.edges[ei]; if (e.b < 0) touch[find(e.a)] = 1; else union(e.a, e.b); }
  }
  // spanning forest over fully grown edges, rooted at the boundary first
  const nb: number[][] = Array.from({ length: N + 1 }, () => []); for (const ei of grown) { const e = g.edges[ei], b = e.b < 0 ? B : e.b; nb[e.a].push(ei); nb[b].push(ei); }
  const seen = new Uint8Array(N + 1), order: number[] = [], pe = new Int32Array(N + 1).fill(-1), pv = new Int32Array(N + 1).fill(-1);
  const grow = (root: number) => { seen[root] = 1; const qu = [root]; for (let h = 0; h < qu.length; h++) { const v = qu[h]; order.push(v); for (const ei of nb[v]) { const e = g.edges[ei], w = e.a === v ? (e.b < 0 ? B : e.b) : e.a; if (!seen[w]) { seen[w] = 1; pe[w] = ei; pv[w] = v; qu.push(w); } } } };
  grow(B); for (let v = 0; v < N; v++) if (!seen[v] && nb[v].length) grow(v);
  for (let k = order.length - 1; k >= 0; k--) { const v = order[k]; if (pe[v] < 0 || !syn[v] || v === B) continue; const e = g.edges[pe[v]]; if (e.q >= 0) corr[e.q] ^= 1; syn[v] = 0; syn[pv[v]] ^= 1; }
  return corr;
}

// ---------- Monte Carlo ----------
export type Decoder = 'lookup' | 'uf' | 'mwpm';
export type MCSpec = { code: Code; noise: Noise | 'phenom'; p: number; q?: number; rounds?: number; decoder: Decoder; shots: number; seed: number };
export type Sector = { type: 'X' | 'Z'; graph: Graph };
/** Graph decoders for the code's sectors: X errors are seen by Z checks and tested against the Z logical; Z errors by X checks and the X logical. */
export function sectorsOf(c: Code, rounds = 0): Sector[] {
  if (!c.css) throw new Error('Graph decoders need a CSS code with each qubit in at most two checks of a type.');
  const S = c.stabs.map(pauliFromString), lx = pauliFromString(c.logX), lz = pauliFromString(c.logZ), out: Sector[] = [];
  const zc: number[][] = [], xc: number[][] = [];
  S.forEach((s) => { const qs = [...s.x.keys()].filter((i) => s.x[i] | s.z[i]); if (s.z.some((v) => v) && !s.x.some((v) => v)) zc.push(qs); else if (s.x.some((v) => v) && !s.z.some((v) => v)) xc.push(qs); });
  out.push({ type: 'X', graph: buildGraph(zc, c.n, [...lz.z.keys()].filter((i) => lz.z[i]), rounds) });
  if (c.protect === 'all') out.push({ type: 'Z', graph: buildGraph(xc, c.n, [...lx.x.keys()].filter((i) => lx.x[i]), rounds) });
  return out;
}
/** Decode one sector from its defects; returns the correction over data qubits. */
export const decodeGraph = (g: Graph, defects: number[], d: 'uf' | 'mwpm') => (d === 'uf' ? decodeUF(g, defects) : decodeMWPM(g, defects));
const parityOn = (v: ArrayLike<number>, test: Uint8Array) => { let s = 0; for (let i = 0; i < test.length; i++) s ^= v[i] & test[i]; return s; };

export type Shot = { fail: boolean; defects: number; errors: Pauli; synd: number[]; corr: Pauli; failX: boolean; failZ: boolean };
/** One code-capacity shot with graph decoders. */
export function shotCapacity(c: Code, secs: Sector[], p: number, noise: Noise, dec: 'uf' | 'mwpm', r: () => number): Shot {
  const e = sampleError(c.n, p, noise, r), corr: Pauli = { x: new Uint8Array(c.n), z: new Uint8Array(c.n) }; let nd = 0, failX = false, failZ = false; const synd: number[] = [];
  for (const s of secs) {
    const v = s.type === 'X' ? e.x : e.z, g = s.graph, flip = new Uint8Array(g.nNodes);
    for (const ed of g.edges) if (v[ed.q]) { flip[ed.a] ^= 1; if (ed.b >= 0) flip[ed.b] ^= 1; }
    const defects: number[] = []; for (let i = 0; i < g.nNodes; i++) if (flip[i]) defects.push(i);
    nd += defects.length; synd.push(...defects.map((d) => (s.type === 'X' ? 0 : 1000) + d));
    const cr = decodeGraph(g, defects, dec); (s.type === 'X' ? corr.x : corr.z).set(cr);
    const bad = parityOn(v, g.test) ^ parityOn(cr, g.test); if (s.type === 'X') failX = !!bad; else failZ = !!bad;
  }
  return { fail: failX || failZ, defects: nd, errors: e, synd, corr, failX, failZ };
}
/** One phenomenological shot (bit-flip errors, noisy Z-check measurements, perfect final readout). */
export function shotPhenom(sec: Sector, p: number, q: number, dec: 'uf' | 'mwpm', r: () => number): { fail: boolean; defects: number } {
  const g = sec.graph, T = g.layers - 1, nc = g.nChecks, flip = new Uint8Array(g.nNodes); let logical = 0;
  for (const ed of g.edges) {
    if (ed.q >= 0) { if (r() < p) { flip[ed.a] ^= 1; if (ed.b >= 0) flip[ed.b] ^= 1; logical ^= g.test[ed.q]; } } else if (r() < q) { flip[ed.a] ^= 1; flip[ed.b] ^= 1; }
  }
  void T; void nc;
  const defects: number[] = []; for (let i = 0; i < g.nNodes; i++) if (flip[i]) defects.push(i);
  const cr = decodeGraph(g, defects, dec); return { fail: !!(logical ^ parityOn(cr, g.test)), defects: defects.length };
}
/** Lookup-decoded code-capacity shot for small codes. */
export function shotLookup(c: Code, T: Map<bigint, Pauli>, S: Pauli[], p: number, noise: Noise, r: () => number): boolean {
  const e = sampleError(c.n, p, noise, r), corr = lookupDecode(T, syndromeOf(c, e, S), c.n); return isLogical(c, mul(e, corr));
}
export function runMC(spec: MCSpec, onProgress?: (done: number) => boolean | void): { fails: number; shots: number; meanDefects: number } {
  const { code, noise, p, decoder, shots } = spec, r = rng(spec.seed); let fails = 0, defects = 0, done = 0;
  if (decoder === 'lookup') {
    if (noise === 'phenom') throw new Error('The lookup decoder works for code capacity noise only.');
    const T = lookupTable(code), S = code.stabs.map(pauliFromString);
    for (; done < shots; done++) { if (shotLookup(code, T, S, p, noise, r)) fails++; if (onProgress && done % 200 === 199 && onProgress(done + 1) === false) { done++; break; } }
    return { fails, shots: done, meanDefects: 0 };
  }
  if (noise === 'phenom') {
    const rounds = spec.rounds ?? (code.d), sec = sectorsOf(code, rounds)[0];
    for (; done < shots; done++) { const s = shotPhenom(sec, p, spec.q ?? p, decoder, r); if (s.fail) fails++; defects += s.defects; if (onProgress && done % 20 === 19 && onProgress(done + 1) === false) { done++; break; } }
    return { fails, shots: done, meanDefects: defects / Math.max(1, done) };
  }
  const secs = sectorsOf(code, 0);
  for (; done < shots; done++) { const s = shotCapacity(code, secs, p, noise, decoder, r); if (s.fail) fails++; defects += s.defects; if (onProgress && done % 50 === 49 && onProgress(done + 1) === false) { done++; break; } }
  return { fails, shots: done, meanDefects: defects / Math.max(1, done) };
}
/** Analytic logical error rate of the n-qubit repetition code with majority vote (odd n), bit-flip noise p. */
export function repetitionAnalytic(n: number, p: number): number {
  let s = 0; for (let k = Math.floor(n / 2) + 1; k <= n; k++) { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); s += c * p ** k * (1 - p) ** (n - k); } return s;
}
/** Shortest boundary-to-boundary chain that flips the logical test (the code distance for this sector). */
export function graphDistance(g: Graph): number {
  const N = g.nNodes + 1, dist = new Int32Array(2 * N).fill(-1), start = g.nNodes * 2; dist[start] = 0; const qu = [start];
  for (let h = 0; h < qu.length; h++) { const sv = qu[h], v = sv >> 1, pr = sv & 1; if (v === g.nNodes && h > 0) continue; for (const ei of g.adj[v]) { const e = g.edges[ei], w = other(g, e, v), np = pr ^ (e.q >= 0 ? g.test[e.q] : 0), t = w * 2 + np; if (dist[t] < 0) { dist[t] = dist[sv] + 1; qu.push(t); } } }
  return dist[g.nNodes * 2 + 1];
}
/** Threshold crossing of two curves: the last place (largest p, where the shot noise is smallest) at which log pL(d2) - log pL(d1) changes from negative to positive, interpolated in log-log; null if none. */
export function crossing(ps: number[], a: number[], b: number[]): number | null {
  let found: number | null = null;
  for (let i = 0; i + 1 < ps.length; i++) {
    if (!(a[i] > 0 && b[i] > 0 && a[i + 1] > 0 && b[i + 1] > 0)) continue;
    const f0 = Math.log(b[i]) - Math.log(a[i]), f1 = Math.log(b[i + 1]) - Math.log(a[i + 1]);
    if (f0 < 0 && f1 >= 0) { const t = f0 / (f0 - f1); found = Math.exp(Math.log(ps[i]) + t * (Math.log(ps[i + 1]) - Math.log(ps[i]))); }
  }
  return found;
}

// ---------- tableau-based syndrome extraction (small codes) ----------
/** Measure a Pauli string (no sign) with an ancilla: returns 0 for +1, 1 for -1. */
export function measurePauli(t: Tableau, pauli: string, anc: number, rand: () => number): number {
  t.reset(anc, rand); t.h(anc);
  for (let i = 0; i < pauli.length; i++) { const ch = pauli[i]; if (ch === 'X') t.cnot(anc, i); else if (ch === 'Z') t.cz(anc, i); else if (ch === 'Y') { t.sdg(i); t.cnot(anc, i); t.s(i); } }
  t.h(anc); return t.measure(anc, rand).bit;
}
/** Encode logical |0> (+1 eigenstate of the logical Z-type operator) by measuring the stabilizers on |0...0> and fixing the signs. Qubit c.n is the ancilla. */
export function encodeTableau(c: Code, seed: number): { t: Tableau; rand: () => number } {
  const rand = rng(seed), t = new Tableau(c.n + 1), T = lookupTable(c);
  const syn = c.stabs.map((s) => measurePauli(t, s, c.n, rand)), fix = lookupDecode(T, syn, c.n);
  for (let i = 0; i < c.n; i++) { if (fix.x[i] && fix.z[i]) t.py(i); else if (fix.x[i]) t.px(i); else if (fix.z[i]) t.pz(i); }
  const lz = c.protect === 'X' ? c.logZ : c.logZ; if (measurePauli(t, lz, c.n, rand)) { const lx = pauliFromString(c.logX); for (let i = 0; i < c.n; i++) { if (lx.x[i] && lx.z[i]) t.py(i); else if (lx.x[i]) t.px(i); else if (lx.z[i]) t.pz(i); } }
  return { t, rand };
}
export function applyPauli(t: Tableau, p: Pauli) { for (let i = 0; i < p.x.length; i++) { if (p.x[i] && p.z[i]) t.py(i); else if (p.x[i]) t.px(i); else if (p.z[i]) t.pz(i); } }
