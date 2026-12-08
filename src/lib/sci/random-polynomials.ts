// #T1635 Random polynomials: pure maths, no DOM. Roots of polynomials with random coefficients,
// found with the Aberth-Ehrlich iteration (all roots at once, complex arithmetic, no overflow for |z| > 1).
export type Kind = 'kac' | 'littlewood' | 'weyl' | 'elliptic' | 'bernoulli01' | 'rule';

/** Small seeded random numbers (mulberry32), so a sample can be repeated. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = () => { let x = 0; while (x === 0) x = u(); return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * u()); };
  return { u, g, s: () => (u() < 0.5 ? -1 : 1) };
}
export type Rng = ReturnType<typeof rng>;

/** Coefficients a_0 .. a_n (lowest power first) for a named ensemble. */
export function coefficients(kind: Exclude<Kind, 'rule'>, n: number, r: Rng): number[] {
  const a: number[] = []; let lf = 0; // lf = ln k!
  for (let k = 0; k <= n; k++) {
    if (k > 1) lf += Math.log(k);
    switch (kind) {
      case 'kac': a.push(r.g()); break;
      case 'littlewood': a.push(r.s()); break;
      case 'bernoulli01': a.push(r.u() < 0.5 ? 0 : 1); break;
      case 'weyl': a.push(r.g() * Math.exp(-lf / 2)); break;
      case 'elliptic': a.push(r.g() * Math.sqrt(binom(n, k))); break;
    }
  }
  return a;
}
export function binom(n: number, k: number): number { let r = 1; k = Math.min(k, n - k); for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; }

export type Roots = { re: Float64Array; im: Float64Array; iterations: number; converged: boolean };
/** All complex roots of a_0 + a_1 z + ... + a_n z^n. Leading zeros are dropped, trailing zeros give roots at 0. */
export function roots(coef: ArrayLike<number>, maxIter = 120): Roots {
  let hi = coef.length - 1; while (hi > 0 && coef[hi] === 0) hi--;
  let lo = 0; while (lo < hi && coef[lo] === 0) lo++;
  const m = hi - lo; // degree of the part with a nonzero constant term
  const re = new Float64Array(hi), im = new Float64Array(hi);
  if (m < 1) return { re, im, iterations: 0, converged: true };
  const c = new Float64Array(m + 1); for (let i = 0; i <= m; i++) c[i] = coef[lo + i];
  const zr = new Float64Array(m), zi = new Float64Array(m);
  // start on a circle whose radius is the geometric mean size of the roots, with an irrational twist
  const R = Math.pow(Math.abs(c[0] / c[m]), 1 / m) || 1;
  for (let i = 0; i < m; i++) { const t = (2 * Math.PI * i) / m + 0.4; zr[i] = R * Math.cos(t); zi[i] = R * Math.sin(t); }
  let it = 0, done = false;
  for (; it < maxIter && !done; it++) {
    done = true;
    for (let i = 0; i < m; i++) {
      const xr = zr[i], xi = zi[i], ab = Math.hypot(xr, xi);
      // ratio q = p'/p at z, without overflow
      let qr: number, qi: number;
      if (ab <= 1) {
        let pr = c[m], pi = 0, dr = 0, di = 0;
        for (let k = m - 1; k >= 0; k--) { const ndr = dr * xr - di * xi + pr, ndi = dr * xi + di * xr + pi; dr = ndr; di = ndi; const npr = pr * xr - pi * xi + c[k], npi = pr * xi + pi * xr; pr = npr; pi = npi; }
        const den = pr * pr + pi * pi; if (den === 0) continue;
        qr = (dr * pr + di * pi) / den; qi = (di * pr - dr * pi) / den;
      } else {
        const ur = xr / (ab * ab), ui = -xi / (ab * ab); // u = 1/z, q(u) = reversed polynomial
        let pr = c[0], pi = 0, dr = 0, di = 0;
        for (let k = 1; k <= m; k++) { const ndr = dr * ur - di * ui + pr, ndi = dr * ui + di * ur + pi; dr = ndr; di = ndi; const npr = pr * ur - pi * ui + c[k], npi = pr * ui + pi * ur; pr = npr; pi = npi; }
        const den = pr * pr + pi * pi; if (den === 0) continue;
        // u q'(u)/q(u)
        const rr = (dr * pr + di * pi) / den, ri = (di * pr - dr * pi) / den, tr = ur * rr - ui * ri, ti = ur * ri + ui * rr;
        const sr = m - tr, si = -ti; // n - u q'/q
        qr = ur * sr - ui * si; qi = ur * si + ui * sr;
      }
      if (qr === 0 && qi === 0) continue;
      // Newton step w = 1/q; Aberth correction  w / (1 - w * sum 1/(z_i - z_j))
      const qq = qr * qr + qi * qi, wr = qr / qq, wi = -qi / qq;
      let sr = 0, si = 0;
      for (let j = 0; j < m; j++) { if (j === i) continue; const dx = xr - zr[j], dy = xi - zi[j], d2 = dx * dx + dy * dy || 1e-300; sr += dx / d2; si += -dy / d2; }
      const ar = 1 - (wr * sr - wi * si), ai = -(wr * si + wi * sr), aa = ar * ar + ai * ai || 1e-300;
      const dr2 = (wr * ar + wi * ai) / aa, di2 = (wi * ar - wr * ai) / aa;
      zr[i] -= dr2; zi[i] -= di2;
      if (Math.hypot(dr2, di2) > 1e-14 * (1 + ab)) done = false;
    }
  }
  for (let i = 0; i < m; i++) { re[i] = zr[i]; im[i] = zi[i]; }
  return { re, im, iterations: it, converged: done };
}

