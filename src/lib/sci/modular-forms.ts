// Modular forms on SL2(Z): Eisenstein series E4 and E6, the discriminant Delta, Dedekind eta and Klein's j,
// evaluated by q-series after moving tau into the fundamental domain with S and T. Pure maths, no DOM.
export type Cx = [number, number];
export type Mat = [number, number, number, number]; // a, b, c, d
export type Kind = 'j' | 'E4' | 'E6' | 'delta' | 'eta';
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = (a: Cx): Cx => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
const cpow = (a: Cx, k: number): Cx => { let r: Cx = [1, 0]; for (let i = 0; i < Math.abs(k); i++) r = cmul(r, a); return k < 0 ? cdiv([1, 0], r) : r; };
const csqrt = (a: Cx): Cx => { const m = Math.hypot(a[0], a[1]), re = Math.sqrt((m + a[0]) / 2), im = Math.sqrt((m - a[0]) / 2); return [re, a[1] < 0 ? -im : im]; };
export const qOf = (tau: Cx): Cx => cexp([-2 * Math.PI * tau[1], 2 * Math.PI * tau[0]]);

const SIG: Record<number, Float64Array> = {};
/** sigma_k(n) for n = 0..NMAX (index 0 unused). */
export function sigmaTable(k: number, nmax = 3000): Float64Array {
  if (SIG[k] && SIG[k].length > nmax) return SIG[k];
  const t = new Float64Array(nmax + 1);
  for (let d = 1; d <= nmax; d++) { const dk = Math.pow(d, k); for (let m = d; m <= nmax; m += d) t[m] += dk; }
  return (SIG[k] = t);
}
const E_PARAM: Record<'E4' | 'E6', [number, number]> = { E4: [240, 3], E6: [-504, 5] };

// ---- direct q-series (no reduction) ----
export function eisensteinDirect(kind: 'E4' | 'E6', tau: Cx, terms: number): Cx {
  const [c, k] = E_PARAM[kind], sg = sigmaTable(k, Math.max(terms, 2)), q = qOf(tau);
  let qn: Cx = [1, 0], re = 1, im = 0;
  for (let n = 1; n <= terms; n++) { qn = cmul(qn, q); re += c * sg[n] * qn[0]; im += c * sg[n] * qn[1]; if (Math.abs(qn[0]) + Math.abs(qn[1]) < 1e-300) break; }
  return [re, im];
}
/** prod (1 - q^n) for n <= terms */
export function qProduct(q: Cx, terms: number): Cx {
  let p: Cx = [1, 0], qn: Cx = [1, 0];
  for (let n = 1; n <= terms; n++) { qn = cmul(qn, q); p = cmul(p, [1 - qn[0], -qn[1]]); if (Math.abs(qn[0]) + Math.abs(qn[1]) < 1e-300) break; }
  return p;
}
export function deltaDirect(tau: Cx, terms: number): Cx { const q = qOf(tau); return cmul(q, cpow(qProduct(q, terms), 24)); }
export function etaDirect(tau: Cx, terms: number): Cx { const q24 = cexp([-(2 * Math.PI * tau[1]) / 24, (2 * Math.PI * tau[0]) / 24]); return cmul(q24, qProduct(qOf(tau), terms)); }
export function formDirect(kind: Kind, tau: Cx, terms: number): Cx {
  switch (kind) {
    case 'E4': case 'E6': return eisensteinDirect(kind, tau, terms);
    case 'delta': return deltaDirect(tau, terms);
    case 'eta': return etaDirect(tau, terms);
    default: { const e = eisensteinDirect('E4', tau, terms); return cdiv(cpow(e, 3), deltaDirect(tau, terms)); }
  }
}

