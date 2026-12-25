// Open quantum systems, the basics people open QuTiP for: a Lindblad master equation
//   d(rho)/dt = -i [H, rho] + sum_k ( L_k rho L_k^+ - 1/2 { L_k^+ L_k, rho } )
// solved with adaptive Dormand-Prince RK45 on the density matrix, for one qubit, two coupled qubits, a driven damped
// cavity, the Jaynes-Cummings atom + cavity and a spin j. Expectation values, purity, entropy, concurrence, the steady
// state (solve L rho = 0) and the Wigner function of a cavity. Plain TypeScript, no DOM. Units: hbar = 1, so
// frequencies are angular and times are in their inverse.

// ---------- small dense complex matrices (row-major) ----------
export type CM = { n: number; re: Float64Array; im: Float64Array };
export const cm = (n: number): CM => ({ n, re: new Float64Array(n * n), im: new Float64Array(n * n) });
export function cmFrom(rows: number[][], imag?: number[][]): CM { const n = rows.length, m = cm(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { m.re[i * n + j] = rows[i][j]; if (imag) m.im[i * n + j] = imag[i][j]; } return m; }
export const eye = (n: number): CM => { const m = cm(n); for (let i = 0; i < n; i++) m.re[i * n + i] = 1; return m; };
export function mmul(a: CM, b: CM): CM {
  const n = a.n, r = cm(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const ar = a.re[i * n + k], ai = a.im[i * n + k]; if (ar === 0 && ai === 0) continue;
    for (let j = 0; j < n; j++) { const br = b.re[k * n + j], bi = b.im[k * n + j]; r.re[i * n + j] += ar * br - ai * bi; r.im[i * n + j] += ar * bi + ai * br; }
  }
  return r;
}
export function madd(a: CM, b: CM, cr = 1, ci = 0): CM { // a + (cr + i ci) b
  const r = cm(a.n);
  for (let k = 0; k < a.re.length; k++) { r.re[k] = a.re[k] + cr * b.re[k] - ci * b.im[k]; r.im[k] = a.im[k] + cr * b.im[k] + ci * b.re[k]; }
  return r;
}
export function mscale(a: CM, cr: number, ci = 0): CM { const r = cm(a.n); for (let k = 0; k < a.re.length; k++) { r.re[k] = cr * a.re[k] - ci * a.im[k]; r.im[k] = cr * a.im[k] + ci * a.re[k]; } return r; }
export function dag(a: CM): CM { const n = a.n, r = cm(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { r.re[j * n + i] = a.re[i * n + j]; r.im[j * n + i] = -a.im[i * n + j]; } return r; }
export function kron(a: CM, b: CM): CM {
  const n = a.n * b.n, r = cm(n);
  for (let i = 0; i < a.n; i++) for (let j = 0; j < a.n; j++) {
    const ar = a.re[i * a.n + j], ai = a.im[i * a.n + j]; if (ar === 0 && ai === 0) continue;
    for (let k = 0; k < b.n; k++) for (let l = 0; l < b.n; l++) {
      const br = b.re[k * b.n + l], bi = b.im[k * b.n + l], row = i * b.n + k, col = j * b.n + l;
      r.re[row * n + col] = ar * br - ai * bi; r.im[row * n + col] = ar * bi + ai * br;
    }
  }
  return r;
}
const isZero = (a: CM) => a.re.every((v) => v === 0) && a.im.every((v) => v === 0);

// ---------- sparse operators ----------
export type Op = { n: number; i: Int32Array; j: Int32Array; re: Float64Array; im: Float64Array };
export function sparse(a: CM): Op {
  const I: number[] = [], J: number[] = [], R: number[] = [], M: number[] = [];
  for (let i = 0; i < a.n; i++) for (let j = 0; j < a.n; j++) { const r = a.re[i * a.n + j], m = a.im[i * a.n + j]; if (r !== 0 || m !== 0) { I.push(i); J.push(j); R.push(r); M.push(m); } }
  return { n: a.n, i: Int32Array.from(I), j: Int32Array.from(J), re: Float64Array.from(R), im: Float64Array.from(M) };
}
const sparseDag = (o: Op): Op => ({ n: o.n, i: o.j, j: o.i, re: o.re, im: o.im.map((v) => -v) });
/** out += Op * R (Op sparse, R dense d x d stored as re and im arrays) */
function leftMul(o: Op, rr: Float64Array, ri: Float64Array, outR: Float64Array, outI: Float64Array) {
  const d = o.n;
  for (let k = 0; k < o.re.length; k++) {
    const vr = o.re[k], vi = o.im[k], a = o.i[k] * d, b = o.j[k] * d;
    for (let c = 0; c < d; c++) { const xr = rr[b + c], xi = ri[b + c]; outR[a + c] += vr * xr - vi * xi; outI[a + c] += vr * xi + vi * xr; }
  }
}
/** out += R * Op */
function rightMul(o: Op, rr: Float64Array, ri: Float64Array, outR: Float64Array, outI: Float64Array) {
  const d = o.n;
  for (let k = 0; k < o.re.length; k++) {
    const vr = o.re[k], vi = o.im[k], p = o.i[k], q = o.j[k];
    for (let r = 0; r < d; r++) { const xr = rr[r * d + p], xi = ri[r * d + p]; outR[r * d + q] += xr * vr - xi * vi; outI[r * d + q] += xr * vi + xi * vr; }
  }
}

// ---------- standard operators ----------
export const sx = cmFrom([[0, 1], [1, 0]]), sz = cmFrom([[1, 0], [0, -1]]), sy = cmFrom([[0, 0], [0, 0]], [[0, -1], [1, 0]]);
/** Basis order (excited, ground): sigma_z = +1 for the excited state, sigma_minus takes excited to ground. */
export const sm = cmFrom([[0, 0], [1, 0]]), sp = cmFrom([[0, 1], [0, 0]]);
export function destroy(N: number): CM { const a = cm(N); for (let n = 1; n < N; n++) a.re[(n - 1) * N + n] = Math.sqrt(n); return a; }
export function spinOps(j: number) {
  const d = Math.round(2 * j) + 1, jz = cm(d), jp = cm(d);
  for (let k = 0; k < d; k++) { const m = j - k; jz.re[k * d + k] = m; if (k > 0) { const mm = j - k; jp.re[(k - 1) * d + k] = Math.sqrt(j * (j + 1) - mm * (mm + 1)); } }
  const jm = dag(jp), jx = mscale(madd(jp, jm), 0.5), jy = mscale(madd(jp, jm, -1), 0, -0.5);
  return { d, jz, jp, jm, jx, jy };
}

// ---------- models ----------
/** Start-state options shared by every model: a mixture w |psi><psi| + (1 - w) I/d, and a thermal start state exp(-H/T)/Z. */
const MIXP: Param[] = [
  { id: 'wmix', label: 'Pure-state weight w (mixed start)', value: 1, min: -1, max: 1, help: 'The start state is w |ψ><ψ| + (1 − w) I/d: w = 1 is the pure state chosen above; a Bell state with w < 1 is a Werner (isotropic) state; w = 0 is the maximally mixed state.' },
  { id: 'Tth', label: 'Temperature T (thermal start)', value: 1, help: 'Used with the "Thermal state of H" start: ρ = exp(−H/T)/Z with k_B = ħ = 1. Small T gives the ground state, large T the maximally mixed state.' },
];
const THERMAL: Choice = { value: 'thermal', label: 'Thermal state of H at temperature T' };
export type Kind = 'qubit' | 'two' | 'cavity' | 'jc' | 'spin';
export type Param = { id: string; label: string; value: number; help: string; int?: boolean; min?: number; max?: number };
export type Choice = { value: string; label: string };
export type KindInfo = { name: string; params: Param[]; couplings?: Choice[]; inits: Choice[]; cavity: boolean };
const T1T2: Param[] = [
  { id: 'T1', label: 'Relaxation time T1 (0 = none)', value: 0, help: 'The excited state decays to the ground state with rate 1/T1.' },
  { id: 'T2', label: 'Dephasing time T2 (0 = none)', value: 0, help: 'How fast superpositions lose their phase. It cannot be longer than 2·T1.' },
  { id: 'nth', label: 'Thermal photons n̄', value: 0, help: 'Hot bath: adds upward jumps at rate n̄ times the decay rate.' },
];
export const KINDS: Record<Kind, KindInfo> = {
  qubit: { name: 'One qubit', cavity: false, params: [
    { id: 'delta', label: 'Detuning Δ', value: 0, help: 'H = Δ/2 σz + Ω/2 σx. Δ is the qubit frequency minus the drive frequency.' },
    { id: 'omega', label: 'Drive strength Ω', value: 1, help: 'Rabi frequency of the drive.' }, ...T1T2,
    { id: 'theta', label: 'Start polar angle θ (deg)', value: 0, help: 'Used with "Bloch angles". 0 is the excited state, 180 the ground state.' },
    { id: 'phi', label: 'Start azimuth φ (deg)', value: 0, help: 'Used with "Bloch angles".' }, ...MIXP],
    inits: [{ value: 'e', label: 'Excited state |e> (σz = +1)' }, { value: 'g', label: 'Ground state |g> (σz = −1)' }, { value: '+', label: 'Superposition (|e> + |g>)/√2, along +x' }, { value: '+i', label: 'Superposition along +y' }, { value: 'bloch', label: 'Bloch angles (θ, φ below)' }, THERMAL] },
  two: { name: 'Two coupled qubits', cavity: false, params: [
    { id: 'd1', label: 'Detuning Δ1', value: 0, help: 'H = Δ1/2 σz1 + Δ2/2 σz2 + Ω1/2 σx1 + Ω2/2 σx2 + J/2 (coupling).' },
    { id: 'd2', label: 'Detuning Δ2', value: 0, help: 'Detuning of qubit 2.' },
    { id: 'o1', label: 'Drive Ω1', value: 0, help: 'Drive on qubit 1 only.' }, { id: 'o2', label: 'Drive Ω2', value: 0, help: 'Drive on qubit 2 only.' },
    { id: 'J', label: 'Coupling J', value: 1, help: 'Strength of the interaction between the qubits.' },
    { id: 'Jan', label: 'Anisotropy Jan', value: 0, help: 'Adds Jan/2 (σxσx − σyσy) = Jan (σ+σ+ + σ−σ−): pairs of excitations are created or destroyed together (anisotropic XY coupling).' }, ...T1T2, ...MIXP],
    couplings: [{ value: 'xy', label: 'Exchange XX+YY: J/2 (σxσx + σyσy)' }, { value: 'zz', label: 'Ising ZZ: J/2 σzσz' }, { value: 'heis', label: 'Heisenberg: J/2 (σxσx + σyσy + σzσz)' }],
    inits: [{ value: 'eg', label: '|e g>' }, { value: 'ge', label: '|g e>' }, { value: 'ee', label: '|e e>' }, { value: 'gg', label: '|g g>' }, { value: 'phi+', label: 'Bell state (|e e> + |g g>)/√2' }, { value: 'psi+', label: 'Bell state (|e g> + |g e>)/√2' }, { value: 'psi-', label: 'Singlet (|e g> − |g e>)/√2' }, { value: '++', label: 'Both along +x' }, THERMAL] },
  cavity: { name: 'Driven, damped cavity', cavity: true, params: [
    { id: 'N', label: 'Fock levels N', value: 24, int: true, min: 2, max: 40, help: 'The cavity is cut off at N−1 photons. Raise it until nothing changes.' },
    { id: 'delta', label: 'Detuning Δ', value: 0, help: 'H = Δ a†a + ε (a + a†). Cavity frequency minus drive frequency.' },
    { id: 'eps', label: 'Drive ε', value: 0, help: 'Strength of the coherent drive.' },
    { id: 'kappa', label: 'Decay rate κ', value: 0.2, help: 'Photons leak out at rate κ (the energy decays as e^(−κt)).' },
    { id: 'nth', label: 'Thermal photons n̄', value: 0, help: 'Hot bath: adds photons from the bath.' },
    { id: 'are', label: 'Start α (real part)', value: 2, help: 'Used for the coherent start state.' }, { id: 'aim', label: 'Start α (imaginary part)', value: 0, help: 'Used for the coherent start state.' },
    { id: 'nfock', label: 'Start Fock number n', value: 1, int: true, min: 0, max: 39, help: 'Used for the Fock start state.' }, ...MIXP],
    inits: [{ value: 'coh', label: 'Coherent state |α>' }, { value: 'fock', label: 'Fock state |n>' }, { value: 'cat', label: 'Cat state (|α> + |−α>)' }, { value: 'vac', label: 'Vacuum |0>' }, THERMAL] },
  jc: { name: 'Atom in a cavity (Jaynes-Cummings)', cavity: true, params: [
    { id: 'N', label: 'Fock levels N', value: 12, int: true, min: 2, max: 30, help: 'The cavity is cut off at N−1 photons. Raise it until nothing changes.' },
    { id: 'delta', label: 'Atom − cavity detuning δ', value: 0, help: 'H = δ/2 σz + g (a σ+ + a† σ−), in the frame rotating with the cavity.' },
    { id: 'g', label: 'Coupling g', value: 1, help: 'Atom-cavity coupling. One excitation swaps back and forth at 2g (vacuum Rabi oscillations).' },
    { id: 'eps', label: 'Cavity drive ε', value: 0, help: 'Coherent drive of the cavity, H += ε (a + a†), in the frame rotating with the drive (the cavity is at the drive frequency).' },
    { id: 'kappa', label: 'Cavity decay κ', value: 0, help: 'Photon loss rate.' }, { id: 'gamma', label: 'Atom decay γ', value: 0, help: 'Spontaneous emission rate of the atom.' },
    { id: 'nth', label: 'Thermal photons n̄', value: 0, help: 'Hot bath on the cavity.' },
    { id: 'are', label: 'Start α (real part)', value: 3, help: 'Used for the coherent start state.' }, { id: 'aim', label: 'Start α (imaginary part)', value: 0, help: 'Used for the coherent start state.' },
    { id: 'nfock', label: 'Start Fock number n', value: 0, int: true, min: 0, max: 29, help: 'Used for the Fock start state.' }, ...MIXP],
    inits: [{ value: 'e-fock', label: 'Atom excited, cavity in Fock state |n>' }, { value: 'e-coh', label: 'Atom excited, cavity in coherent state |α>' }, { value: 'g-fock', label: 'Atom in ground state, cavity in Fock state |n>' }, { value: 'g-coh', label: 'Atom in ground state, cavity coherent |α>' }, THERMAL] },
  spin: { name: 'Spin j', cavity: false, params: [
    { id: 'j', label: 'Spin j (half-integers allowed)', value: 1, min: 0.5, max: 10, help: 'The space has 2j + 1 levels. j = 1/2 is the qubit.' },
    { id: 'delta', label: 'Field along z, Δ', value: 1, help: 'H = Δ Jz + Ω Jx + χ Jz².' },
    { id: 'omega', label: 'Field along x, Ω', value: 0, help: 'Drive.' }, { id: 'chi', label: 'Twisting χ', value: 0, help: 'Jz² term (one-axis twisting).' },
    { id: 'gam', label: 'Relaxation rate γ', value: 0, help: 'Jump operator √γ J−: the spin falls towards −j.' }, { id: 'gph', label: 'Dephasing rate γφ', value: 0, help: 'Jump operator √γφ Jz.' },
    { id: 'theta', label: 'Start polar angle θ (deg)', value: 90, help: 'For the spin coherent state: 0 points along +z.' }, { id: 'phi', label: 'Start azimuth φ (deg)', value: 0, help: 'For the spin coherent state.' },
    { id: 'mstart', label: 'Start m (for "state |j,m>")', value: 1, help: 'The Jz value of the start state.' }, ...MIXP],
    inits: [{ value: 'coh', label: 'Spin coherent state (θ, φ)' }, { value: 'm', label: 'State |j, m>' }, THERMAL] },
};

export type Obs = { name: string; op: Op };
export type Model = {
  rho0?: { re: Float64Array; im: Float64Array }; // a mixed start state (thermal, or mixed with the maximally mixed state); pure when absent
  kind: Kind; d: number; dims: number[]; H: CM; collapse: Op[]; collapseNames: string[]; obs: Obs[]; psi: { re: Float64Array; im: Float64Array };
  cavityDim: number; cavityIndex: number; /* which factor of dims is the cavity, or -1 */ labels: string[]; notes: string[];
};
const num = (v: unknown, name: string) => { const x = Number(v); if (!Number.isFinite(x)) throw new Error(`Type a number for ${name}.`); return x; };
function ket(d: number): { re: Float64Array; im: Float64Array } { return { re: new Float64Array(d), im: new Float64Array(d) }; }
function tensorKet(a: { re: Float64Array; im: Float64Array }, b: { re: Float64Array; im: Float64Array }) {
  const r = ket(a.re.length * b.re.length);
  for (let i = 0; i < a.re.length; i++) for (let j = 0; j < b.re.length; j++) { r.re[i * b.re.length + j] = a.re[i] * b.re[j] - a.im[i] * b.im[j]; r.im[i * b.re.length + j] = a.re[i] * b.im[j] + a.im[i] * b.re[j]; }
  return r;
}
function normalise(k: { re: Float64Array; im: Float64Array }) { let s = 0; for (let i = 0; i < k.re.length; i++) s += k.re[i] ** 2 + k.im[i] ** 2; s = Math.sqrt(s); if (!(s > 0)) throw new Error('The start state is empty (all zeros).'); for (let i = 0; i < k.re.length; i++) { k.re[i] /= s; k.im[i] /= s; } return k; }
export function fockKet(N: number, n: number) { const k = ket(N); if (n >= N) throw new Error(`The Fock number n = ${n} needs at least ${n + 1} levels; raise N.`); k.re[n] = 1; return k; }
/** Coherent state |alpha> in N levels (built from the Poisson weights, then normalised: exact when N is large enough). */
export function coherentKet(N: number, ar: number, ai: number) {
  const k = ket(N), mod = Math.hypot(ar, ai), ph = Math.atan2(ai, ar);
  let logf = 0;
  for (let n = 0; n < N; n++) { if (n > 0) logf += Math.log(n); const amp = mod === 0 ? (n === 0 ? 1 : 0) : Math.exp(n * Math.log(mod) - 0.5 * logf - 0.5 * mod * mod); k.re[n] = amp * Math.cos(n * ph); k.im[n] = amp * Math.sin(n * ph); }
  return k;
}
const qubitKet = (theta: number, phi: number) => { const k = ket(2), t = (theta * Math.PI) / 360, p = (phi * Math.PI) / 180; k.re[0] = Math.cos(t); k.re[1] = Math.sin(t) * Math.cos(p); k.im[1] = Math.sin(t) * Math.sin(p); return k; };
export function spinCoherent(j: number, theta: number, phi: number) {
  const d = Math.round(2 * j) + 1, k = ket(d), t = (theta * Math.PI) / 360, p = (phi * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  let logb = 0;
  for (let m = 0; m < d; m++) { // amplitude for Jz = j - m: sqrt(C(2j, m)) cos^(2j-m) sin^m e^{i m phi}
    const lc = lgam(2 * j + 1) - lgam(m + 1) - lgam(2 * j - m + 1); void logb;
    const amp = Math.sqrt(Math.exp(lc)) * Math.pow(c, 2 * j - m) * Math.pow(s, m);
    k.re[m] = amp * Math.cos(m * p); k.im[m] = amp * Math.sin(m * p);
  }
  return k;
}
function lgam(x: number) { let s = 0; for (let i = 2; i < x; i++) s += Math.log(i); return s; } // log((x-1)!) for integer x
/** Cut a rate such as 1/T1: 0 means off. */
const rate = (T: number) => (T > 0 ? 1 / T : 0);

export function buildModel(kind: Kind, p: Record<string, number | string>, init: string, coupling = 'xy'): Model {
  const thermal = init === 'thermal', m = buildBase(kind, p, thermal ? KINDS[kind].inits[0].value : init, coupling);
  const opt = (id: string, dflt: number) => { if (p[id] === undefined || p[id] === '') return dflt; return num(p[id], KINDS[kind].params.find((q) => q.id === id)?.label ?? id); };
  const d = m.d, w = opt('wmix', 1); if (!(w >= -1 / (d - 1) - 1e-12 && w <= 1)) throw new Error(`The pure-state weight w must be between ${sigf(-1 / (d - 1))} and 1 (below 0 the state is still valid down to −1/(d − 1) = ${sigf(-1 / (d - 1))}).`);
  if (thermal) {
    const T = opt('Tth', 1); if (!(T > 0)) throw new Error('The temperature T must be positive (k_B = 1).');
    const e = hermEig({ re: m.H.re, im: m.H.im }, d), e0 = e[0];
    const r = hermFunc({ re: m.H.re, im: m.H.im }, d, (x) => Math.exp(-(x - e0) / T)); let tr = 0; for (let i = 0; i < d; i++) tr += r.re[i * d + i];
    for (let i = 0; i < d * d; i++) { r.re[i] /= tr; r.im[i] /= tr; }
    m.rho0 = r; m.notes.push(`Thermal start state exp(−H/T)/Z at T = ${sigf(T)}.`);
  } else if (w < 1) m.rho0 = mixRho(pureRho(m.psi), w, d);
  if (m.rho0 && thermal && w < 1) m.rho0 = mixRho(m.rho0, w, d);
  return m;
}
/** w rho + (1 - w) I/d. */
export function mixRho(r: { re: Float64Array; im: Float64Array }, w: number, d: number) {
  const o = { re: Float64Array.from(r.re, (v) => w * v), im: Float64Array.from(r.im, (v) => w * v) }; for (let i = 0; i < d; i++) o.re[i * d + i] += (1 - w) / d; return o;
}
function buildBase(kind: Kind, p: Record<string, number | string>, init: string, coupling = 'xy'): Model {
  const notes: string[] = [];
  const g = (id: string) => num(p[id], KINDS[kind].params.find((q) => q.id === id)?.label ?? id);
  const bath = (T1: number, T2: number) => {
    if (T1 < 0 || T2 < 0) throw new Error('T1 and T2 must be 0 (none) or positive.');
    if (T1 > 0 && T2 > 0 && T2 > 2 * T1 * (1 + 1e-12)) throw new Error('T2 cannot be longer than 2·T1 (a qubit that decays at T1 loses its phase at least that fast). Lower T2 or raise T1.');
    const g1 = rate(T1), gphi = Math.max(0, rate(T2) - g1 / 2);
    return { g1, gphi };
  };
  if (kind === 'qubit') {
    const delta = g('delta'), om = g('omega'), nth = g('nth'); if (nth < 0) throw new Error('n̄ cannot be negative.');
    const { g1, gphi } = bath(g('T1'), g('T2'));
    const H = madd(mscale(sz, delta / 2), sx, om / 2);
    const coll: [string, CM][] = [];
    if (g1 > 0) { coll.push(['relaxation √(γ(n̄+1)) σ−', mscale(sm, Math.sqrt(g1 * (nth + 1)))]); if (nth > 0) coll.push(['thermal excitation √(γ n̄) σ+', mscale(sp, Math.sqrt(g1 * nth))]); }
    if (gphi > 0) coll.push(['dephasing √(γφ/2) σz', mscale(sz, Math.sqrt(gphi / 2))]);
    const psi = init === 'e' ? fockKet(2, 0) : init === 'g' ? fockKet(2, 1) : init === '+' ? normalise({ re: Float64Array.of(1, 1), im: new Float64Array(2) }) : init === '+i' ? normalise({ re: Float64Array.of(1, 0), im: Float64Array.of(0, 1) }) : qubitKet(g('theta'), g('phi'));
    return { kind, d: 2, dims: [2], H, collapse: coll.map((c) => sparse(c[1])), collapseNames: coll.map((c) => c[0]), obs: [{ name: '⟨σx⟩', op: sparse(sx) }, { name: '⟨σy⟩', op: sparse(sy) }, { name: '⟨σz⟩', op: sparse(sz) }], psi, cavityDim: 0, cavityIndex: -1, labels: ['|e>', '|g>'], notes };
  }
  if (kind === 'two') {
    const I2 = eye(2), nth = g('nth'); if (nth < 0) throw new Error('n̄ cannot be negative.');
    const { g1, gphi } = bath(g('T1'), g('T2'));
    const one = (o: CM, q: number) => (q === 0 ? kron(o, I2) : kron(I2, o));
    const xx = kron(sx, sx), yy = kron(sy, sy), zz = kron(sz, sz);
    const cpl = coupling === 'zz' ? zz : coupling === 'heis' ? madd(madd(xx, yy), zz) : madd(xx, yy);
    let H = mscale(one(sz, 0), g('d1') / 2); H = madd(H, one(sz, 1), g('d2') / 2); H = madd(H, one(sx, 0), g('o1') / 2); H = madd(H, one(sx, 1), g('o2') / 2); H = madd(H, cpl, g('J') / 2); if (p.Jan !== undefined && g('Jan') !== 0) H = madd(H, madd(xx, yy, -1), g('Jan') / 2);
    const coll: [string, CM][] = [];
    for (const q of [0, 1]) {
      if (g1 > 0) { coll.push([`qubit ${q + 1} relaxation`, mscale(one(sm, q), Math.sqrt(g1 * (nth + 1)))]); if (nth > 0) coll.push([`qubit ${q + 1} thermal excitation`, mscale(one(sp, q), Math.sqrt(g1 * nth))]); }
      if (gphi > 0) coll.push([`qubit ${q + 1} dephasing`, mscale(one(sz, q), Math.sqrt(gphi / 2))]);
    }
    const e = fockKet(2, 0), gg = fockKet(2, 1), plus = normalise({ re: Float64Array.of(1, 1), im: new Float64Array(2) });
    const mix = (a: { re: Float64Array; im: Float64Array }, b: { re: Float64Array; im: Float64Array }) => { const r = ket(4); for (let i = 0; i < 4; i++) { r.re[i] = a.re[i] + b.re[i]; r.im[i] = a.im[i] + b.im[i]; } return normalise(r); };
    const mixSigned = (a: { re: Float64Array; im: Float64Array }, b: { re: Float64Array; im: Float64Array }, sgn: number) => { const r = ket(4); for (let i = 0; i < 4; i++) { r.re[i] = a.re[i] + sgn * b.re[i]; r.im[i] = a.im[i] + sgn * b.im[i]; } return normalise(r); };
    const psi = init === 'eg' ? tensorKet(e, gg) : init === 'ge' ? tensorKet(gg, e) : init === 'ee' ? tensorKet(e, e) : init === 'gg' ? tensorKet(gg, gg) : init === 'phi+' ? mix(tensorKet(e, e), tensorKet(gg, gg)) : init === 'psi+' ? mix(tensorKet(e, gg), tensorKet(gg, e)) : init === 'psi-' ? mixSigned(tensorKet(e, gg), tensorKet(gg, e), -1) : tensorKet(plus, plus);
    const obs: Obs[] = [{ name: '⟨σz1⟩', op: sparse(one(sz, 0)) }, { name: '⟨σz2⟩', op: sparse(one(sz, 1)) }, { name: '⟨σx1⟩', op: sparse(one(sx, 0)) }, { name: '⟨σx2⟩', op: sparse(one(sx, 1)) }];
    return { kind, d: 4, dims: [2, 2], H, collapse: coll.map((c) => sparse(c[1])), collapseNames: coll.map((c) => c[0]), obs, psi, cavityDim: 0, cavityIndex: -1, labels: ['|ee>', '|eg>', '|ge>', '|gg>'], notes };
  }
  if (kind === 'cavity') {
    const N = Math.round(g('N')); if (N < 2 || N > 40) throw new Error('Use between 2 and 40 Fock levels.');
    const a = destroy(N), ad = dag(a), nop = mmul(ad, a), delta = g('delta'), eps = g('eps'), kappa = g('kappa'), nth = g('nth');
    if (kappa < 0 || nth < 0) throw new Error('κ and n̄ cannot be negative.');
    let H = mscale(nop, delta); H = madd(H, madd(a, ad), eps);
    const coll: [string, CM][] = [];
    if (kappa > 0) { coll.push(['photon loss √(κ(n̄+1)) a', mscale(a, Math.sqrt(kappa * (nth + 1)))]); if (nth > 0) coll.push(['thermal photons √(κ n̄) a†', mscale(ad, Math.sqrt(kappa * nth))]); }
    const ar = g('are'), ai = g('aim');
    let psi = init === 'coh' ? coherentKet(N, ar, ai) : init === 'fock' ? fockKet(N, Math.round(g('nfock'))) : init === 'vac' ? fockKet(N, 0) : ket(N);
    if (init === 'cat') { const c1 = coherentKet(N, ar, ai), c2 = coherentKet(N, -ar, -ai); for (let i = 0; i < N; i++) { psi.re[i] = c1.re[i] + c2.re[i]; psi.im[i] = c1.im[i] + c2.im[i]; } psi = normalise(psi); }
    if (init === 'coh') { const mod = Math.hypot(ar, ai); if (N < mod * mod + 4 * mod + 3) notes.push(`N = ${N} may be too small for |α| = ${sigf(mod)}: the cut-off is near the state. Raise N.`); }
    const xq = mscale(madd(a, ad), Math.SQRT1_2), pq = mscale(madd(a, ad, -1), 0, -Math.SQRT1_2);
    return { kind, d: N, dims: [N], H, collapse: coll.map((c) => sparse(c[1])), collapseNames: coll.map((c) => c[0]), obs: [{ name: '⟨n⟩ photons', op: sparse(nop) }, { name: '⟨x⟩', op: sparse(xq) }, { name: '⟨p⟩', op: sparse(pq) }], psi, cavityDim: N, cavityIndex: 0, labels: Array.from({ length: N }, (_, n) => `|${n}>`), notes };
  }
  if (kind === 'jc') {
    const N = Math.round(g('N')); if (N < 2 || N > 30) throw new Error('Use between 2 and 30 Fock levels.');
    const a = kron(eye(2), destroy(N)), ad = dag(a), sigp = kron(sp, eye(N)), sigm = kron(sm, eye(N)), szz = kron(sz, eye(N));
    const delta = g('delta'), gg = g('g'), kappa = g('kappa'), gamma = g('gamma'), nth = g('nth');
    if (kappa < 0 || gamma < 0 || nth < 0) throw new Error('κ, γ and n̄ cannot be negative.');
    let H = mscale(szz, delta / 2); H = madd(H, madd(mmul(a, sigp), mmul(ad, sigm)), gg); if (p.eps !== undefined && g('eps') !== 0) H = madd(H, madd(a, ad), g('eps'));
    const coll: [string, CM][] = [];
    if (kappa > 0) { coll.push(['photon loss √(κ(n̄+1)) a', mscale(a, Math.sqrt(kappa * (nth + 1)))]); if (nth > 0) coll.push(['thermal photons √(κ n̄) a†', mscale(ad, Math.sqrt(kappa * nth))]); }
    if (gamma > 0) coll.push(['atom decay √γ σ−', mscale(sigm, Math.sqrt(gamma))]);
    const [at, cv] = init.split('-'), atom = at === 'e' ? fockKet(2, 0) : fockKet(2, 1);
    const ar = g('are'), ai = g('aim');
    const cav = cv === 'coh' ? coherentKet(N, ar, ai) : fockKet(N, Math.round(g('nfock')));
    if (cv === 'coh') { const mod = Math.hypot(ar, ai); if (N < mod * mod + 4 * mod + 3) notes.push(`N = ${N} may be too small for |α| = ${sigf(mod)}. Raise N.`); }
    const psi = tensorKet(atom, cav);
    const nop = mmul(ad, a), xq = mscale(madd(a, ad), Math.SQRT1_2);
    void xq;
    const pe = kron(cmFrom([[1, 0], [0, 0]]), eye(N));
    return { kind, d: 2 * N, dims: [2, N], H, collapse: coll.map((c) => sparse(c[1])), collapseNames: coll.map((c) => c[0]), obs: [{ name: '⟨σz⟩ atom', op: sparse(szz) }, { name: 'P(atom excited)', op: sparse(pe) }, { name: '⟨n⟩ photons', op: sparse(nop) }], psi, cavityDim: N, cavityIndex: 1, labels: [], notes };
  }
  // spin j
  const j = g('j'); if (!(j >= 0.5) || j > 10 || Math.abs(2 * j - Math.round(2 * j)) > 1e-9) throw new Error('Use a spin j of 1/2, 1, 3/2, ... up to 10.');
  const { d, jz, jm, jx, jy } = spinOps(j), gam = g('gam'), gph = g('gph');
  if (gam < 0 || gph < 0) throw new Error('The rates cannot be negative.');
  let H = mscale(jz, g('delta')); H = madd(H, jx, g('omega')); H = madd(H, mmul(jz, jz), g('chi'));
  const coll: [string, CM][] = [];
  if (gam > 0) coll.push(['relaxation √γ J−', mscale(jm, Math.sqrt(gam))]);
  if (gph > 0) coll.push(['dephasing √γφ Jz', mscale(jz, Math.sqrt(gph))]);
  let psi = ket(d);
  if (init === 'm') { const m = g('mstart'), k = Math.round(j - m); if (Math.abs(j - m - k) > 1e-9 || k < 0 || k >= d) throw new Error(`m must be one of ${j}, ${j - 1}, ..., ${-j}.`); psi = fockKet(d, k); }
  else psi = spinCoherent(j, g('theta'), g('phi'));
  return { kind, d, dims: [d], H, collapse: coll.map((c) => sparse(c[1])), collapseNames: coll.map((c) => c[0]), obs: [{ name: '⟨Jx⟩', op: sparse(jx) }, { name: '⟨Jy⟩', op: sparse(jy) }, { name: '⟨Jz⟩', op: sparse(jz) }], psi, cavityDim: 0, cavityIndex: -1, labels: Array.from({ length: d }, (_, k) => `m=${sigf(j - k)}`), notes };
}
const sigf = (v: number) => String(+v.toPrecision(4));

// ---------- the master equation ----------
export type Rho = { re: Float64Array; im: Float64Array };
export function pureRho(psi: { re: Float64Array; im: Float64Array }): Rho {
  const d = psi.re.length, r = { re: new Float64Array(d * d), im: new Float64Array(d * d) };
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { r.re[i * d + j] = psi.re[i] * psi.re[j] + psi.im[i] * psi.im[j]; r.im[i * d + j] = psi.im[i] * psi.re[j] - psi.re[i] * psi.im[j]; }
  return r;
}
/** The right-hand side d(rho)/dt as a function of the packed state [re, im]. */
export function makeRhs(H: CM, collapse: Op[]) {
  const d = H.n, A = (() => { // A = -i H - 1/2 sum L+ L
    let a = mscale(H, 0, -1);
    for (const L of collapse) { const dense = cm(d); for (let k = 0; k < L.re.length; k++) { dense.re[L.i[k] * d + L.j[k]] = L.re[k]; dense.im[L.i[k] * d + L.j[k]] = L.im[k]; } a = madd(a, mmul(dag(dense), dense), -0.5); }
    return sparse(a);
  })();
  const Ad = sparseDag(A), Ld = collapse.map(sparseDag), D = d * d;
  const tR = new Float64Array(D), tI = new Float64Array(D);
  return (y: Float64Array, out: Float64Array) => {
    const rr = y.subarray(0, D), ri = y.subarray(D), oR = out.subarray(0, D), oI = out.subarray(D);
    oR.fill(0); oI.fill(0);
    leftMul(A, rr, ri, oR, oI); rightMul(Ad, rr, ri, oR, oI);
    for (let k = 0; k < collapse.length; k++) { tR.fill(0); tI.fill(0); leftMul(collapse[k], rr, ri, tR, tI); rightMul(Ld[k], tR, tI, oR, oI); }
  };
}

const C2 = [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1];
const A5 = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
const E5 = [71 / 57600, 0, -71 / 16695, 71 / 1920, -17253 / 339200, 22 / 525, -1 / 40];

/** Steps the master equation from 0 to tEnd and keeps the density matrix at nt + 1 equally spaced times. Call run() until it returns true. */
export class Solver {
  t: number[] = [0]; rho: Rho[] = []; steps = 0; rejected = 0; error: string | null = null;
  model: Model; tEnd: number; nt: number; private rtol: number; private atol: number;
  private f: (y: Float64Array, out: Float64Array) => void; private y: Float64Array; private time = 0; private h: number; private next = 1; private K: Float64Array[]; private tmp: Float64Array; private ynew: Float64Array;
  constructor(model: Model, tEnd: number, nt: number, rtol = 1e-7, atol = 1e-9) {
    this.model = model; this.tEnd = tEnd; this.nt = nt; this.rtol = rtol; this.atol = atol;
    if (!(tEnd > 0)) throw new Error('The end time must be positive.');
    this.f = makeRhs(model.H, model.collapse);
    const r = model.rho0 ?? pureRho(model.psi), D = model.d * model.d;
    this.y = new Float64Array(2 * D); this.y.set(r.re, 0); this.y.set(r.im, D);
    this.rho.push(this.snap());
    this.h = tEnd / nt / 4;
    this.K = Array.from({ length: 7 }, () => new Float64Array(2 * D)); this.tmp = new Float64Array(2 * D); this.ynew = new Float64Array(2 * D);
  }
  private snap(): Rho { const D = this.model.d ** 2; return { re: this.y.slice(0, D), im: this.y.slice(D) }; }
  get progress() { return this.time / this.tEnd; }
  /** Work for about budgetMs milliseconds; true when finished. */
  run(budgetMs = 30): boolean {
    const t0 = performance.now(), n = this.y.length, K = this.K;
    while (this.next <= this.nt) {
      const target = (this.tEnd * this.next) / this.nt;
      while (this.time < target - 1e-14 * this.tEnd) {
        if (performance.now() - t0 > budgetMs) return false;
        const hh = Math.min(this.h, target - this.time), trunc = hh < this.h;
        this.f(this.y, K[0]);
        for (let s = 1; s < 7; s++) {
          for (let i = 0; i < n; i++) { let acc = 0; for (let k = 0; k < s; k++) acc += A5[s][k] * K[k][i]; this.tmp[i] = this.y[i] + hh * acc; }
          this.f(this.tmp, K[s]);
        }
        let err = 0;
        for (let i = 0; i < n; i++) {
          let ynew = this.y[i], e = 0; for (let k = 0; k < 7; k++) { if (k < 6) ynew += hh * A5[6][k] * K[k][i]; e += E5[k] * K[k][i]; }
          this.ynew[i] = ynew; const sc = this.atol + this.rtol * Math.max(Math.abs(this.y[i]), Math.abs(ynew)); err += (hh * e / sc) ** 2;
        }
        err = Math.sqrt(err / n);
        if (!Number.isFinite(err)) { this.error = 'The numbers blew up. Try a smaller drive or fewer levels.'; return true; }
        if (err <= 1) { this.y.set(this.ynew); this.time += hh; this.steps++; const fac = err === 0 ? 5 : Math.min(5, 0.9 * Math.pow(err, -0.2)); this.h = trunc ? Math.max(this.h, hh * fac) : hh * Math.max(0.2, fac); }
        else { this.rejected++; this.h = hh * Math.max(0.2, 0.9 * Math.pow(err, -0.2)); }
        if (this.h < 1e-12 * this.tEnd) { this.error = 'The step size collapsed: the problem is too stiff for this solver.'; return true; }
      }
      this.time = target; this.t.push(target); this.rho.push(this.snap()); this.next++;
    }
    return true;
  }
}

// ---------- quantities from a density matrix ----------
export function expect(r: Rho, o: Op): number { // Re Tr(rho O) = sum_ij rho_ij O_ji
  const d = o.n; let s = 0;
  for (let k = 0; k < o.re.length; k++) { const q = o.j[k] * d + o.i[k]; s += r.re[q] * o.re[k] - r.im[q] * o.im[k]; } // entry (row i, col j) of O pairs with rho_(j,i)
  return s;
}
export const trace = (r: Rho, d: number) => { let s = 0; for (let i = 0; i < d; i++) s += r.re[i * d + i]; return s; };
export function purity(r: Rho, d: number): number { let s = 0; for (let i = 0; i < d * d; i++) s += r.re[i] * r.re[i] + r.im[i] * r.im[i]; return s; } // Tr(rho^2) = sum |rho_ij|^2 for Hermitian rho
export function diag(r: Rho, d: number): number[] { return Array.from({ length: d }, (_, i) => r.re[i * d + i]); }
export function fidelityPure(r: Rho, psi: { re: Float64Array; im: Float64Array }): number { // <psi| rho |psi>
  const d = psi.re.length; let s = 0;
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const pr = psi.re[i], pi = -psi.im[i], qr = psi.re[j], qi = psi.im[j]; const ar = pr * qr - pi * qi, ai = pr * qi + pi * qr; s += ar * r.re[i * d + j] - ai * r.im[i * d + j]; }
  return s;
}
/** Reduced density matrix of the factor `keep` of a two-part system (dA x dB). */
export function partialTrace(r: Rho, dA: number, dB: number, keep: 0 | 1): Rho {
  const dk = keep === 0 ? dA : dB, d = dA * dB, out = { re: new Float64Array(dk * dk), im: new Float64Array(dk * dk) };
  for (let a = 0; a < dA; a++) for (let b = 0; b < dB; b++) for (let a2 = 0; a2 < dA; a2++) for (let b2 = 0; b2 < dB; b2++) {
    if (keep === 0 ? b !== b2 : a !== a2) continue;
    const i = keep === 0 ? a : b, j = keep === 0 ? a2 : b2;
    out.re[i * dk + j] += r.re[(a * dB + b) * d + a2 * dB + b2]; out.im[i * dk + j] += r.im[(a * dB + b) * d + a2 * dB + b2];
  }
  return out;
}

/** Symmetric real eigen-decomposition by cyclic Jacobi rotations. Returns eigenvalues and the eigenvector matrix (columns). */
function jacobi(a: Float64Array, n: number): { w: Float64Array; v: Float64Array } {
  const A = a.slice(), V = new Float64Array(n * n); for (let i = 0; i < n; i++) V[i * n + i] = 1;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i * n + j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const apq = A[p * n + q]; if (Math.abs(apq) < 1e-300) continue;
      const th = (A[q * n + q] - A[p * n + p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k * n + p], akq = A[k * n + q]; A[k * n + p] = c * akp - s * akq; A[k * n + q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p * n + k], aqk = A[q * n + k]; A[p * n + k] = c * apk - s * aqk; A[q * n + k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k * n + p], vkq = V[k * n + q]; V[k * n + p] = c * vkp - s * vkq; V[k * n + q] = s * vkp + c * vkq; }
    }
  }
  return { w: Float64Array.from({ length: n }, (_, i) => A[i * n + i]), v: V };
}
function embed(r: Rho, d: number): Float64Array { const n = 2 * d, M = new Float64Array(n * n); for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const a = r.re[i * d + j], b = r.im[i * d + j]; M[i * n + j] = a; M[(i + d) * n + j + d] = a; M[(i + d) * n + j] = b; M[i * n + j + d] = -b; } return M; }
/** Eigenvalues of a Hermitian matrix, ascending. */
export function hermEig(r: Rho, d: number): number[] { const { w } = jacobi(embed(r, d), 2 * d); return Array.from(w).sort((x, y) => x - y).filter((_, i) => i % 2 === 0); }
/** f(rho) for a Hermitian matrix. */
export function hermFunc(r: Rho, d: number, f: (x: number) => number): Rho {
  const n = 2 * d, { w, v } = jacobi(embed(r, d), n), out = { re: new Float64Array(d * d), im: new Float64Array(d * d) };
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { let a = 0, b = 0; for (let k = 0; k < n; k++) { const fk = f(w[k]); a += v[i * n + k] * fk * v[j * n + k]; b += v[(i + d) * n + k] * fk * v[j * n + k]; } out.re[i * d + j] = a; out.im[i * d + j] = b; }
  return out;
}
/** Von Neumann entropy in bits. */
export function entropy(r: Rho, d: number): number { let s = 0; for (const l of hermEig(r, d)) if (l > 1e-12) s -= l * Math.log2(l); return Math.max(0, s); }
/** Wootters' concurrence of a two-qubit state (basis order ee, eg, ge, gg). */
export function concurrence(r: Rho): number {
  const sg = [-1, 1, 1, -1], t = { re: new Float64Array(16), im: new Float64Array(16) };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { t.re[i * 4 + j] = sg[i] * sg[j] * r.re[(3 - i) * 4 + 3 - j]; t.im[i * 4 + j] = -sg[i] * sg[j] * r.im[(3 - i) * 4 + 3 - j]; }
  const sq = hermFunc(r, 4, (x) => Math.sqrt(Math.max(x, 0)));
  const M = cm(4), S = { n: 4, re: sq.re, im: sq.im } as CM, T = { n: 4, re: t.re, im: t.im } as CM;
  const R = mmul(mmul(S, T), S); void M;
  const ev = hermEig({ re: R.re, im: R.im }, 4).map((x) => Math.sqrt(Math.max(x, 0))).sort((a, b) => b - a);
  return Math.max(0, ev[0] - ev[1] - ev[2] - ev[3]);
}
/** Negativity N = sum of |negative eigenvalues| of the partial transpose over the second part (dA x dB), and the logarithmic negativity log2 ||rho^T||_1 = log2(1 + 2N). */
export function negativity(r: Rho, dA: number, dB: number): { N: number; logN: number } {
  const d = dA * dB, t = { re: new Float64Array(d * d), im: new Float64Array(d * d) };
  for (let a = 0; a < dA; a++) for (let b = 0; b < dB; b++) for (let a2 = 0; a2 < dA; a2++) for (let b2 = 0; b2 < dB; b2++) { const src = (a * dB + b2) * d + a2 * dB + b, dst = (a * dB + b) * d + a2 * dB + b2; t.re[dst] = r.re[src]; t.im[dst] = r.im[src]; }
  let N = 0; for (const l of hermEig(t, d)) if (l < 0) N -= l;
  return { N, logN: Math.log2(1 + 2 * N) };
}
const spinCache = new Map<number, { jx: Op; jy: Op; jz: Op; q: Op[] }>();
/** Spin squeezing of a spin-j state (N = 2j spin-1/2 particles): the mean spin <J>, the smallest variance of the spin component perpendicular to it, the Kitagawa-Ueda parameter xiS2 = 2 Var/j (= 1 for a coherent state) and the Wineland parameter xiR2 = 2j Var/|<J>|^2 (= 1 for a coherent state; below 1 means useful for metrology). */
export function spinSqueezing(r: Rho, j: number) {
  let c = spinCache.get(j);
  if (!c) { const { jx, jy, jz } = spinOps(j), sp = (a: CM) => sparse(a), sym = (a: CM, b: CM) => mscale(madd(mmul(a, b), mmul(b, a)), 0.5);
    c = { jx: sp(jx), jy: sp(jy), jz: sp(jz), q: [sp(mmul(jx, jx)), sp(mmul(jy, jy)), sp(mmul(jz, jz)), sp(sym(jx, jy)), sp(sym(jx, jz)), sp(sym(jy, jz))] }; spinCache.set(j, c); }
  const m = [expect(r, c.jx), expect(r, c.jy), expect(r, c.jz)], q = c.q.map((o) => expect(r, o));
  const cov = [[q[0] - m[0] * m[0], q[3] - m[0] * m[1], q[4] - m[0] * m[2]], [q[3] - m[0] * m[1], q[1] - m[1] * m[1], q[5] - m[1] * m[2]], [q[4] - m[0] * m[2], q[5] - m[1] * m[2], q[2] - m[2] * m[2]]];
  const mod = Math.hypot(m[0], m[1], m[2]);
  if (!(mod > 1e-9)) return { mean: mod, varMin: NaN, xiS2: NaN, xiR2: NaN };
  const n = m.map((v) => v / mod), a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let e1 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; const l1 = Math.hypot(...e1); e1 = e1.map((v) => v / l1);
  const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const V = (u: number[], v: number[]) => { let s = 0; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) s += u[i] * cov[i][k] * v[k]; return s; };
  const A = V(e1, e1), B = V(e2, e2), C = V(e1, e2), varMin = (A + B) / 2 - Math.sqrt(((A - B) / 2) ** 2 + C * C);
  return { mean: mod, varMin, xiS2: (2 * varMin) / j, xiR2: (2 * j * varMin) / (mod * mod) };
}
/** Entropy of qubit/atom A's reduced state: equals the entanglement entropy when the whole state is pure. */
export function reducedEntropy(r: Rho, dA: number, dB: number): number { return entropy(partialTrace(r, dA, dB, 0), dA); }

