// Benford's law, no DOM. Numbers are held as log10|x|, so 2^1000 or 500! need no big arithmetic and a unit change is one addition.
// First digit d: P = log10(1 + 1/d). Second digit: P = sum over k = 1..9 of log10(1 + 1/(10k + d)). First two digits: log10(1 + 1/n), n = 10..99.
// Checked in tests/eqviz2/benford-law.mjs.
import { gammaInc } from './special-functions-more.ts';

export const benford1 = (d: number) => Math.log10(1 + 1 / d);
export const benford2 = (d: number) => { let s = 0; for (let k = 1; k <= 9; k++) s += Math.log10(1 + 1 / (10 * k + d)); return s; };
export const benford12 = (n: number) => Math.log10(1 + 1 / n);

export type Pos = 1 | 2 | 12;
export const expected = (pos: Pos): number[] => pos === 1 ? Array.from({ length: 9 }, (_, i) => benford1(i + 1)) : pos === 2 ? Array.from({ length: 10 }, (_, i) => benford2(i)) : Array.from({ length: 90 }, (_, i) => benford12(i + 10));
export const labels = (pos: Pos): string[] => pos === 1 ? Array.from({ length: 9 }, (_, i) => String(i + 1)) : pos === 2 ? Array.from({ length: 10 }, (_, i) => String(i)) : Array.from({ length: 90 }, (_, i) => String(i + 10));

const EPS = 1e-11; // guards 10^k against log rounding (log10(1000) can be 2.9999999999999996)
/** Leading digits of a number held as log10: first digit 1..9, second 0..9, first two 10..99. */
export function lead(L: number, pos: Pos): number {
  const f = L + EPS - Math.floor(L + EPS), m = Math.pow(10, f); // 1 <= m < 10
  const d1 = Math.min(9, Math.max(1, Math.floor(m)));
  if (pos === 1) return d1;
  const two = Math.min(99, Math.max(10, Math.floor(m * 10)));
  return pos === 12 ? two : two % 10;
}

/** The counts of each digit, for the given position. */
export function counts(logs: ArrayLike<number>, pos: Pos): number[] {
  const c = new Array(pos === 1 ? 9 : pos === 2 ? 10 : 90).fill(0), off = pos === 1 ? 1 : pos === 2 ? 0 : 10;
  for (let i = 0; i < logs.length; i++) c[lead(logs[i], pos) - off]++;
  return c;
}

export type Fit = { n: number; observed: number[]; expected: number[]; chi2: number; df: number; p: number; mad: number; verdict: string; level: 'good' | 'warn' | 'bad' };

/** Nigrini's (2012) conformity bands for the mean absolute deviation, by digit position: [close, acceptable, marginal]. */
export const MAD_BANDS: Record<Pos, [number, number, number]> = { 1: [0.006, 0.012, 0.015], 2: [0.008, 0.010, 0.012], 12: [0.0012, 0.0018, 0.0022] };

export function chiSquareP(chi2: number, df: number): number { return gammaInc(df / 2, chi2 / 2).Q; }

/** Compare observed digit counts with Benford: chi-square (against expected counts), its p-value, and the mean absolute deviation of the proportions. */
export function fit(logs: ArrayLike<number>, pos: Pos): Fit {
  const c = counts(logs, pos), n = logs.length, e = expected(pos);
  let chi2 = 0, mad = 0;
  for (let i = 0; i < c.length; i++) { chi2 += n ? ((c[i] - n * e[i]) ** 2) / (n * e[i]) : 0; mad += Math.abs((n ? c[i] / n : 0) - e[i]); }
  mad /= c.length;
  const df = c.length - 1, p = n ? chiSquareP(chi2, df) : NaN, b = MAD_BANDS[pos];
  const verdict = !n ? 'no numbers' : mad <= b[0] ? 'close conformity' : mad <= b[1] ? 'acceptable conformity' : mad <= b[2] ? 'marginally acceptable' : 'nonconformity';
  const level = !n ? 'warn' : mad <= b[1] ? 'good' : mad <= b[2] ? 'warn' : 'bad';
  return { n, observed: n ? c.map((v) => v / n) : c.map(() => 0), expected: e, chi2, df, p, mad, verdict, level };
}

/** Critical chi-square values for df = 8 (first digit) at 5% and 1%: 15.507 and 20.090. */
export const CHI_CRIT: Record<number, [number, number]> = { 8: [15.507, 20.090], 9: [16.919, 21.666], 89: [112.02, 122.94] };

