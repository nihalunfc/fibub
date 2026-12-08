// Rydberg atoms: the everyday jobs people open ARC (the Alkali Rydberg Calculator, Sibalic et al. 2017) for. Pure TypeScript, no DOM.
// Energies from the modified Rydberg-Ritz formula with published quantum defects (measured NIST levels below the formula's range), radial wavefunctions
// by Numerov in x = sqrt(r) from the outside in with the Marinescu model potential, radial and angular dipole matrix elements, radiative lifetimes
// (spontaneous and blackbody), static polarisability, and second-order van der Waals C6 and resonant C3 coefficients. Atomic units unless a name says otherwise.
import { ATOM_DATA, type AtomData } from './rydberg-atoms-data.ts';

export { ATOM_DATA };
export type { AtomData };

// CODATA 2022 values (SI)
export const K = {
  e: 1.602176634e-19, h: 6.62607015e-34, hbar: 1.054571817646156e-34, c: 299792458, kB: 1.380649e-23, eps0: 8.8541878188e-12, a0: 5.29177210544e-11,
  alpha: 7.2973525643e-3, hartreeEV: 27.211386245988, me_u: 5.485799090441e-4, mu0: 1.25663706127e-6,
};
export const L_LETTERS = 'spdfghik';
export type State = { n: number; l: number; j2: number }; // j2 = 2j

export const stateLabel = (s: State) => `${s.n}${L_LETTERS[s.l] ?? '?'}${s.j2}/2`;
export const stateKey = (s: State) => `${s.n},${s.l},${s.j2}`;

/** Parse "50S1/2", "5p 3/2", "70d5/2". For s-states the j may be left out. */
export function parseState(text: string): State | string {
  const m = text.trim().toLowerCase().replace(/\s+/g, '').match(/^(\d{1,3})([spdfghik])(\d{1,2}\/2)?$/);
  if (!m) return 'Write a state like 50S1/2, 5P3/2 or 70D5/2.';
  const n = parseInt(m[1]), l = L_LETTERS.indexOf(m[2]);
  let j2: number;
  if (m[3]) j2 = parseInt(m[3]); else if (l === 0) j2 = 1; else return 'Give j too, for example 5P3/2.';
  if (l >= n) return `A ${m[2].toUpperCase()} state needs n above ${l}.`;
  if (j2 !== 2 * l + 1 && j2 !== 2 * l - 1) return `j must be ${l === 0 ? '1/2' : `${2 * l - 1}/2 or ${2 * l + 1}/2`} for l = ${l}.`;
  return { n, l, j2 };
}

// ---------- Wigner symbols (arguments are twice the quantum numbers) ----------
const LF: number[] = [0];
for (let i = 1; i < 400; i++) LF[i] = LF[i - 1] + Math.log(i);
const fa = (t: number) => LF[t / 2]; // log of (t/2)!
const tri = (a: number, b: number, c: number) => 0.5 * (fa(a + b - c) + fa(a - b + c) + fa(-a + b + c) - fa(a + b + c + 2));
const isInt2 = (t: number) => t % 2 === 0;
export function threeJ(a: number, b: number, c: number, ma: number, mb: number, mc: number): number {
  if (ma + mb + mc !== 0 || a + b < c || Math.abs(a - b) > c || Math.abs(ma) > a || Math.abs(mb) > b || Math.abs(mc) > c) return 0;
  if (!isInt2(a + b + c) || !isInt2(a - ma) || !isInt2(b - mb) || !isInt2(c - mc)) return 0;
  const pre = tri(a, b, c) + 0.5 * (fa(a + ma) + fa(a - ma) + fa(b + mb) + fa(b - mb) + fa(c + mc) + fa(c - mc));
  const kmin = Math.max(0, (b - c - ma) / 2, (a - c + mb) / 2) , kmax = Math.min((a + b - c) / 2, (a - ma) / 2, (b + mb) / 2);
  let s = 0;
  for (let k = Math.ceil(kmin); k <= kmax; k++) {
    const den = LF[k] + LF[(a + b - c) / 2 - k] + LF[(a - ma) / 2 - k] + LF[(b + mb) / 2 - k] + LF[(c - b + ma) / 2 + k] + LF[(c - a - mb) / 2 + k];
    s += (k % 2 ? -1 : 1) * Math.exp(pre - den);
  }
  const ph = ((a - b - mc) / 2) % 2 ? -1 : 1;
  return ph * s;
}
export function sixJ(j1: number, j2: number, j3: number, j4: number, j5: number, j6: number): number {
  const ok = (a: number, b: number, c: number) => a + b >= c && Math.abs(a - b) <= c && isInt2(a + b + c);
  if (!ok(j1, j2, j3) || !ok(j1, j5, j6) || !ok(j4, j2, j6) || !ok(j4, j5, j3)) return 0;
  const pre = tri(j1, j2, j3) + tri(j1, j5, j6) + tri(j4, j2, j6) + tri(j4, j5, j3);
  const tmin = Math.max(j1 + j2 + j3, j1 + j5 + j6, j4 + j2 + j6, j4 + j5 + j3) / 2, tmax = Math.min(j1 + j2 + j4 + j5, j2 + j3 + j5 + j6, j3 + j1 + j6 + j4) / 2;
  let s = 0;
  for (let t = tmin; t <= tmax; t++) {
    const den = LF[t - (j1 + j2 + j3) / 2] + LF[t - (j1 + j5 + j6) / 2] + LF[t - (j4 + j2 + j6) / 2] + LF[t - (j4 + j5 + j3) / 2] + LF[(j1 + j2 + j4 + j5) / 2 - t] + LF[(j2 + j3 + j5 + j6) / 2 - t] + LF[(j3 + j1 + j6 + j4) / 2 - t];
    s += (t % 2 ? -1 : 1) * Math.exp(pre + LF[t + 1] - den);
  }
  return s;
}

