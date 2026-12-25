// Hubbard model: exact diagonalisation of small clusters (chains, rectangles) at fixed N_up and N_down, plus unrestricted Hartree-Fock
// (mean field) and the Lieb-Wu Bethe-ansatz energy of the infinite half-filled chain. Plain TypeScript, no DOM.
// H = -t sum_<ij>,s (c+_is c_js + h.c.) - t' sum_<<ij>>,s (...) + U sum_i n_i,up n_i,down. Units: t = 1 unless set, hbar = 1.
import { symEig, lowest, type CSR } from './spin-chains.ts';

export type Model = { Lx: number; Ly: number; periodic: boolean; t: number; tp: number; U: number; nUp: number; nDn: number };
export const sitesOf = (m: Model) => m.Lx * m.Ly;
export const MAX_SITES = 12, MAX_DIM = 260000;
const binom = (n: number, k: number) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
export const dimension = (m: Model) => binom(sitesOf(m), m.nUp) * binom(sitesOf(m), m.nDn);
export function validate(m: Model): string {
  const L = sitesOf(m);
  if (![m.Lx, m.Ly].every((x) => Number.isInteger(x) && x >= 1)) return 'The lattice size must be whole numbers, 1 or more.';
  if (L < 2) return 'Use at least 2 sites.';
  if (L > MAX_SITES) return `This tool is limited to ${MAX_SITES} sites (you asked for ${L}); exact diagonalisation grows as 4^L.`;
  if (![m.nUp, m.nDn].every((x) => Number.isInteger(x) && x >= 0 && x <= L)) return `The numbers of up and down electrons are whole numbers from 0 to ${L}.`;
  if (![m.t, m.tp, m.U].every(Number.isFinite)) return 'Type numbers for t, t\' and U.';
  const d = dimension(m);
  if (d > MAX_DIM) return `That filling has ${d.toLocaleString('en')} states; the limit is ${MAX_DIM.toLocaleString('en')}. Use fewer sites or move away from half filling.`;
  return '';
}
export const halfFilling = (L: number): [number, number] => [Math.ceil(L / 2), Math.floor(L / 2)];

