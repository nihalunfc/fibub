// More special functions in plain TypeScript (no DOM): regularised incomplete gamma P and Q, Jacobi elliptic
// functions sn, cn, dn and the amplitude am, the Gauss hypergeometric function 2F1 (real and complex, with
// analytic continuation where it is simple), and Bessel J of complex argument.
// Checked against DLMF and Abramowitz and Stegun values in tests/eqviz2/special-functions-upgrade.mjs.
import { gamma, lgamma, cgamma, clgamma, cadd, cmul, cdiv, cexp, clog, cpow, ellipticKE, type Cx } from './special-functions.ts';

const PI = Math.PI;

// ---------- Regularised incomplete gamma ----------
/** P(a, x) = γ(a, x) / Γ(a) and Q(a, x) = 1 − P, for a > 0 and x ≥ 0 (series below a + 1, continued fraction above). */
export function gammaInc(a: number, x: number): { P: number; Q: number } {
  if (!(a > 0) || Number.isNaN(x) || x < 0) return { P: NaN, Q: NaN };
  if (x === 0) return { P: 0, Q: 1 };
  if (x === Infinity) return { P: 1, Q: 0 };
  const lg = a * Math.log(x) - x - lgamma(a);
  if (x < a + 1) {
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 0; n < 5000; n++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; }
    const P = sum * Math.exp(lg);
    return { P, Q: 1 - P };
  }
  // Lentz continued fraction for Q
  const tiny = 1e-300;
  let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
  for (let i = 1; i < 5000; i++) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  const Q = Math.exp(lg) * h;
  return { P: 1 - Q, Q };
}

// ---------- Jacobi elliptic functions ----------
/** sn, cn, dn of u with parameter m = k² (0 ≤ m ≤ 1), by the descending Landen (AGM) transformation. */
export function jacobi(u: number, m: number): { sn: number; cn: number; dn: number } {
  if (!(m >= 0 && m <= 1) || !Number.isFinite(u)) return { sn: NaN, cn: NaN, dn: NaN };
  if (m === 1) { const c = 1 / Math.cosh(u); return { sn: Math.tanh(u), cn: c, dn: c }; }
  if (m === 0) return { sn: Math.sin(u), cn: Math.cos(u), dn: 1 };
  const em: number[] = [], en: number[] = [];
  let a = 1, emmc = 1 - m, c = 0, l = 0;
  for (let i = 0; i < 20; i++) {
    l = i; em[i] = a; emmc = Math.sqrt(emmc); en[i] = emmc;
    c = 0.5 * (a + emmc);
    if (Math.abs(a - emmc) <= 1e-15 * a) break;
    emmc *= a; a = c;
  }
  const uu = c * u;
  let sn = Math.sin(uu), cn = Math.cos(uu), dn = 1;
  if (sn !== 0) {
    a = cn / sn; c *= a;
    for (let ii = l; ii >= 0; ii--) { const b = em[ii]; a *= c; c *= dn; dn = (en[ii] + a) / (b + a); a = c / b; }
    a = 1 / Math.sqrt(c * c + 1); sn = sn >= 0 ? a : -a; cn = c * sn;
  }
  return { sn, cn, dn };
}

/** The Jacobi amplitude am(u | m): the angle φ with u = F(φ | m); it grows by π every 2K. */
export function jacobiAm(u: number, m: number): number {
  if (!(m >= 0 && m <= 1) || !Number.isFinite(u)) return NaN;
  if (m === 1) return Math.atan(Math.sinh(u));
  const K = ellipticKE(Math.sqrt(m)).K, k = Math.round(u / (2 * K));
  const { sn, cn } = jacobi(u - 2 * K * k, m);
  return k * PI + Math.atan2(sn, cn);
}

// ---------- Gauss hypergeometric 2F1 ----------
const isNonPosInt = (v: number) => Number.isInteger(v) && v <= 0;

function series2F1(a: number, b: number, c: number, z: Cx, maxTerms = 20000): Cx | null {
  let t: Cx = [1, 0], s: Cx = [1, 0];
  for (let k = 0; k < maxTerms; k++) {
    const f = ((a + k) * (b + k)) / ((c + k) * (k + 1));
    t = cmul(t, [z[0] * f, z[1] * f]);
    if (t[0] === 0 && t[1] === 0) return s; // a polynomial: the series ended
    s = cadd(s, t);
    if (Math.hypot(t[0], t[1]) <= 1e-17 * Math.hypot(s[0], s[1]) && k > 3) return s;
    if (!Number.isFinite(s[0]) || !Number.isFinite(s[1])) return null;
  }
  return null; // did not settle
}