// ---------- the atom ----------
export type Wave = { x0: number; h: number; u: Float64Array; start: number; n: number };
const trapz = (f: (i: number) => number, x0: number, h: number, from: number, to: number) => {
  let s = 0;
  for (let i = from; i < to - 1; i++) { const xi = x0 + h * i; s += 0.5 * (f(i) + f(i + 1)) * h * (2 * xi + h); }
  return s;
};

export class Atom {
  d: AtomData;
  private lv = new Map<string, number>();
  private cache: { key: string; w: Wave }[] = [];
  step = 0.001;
  id: string;
  constructor(id: string) {
    this.id = id;
    const d = ATOM_DATA.find((a) => a.id === id);
    if (!d) throw new Error('Unknown atom ' + id);
    this.d = d;
    for (const [n, l, j2, e] of d.lv) this.lv.set(`${n},${l},${j2}`, e);
  }
  get mu() { return 1 - K.me_u / this.d.mass; }
  /** Quantum defect delta(n, l, j) from the modified Rydberg-Ritz expansion (l up to 4) or the polarisation model (l above 4). */
  defect(n: number, l: number, j2: number): number {
    const d = this.d;
    if (l < 5) {
      const c = d.qd[j2 > 2 * l ? 1 : 0][l];
      if (l < 3 && Math.abs(c[0]) < 1e-9) throw new Error('No quantum defect is known for this state.');
      const x = n - c[0];
      return c[0] + c[1] / x ** 2 + c[2] / x ** 4 + c[3] / x ** 6 + c[4] / x ** 8 + c[5] / x ** 10;
    }
    const r4 = (3 * n * n - l * (l + 1)) / (2 * n ** 5 * (l + 1.5) * (l + 1) * (l + 0.5) * l * (l - 0.5));
    const r6 = (35 * n ** 4 - 5 * n * n * (6 * l * (l + 1) - 5) + 3 * (l + 2) * (l + 1) * l * (l - 1)) / (8 * n ** 7 * (l + 2.5) * (l + 2) * (l + 1.5) * (l + 1) * (l + 0.5) * l * (l - 0.5) * (l - 1) * (l - 1.5));
    return 0.5 * (d.alphaD * r4 + d.alphaQ * r6) * n ** 3;
  }
  /** Energy in eV relative to the ionisation limit (negative). Measured NIST levels are used below the formula's range. */
  energy(n: number, l: number, j2: number): number {
    if (n < this.d.lowN) { const e = this.lv.get(`${n},${l},${j2}`); if (e !== undefined && Math.abs(e) > 1e-8) return e; }
    const delta = this.defect(n, l, j2), ry = this.d.ry;
    let e = -ry / (n - delta) ** 2;
    if (l > 4) {
      const j = j2 / 2, so = -ry * K.alpha ** 2 * (j * (j + 1) - l * (l + 1) - 0.75) / (2 * l * (l + 0.5) * (l + 1) * n ** 3);
      const rel = (ry / n ** 2) * ((K.alpha / n) ** 2 * (n / (l + 0.5) - 0.75));
      e -= so + rel;
    }
    return e;
  }
  isMeasured(n: number, l: number, j2: number) { return n < this.d.lowN && this.lv.has(`${n},${l},${j2}`); }
  /** Is this state in the table of known levels or inside the Rydberg-Ritz range? */
  valid(s: State): string {
    const d = this.d;
    if (s.l >= s.n) return 'l must be below n.';
    if (s.n < d.gs && !d.extra.some((x) => x[0] === s.n && x[1] === s.l && x[2] === s.j2)) return `${stateLabel(s)} is below the ground state of ${d.name}.`;
    if (s.l < 3 && Math.abs(d.qd[s.j2 > 2 * s.l ? 1 : 0][s.l][0]) < 1e-9) return 'No quantum defect is known for this state.';
    return '';
  }
  energyOf = (s: State) => this.energy(s.n, s.l, s.j2);
  /** Frequency in Hz of the transition a -> b (positive when b lies above a). */
  frequency(a: State, b: State) { return ((this.energyOf(b) - this.energyOf(a)) * K.e) / K.h; }