// ---------- number sources ----------
const l10 = Math.log10;
export const seq = {
  powers: (base: number, N: number) => Float64Array.from({ length: N }, (_, i) => (i + 1) * l10(base)),
  fibonacci: (N: number) => { const out = new Float64Array(N); let a = 1n, b = 1n; for (let i = 0; i < N; i++) { out[i] = bigLog(a); [a, b] = [b, a + b]; } return out; },
  factorial: (N: number) => { const out = new Float64Array(N); let s = 0; for (let i = 0; i < N; i++) { s += l10(i + 1); out[i] = s; } return out; },
  primes: (limit: number) => { const sv = new Uint8Array(limit + 1); const o: number[] = []; for (let i = 2; i <= limit; i++) { if (!sv[i]) { o.push(l10(i)); for (let j = i * i; j <= limit; j += i) sv[j] = 1; } } return Float64Array.from(o); },
  squares: (N: number) => Float64Array.from({ length: N }, (_, i) => 2 * l10(i + 1)),
  naturals: (N: number) => Float64Array.from({ length: N }, (_, i) => l10(i + 1)),
  reciprocals: (N: number) => Float64Array.from({ length: N }, (_, i) => -l10(i + 1)),
  /** Uniform on [lo, hi] (not Benford unless the range spans decades evenly), from a seeded generator. */
  uniform: (N: number, lo: number, hi: number, seed = 1) => { const r = rng(seed); return Float64Array.from({ length: N }, () => l10(lo + (hi - lo) * r())); },
  /** Log-uniform over the given number of decades: exactly Benford in the limit. */
  logUniform: (N: number, decades: number, seed = 1) => { const r = rng(seed); return Float64Array.from({ length: N }, () => decades * r()); },
  /** Normal(mean, sd) values (heights in cm, say), positive only. */
  normal: (N: number, mean: number, sd: number, seed = 1) => { const r = rng(seed), o: number[] = []; while (o.length < N) { const u = r() || 1e-12, v = r(), z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v), x = mean + sd * z; if (x > 0) o.push(l10(x)); } return Float64Array.from(o); },
  /** A product of random growth factors, the usual reason real data are Benford: compound growth over many steps. */
  growth: (N: number, seed = 1) => { const r = rng(seed); return Float64Array.from({ length: N }, () => { let s = 0; for (let k = 0; k < 12; k++) s += l10(0.5 + 2 * r()); return 2 + s; }); },
};
function bigLog(v: bigint): number { const s = v.toString(); if (s.length <= 15) return l10(Number(s)); return s.length - 1 + l10(Number(s.slice(0, 15)) / 1e14); }

/** mulberry32: small seeded random generator so the examples and the tests are repeatable. */
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Multiply every number by k: add log10 k. */
export function scaled(logs: ArrayLike<number>, k: number): Float64Array { const lk = l10(k); return Float64Array.from(logs as ArrayLike<number>, (v) => v + lk); }

// ---------- pasted data ----------
export type Parsed = { logs: Float64Array; used: number; skipped: number; zeros: number };
/** Split text into numbers (spaces, new lines, tabs, semicolons, commas; "1,234.5" counts as one number), keep the non-zero ones as log10|x|. */
export function parseNumbers(text: string): Parsed {
  const out: number[] = []; let skipped = 0, zeros = 0;
  for (const raw of text.split(/[\s;]+/)) {
    if (!raw) continue;
    const parts = /^[+-−]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw) ? [raw.replace(/,/g, '')] : raw.split(',');
    for (const p0 of parts) {
      const p = p0.replace(/^[$£€₹]/, '').replace(/%$/, '').replace('−', '-');
      if (!p) continue;
      const v = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(p) ? Number(p) : NaN;
      if (!Number.isFinite(v)) { skipped++; continue; }
      if (v === 0) { zeros++; continue; }
      out.push(l10(Math.abs(v)));
    }
  }
  return { logs: Float64Array.from(out), used: out.length, skipped, zeros };
}

/** How many decades the numbers span: Benford needs several (at least about 3). */
export function decades(logs: ArrayLike<number>): number { let lo = Infinity, hi = -Infinity; for (let i = 0; i < logs.length; i++) { lo = Math.min(lo, logs[i]); hi = Math.max(hi, logs[i]); } return logs.length ? hi - lo : 0; }

/** Physical constants in SI units (CODATA 2018 values; astronomical values from IAU 2015 nominal and common references). [name, value, unit]. */
export const CONSTANTS: [string, number, string][] = [
  ['speed of light', 299792458, 'm/s'], ['Newton gravitational constant', 6.6743e-11, 'm³/(kg s²)'], ['Planck constant', 6.62607015e-34, 'J s'], ['reduced Planck constant', 1.054571817e-34, 'J s'],
  ['elementary charge', 1.602176634e-19, 'C'], ['Boltzmann constant', 1.380649e-23, 'J/K'], ['Avogadro constant', 6.02214076e23, '1/mol'], ['electron mass', 9.1093837015e-31, 'kg'],
  ['proton mass', 1.67262192369e-27, 'kg'], ['neutron mass', 1.67492749804e-27, 'kg'], ['vacuum permittivity', 8.8541878128e-12, 'F/m'], ['vacuum permeability', 1.25663706212e-6, 'N/A²'],
  ['gas constant', 8.314462618, 'J/(mol K)'], ['Faraday constant', 96485.33212, 'C/mol'], ['Stefan-Boltzmann constant', 5.670374419e-8, 'W/(m² K⁴)'], ['fine-structure constant', 7.2973525693e-3, ''],
  ['Rydberg constant', 10973731.56816, '1/m'], ['Bohr radius', 5.29177210903e-11, 'm'], ['atomic mass unit', 1.66053906660e-27, 'kg'], ['Wien displacement constant', 2.897771955e-3, 'm K'],
  ['astronomical unit', 1.495978707e11, 'm'], ['light-year', 9.4607304725808e15, 'm'], ['parsec', 3.0856775814913673e16, 'm'], ['solar mass', 1.98841e30, 'kg'], ['Earth mass', 5.9722e24, 'kg'],
  ['Earth equatorial radius', 6.3781e6, 'm'], ['solar radius', 6.957e8, 'm'], ['Moon mass', 7.342e22, 'kg'], ['Jupiter mass', 1.89813e27, 'kg'], ['standard gravity', 9.80665, 'm/s²'],
  ['standard atmosphere', 101325, 'Pa'], ['Planck length', 1.616255e-35, 'm'], ['Planck mass', 2.176434e-8, 'kg'], ['Planck time', 5.391247e-44, 's'], ['Hubble constant (about 70 km/s/Mpc)', 2.27e-18, '1/s'],
  ['electron volt', 1.602176634e-19, 'J'], ['Compton wavelength of the electron', 2.42631023867e-12, 'm'], ['classical electron radius', 2.8179403262e-15, 'm'], ['Josephson constant', 4.835978484e14, 'Hz/V'],
];
