// Nuclear pairing: the seniority-zero pairing Hamiltonian on a set of levels (exact, in the space of paired states, which is what
// Richardson's equations solve), BCS with a number condition, number-projected BCS, odd-even blocking, the single-j seniority scheme,
// and odd-even mass staggering (3- and 5-point) on pasted masses. Plain TypeScript, no DOM.
// H = sum_k e_k n_k - G sum_{k,k'} S+_k S-_k', S+_k = sum over the Omega_k time-reversed pairs of level k of a+ a+ (pair-degeneracy Omega_k = (2j+1)/2).
import { lowest, type CSR } from './spin-chains.ts';
import { semf, SEMF_SETS } from './nuclear-levels.ts';

export type Level = { e: number; om: number };
export const MAX_DIM = 150000;

// ---------------------------------------------------------------- pair basis
export type PairBasis = { dim: number; p: Int16Array; nl: number; index: Map<number, number>; radix: number[] };
/** Number of ways to put P pairs on the levels (p_k <= Omega_k). */
export function pairDimension(om: number[], P: number): number {
  let ways = new Array(P + 1).fill(0); ways[0] = 1;
  for (const o of om) { const nw = new Array(P + 1).fill(0); for (let s = 0; s <= P; s++) if (ways[s]) for (let p = 0; p <= Math.min(o, P - s); p++) nw[s + p] += ways[s]; ways = nw; }
  return ways[P];
}
export function pairBasis(om: number[], P: number): PairBasis {
  const nl = om.length, radix: number[] = []; let r = 1; for (let k = 0; k < nl; k++) { radix.push(r); r *= om[k] + 1; }
  const cap = om.reduce((a, b) => a + b, 0), rest = new Array(nl + 1).fill(0); for (let k = nl - 1; k >= 0; k--) rest[k] = rest[k + 1] + om[k];
  const list: number[] = [], cur = new Array(nl).fill(0);
  const rec = (k: number, left: number) => {
    if (k === nl) { if (left === 0) list.push(...cur); return; }
    if (left > rest[k]) return;
    for (let p = Math.min(om[k], left); p >= 0; p--) { cur[k] = p; rec(k + 1, left - p); }
    cur[k] = 0;
  };
  if (P < 0 || P > cap) return { dim: 0, p: new Int16Array(0), nl, index: new Map(), radix };
  rec(0, P);
  const p = Int16Array.from(list), dim = p.length / nl, index = new Map<number, number>();
  for (let s = 0; s < dim; s++) { let key = 0; for (let k = 0; k < nl; k++) key += p[s * nl + k] * radix[k]; index.set(key, s); }
  return { dim, p, nl, index, radix };
}
export function pairHamiltonian(lv: Level[], B: PairBasis, G: number, shift = 0): CSR {
  const { dim, p, nl, index, radix } = B, diag = new Float64Array(dim), ptr = new Int32Array(dim + 1), cols: number[] = [], vals: number[] = [];
  for (let s = 0; s < dim; s++) {
    let d = shift;
    for (let k = 0; k < nl; k++) { const pk = p[s * nl + k]; d += 2 * lv[k].e * pk - G * pk * (lv[k].om - pk + 1); }
    diag[s] = d;
    let key = 0; for (let k = 0; k < nl; k++) key += p[s * nl + k] * radix[k];
    for (let k = 0; k < nl; k++) {
      const pk = p[s * nl + k], up = (pk + 1) * (lv[k].om - pk); if (pk >= lv[k].om) continue; // S+_k raises level k
      const aup = Math.sqrt(up);
      for (let q = 0; q < nl; q++) {
        if (q === k) continue; const pq = p[s * nl + q]; if (pq < 1) continue;
        const t = index.get(key + radix[k] - radix[q]); if (t === undefined) continue;
        cols.push(t); vals.push(-G * aup * Math.sqrt(pq * (lv[q].om - pq + 1)));
      }
    }
    ptr[s + 1] = cols.length;
  }
  let norm = 0; for (let r = 0; r < dim; r++) { let a = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) a += Math.abs(vals[k]); norm = Math.max(norm, a); }
  return { n: dim, diag, ptr, col: Int32Array.from(cols), val: Float64Array.from(vals), norm };
}

