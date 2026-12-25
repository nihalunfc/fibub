// Post-Hartree-Fock correlation for small closed-shell molecules: full configuration interaction (FCI) and CISD in the space of the RHF orbitals, with
// optional frozen core. Determinants are pairs of bit strings (alpha, beta); Hamiltonian elements by the Slater-Condon rules; the lowest eigenvalue by a
// dense diagonalisation (small spaces) or Davidson's method on a sparse matrix. Plain TypeScript, no DOM.
// Method: Szabo and Ostlund (1989), Modern Quantum Chemistry, ch. 4; Davidson (1975), J. Comput. Phys. 17, 87.
import { symEig } from './spin-chains.ts';
import type { Ints, SCF } from './hartree-fock.ts';

export type CIKind = 'cisd' | 'fci';
export type CIResult = { kind: CIKind; energy: number; corr: number; ndet: number; nact: number; nelAct: number; frozen: number; ok: true; singlet: boolean } | { ok: false; reason: string };
export const CI_MAX_ORB = 10; // active orbitals for FCI
export const CI_MAX_DET = 20000;

const binom = (n: number, k: number) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const pop = (x: number) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
/** +1 or -1: parity of the occupied orbitals strictly between p and q in `mask`. */
const between = (mask: number, p: number, q: number) => { const lo = Math.min(p, q), hi = Math.max(p, q); const m = mask & (((1 << hi) - 1) & ~((1 << (lo + 1)) - 1)); return pop(m) & 1 ? -1 : 1; };

/** Number of determinants for `nocc` electrons of each spin in `nact` orbitals, up to excitation rank maxRank (Infinity for FCI). */
export function ciSize(nact: number, nocc: number, maxRank: number): number {
  const sc = (k: number) => binom(nocc, k) * binom(nact - nocc, k); let t = 0;
  for (let ka = 0; ka <= nocc; ka++) for (let kb = 0; kb <= nocc; kb++) if (ka + kb <= maxRank) t += sc(ka) * sc(kb);
  return t;
}

/** Transform AO two-electron integrals to MO (pq|rs) for all orbitals of C (n x n, columns are orbitals). */
function moEri(eri: Float64Array, C: Float64Array, n: number): Float64Array {
  const n2 = n * n, n3 = n2 * n;
  let A = new Float64Array(n3 * n);
  const step = (src: Float64Array, stride: number, dst: Float64Array) => { // transform the index at position `stride` (n^k) cyclically: dst[p][rest] = sum_mu C[mu][p] src[mu][rest]
    for (let mu = 0; mu < n; mu++) { const s = mu * n3; for (let p = 0; p < n; p++) { const c = C[mu * n + p]; if (c === 0) continue; const d = p * n3; for (let k = 0; k < n3; k++) dst[d + k] += c * src[s + k]; } }
    void stride;
  };
  // transform the first index, then rotate indices so the next one is first: (mu nu la si) -> (nu la si p)
  const rot = (src: Float64Array) => { const out = new Float64Array(n3 * n); for (let a = 0; a < n; a++) for (let k = 0; k < n3; k++) out[k * n + a] = src[a * n3 + k]; return out; };
  let cur = eri;
  for (let t = 0; t < 4; t++) { A = new Float64Array(n3 * n); step(cur, 0, A); cur = rot(A); }
  return cur;
}