// ---- reduction into the fundamental domain ----
export type Reduced = { tau: Cx; m: Mat; deriv: Cx; fE4: Cx; fE6: Cx; fDelta: Cx; fEta: Cx; steps: number };
/** Move tau into |Re| <= 1/2, |tau| >= 1 using T^n and S. m is the matrix with m.tau0 = tau; f(tau0) = factor * f(tau). */
export function reduce(tau0: Cx): Reduced {
  let t: Cx = [tau0[0], tau0[1]], m: Mat = [1, 0, 0, 1], deriv: Cx = [1, 0], f4: Cx = [1, 0], f6: Cx = [1, 0], fd: Cx = [1, 0], fe: Cx = [1, 0], steps = 0;
  for (let it = 0; it < 400; it++) {
    const n = Math.round(t[0]);
    if (n !== 0) {
      t = [t[0] - n, t[1]]; m = [m[0] - n * m[2], m[1] - n * m[3], m[2], m[3]];
      fe = cmul(fe, cexp([0, (Math.PI * n) / 12]));
    }
    const r2 = t[0] * t[0] + t[1] * t[1];
    if (r2 >= 1 - 1e-14) break;
    // S: tau -> -1/tau; f(tau) = tau^-k f(-1/tau); eta(tau) = eta(-1/tau) / sqrt(-i tau)
    steps++;
    const inv2 = cdiv([1, 0], cmul(t, t));
    deriv = cmul(deriv, inv2);
    f4 = cmul(f4, cpow(t, -4)); f6 = cmul(f6, cpow(t, -6)); fd = cmul(fd, cpow(t, -12));
    fe = cdiv(fe, csqrt([t[1], -t[0]]));
    m = [-m[2], -m[3], m[0], m[1]];
    t = cdiv([-1, 0], t);
  }
  return { tau: t, m, deriv, fE4: f4, fE6: f6, fDelta: fd, fEta: fe, steps };
}
/** Value of the form at any tau in the upper half plane, via reduction (so it stays accurate down to the real axis). */
export function form(kind: Kind, tau: Cx): Cx {
  if (!(tau[1] > 0) || !Number.isFinite(tau[0]) || !Number.isFinite(tau[1])) return [NaN, NaN];
  const r = reduce(tau), T = r.tau;
  switch (kind) {
    case 'E4': return cmul(r.fE4, eisensteinDirect('E4', T, 14));
    case 'E6': return cmul(r.fE6, eisensteinDirect('E6', T, 14));
    case 'delta': return cmul(r.fDelta, deltaDirect(T, 14));
    case 'eta': return cmul(r.fEta, etaDirect(T, 14));
    default: return cdiv(cpow(eisensteinDirect('E4', T, 14), 3), deltaDirect(T, 14));
  }
}
export const inFundamental = (t: Cx) => Math.abs(t[0]) <= 0.5 + 1e-12 && t[0] * t[0] + t[1] * t[1] >= 1 - 1e-12 && t[1] > 0;
/** Mobius action of an integer matrix. */
export const mobius = (m: Mat, t: Cx): Cx => cdiv([m[0] * t[0] + m[1], m[0] * t[1]], [m[2] * t[0] + m[3], m[2] * t[1]]);
export const matMul = (a: Mat, b: Mat): Mat => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
export const matInv = (a: Mat): Mat => [a[3], -a[1], -a[2], a[0]];
export const matSame = (a: Mat, b: Mat) => (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]) || (a[0] === -b[0] && a[1] === -b[1] && a[2] === -b[2] && a[3] === -b[3]);
export const S: Mat = [0, -1, 1, 0], T: Mat = [1, 1, 0, 1];
/** Distance from tau (already reduced) to the boundary of the fundamental domain, in the tau plane; 0 on it. */
export const boundaryDist = (t: Cx) => Math.max(0, Math.min(0.5 - Math.abs(t[0]), Math.hypot(t[0], t[1]) - 1));

// ---- exact coefficients with BigInt ----
const mulS = (a: bigint[], b: bigint[], n: number) => { const r: bigint[] = new Array(n + 1).fill(0n); for (let i = 0; i <= n; i++) if (a[i]) for (let j = 0; i + j <= n; j++) r[i + j] += a[i] * b[j]; return r; };
/** prod (1-q^n)^24 up to q^nmax */
function prod24(nmax: number): bigint[] {
  let p: bigint[] = [1n, ...new Array(nmax).fill(0n)];
  for (let n = 1; n <= nmax; n++) { const f: bigint[] = new Array(nmax + 1).fill(0n); f[0] = 1n; if (n <= nmax) f[n] = -1n; for (let r = 0; r < 24; r++) p = mulS(p, f, nmax); }
  return p;
}
const sigBig = (k: number, n: number) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** BigInt(k); return s; };
/** q-expansion coefficients: E4, E6 from q^0; delta from q^1 (tau(n)); j from q^-1. Returned as strings in order of increasing power. */
export function qExpansion(kind: 'E4' | 'E6' | 'delta' | 'j', nmax: number): { first: number; coeffs: bigint[] } {
  if (kind === 'E4' || kind === 'E6') { const c = kind === 'E4' ? 240n : -504n, k = kind === 'E4' ? 3 : 5; return { first: 0, coeffs: [1n, ...Array.from({ length: nmax }, (_, i) => c * sigBig(k, i + 1))] }; }
  const p = prod24(nmax);
  if (kind === 'delta') return { first: 1, coeffs: p.slice(0, nmax) };
  const e4 = qExpansion('E4', nmax).coeffs, e43 = mulS(mulS(e4, e4, nmax), e4, nmax);
  // series division e43 / p (p[0] = 1)
  const out: bigint[] = [];
  for (let n = 0; n <= nmax; n++) { let s = e43[n]; for (let k = 1; k <= n; k++) s -= p[k] * out[n - k]; out.push(s); }
  return { first: -1, coeffs: out.slice(0, nmax) };
}
/** Pentagonal-number expansion of prod (1-q^n) = 1 - q - q^2 + q^5 + q^7 - ...: coefficients up to nmax. */
export function etaSeries(nmax: number): number[] {
  const c = new Array(nmax + 1).fill(0); c[0] = 1;
  for (let k = 1; ; k++) { const a = (k * (3 * k - 1)) / 2, b = (k * (3 * k + 1)) / 2; if (a > nmax) break; const s = k % 2 ? -1 : 1; c[a] += s; if (b <= nmax) c[b] += s; }
  return c;
}
/** Ramanujan tau(n) as a Number for small n. */
export const ramanujanTau = (n: number): number => Number(qExpansion('delta', n).coeffs[n - 1]);