// ---------------------------------------------------------------- exact solution
export type Exact = { E: number; dim: number; occ: number[]; pairs: number; blocked: number | null; levels: number[]; converged: boolean };
/** Exact ground state for P pairs (all particles paired). occ[k] = <n_k> / (2 Omega_k), the filling of level k. */
export function exactPairs(lv: Level[], P: number, G: number, k = 1, blocked: number | null = null): Exact {
  const lv2 = lv.map((l, i) => (i === blocked ? { e: l.e, om: l.om - 1 } : l)), shift = blocked === null ? 0 : lv[blocked].e;
  const dimW = pairDimension(lv2.map((l) => l.om), P);
  if (dimW > MAX_DIM) throw new Error(`That is ${dimW.toLocaleString('en')} paired states; the limit here is ${MAX_DIM.toLocaleString('en')}. Use fewer levels or pairs.`);
  const B = pairBasis(lv2.map((l) => l.om), P);
  if (B.dim === 0) throw new Error('The levels cannot hold that many pairs.');
  const H = pairHamiltonian(lv2, B, G, shift), low = lowest(H, Math.max(1, k), true, 1, 400), psi = low.vectors![0];
  const occ = lv.map(() => 0);
  for (let s = 0; s < B.dim; s++) { const w = psi[s] * psi[s]; for (let q = 0; q < lv.length; q++) occ[q] += w * B.p[s * lv.length + q]; }
  const filling = occ.map((x, q) => (blocked === q ? (2 * x + 1) / (2 * lv[q].om) : (2 * x) / (2 * lv[q].om)));
  return { E: low.values[0], dim: B.dim, occ: filling, pairs: P, blocked, levels: low.values, converged: low.converged };
}
/** Exact ground state for N particles: even N has all particles paired; odd N has one blocked level (lowest energy over choices). */
export function exactN(lv: Level[], N: number, G: number): Exact {
  const cap = lv.reduce((a, l) => a + 2 * l.om, 0);
  if (!(Number.isInteger(N) && N >= 0 && N <= cap)) throw new Error(`The levels hold up to ${cap} particles, so N must be a whole number from 0 to ${cap}.`);
  if (N % 2 === 0) return exactPairs(lv, N / 2, G);
  let best: Exact | null = null;
  for (let k = 0; k < lv.length; k++) { const r = exactPairs(lv, (N - 1) / 2, G, 1, k); if (!best || r.E < best.E) best = r; }
  return best!;
}