  // model potential pieces (Hartree atomic units)
  private kfun(l: number, j2: number, E: number, x: number): number {
    const d = this.d, r = x * x, j = j2 / 2, c1 = (j * (j + 1) - l * (l + 1) - 0.75) / 2;
    let V: number;
    if (l < 4) {
      const a1 = d.a1[l], a2 = d.a2[l], a3 = d.a3[l], a4 = d.a4[l], rc = d.rc[l];
      const z = r < 60 ? 1 + (d.Z - 1) * Math.exp(-a1 * r) - r * (a3 + a4 * r) * Math.exp(-a2 * r) : 1;
      const rr = r / rc, damp = rr < 3.4 ? 1 - Math.exp(-(rr ** 6)) : 1;
      V = -z / r - (d.alphaC / (2 * r ** 4)) * damp + (K.alpha ** 2 / (2 * r ** 3)) * c1;
    } else V = -1 / r + (K.alpha ** 2 / (2 * r ** 3)) * c1;
    return -3 / (4 * r) + 4 * r * (2 * this.mu * (E - V) - (l * (l + 1)) / (r * r));
  }
  /** Radial wavefunction u(r) = r R(r), normalised so that the integral of u^2 dr is 1, by Numerov from the outside inwards (as ARC does). */
  wave(s: State, step = this.step): Wave {
    const key = stateKey(s) + '|' + step, hit = this.cache.find((c) => c.key === key);
    if (hit) return hit.w;
    const { n, l, j2 } = s, d = this.d, h = step;
    const E = this.energyOf(s) / K.hartreeEV;
    const inner = Math.max(4 * h, d.alphaC ** (1 / 3)), outer = 2 * n * (n + 15);
    const x0 = Math.sqrt(inner), L = Math.floor((Math.sqrt(outer) - x0) / h);
    const k = new Float64Array(L + 2); // k[i + 1] = kfun at x0 + h i
    for (let i = -1; i <= L; i++) k[i + 1] = this.kfun(l, j2, E, x0 + h * i);
    const h2 = h * h, sol = new Float64Array(L);
    const rec = (i: number, a: number, b: number) => (2 * (1 - (5 / 12) * h2 * k[i + 1]) * a - (1 + (1 / 12) * h2 * k[i + 2]) * b) / (1 + (1 / 12) * h2 * k[i]);
    let br = L - 1;
    sol[br] = rec(br, 0.01, 0.01); br--;
    sol[br] = rec(br, sol[br + 1], 0.01);
    let maxV = 0, check = 0, fromLast = 0;
    while (br > check) {
      br--; sol[br] = rec(br, sol[br + 1], sol[br + 2]);
      const v = Math.abs(sol[br]) * Math.sqrt(x0 + h * br);
      if (v > maxV) maxV = v; else if (++fromLast > 50) check = br;
    }
    let dp = 0;
    while (br > 0 && dp === 0) {
      br--; sol[br] = rec(br, sol[br + 1], sol[br + 2]);
      if (Math.abs(sol[br]) * Math.sqrt(x0 + h * br) > maxV) {
        dp = br;
        while (Math.abs(sol[dp]) > Math.abs(sol[dp + 1]) && dp < check) dp++;
        if (dp > check) throw new Error('The Numerov integration did not settle for ' + stateLabel(s) + '.');
      }
    }
    const u = new Float64Array(L);
    // sol holds R r^(3/4); u = R r = sol * r^(1/4) = sol * sqrt(x)
    for (let i = dp; i < L; i++) u[i] = sol[i] * Math.sqrt(x0 + h * i);
    const nrm = Math.sqrt(trapz((i) => u[i] * u[i], x0, h, 0, L));
    for (let i = dp; i < L; i++) u[i] /= nrm;
    const w: Wave = { x0, h, u, start: dp, n };
    this.cache.push({ key, w }); if (this.cache.length > 3) this.cache.shift();
    return w;
  }
  /** Radial dipole integral <a| r |b> in units of a0. */
  radial(a: State, b: State, step = this.step): number {
    const ea = this.energyOf(a), eb = this.energyOf(b);
    if (ea > eb) [a, b] = [b, a];
    const wa = this.wave(a, step), wb = this.wave(b, step), up = Math.min(wa.u.length, wb.u.length);
    return trapz((i) => wa.u[i] * wb.u[i] * (wa.x0 + wa.h * i) ** 2, wa.x0, wa.h, 0, up);
  }
  /** Expectation values <r> and <r^2> in a0. */
  expect(s: State) {
    const w = this.wave(s), L = w.u.length;
    return { r: trapz((i) => w.u[i] ** 2 * (w.x0 + w.h * i) ** 2, w.x0, w.h, 0, L), r2: trapz((i) => w.u[i] ** 2 * (w.x0 + w.h * i) ** 4, w.x0, w.h, 0, L) };
  }
  /** The wavefunction u(r) on a uniform r grid for plotting. */
  profile(s: State, points = 1600) {
    const w = this.wave(s), L = w.u.length, rmax = (w.x0 + w.h * (L - 1)) ** 2, rs: number[] = [], us: number[] = [];
    for (let p = 0; p < points; p++) {
      const r = 0.2 + (rmax * 0.995 - 0.2) * (p / (points - 1)), x = Math.sqrt(r), f = (x - w.x0) / w.h, i = Math.floor(f);
      if (i < 0 || i >= L - 1) continue;
      const t = f - i; rs.push(r); us.push(w.u[i] * (1 - t) + w.u[i + 1] * t);
    }
    return { r: rs, u: us, rmax };
  }