/** FCI or CISD energy (total, hartree) on top of a closed-shell RHF solution. `frozen` lowest orbitals stay doubly occupied. */
export function ciCalc(I: Ints, r: SCF, kind: CIKind, frozen = 0): CIResult {
  const n = I.n;
  if (r.method !== 'RHF' || r.nA !== r.nB) return { ok: false, reason: 'Configuration interaction here needs a closed-shell molecule (multiplicity 1).' };
  const nocc = r.nA - frozen, nact = n - frozen, nvir = nact - nocc;
  if (nocc < 1 || nvir < 1) return { ok: false, reason: 'No electrons left to correlate (or no empty orbitals).' };
  const maxRank = kind === 'cisd' ? 2 : Infinity;
  if (kind === 'fci' && nact > CI_MAX_ORB) return { ok: false, reason: `Full CI is limited to ${CI_MAX_ORB} active orbitals (this has ${nact}). Tick Frozen core, or use CISD.` };
  const nd = ciSize(nact, nocc, maxRank);
  if (nd > CI_MAX_DET) return { ok: false, reason: `${kind === 'fci' ? 'Full CI' : 'CISD'} would need ${nd.toLocaleString('en')} determinants; the limit is ${CI_MAX_DET.toLocaleString('en')}. Tick Frozen core or choose a smaller molecule.` };
  const Cm = r.Ca, MO = moEri(I.eri, Cm, n);
  // one-electron integrals in the MO basis
  const H = Float64Array.from(I.one.T, (x, i) => x + I.one.V[i]), hmo = new Float64Array(n * n);
  { const tmp = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let q = 0; q < n; q++) { let s = 0; for (let m = 0; m < n; m++) s += H[i * n + m] * Cm[m * n + q]; tmp[i * n + q] = s; }
    for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) { let s = 0; for (let i = 0; i < n; i++) s += Cm[i * n + p] * tmp[i * n + q]; hmo[p * n + q] = s; } }
  const g = (p: number, q: number, a: number, b: number) => MO[((p * n + q) * n + a) * n + b];
  let ecore = I.enuc;
  for (let c = 0; c < frozen; c++) { ecore += 2 * hmo[c * n + c]; for (let d = 0; d < frozen; d++) ecore += 2 * g(c, c, d, d) - g(c, d, d, c); }
  const hA = new Float64Array(nact * nact), eri = new Float64Array(nact ** 4), N = nact;
  for (let p = 0; p < N; p++) for (let q = 0; q < N; q++) { let v = hmo[(p + frozen) * n + q + frozen]; for (let c = 0; c < frozen; c++) v += 2 * g(p + frozen, q + frozen, c, c) - g(p + frozen, c, c, q + frozen); hA[p * N + q] = v; }
  for (let p = 0; p < N; p++) for (let q = 0; q < N; q++) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) eri[((p * N + q) * N + a) * N + b] = g(p + frozen, q + frozen, a + frozen, b + frozen);
  const G = (p: number, q: number, a: number, b: number) => eri[((p * N + q) * N + a) * N + b];

  // strings by excitation rank from the reference (orbitals 0 .. nocc-1 filled)
  const ref = (1 << nocc) - 1, strs: number[] = [], rank: number[] = [];
  const holes: number[][] = [[]]; // combinations built lazily per k
  const comb = (arr: number[], k: number): number[][] => { if (k === 0) return [[]]; const out: number[][] = []; const rec = (s: number, cur: number[]) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < arr.length; i++) { cur.push(arr[i]); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return out; };
  void holes;
  const occL = Array.from({ length: nocc }, (_, i) => i), virL = Array.from({ length: nvir }, (_, i) => nocc + i);
  for (let k = 0; k <= Math.min(nocc, nvir, maxRank); k++) for (const h of comb(occL, k)) for (const p of comb(virL, k)) { let m = ref; for (const x of h) m &= ~(1 << x); for (const x of p) m |= 1 << x; strs.push(m); rank.push(k); }
  const ns = strs.length, sidx = new Map(strs.map((m, i) => [m, i]));
  const keyOf = (ia: number, ib: number) => ia * ns + ib;
  const dets: [number, number][] = [], didx = new Map<number, number>();
  for (let ia = 0; ia < ns; ia++) for (let ib = 0; ib < ns; ib++) if (rank[ia] + rank[ib] <= maxRank) { didx.set(keyOf(ia, ib), dets.length); dets.push([ia, ib]); }
  const D = dets.length, diag = new Float64Array(D);
  const bits = (m: number) => { const o: number[] = [], v: number[] = []; for (let p = 0; p < N; p++) (m >> p) & 1 ? o.push(p) : v.push(p); return [o, v]; };
  const cols: number[] = [], vals: number[] = [], rowPtr = new Int32Array(D + 1);
  const sD = (m: number, p: number, q: number) => between(m, p, q);
  for (let d = 0; d < D; d++) {
    const [ia, ib] = dets[d], a = strs[ia], b = strs[ib], [oa, va] = bits(a), [ob, vb] = bits(b);
    let e = 0; for (const p of oa) e += hA[p * N + p]; for (const p of ob) e += hA[p * N + p];
    for (const p of oa) { for (const q of oa) e += 0.5 * (G(p, p, q, q) - G(p, q, q, p)); for (const q of ob) e += G(p, p, q, q); }
    for (const p of ob) for (const q of ob) e += 0.5 * (G(p, p, q, q) - G(p, q, q, p));
    diag[d] = e; cols.push(d); vals.push(e);
    const add = (ia2: number | undefined, ib2: number | undefined, v: number) => { if (ia2 === undefined || ib2 === undefined || v === 0) return; const j = didx.get(keyOf(ia2, ib2)); if (j !== undefined) { cols.push(j); vals.push(v); } };
    // singles
    for (const p of oa) for (const q of va) {
      let v = hA[q * N + p]; for (const o of oa) v += G(q, p, o, o) - G(q, o, o, p); for (const o of ob) v += G(q, p, o, o);
      add(sidx.get((a & ~(1 << p)) | (1 << q)), ib, sD(a, p, q) * v);
    }
    for (const p of ob) for (const q of vb) {
      let v = hA[q * N + p]; for (const o of ob) v += G(q, p, o, o) - G(q, o, o, p); for (const o of oa) v += G(q, p, o, o);
      add(ia, sidx.get((b & ~(1 << p)) | (1 << q)), sD(b, p, q) * v);
    }
    // same-spin doubles
    const same = (occ: number[], vir: number[], m: number, alpha: boolean) => {
      for (let x = 0; x < occ.length; x++) for (let y = x + 1; y < occ.length; y++) for (let s = 0; s < vir.length; s++) for (let t = s + 1; t < vir.length; t++) {
        const p1 = occ[x], p2 = occ[y], q1 = vir[s], q2 = vir[t];
        const m1 = (m & ~(1 << p1)) | (1 << q1), sg = sD(m, p1, q1) * sD(m1, p2, q2), m2 = (m1 & ~(1 << p2)) | (1 << q2);
        const v = sg * (G(q1, p1, q2, p2) - G(q1, p2, q2, p1)); const k2 = sidx.get(m2);
        if (alpha) add(k2, ib, v); else add(ia, k2, v);
      }
    };
    same(oa, va, a, true); same(ob, vb, b, false);
    // opposite-spin doubles
    for (const p of oa) for (const q of va) { const na = sidx.get((a & ~(1 << p)) | (1 << q)); if (na === undefined) continue; const sa = sD(a, p, q); for (const s of ob) for (const t of vb) add(na, sidx.get((b & ~(1 << s)) | (1 << t)), sa * sD(b, s, t) * G(q, p, t, s)); }
    rowPtr[d + 1] = cols.length;
  }
  const lowest = D <= 400 ? denseLowest(D, rowPtr, cols, vals) : davidson(D, rowPtr, cols, vals, diag);
  return { ok: true, kind, energy: lowest + ecore, corr: lowest + ecore - r.energy, ndet: D, nact: N, nelAct: 2 * nocc, frozen, singlet: true };
}