/**
 * 2F1(a, b; c; z) for complex z. Computed directly for |z| ≤ 0.97 (and for any z when a or b is 0, −1, −2, …, a polynomial),
 * by Pfaff's transformation for Re z < 0.4 (this continues it to the whole left half-plane), and by the 1 − z
 * connection formula near z = 1 when c − a − b is not a whole number. Returns null elsewhere (including the branch cut
 * z > 1, and the right-hand side beyond |z| > 1, which this tool does not continue).
 */
export function hyp2F1(a: number, b: number, c: number, z: Cx): Cx | null {
  if (isNonPosInt(c) && !(isNonPosInt(a) && a > c) && !(isNonPosInt(b) && b > c)) return null;
  if (isNonPosInt(a) || isNonPosInt(b)) return series2F1(a, b, c, z, 400);
  const mod = Math.hypot(z[0], z[1]);
  if (mod <= 0.97) return series2F1(a, b, c, z);
  if (z[1] === 0 && z[0] > 1) return null; // on the branch cut
  if (z[0] < 0.4) {
    const w = cdiv(z, [z[0] - 1, z[1]]);
    if (Math.hypot(w[0], w[1]) > 0.995) return null;
    const f = series2F1(a, c - b, c, w); if (!f) return null;
    return cmul(cpow([1 - z[0], -z[1]], [-a, 0]), f);
  }
  const d1: Cx = [1 - z[0], -z[1]], dm = Math.hypot(d1[0], d1[1]), s = c - a - b;
  if (dm <= 0.97 && !Number.isInteger(s)) {
    const A = gamma(c) * gamma(s) / (gamma(c - a) * gamma(c - b)), B = gamma(c) * gamma(-s) / (gamma(a) * gamma(b));
    const f1 = series2F1(a, b, a + b - c + 1, d1), f2 = series2F1(c - a, c - b, s + 1, d1);
    if (!f1 || !f2) return null;
    const p = cpow(d1, [s, 0]);
    return cadd([A * f1[0], A * f1[1]], cmul(p, [B * f2[0], B * f2[1]]));
  }
  if (mod < 0.999) return series2F1(a, b, c, z, 100000); // close to 1 with c − a − b whole: the plain series, slowly
  if (z[1] === 0 && z[0] === 1 && s > 0) { const v = gamma(c) * gamma(s) / (gamma(c - a) * gamma(c - b)); return [v, 0]; }
  return null;
}

/** 2F1 on the real line: defined for x < 1 (and x = 1 when c − a − b > 0); null on the branch cut x > 1. */
export function hyp2F1Real(a: number, b: number, c: number, x: number): number {
  const r = hyp2F1(a, b, c, [x, 0]);
  return r ? r[0] : NaN;
}

// ---------- Bessel J of complex argument ----------
/** J_ν(z) for real ν ≥ 0 and complex z, by its power series (accurate to about 10 digits for |z| ≤ 14). */
export function besselJc(nu: number, z: Cx): Cx {
  if (!(nu >= 0) || !Number.isFinite(z[0]) || !Number.isFinite(z[1])) return [NaN, NaN];
  const h: Cx = [z[0] / 2, z[1] / 2], h2 = cmul(h, h);
  let t: Cx;
  if (h[0] === 0 && h[1] === 0) return nu === 0 ? [1, 0] : [0, 0];
  const g = gamma(nu + 1);
  const p = nu === 0 ? ([1, 0] as Cx) : cpow(h, [nu, 0]);
  t = [p[0] / g, p[1] / g];
  let s: Cx = t;
  for (let k = 0; k < 200; k++) {
    const f = -1 / ((k + 1) * (k + nu + 1));
    t = cmul(t, [h2[0] * f, h2[1] * f]);
    s = cadd(s, t);
    if (Math.hypot(t[0], t[1]) < 1e-18 * Math.max(1e-300, Math.hypot(s[0], s[1])) && k > 2) break;
  }
  return s;
}

export { cgamma, clgamma, cexp, clog };