  // ---------- angular parts (s = 1/2) ----------
  /** Reduced matrix element <l j || r || l' j'> times radial, ARC's asymmetric notation (a0): lower state first. */
  reducedAsym(a: State, b: State, step = this.step): number {
    if (this.energyOf(a) > this.energyOf(b)) [a, b] = [b, a];
    const sign = Math.round((b.l + a.l + 3) / 2 + 0.5 + b.j2 / 2) % 2 ? -1 : 1;
    return sign * Math.sqrt((b.j2 + 1) * (2 * a.l + 1)) * sixJ(2 * a.l, 2 * b.l, 2, b.j2, a.j2, 1) * Math.sqrt(Math.max(a.l, b.l) / (2 * a.l + 1)) * this.radial(a, b, step);
  }
  /** Symmetric reduced element <j || r || j'> in a0. */
  reducedJ(a: State, b: State, step = this.step): number {
    const rl = (a.l % 2 ? -1 : 1) * Math.sqrt((2 * a.l + 1) * (2 * b.l + 1)) * threeJ(2 * a.l, 2, 2 * b.l, 0, 0, 0);
    const sign = Math.round(a.l + 0.5 + b.j2 / 2 + 1) % 2 ? -1 : 1;
    return sign * Math.sqrt((a.j2 + 1) * (b.j2 + 1)) * sixJ(a.j2, 2, b.j2, 2 * b.l, 1, 2 * a.l) * rl * this.radial(a, b, step);
  }
  /** <a, ma| r_q |b, mb> in a0 (q = ma - mb in -1, 0, 1; masses are twice the m values). */
  dipole(a: State, ma: number, b: State, mb: number, q: number, step = this.step): number {
    if (ma - mb !== 2 * q || Math.abs(q) > 1) return 0;
    const ang = threeJ(a.j2, 2, b.j2, -ma, 2 * q, mb);
    if (ang === 0) return 0;
    return ((a.j2 - ma) / 2 % 2 ? -1 : 1) * ang * this.reducedJ(a, b, step);
  }
}