function denseLowest(D: number, rowPtr: Int32Array, cols: number[], vals: number[]): number {
  const A = new Float64Array(D * D); for (let i = 0; i < D; i++) for (let k = rowPtr[i]; k < rowPtr[i + 1]; k++) A[i * D + cols[k]] += vals[k];
  return Math.min(...Array.from(symEig(A, D, false).values));
}
function davidson(D: number, rowPtr: Int32Array, cols: number[], vals: number[], diag: Float64Array): number {
  // the row of one determinant was filled from its own excitations; the diagonal entry is the first of each row
  const mv = (x: Float64Array) => { const y = new Float64Array(D); for (let i = 0; i < D; i++) { let s = 0; for (let k = rowPtr[i]; k < rowPtr[i + 1]; k++) s += vals[k] * x[cols[k]]; y[i] = s; } return y; };
  let i0 = 0; for (let i = 1; i < D; i++) if (diag[i] < diag[i0]) i0 = i;
  let V: Float64Array[] = [], W: Float64Array[] = [], theta = 0;
  const addVec = (t: Float64Array) => { for (let rep = 0; rep < 2; rep++) for (const v of V) { let d = 0; for (let i = 0; i < D; i++) d += v[i] * t[i]; for (let i = 0; i < D; i++) t[i] -= d * v[i]; } let nn = 0; for (let i = 0; i < D; i++) nn += t[i] * t[i]; nn = Math.sqrt(nn); if (nn < 1e-10) return false; for (let i = 0; i < D; i++) t[i] /= nn; V.push(t); W.push(mv(t)); return true; };
  const g0 = new Float64Array(D); g0[i0] = 1; addVec(g0);
  for (let it = 0; it < 80; it++) {
    const m = V.length, Hs = new Float64Array(m * m); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < D; k++) s += V[i][k] * W[j][k]; Hs[i * m + j] = s; }
    const eg = symEig(Hs, m, true); theta = eg.values[0]; let ki = 0; for (let k = 1; k < m; k++) if (eg.values[k] < theta) { theta = eg.values[k]; ki = k; }
    const x = new Float64Array(D), res = new Float64Array(D); for (let j = 0; j < m; j++) { const c = eg.vectors![j * m + ki]; for (let k = 0; k < D; k++) { x[k] += c * V[j][k]; res[k] += c * W[j][k]; } }
    let rn = 0; for (let k = 0; k < D; k++) { res[k] -= theta * x[k]; rn += res[k] * res[k]; }
    if (Math.sqrt(rn) < 1e-8) return theta;
    if (m >= 14) { V = [x]; W = [mv(x)]; const nx = Math.sqrt(x.reduce((s, v) => s + v * v, 0)); V[0] = x.map((v) => v / nx); W[0] = mv(V[0]); continue; }
    const t = new Float64Array(D); for (let k = 0; k < D; k++) { const dd = theta - diag[k]; t[k] = res[k] / (Math.abs(dd) < 1e-4 ? (dd < 0 ? -1e-4 : 1e-4) : dd); }
    if (!addVec(t)) break;
  }
  return theta;
}