export type Bond = { i: number; j: number; t: number };
/** Site index = x + Lx * y. Bonds are unique pairs; with periodic ends a ring of 2 is a single bond. */
export function bonds(m: Model): Bond[] {
  const { Lx, Ly } = m, idx = (x: number, y: number) => x + Lx * y, seen = new Map<string, Bond>(), out: Bond[] = [];
  const add = (a: number, b: number, t: number) => { if (a === b || t === 0) return; const key = a < b ? `${a},${b}` : `${b},${a}`; if (seen.has(key)) return; const bd = { i: Math.min(a, b), j: Math.max(a, b), t }; seen.set(key, bd); out.push(bd); };
  for (let y = 0; y < Ly; y++) for (let x = 0; x < Lx; x++) {
    const a = idx(x, y);
    if (x + 1 < Lx || (m.periodic && Lx > 1)) add(a, idx((x + 1) % Lx, y), m.t);
    if (y + 1 < Ly || (m.periodic && Ly > 1)) add(a, idx(x, (y + 1) % Ly), m.t);
    if (Ly === 1) { if (x + 2 < Lx || (m.periodic && Lx > 2)) add(a, idx((x + 2) % Lx, y), m.tp); } // next-nearest neighbour on a chain
    else {
      for (const dx of [1, -1]) { const nx = x + dx, ny = y + 1; if ((nx >= 0 && nx < Lx || m.periodic && Lx > 1) && (ny < Ly || m.periodic && Ly > 1)) add(a, idx((nx + Lx) % Lx, ny % Ly), m.tp); }
    }
  }
  return out;
}
const pop = (x: number) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
type Spin = { L: number; N: number; states: Int32Array; index: Int32Array };
function spinBasis(L: number, N: number): Spin {
  const list: number[] = []; for (let s = 0; s < 1 << L; s++) if (pop(s) === N) list.push(s);
  const index = new Int32Array(1 << L).fill(-1); list.forEach((s, k) => { index[s] = k; });
  return { L, N, states: Int32Array.from(list), index };
}
/** Single-spin hopping matrix -t sum (c+_i c_j + h.c.) as lists per state. The sign counts occupied sites strictly between i and j. */
function hopLists(B: Spin, bd: Bond[]): { col: Int32Array[]; val: Float64Array[] } {
  const col: number[][] = Array.from(B.states, () => []), val: number[][] = Array.from(B.states, () => []);
  for (let k = 0; k < B.states.length; k++) {
    const s = B.states[k];
    for (const { i, j, t } of bd) for (const [a, b] of [[i, j], [j, i]]) { // move electron from b to a
      if (!(s >> b & 1) || (s >> a & 1)) continue;
      const lo = Math.min(a, b), hi = Math.max(a, b), between = pop(s & (((1 << hi) - 1) ^ ((1 << (lo + 1)) - 1))), sign = between & 1 ? -1 : 1;
      col[k].push(B.index[s ^ (1 << a) ^ (1 << b)]); val[k].push(-t * sign);
    }
  }
  return { col: col.map((c) => Int32Array.from(c)), val: val.map((v) => Float64Array.from(v)) };
}
export type Ham = { H: CSR; Bu: Spin; Bd: Spin; nU: number; nD: number };
export function buildHamiltonian(m: Model): Ham {
  const L = sitesOf(m), bd = bonds(m), Bu = spinBasis(L, m.nUp), Bd = spinBasis(L, m.nDn), hu = hopLists(Bu, bd), hd = hopLists(Bd, bd), nU = Bu.states.length, nD = Bd.states.length, n = nU * nD;
  const ptr = new Int32Array(n + 1), diag = new Float64Array(n);
  let nnz = 0; for (let iu = 0; iu < nU; iu++) for (let id = 0; id < nD; id++) { const r = iu * nD + id; nnz += hu.col[iu].length + hd.col[id].length; ptr[r + 1] = nnz; }
  const col = new Int32Array(nnz), val = new Float64Array(nnz); let norm = 0;
  for (let iu = 0; iu < nU; iu++) for (let id = 0; id < nD; id++) {
    const r = iu * nD + id; let p = ptr[r], row = 0;
    diag[r] = m.U * pop(Bu.states[iu] & Bd.states[id]); row += Math.abs(diag[r]);
    for (let k = 0; k < hu.col[iu].length; k++) { col[p] = hu.col[iu][k] * nD + id; val[p++] = hu.val[iu][k]; row += Math.abs(hu.val[iu][k]); }
    for (let k = 0; k < hd.col[id].length; k++) { col[p] = iu * nD + hd.col[id][k]; val[p++] = hd.val[id][k]; row += Math.abs(hd.val[id][k]); }
    if (row > norm) norm = row;
  }
  return { H: { n, diag, ptr, col, val, norm }, Bu, Bd, nU, nD };
}

// ---------------------------------------------------------------- observables from the ground state
export type Obs = { n: number[]; nUp: number[]; nDn: number[]; double: number[]; szsz: number[][]; s2: number; spin: number };
export function observables(m: Model, ham: Ham, psi: Float64Array): Obs {
  const L = sitesOf(m), { Bu, Bd, nU, nD } = ham, nUp = new Array(L).fill(0), nDn = new Array(L).fill(0), double = new Array(L).fill(0), nn = Array.from({ length: L }, () => new Array(L).fill(0));
  const occ = new Float64Array(L);
  for (let iu = 0; iu < nU; iu++) for (let id = 0; id < nD; id++) {
    const w = psi[iu * nD + id] ** 2; if (w === 0) continue; const su = Bu.states[iu], sd = Bd.states[id];
    for (let i = 0; i < L; i++) { const u = su >> i & 1, d = sd >> i & 1; occ[i] = u - d; nUp[i] += w * u; nDn[i] += w * d; double[i] += w * (u & d); }
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) nn[i][j] += w * occ[i] * occ[j];
  }
  const szsz = nn.map((r) => r.map((v) => v / 4));
  // total spin: <S^2> = Sz(Sz+1) + ||S+ psi||^2
  const Bu2 = spinBasis(L, m.nUp + 1), Bd2 = spinBasis(L, m.nDn - 1); let s2 = 0;
  const sz = (m.nUp - m.nDn) / 2;
  if (m.nDn > 0 && m.nUp < L) {
    const nD2 = Bd2.states.length, out = new Float64Array(Bu2.states.length * nD2);
    for (let iu = 0; iu < nU; iu++) for (let id = 0; id < nD; id++) {
      const a = psi[iu * nD + id]; if (Math.abs(a) < 1e-300) continue; const su = Bu.states[iu], sd = Bd.states[id];
      for (let i = 0; i < L; i++) {
        if (!(sd >> i & 1) || (su >> i & 1)) continue;
        const below = (1 << i) - 1, sign = (m.nUp + pop(sd & below) + pop(su & below)) & 1 ? -1 : 1;
        out[Bu2.index[su | (1 << i)] * nD2 + Bd2.index[sd & ~(1 << i)]] += sign * a;
      }
    }
    let nr = 0; for (let k = 0; k < out.length; k++) nr += out[k] * out[k]; s2 = nr;
  }
  s2 += sz * (sz + 1);
  const spin = (-1 + Math.sqrt(1 + 4 * Math.max(0, s2))) / 2;
  return { n: nUp.map((u, i) => u + nDn[i]), nUp, nDn, double, szsz, s2, spin };
}