// ---------- lifetimes ----------
export type Lifetime = { tau: number; rate: number; parts: { label: string; rate: number }[] };
/** Einstein A (T = 0) or the thermally driven rate to b from a (ARC's getTransitionRate). Rates in 1/s. */
export function transitionRate(at: Atom, a: State, b: State, T: number, step = at.step): number {
  const f = at.frequency(a, b);
  let deg = 1, d: number;
  if (f > 0) d = at.reducedAsym(a, b, step) * K.e * K.a0;
  else { d = at.reducedAsym(b, a, step) * K.e * K.a0; deg = (b.j2 + 1) / (a.j2 + 1); }
  const omega = Math.abs(2 * Math.PI * f);
  let occ = f < 0 ? 1 : 0;
  if (T > 0 && K.hbar * omega < 100 * K.kB * T && omega > 1e2) occ += 1 / Math.expm1((K.hbar * omega) / (K.kB * T));
  return (omega ** 3 * d * d * deg * occ) / (3 * Math.PI * K.eps0 * K.hbar * K.c ** 3);
}
/** Radiative lifetime by summing every dipole-allowed transition (ARC's getStateLifetime). upTo is the highest n to include for blackbody-driven transitions. */
export function lifetime(at: Atom, s: State, T = 0, upTo = 0, onProgress?: (done: number, total: number) => void, step = at.step): Lifetime {
  const { n, l, j2 } = s, d = at.d;
  let corr = 0;
  if (l > 0) { try { corr = Math.trunc(at.defect(n, Math.max(0, l - 1), Math.min(2 * (l - 1) + 1, j2)) - at.defect(n, l, j2)); } catch { corr = 0; } }
  const top = T > 0.1 ? Math.max(n + corr, upTo) : Math.max(n + corr, d.gs);
  const targets: State[] = [];
  const j2s = j2;
  for (let nto = Math.max(d.gs, l); nto <= top; nto++) {
    if (l > 0) {
      const lto = l - 1;
      if (2 * lto > j2s - 1 - 0.2) targets.push({ n: nto, l: lto, j2: j2s });
      if (j2s - 2 > 0) targets.push({ n: nto, l: lto, j2: j2s - 2 });
    }
  }
  for (let nto = Math.max(d.gs, l + 2); nto <= top; nto++) {
    const lto = l + 1;
    if (2 * lto - 1 - 0.2 < j2s) targets.push({ n: nto, l: lto, j2: j2s });
    targets.push({ n: nto, l: lto, j2: j2s + 2 });
  }
  for (const x of d.extra) { const t = { n: x[0], l: x[1], j2: x[2] }; if (Math.abs(t.j2 - j2s) < 2.2 && Math.abs(t.l - l) === 1) targets.push(t); }
  const valid = targets.filter((t) => t.n > t.l && !at.valid(t) && !(t.n === n && t.l === l && t.j2 === j2) && (t.j2 === 2 * t.l + 1 || t.j2 === 2 * t.l - 1));
  let rate = 0; const byLabel = new Map<string, number>();
  valid.forEach((t, i) => {
    let r = 0;
    try { r = transitionRate(at, s, t, T, step); } catch { r = 0; }
    if (Number.isFinite(r)) { rate += r; const lab = L_LETTERS[t.l].toUpperCase() + t.j2 + '/2'; byLabel.set(lab, (byLabel.get(lab) ?? 0) + r); }
    if (onProgress && i % 8 === 0) onProgress(i, valid.length);
  });
  return { tau: 1 / (rate + 1e-50), rate, parts: [...byLabel].map(([label, r]) => ({ label, rate: r })).sort((a, b) => b.rate - a.rate) };
}