// ---------- steady state ----------
/** The state with L rho = 0 and trace 1, by solving the linear system (Gaussian elimination with pivoting). Practical up to about 30 levels. */
export function steadyState(model: Model): Rho {
  const d = model.d, n = d * d;
  if (n > 900) throw new Error('The steady state is solved for up to 30 levels (900 unknowns). Use a smaller space, or run the evolution to a long time.');
  const f = makeRhs(model.H, model.collapse);
  const Mr = new Float64Array(n * n), Mi = new Float64Array(n * n), y = new Float64Array(2 * n), out = new Float64Array(2 * n);
  for (let col = 0; col < n; col++) { y.fill(0); y[col] = 1; f(y, out); for (let row = 0; row < n; row++) { Mr[row * n + col] = out[row]; Mi[row * n + col] = out[n + row]; } }
  const br = new Float64Array(n), bi = new Float64Array(n);
  for (let j = 0; j < n; j++) { Mr[j] = 0; Mi[j] = 0; } // row 0 becomes the trace condition
  for (let i = 0; i < d; i++) Mr[i * d + i] = 1; br[0] = 1;
  for (let k = 0; k < n; k++) { // elimination
    let piv = k, best = Math.hypot(Mr[k * n + k], Mi[k * n + k]);
    for (let r = k + 1; r < n; r++) { const v = Math.hypot(Mr[r * n + k], Mi[r * n + k]); if (v > best) { best = v; piv = r; } }
    if (best < 1e-13) throw new Error('The steady state is not unique (some part of the system never feels the damping). Add damping, or run the evolution to a long time.');
    if (piv !== k) { for (let c = 0; c < n; c++) { let t = Mr[k * n + c]; Mr[k * n + c] = Mr[piv * n + c]; Mr[piv * n + c] = t; t = Mi[k * n + c]; Mi[k * n + c] = Mi[piv * n + c]; Mi[piv * n + c] = t; } let t = br[k]; br[k] = br[piv]; br[piv] = t; t = bi[k]; bi[k] = bi[piv]; bi[piv] = t; }
    const pr = Mr[k * n + k], pi = Mi[k * n + k], den = pr * pr + pi * pi;
    for (let r = k + 1; r < n; r++) {
      const ar = Mr[r * n + k], ai = Mi[r * n + k]; if (ar === 0 && ai === 0) continue;
      const fr = (ar * pr + ai * pi) / den, fi = (ai * pr - ar * pi) / den;
      for (let c = k; c < n; c++) { const xr = Mr[k * n + c], xi = Mi[k * n + c]; Mr[r * n + c] -= fr * xr - fi * xi; Mi[r * n + c] -= fr * xi + fi * xr; }
      br[r] -= fr * br[k] - fi * bi[k]; bi[r] -= fr * bi[k] + fi * br[k];
    }
  }
  const xr = new Float64Array(n), xi = new Float64Array(n);
  for (let k = n - 1; k >= 0; k--) {
    let sr = br[k], si = bi[k];
    for (let c = k + 1; c < n; c++) { sr -= Mr[k * n + c] * xr[c] - Mi[k * n + c] * xi[c]; si -= Mr[k * n + c] * xi[c] + Mi[k * n + c] * xr[c]; }
    const pr = Mr[k * n + k], pi = Mi[k * n + k], den = pr * pr + pi * pi;
    xr[k] = (sr * pr + si * pi) / den; xi[k] = (si * pr - sr * pi) / den;
  }
  return { re: xr, im: xi };
}