/** p(z) by Horner, for checking. */
export function evalAt(coef: ArrayLike<number>, zr: number, zi: number): [number, number] {
  let pr = 0, pi = 0; for (let k = coef.length - 1; k >= 0; k--) { const t = pr * zr - pi * zi + coef[k]; pi = pr * zi + pi * zr; pr = t; } return [pr, pi];
}
/** Roots counted as real when the imaginary part is below tol (relative to the size of the root). */
export function realCount(r: Roots, tol = 1e-7): number { let c = 0; for (let i = 0; i < r.re.length; i++) if (Math.abs(r.im[i]) <= tol * Math.max(1, Math.abs(r.re[i]))) c++; return c; }

/** Kac's exact expected number of real roots of a_0 + ... + a_n x^n with independent standard normal coefficients (Edelman-Kostlan integral). */
export function kacExpectedReal(n: number, steps = 4000): number {
  const rho = (x: number) => {
    const x2 = x * x; let A = 0, B = 0, C = 0, p = 1; // p = x^(2k)
    for (let k = 0; k <= n; k++) { A += p; if (k >= 1) { B += k * p / x2 * x; C += k * k * p / x2; } p *= x2; }
    // B = sum k x^(2k-1), C = sum k^2 x^(2k-2)
    const v = A * C - B * B; return v > 0 ? Math.sqrt(v) / A / Math.PI : 0;
  };
  // integrate over (0, 1) with the substitution x = 1 - s^2 to ease the end point, midpoint rule
  let s = 0; for (let i = 0; i < steps; i++) { const t = (i + 0.5) / steps, x = 1 - t * t; s += rho(x) * 2 * t / steps; }
  return 4 * s;
}
/** Kac's asymptotic (2/pi) ln n + 0.6257358072 (Wilkins; Maslova): about 3.5 real roots at n = 100, 4.9 at n = 1000 */
export const kacAsymptotic = (n: number) => (2 / Math.PI) * Math.log(n) + 0.6257358072;

/** Coefficients of prod (z - r_i) for real roots r_i, by exact integer arithmetic where possible (BigInt), lowest power first. */
export function fromRealRoots(rs: number[]): bigint[] {
  let c: bigint[] = [1n];
  for (const r of rs) { const nc: bigint[] = new Array(c.length + 1).fill(0n); for (let i = 0; i < c.length; i++) { nc[i + 1] += c[i]; nc[i] -= BigInt(r) * c[i]; } c = nc; }
  return c;
}
export const wilkinson = (n: number) => fromRealRoots(Array.from({ length: n }, (_, i) => i + 1));
/** Change the coefficient of z^power by a relative amount rel (c_k -> c_k (1 + rel)), or by an absolute amount if the coefficient is zero. */
export function perturb(coef: number[], power: number, rel: number): number[] { const o = coef.slice(); if (power >= 0 && power < o.length) o[power] = o[power] !== 0 ? o[power] * (1 + rel) : rel; return o; }

/** Fraction of roots whose distance from the unit circle is below tol. */
export function nearCircle(r: Roots, tol: number): number { let c = 0; for (let i = 0; i < r.re.length; i++) if (Math.abs(Math.hypot(r.re[i], r.im[i]) - 1) < tol) c++; return r.re.length ? c / r.re.length : 0; }
/** Parse a typed list of coefficients (highest power first, separated by spaces, commas or semicolons) into lowest-first numbers, or an error message. */
export function parseCoefficients(text: string): { coef?: number[]; error?: string } {
  const parts = text.trim().split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2) return { error: 'Type at least two numbers, highest power first, for example 1 0 -2 for x² − 2.' };
  if (parts.length > 400) return { error: 'That is more than 399 powers: please keep to degree 399 or less.' };
  const v = parts.map(Number); if (v.some((x) => !Number.isFinite(x))) return { error: 'Only numbers, separated by spaces or commas, please.' };
  if (v[0] === 0) return { error: 'The first (highest-power) number cannot be 0.' };
  return { coef: v.reverse() };
}