// ---------- polarisability ----------
/** Static polarisability of |s, mj> in atomic units from the sum over states, alpha = 2 sum |<k|r_z|s>|^2 / (E_k - E_s), states up to n + nRange (the ionic core adds a small constant). */
export function polarisability(at: Atom, s: State, m2: number, nRange = 8, step = at.step) {
  const d = at.d, E0 = at.energyOf(s) / K.hartreeEV; let alpha = 0;
  const top = s.n + nRange;
  for (const l of [s.l - 1, s.l + 1]) {
    if (l < 0) continue;
    for (const j2 of [2 * l - 1, 2 * l + 1]) {
      if (j2 < 1 || Math.abs(j2 - s.j2) > 2) continue;
      for (let n = Math.max(d.gs, l + 1); n <= top; n++) {
        const t: State = { n, l, j2 };
        if (at.valid(t) || (n === s.n && l === s.l && j2 === s.j2)) continue;
        const dz = at.dipole(t, m2, s, m2, 0, step);
        if (dz === 0) continue;
        alpha += (2 * dz * dz) / (at.energyOf(t) / K.hartreeEV - E0);
      }
    }
  }
  return alpha;
}
/** a.u. polarisability -> MHz per (V/cm)^2 (the level shifts by -alpha F^2 / 2). */
export const alphaToMHz = (a: number) => (0.5 * a * 1.64877727212e-41 * 1e4 / K.h) / 1e6;

// ---------- pair interactions ----------
export type PairChannel = { a: State; b: State; defectGHz: number; coupling: number; contribution: number };
const GHz_um3 = (K.e * K.a0) ** 2 / (4 * Math.PI * K.eps0) / K.h * 1e-9 * 1e18; // radial product (a0^2) -> GHz um^3
/** Amplitude <a ma, b mb| V R^3 |i mi, j mj> in units of e^2 a0^2 / 4 pi eps0 (axis along the internuclear line), without the radial parts. Angular parts only. */
function ddAngular(at: Atom, i: State, mi: number, j: State, mj: number, a: State, ma: number, b: State, mb: number): number {
  const q = (ma - mi) / 2, q2 = (mb - mj) / 2;
  if (q + q2 !== 0 || Math.abs(q) > 1) return 0;
  const ang = (state1: State, m1: number, state2: State, m2: number, qq: number) => {
    const t = threeJ(state1.j2, 2, state2.j2, -m1, 2 * qq, m2);
    if (t === 0) return 0;
    const rl = (state1.l % 2 ? -1 : 1) * Math.sqrt((2 * state1.l + 1) * (2 * state2.l + 1)) * threeJ(2 * state1.l, 2, 2 * state2.l, 0, 0, 0);
    const sign = Math.round(state1.l + 0.5 + state2.j2 / 2 + 1) % 2 ? -1 : 1;
    return ((state1.j2 - m1) / 2 % 2 ? -1 : 1) * t * sign * Math.sqrt((state1.j2 + 1) * (state2.j2 + 1)) * sixJ(state1.j2, 2, state2.j2, 2 * state2.l, 1, 2 * state1.l) * rl;
  };
  const f = ang(a, ma, i, mi, q) * ang(b, mb, j, mj, q2);
  return -(q === 0 ? 2 : 1) * f;
}
const jOK = (l: number, j2: number) => j2 >= 1 && (j2 === 2 * l + 1 || j2 === 2 * l - 1);
export type C6Result = { c6: number; channels: PairChannel[]; used: number; skipped: number; resonant: boolean; nearest: number };
/** Second-order van der Waals coefficient for the pair |s mj, s mj> with the internuclear axis along z. C6 in GHz um^6 with V(R) = -C6 / R^6 (positive = attractive).
 *  Only pair states within nRange of n and within maxGapGHz of the pair energy are used. */