// ---------------------------------------------------------------- BCS
export type BCS = { delta: number; lambda: number; E: number; v2: number[]; Ek: number[]; gapExists: boolean; N: number };
const occ = (lv: Level[], lam: number, D: number) => lv.reduce((a, l) => a + 2 * l.om * 0.5 * (1 - (l.e - lam) / Math.hypot(l.e - lam, D)), 0);
function lambdaFor(lv: Level[], N: number, D: number): number {
  let lo = Math.min(...lv.map((l) => l.e)) - 50 * (D + 1), hi = Math.max(...lv.map((l) => l.e)) + 50 * (D + 1);
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (occ(lv, mid, D) < N) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** Normal (Delta = 0) state: fill levels from the bottom, the last one partly. */
function normalState(lv: Level[], N: number): BCS {
  const ord = lv.map((_, i) => i).sort((a, b) => lv[a].e - lv[b].e), v2 = lv.map(() => 0); let left = N, lam = lv[ord[0]].e;
  for (const i of ord) { const c = 2 * lv[i].om, f = Math.min(1, left / c); v2[i] = Math.max(0, f); left -= c * v2[i]; if (f > 0) lam = lv[i].e; if (left <= 1e-12) break; }
  const E = lv.reduce((a, l, i) => a + 2 * l.om * l.e * v2[i], 0);
  return { delta: 0, lambda: lam, E, v2, Ek: lv.map((l) => Math.abs(l.e - lam)), gapExists: false, N };
}
function bcsCore(lv: Level[], N: number, G: number): BCS {
  const normal = normalState(lv, N);
  if (!(G > 0)) return normal;
  const F = (D: number) => { const lam = lambdaFor(lv, N, D); return { lam, f: 1 - (G / 2) * lv.reduce((a, l) => a + l.om / Math.hypot(l.e - lam, D), 0) }; };
  const span = Math.max(...lv.map((l) => l.e)) - Math.min(...lv.map((l) => l.e)) + 1, lo0 = 1e-7 * span, hi0 = 1e3 * span;
  let best: BCS | null = null, prev = { D: lo0, f: F(lo0).f };
  const energyAt = (D: number): BCS => {
    const lam = lambdaFor(lv, N, D), v2 = lv.map((l) => 0.5 * (1 - (l.e - lam) / Math.hypot(l.e - lam, D)));
    const E = lv.reduce((a, l, i) => a + 2 * l.om * l.e * v2[i], 0) - (D * D) / G;
    return { delta: D, lambda: lam, E, v2, Ek: lv.map((l) => Math.hypot(l.e - lam, D)), gapExists: true, N };
  };
  for (let i = 1; i <= 160; i++) {
    const D = lo0 * Math.pow(hi0 / lo0, i / 160), cur = { D, f: F(D).f };
    if (prev.f * cur.f < 0) {
      let a = prev.D, b = cur.D, fa = prev.f;
      for (let it = 0; it < 80; it++) { const m = Math.sqrt(a * b), fm = F(m).f; if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
      const c = energyAt(Math.sqrt(a * b)); if (!best || c.E < best.E) best = c;
    }
    prev = cur;
  }
  if (best && best.E < normal.E - 1e-12) return best;
  return normal;
}
/** BCS with particle number N held on average (Lagrange multiplier lambda). With selfEnergy the levels are shifted by -G v_k^2 (the diagonal
 *  terms of the pairing force) until self-consistent, and the energy is the expectation value of the full H: E = sum 2 Omega e v^2 - Delta^2/G - G sum Omega v^4. */
export function bcs(lv: Level[], N: number, G: number, selfEnergy = true): BCS {
  let r = bcsCore(lv, N, G);
  if (selfEnergy && G > 0) {
    let v2 = r.v2;
    for (let it = 0; it < 200; it++) {
      const sh = lv.map((l, i) => ({ e: l.e - G * v2[i], om: l.om })), r2 = bcsCore(sh, N, G);
      const diff = Math.max(...r2.v2.map((x, i) => Math.abs(x - v2[i]))); v2 = v2.map((x, i) => 0.5 * x + 0.5 * r2.v2[i]); r = r2;
      if (diff < 1e-11) break;
    }
    r = { ...r, Ek: lv.map((l, i) => Math.hypot(l.e - G * r.v2[i] - r.lambda, r.delta)) };
    r.E = lv.reduce((a, l, i) => a + 2 * l.om * l.e * r.v2[i] - G * l.om * r.v2[i] * r.v2[i], 0) - r.delta * r.delta / G;
  }
  return r;
}
/** Smallest G with a nonzero BCS gap (bisection; the gap turns on once and stays on). */
export function criticalG(lv: Level[], N: number, Gmax: number, selfEnergy = true): number | null {
  if (bcs(lv, N, Gmax, selfEnergy).delta <= 0) return null;
  let lo = 0, hi = Gmax; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (bcs(lv, N, m, selfEnergy).delta > 0) hi = m; else lo = m; }
  return hi;
}

// ---------------------------------------------------------------- number-projected BCS
function logBinom(n: number, k: number) { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; }
/** Energy of the projected state sum over (x_k S+_k)^P / P! |0>, coefficients prod x_k^p sqrt(C(Omega_k, p)). */
export function pbcsEnergy(lv: Level[], P: number, G: number, logx: number[]): number {
  const B = pairBasis(lv.map((l) => l.om), P), H = pairHamiltonian(lv, B, G), n = B.dim, nl = lv.length;
  const lc = new Float64Array(n); let mx = -Infinity;
  for (let s = 0; s < n; s++) { let t = 0; for (let k = 0; k < nl; k++) { const pk = B.p[s * nl + k]; if (pk > 0) t += pk * logx[k] + 0.5 * logBinom(lv[k].om, pk); } lc[s] = t; if (t > mx) mx = t; }
  const c = new Float64Array(n); let nn = 0; for (let s = 0; s < n; s++) { c[s] = Math.exp(lc[s] - mx); nn += c[s] * c[s]; }
  let e = 0; for (let r = 0; r < n; r++) { let a = H.diag[r] * c[r]; for (let k = H.ptr[r]; k < H.ptr[r + 1]; k++) a += H.val[k] * c[H.col[k]]; e += c[r] * a; }
  return e / nn;
}
/** PBCS energy for P pairs, with x_k = v_k/u_k from BCS, optionally improved by a pattern search on ln x_k (variational PBCS). */
export function pbcs(lv: Level[], P: number, G: number, b: BCS, optimise = true): { E: number; Ebcsx: number; dim: number } {
  const dim = pairDimension(lv.map((l) => l.om), P);
  const logx = b.v2.map((v2) => { const v = Math.sqrt(Math.max(v2, 0)), u = Math.sqrt(Math.max(1 - v2, 0)); return Math.log(Math.max(v, 1e-12) / Math.max(u, 1e-12)); });
  const E0 = pbcsEnergy(lv, P, G, logx); let E = E0;
  if (optimise && dim <= 4000) {
    let step = 0.5; for (let sweep = 0; sweep < 60 && step > 1e-4; sweep++) {
      let moved = false;
      for (let k = 0; k < logx.length; k++) for (const s of [step, -step]) { const old = logx[k]; logx[k] = old + s; const e2 = pbcsEnergy(lv, P, G, logx); if (e2 < E - 1e-13) { E = e2; moved = true; break; } logx[k] = old; }
      if (!moved) step /= 2;
    }
  }
  return { E, Ebcsx: E0, dim };
}

// ---------------------------------------------------------------- level sets
export const equalLevels = (n: number, d: number, om = 1): Level[] => Array.from({ length: n }, (_, k) => ({ e: (k + 0.5) * d, om }));
/** Parse "energy, Omega" lines (Omega optional, default 1). */
export function parseLevels(text: string): Level[] {
  const out: Level[] = [];
  for (const raw of text.split(/\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const t = line.split(/[\s,;]+/).filter(Boolean), e = Number(t[0].replace(',', '.')), om = t.length > 1 ? Number(t[1]) : 1;
    if (!Number.isFinite(e)) throw new Error(`Line "${line}": the first number is the level energy.`);
    if (!(Number.isInteger(om) && om >= 1)) throw new Error(`Line "${line}": the second number is the pair degeneracy Omega, a whole number from 1 (Omega = (2j+1)/2, so 2 for a j = 3/2 level).`);
    out.push({ e, om });
  }
  if (out.length < 1) throw new Error('Type at least one level.');
  if (out.length > 40) throw new Error('Use at most 40 levels.');
  return out;
}

// ---------------------------------------------------------------- seniority scheme for j^n
/** d[n][M2]: number of M-scheme states of n identical fermions in a j shell with total 2M = M2 (M2 offset by maxM2). */
function mCounts(j2: number): number[][][] {
  const ms: number[] = []; for (let m = -j2; m <= j2; m += 2) ms.push(m);
  const nmax = ms.length, off = j2 * nmax / 1, W = 2 * off + 1;
  let cur: number[][] = Array.from({ length: nmax + 1 }, () => new Array(W).fill(0)); cur[0][off] = 1;
  for (const m of ms) { const nx = cur.map((r) => r.slice()); for (let n = 0; n < nmax; n++) for (let x = 0; x < W; x++) if (cur[n][x]) { const y = x + m; if (y >= 0 && y < W) nx[n + 1][y] += cur[n][x]; } cur = nx; }
  return [cur, [[off]]] as unknown as number[][][];
}
/** Multiplicity of each total J (2J) in j^n: the number of J multiplets. */
export function jMultiplicity(j2: number, n: number): Map<number, number> {
  const [cnt, o] = mCounts(j2) as unknown as [number[][], number[][]], off = o[0][0], res = new Map<number, number>();
  for (let M2 = (n * j2) % 2; M2 <= n * j2; M2 += 2) { const c = cnt[n][off + M2] - (cnt[n][off + M2 + 2] ?? 0); if (c > 0) res.set(M2, c); }
  return res;
}
export type SenLevel = { v: number; E: number; J2: number[]; count: number };
/** All seniority levels of j^n with the pairing force H = -G S+S-: E = -(G/4)(n-v)(2j+3-n-v), with the J multiplets of each seniority. */
export function seniority(j2: number, n: number, G: number): SenLevel[] {
  const nmax = j2 + 1;
  if (!(Number.isInteger(j2) && j2 % 2 === 1 && j2 >= 1 && j2 <= 21)) throw new Error('Choose j from 1/2 to 21/2.');
  if (!(Number.isInteger(n) && n >= 0 && n <= nmax)) throw new Error(`A j = ${j2}/2 shell holds up to ${nmax} identical particles.`);
  const out: SenLevel[] = [], vmax = Math.min(n, nmax - n);
  for (let v = n % 2; v <= vmax; v += 2) {
    const a = jMultiplicity(j2, v), b = v >= 2 ? jMultiplicity(j2, v - 2) : new Map<number, number>(), js: number[] = []; let count = 0;
    for (const [J2, c] of a) { const d = c - (b.get(J2) ?? 0); for (let i = 0; i < d; i++) js.push(J2); count += d; }
    js.sort((x, y) => x - y);
    out.push({ v, E: -(G / 4) * (n - v) * (j2 + 3 - n - v), J2: js, count });
  }
  return out;
}
export const jLabel = (J2: number) => (J2 % 2 === 0 ? String(J2 / 2) : `${J2}/2`);

// ---------------------------------------------------------------- odd-even staggering
export type MassRow = { Z: number; N: number; M: number };
export type Stagger = { Z: number; N: number; A: number; d3: number | null; d5: number | null; rule: number };
export type MassUnit = 'MeV' | 'keV' | 'u';
export const U_MEV = 931.49410242; // atomic mass unit in MeV/c^2 (CODATA 2018)
/** Parse a pasted table with columns Z, N and a mass-like value (mass excess, atomic mass or binding energy). Returns masses M in MeV with M = -B for binding energies. */
export function parseMasses(text: string, kind: 'excess' | 'mass' | 'binding', unit: MassUnit): { rows: MassRow[]; skipped: number } {
  const rows: MassRow[] = []; let skipped = 0;
  const fac = kind === 'mass' ? (unit === 'u' ? U_MEV : unit === 'keV' ? 1e-3 : 1) : unit === 'keV' ? 1e-3 : unit === 'u' ? U_MEV : 1;
  for (const raw of text.split(/\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const t = line.split(/[\s,;\t]+/).filter(Boolean); if (t.length < 3) { skipped++; continue; }
    const Z = Number(t[0]), N = Number(t[1]), v = Number(t[2].replace(',', '.'));
    if (!(Number.isInteger(Z) && Number.isInteger(N) && Z >= 0 && N >= 0 && Number.isFinite(v))) { skipped++; continue; }
    rows.push({ Z, N, M: (kind === 'binding' ? -v : v) * fac });
  }
  return { rows, skipped };
}
/** Odd-even staggering along neutron chains (vary N at fixed Z) or proton chains: Delta3 = (-1)^N/2 [M(N+1) - 2M(N) + M(N-1)], Delta5 = -(-1)^N/8 [M(N+2) - 4M(N+1) + 6M(N) - 4M(N-1) + M(N-2)] (masses in any unit, so M = -B for binding energies). */
export function stagger(rows: MassRow[], along: 'N' | 'Z'): Stagger[] {
  const get = new Map<string, number>(); for (const r of rows) get.set(`${r.Z},${r.N}`, r.M);
  const m = (Z: number, N: number) => get.get(`${Z},${N}`);
  const out: Stagger[] = [];
  for (const r of rows) {
    const at = (d: number) => (along === 'N' ? m(r.Z, r.N + d) : m(r.Z + d, r.N)), x = along === 'N' ? r.N : r.Z, s = x % 2 === 0 ? 1 : -1;
    const a = at(1), b = at(-1), c = at(2), e = at(-2), A = r.Z + r.N;
    const d3 = a !== undefined && b !== undefined ? (s / 2) * (a - 2 * r.M + b) : null;
    const d5 = a !== undefined && b !== undefined && c !== undefined && e !== undefined ? (-s / 8) * (c - 4 * a + 6 * r.M - 4 * b + e) : null;
    if (d3 !== null) out.push({ Z: r.Z, N: r.N, A, d3, d5, rule: 12 / Math.sqrt(A) });
  }
  return out.sort((p, q) => p.Z - q.Z || p.N - q.N);
}
/** A sample chain generated from the liquid-drop mass formula of the Nuclear levels tool (not measured masses). */
export function sampleMasses(Z: number, N0: number, N1: number): string {
  const c = SEMF_SETS[0]; const lines = ['# Z  N  binding energy (MeV), from the liquid-drop formula (illustration only, not measured)'];
  for (let N = N0; N <= N1; N++) lines.push(`${Z} ${N} ${semf(Z, N, c).B.toFixed(3)}`);
  return lines.join('\n');
}