// ---------------------------------------------------------------- unrestricted Hartree-Fock (mean field)
export type MeanField = { e: number; ePerSite: number; double: number; moment: number; gap: number | null; converged: boolean; iterations: number; magnet: number[] };
export function meanField(m: Model, startStagger = 0.3): MeanField {
  const L = sitesOf(m), bd = bonds(m), T = new Float64Array(L * L);
  for (const { i, j, t } of bd) { T[i * L + j] -= t; T[j * L + i] -= t; }
  const par = (i: number) => ((i % m.Lx) + Math.floor(i / m.Lx)) % 2 ? -1 : 1;
  let nu = Array.from({ length: L }, (_, i) => m.nUp / L + startStagger * par(i) * 0.5 * Math.min(1, 2 * Math.min(m.nUp, L - m.nUp) / L + 0.2)), nd = Array.from({ length: L }, (_, i) => m.nDn / L - startStagger * par(i) * 0.5 * Math.min(1, 2 * Math.min(m.nDn, L - m.nDn) / L + 0.2));
  const solve = (other: number[], N: number) => {
    const a = Float64Array.from(T); for (let i = 0; i < L; i++) a[i * L + i] += m.U * other[i];
    const r = symEig(a, L, true), dens = new Array(L).fill(0); let es = 0;
    for (let k = 0; k < N; k++) { es += r.values[k]; for (let i = 0; i < L; i++) dens[i] += r.vectors![i * L + k] ** 2; }
    return { eps: Array.from(r.values), dens, es };
  };
  let conv = false, it = 0, res: [ReturnType<typeof solve>, ReturnType<typeof solve>] | null = null;
  for (; it < 500; it++) {
    const su = solve(nd, m.nUp), sd = solve(nu, m.nDn); res = [su, sd];
    let diff = 0; const mix = 0.5, nu2 = nu.map((v, i) => (1 - mix) * v + mix * su.dens[i]), nd2 = nd.map((v, i) => (1 - mix) * v + mix * sd.dens[i]);
    for (let i = 0; i < L; i++) diff = Math.max(diff, Math.abs(nu2[i] - nu[i]), Math.abs(nd2[i] - nd[i]));
    nu = nu2; nd = nd2; if (diff < 1e-10) { conv = true; break; }
  }
  const su = solve(nd, m.nUp), sd = solve(nu, m.nDn); let dd = 0, mom = 0, uu = 0;
  for (let i = 0; i < L; i++) { dd += nu[i] * nd[i]; uu += nu[i] * nd[i]; mom += (nu[i] - nd[i]) ** 2; }
  const e = su.es + sd.es - m.U * uu;
  const homo = Math.max(m.nUp ? su.eps[m.nUp - 1] : -Infinity, m.nDn ? sd.eps[m.nDn - 1] : -Infinity), lumo = Math.min(m.nUp < L ? su.eps[m.nUp] : Infinity, m.nDn < L ? sd.eps[m.nDn] : Infinity);
  return { e, ePerSite: e / L, double: dd / L, moment: mom / L, gap: Number.isFinite(lumo - homo) ? lumo - homo : null, converged: conv, iterations: it, magnet: nu.map((v, i) => v - nd[i]) };
}