// ---------- Wigner function of a cavity ----------
/** Wigner function W(x, p) of the cavity state (x = (a + a†)/√2, p = (a − a†)/(i√2)), normalised so that the integral of W over the plane is 1. */
export function wigner(r: Rho, N: number, xs: number[], ps: number[]): number[][] {
  const out: number[][] = [];
  for (const p of ps) {
    const row: number[] = [];
    for (const x of xs) {
      const ar = x / Math.SQRT2, ai = p / Math.SQRT2, r2 = ar * ar + ai * ai, z = 4 * r2, ph = Math.atan2(ai, ar), env = Math.exp(-2 * r2), pw0 = 2 * Math.sqrt(r2);
      let sum = 0;
      for (let k = 0; k < N; k++) { // k = m - n
        const pw = Math.pow(pw0, k);
        let fac = 1; for (let i = 1; i <= k; i++) fac /= Math.sqrt(i); // sqrt(n!/m!) at n = 0
        let prev = 0, cur = 1;
        for (let n = 0; n + k < N; n++) {
          const m = n + k, mag = (n % 2 ? -1 : 1) * fac * pw * env * cur;
          if (k === 0) sum += r.re[m * N + m] * mag;
          else sum += 2 * mag * (r.re[m * N + n] * Math.cos(k * ph) + r.im[m * N + n] * Math.sin(k * ph));
          const next = ((2 * n + 1 + k - z) * cur - (n + k) * prev) / (n + 1); prev = cur; cur = next;
          fac *= Math.sqrt((n + 1) / (m + 1));
        }
      }
      row.push(sum / Math.PI);
    }
    out.push(row);
  }
  return out;
}