export function c6(at: Atom, s: State, m2: number, nRange = 5, maxGapGHz = 25, step = at.step, onProgress?: (done: number, total: number) => void): C6Result {
  const d = at.d, Ei = at.energyOf(s), lst: State[] = [];
  for (let n = Math.max(d.gs, s.n - nRange); n <= s.n + nRange; n++) for (const l of [s.l - 1, s.l + 1]) {
    if (l < 0 || l >= n) continue;
    for (const j2 of [2 * l - 1, 2 * l + 1]) { if (!jOK(l, j2)) continue; const t = { n, l, j2 }; if (at.valid(t)) continue; lst.push(t); }
  }
  // radial elements to the initial state, once each
  const rad = new Map<string, number>(); lst.forEach((t, k) => { rad.set(stateKey(t), at.radial(s, t, step)); onProgress?.(k, lst.length); });
  const GHzOf = (e: number) => (e * K.e) / K.h * 1e-9;
  let sum = 0, used = 0, skipped = 0, nearest = Infinity; const ch: PairChannel[] = [];
  const dipoleOK = (t: State) => Math.abs(t.j2 - s.j2) <= 2 && !(t.j2 === 1 && s.j2 === 1 && Math.abs(t.l - s.l) !== 1);
  for (const a of lst) {
    if (!dipoleOK(a)) continue;
    for (const b of lst) {
      if (!dipoleOK(b)) continue;
      const gap = GHzOf(at.energyOf(a) + at.energyOf(b) - 2 * Ei);
      if (Math.abs(gap) > maxGapGHz) { skipped++; continue; }
      let sq = 0;
      for (const ma of [m2 - 2, m2, m2 + 2]) for (const mb of [m2 - 2, m2, m2 + 2]) {
        if (Math.abs(ma) > a.j2 || Math.abs(mb) > b.j2) continue;
        const v = ddAngular(at, s, m2, s, m2, a, ma, b, mb);
        sq += v * v;
      }
      if (sq === 0) continue;
      nearest = Math.min(nearest, Math.abs(gap));
      if (Math.abs(gap) < 1e-9) return { c6: NaN, channels: ch, used, skipped, resonant: true, nearest: 0 };
      const coupling = rad.get(stateKey(a))! * rad.get(stateKey(b))! * GHz_um3, contribution = (sq * coupling * coupling) / gap;
      sum += contribution; used++; ch.push({ a, b, defectGHz: gap, coupling: Math.sqrt(sq) * coupling, contribution });
    }
  }
  ch.sort((x, y) => Math.abs(y.contribution) - Math.abs(x.contribution));
  return { c6: sum, channels: ch, used, skipped, resonant: false, nearest };
}
/** Blockade radius in micrometres: R_b = (|C6| / (hbar Omega))^(1/6), with Omega/2pi in MHz and C6 in GHz um^6. */
export const blockadeC6 = (c6GHz: number, rabiMHz: number) => (Math.abs(c6GHz) * 1e3 / rabiMHz) ** (1 / 6);
/** Resonant dipole-dipole C3 for the exchange |a ma, b mb> -> |b mb', a ma'> with the axis along z, GHz um^3 (positive sign as the matrix element V R^3). Returns each final m pair. */
export function c3Exchange(at: Atom, a: State, ma2: number, b: State, mb2: number, step = at.step) {
  const rad = at.radial(a, b, step), out: { ma: number; mb: number; c3: number }[] = [];
  const sFin = (x: number) => x;
  for (const mbf of [mb2 - 2, mb2, mb2 + 2]) { const maf = ma2 + mb2 - mbf; if (Math.abs(mbf) > b.j2 || Math.abs(maf) > a.j2) continue; if (Math.abs(maf - ma2) > 2) continue;
    // atom 1: a ma -> b mbf ; atom 2: b mb -> a maf
    const v = ddAngular(at, a, ma2, b, mb2, b, mbf, a, maf);
    if (v !== 0) out.push({ ma: sFin(maf), mb: mbf, c3: v * rad * rad * GHz_um3 });
  }
  return out;
}
export const GHZ_UM3 = GHz_um3;

// ---------- other everyday numbers ----------
/** Rabi frequency Omega/2pi in MHz for a transition with dipole d (a0 e), laser power P (W) and 1/e^2 waist w (m): E = sqrt(4 P / (pi eps0 c w^2)) for a peak intensity 2P/(pi w^2). */
export function rabiMHz(dipoleA0: number, powerW: number, waistM: number) {
  const I = (2 * powerW) / (Math.PI * waistM * waistM), E = Math.sqrt((2 * I) / (K.c * K.eps0));
  return (dipoleA0 * K.e * K.a0 * E) / K.hbar / (2 * Math.PI) / 1e6;
}
export const evToTHz = (e: number) => (e * K.e) / K.h / 1e12;
export const evToCm = (e: number) => (e * K.e) / (K.h * K.c) / 100;