// ---------------------------------------------------------------- Lieb-Wu energy of the infinite half-filled chain (t = 1), E/L = -4 int J0 J1 / (w (1 + exp(wU/2))) dw
function besselJ(n: 0 | 1, x: number): number {
  const M = Math.max(32, Math.ceil(Math.abs(x)) + 40); let s = 0; // trapezoid on a period converges exponentially
  for (let k = 0; k < M; k++) { const tau = (2 * Math.PI * k) / M; s += Math.cos(x * Math.sin(tau) - n * tau); }
  return s / M;
}
export function liebWu(U: number, t = 1): number {
  const u = Math.abs(U) / t; if (u < 1e-9) return (-4 * t) / Math.PI;
  const wMax = Math.min(60 / u + 40, 1500), N = Math.ceil(wMax * 8) * 2; let s = 0; const h = wMax / N; // Simpson
  const f = (w: number) => { if (w < 1e-12) return 0.5 / (1 + 1); const e = (w * u) / 2; return (besselJ(0, w) * besselJ(1, w)) / (w * (1 + (e > 700 ? Infinity : Math.exp(e)))); };
  for (let k = 0; k <= N; k++) s += f(k * h) * (k === 0 || k === N ? 1 : k % 2 ? 4 : 2);
  return -4 * t * (s * h) / 3;
}

// ---------------------------------------------------------------- the analysis
export type Opts = { k?: number; gaps?: boolean; mf?: boolean; seed?: number };
export type Analysis = {
  dim: number; e0: number; ePerSite: number; levels: number[]; gap: number | null; method: string; converged: boolean; obs: Obs; kinetic: number; doubleAvg: number; moment: number;
  sPi: number | null; sq: { q: number; s: number }[] | null; chargeGap: number | null; spinGap: number | null; mf: MeanField | null; liebWu: number | null; bonds: number;
};
function groundEnergy(m: Model, k = 1, vectors = false, seed = 1) {
  const ham = buildHamiltonian(m), low = lowest(ham.H, k, vectors, seed, 900); return { ham, low };
}
export function analyse(m: Model, o: Opts = {}): Analysis {
  const bad = validate(m); if (bad) throw new Error(bad);
  const L = sitesOf(m), k = o.k ?? 3, { ham, low } = groundEnergy(m, k, true, o.seed ?? 1), psi = low.vectors![0], obs = observables(m, ham, psi), e0 = low.values[0];
  const dbl = obs.double.reduce((a, b) => a + b, 0), kin = e0 - m.U * dbl, chain = m.Ly === 1;
  let sPi: number | null = null, sq: { q: number; s: number }[] | null = null;
  const sf = (qx: number, qy: number) => { let s = 0; for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { const dx = (i % m.Lx) - (j % m.Lx), dy = Math.floor(i / m.Lx) - Math.floor(j / m.Lx); s += Math.cos(qx * dx + qy * dy) * obs.szsz[i][j]; } return s / L; };
  if (chain) { sq = []; for (let a = 0; a <= L / 2 + 1e-9; a++) sq.push({ q: (2 * Math.PI * a) / L, s: sf((2 * Math.PI * a) / L, 0) }); sPi = sf(Math.PI, 0); } else sPi = sf(Math.PI, Math.PI);
  let chargeGap: number | null = null, spinGap: number | null = null;
  if (o.gaps) {
    const E = (nu: number, nd: number) => { const mm = { ...m, nUp: nu, nDn: nd }; return validate(mm) ? null : groundEnergy(mm, 1, false).low.values[0]; };
    const ep = E(m.nUp + 1, m.nDn), em = E(m.nUp - 1, m.nDn); if (ep !== null && em !== null) chargeGap = ep + em - 2 * e0;
    const es = E(m.nUp + 1, m.nDn - 1); if (es !== null) spinGap = es - e0;
  }
  return {
    dim: ham.H.n, e0, ePerSite: e0 / L, levels: low.values, gap: low.values.length > 1 ? low.values[1] - low.values[0] : null, method: low.dense ? 'full diagonalisation' : `Lanczos, ${low.iterations} steps`, converged: low.converged, obs, kinetic: kin, doubleAvg: dbl / L,
    moment: obs.n.reduce((a, b) => a + b, 0) / L - 2 * dbl / L, sPi, sq, chargeGap, spinGap, mf: o.mf === false ? null : meanField(m), bonds: bonds(m).length,
    liebWu: chain && L >= 4 && m.nUp + m.nDn === L && m.tp === 0 ? liebWu(m.U, m.t) : null,
  };
}
export type SweepRow = { x: number; ePerSite: number; double: number; moment: number; sPi: number | null; chargeGap: number | null; mfE: number | null; mfDouble: number | null; mfGap: number | null; lw: number | null };
export function sweepPoint(m: Model, gaps: boolean): SweepRow {
  const a = analyse(m, { k: 1, gaps }); return { x: m.U, ePerSite: a.ePerSite, double: a.doubleAvg, moment: a.moment, sPi: a.sPi, chargeGap: a.chargeGap, mfE: a.mf?.ePerSite ?? null, mfDouble: a.mf?.double ?? null, mfGap: a.mf?.gap ?? null, lw: a.liebWu };
}

export type Preset = { id: string; name: string; Lx: number; Ly: number; periodic: boolean; t: number; tp: number; U: number; nUp: number | null; nDn: number | null; note: string };
export const PRESETS: Preset[] = [
  { id: 'dimer', name: 'Hubbard dimer, U = 4t', Lx: 2, Ly: 1, periodic: false, t: 1, tp: 0, U: 4, nUp: null, nDn: null, note: 'Two sites, two electrons: exactly solvable. E0 = (U - sqrt(U² + 16t²))/2, a singlet; the two-site model is the smallest picture of the Mott crossover (double occupancy 1/2 at U = 0, falling as U grows).' },
  { id: 'ring4', name: 'Four-site ring, U = 4t', Lx: 4, Ly: 1, periodic: true, t: 1, tp: 0, U: 4, nUp: null, nDn: null, note: 'Half filling on a ring of four sites (a 2x2 plaquette): small enough to check by hand, with antiferromagnetic correlations already visible.' },
  { id: 'chain8', name: 'Eight-site ring, U = 4t', Lx: 8, Ly: 1, periodic: true, t: 1, tp: 0, U: 4, nUp: null, nDn: null, note: 'A half-filled periodic chain of 8 sites (4900 states). Compare its energy per site with the Lieb-Wu value for the infinite chain.' },
  { id: 'chain10', name: 'Ten-site ring, U = 8t', Lx: 10, Ly: 1, periodic: true, t: 1, tp: 0, U: 8, nUp: null, nDn: null, note: 'Ten sites, 63,504 states, strong coupling: the Mott insulator, with a charge gap near U and a spin structure peaked at q = pi. The half-filled Hubbard chain is a spin-1/2 Heisenberg chain with J = 4t²/U at large U.' },
  { id: 'free', name: 'Eight-site ring, U = 0 (free electrons)', Lx: 8, Ly: 1, periodic: true, t: 1, tp: 0, U: 0, nUp: null, nDn: null, note: 'No interaction: the energy is twice the sum of the lowest tight-binding levels -2t cos k, and double occupancy is exactly 1/4.' },
  { id: 'doped', name: 'Eight-site ring, 6 electrons (doped), U = 4t', Lx: 8, Ly: 1, periodic: true, t: 1, tp: 0, U: 4, nUp: 3, nDn: 3, note: 'Two holes in the half-filled ring: the charge gap now shows no Mott gap and the spin structure peak moves away from q = pi (2 k_F).' },
  { id: 'ladder', name: '2 x 4 open cluster, U = 8t', Lx: 4, Ly: 2, periodic: false, t: 1, tp: 0, U: 8, nUp: null, nDn: null, note: 'A two-leg ladder of 8 sites, half filled: staggered spin correlations and a charge gap, a small piece of the square-lattice Hubbard model.' },
  { id: 'sq3', name: '3 x 3 open cluster, U = 6t (9 electrons)', Lx: 3, Ly: 3, periodic: false, t: 1, tp: 0, U: 6, nUp: null, nDn: null, note: 'Nine sites, nine electrons (5 up, 4 down), 15,876 states. An odd cluster has a ground state with total spin 1/2.' },
];
