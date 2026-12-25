// Special functions in plain TypeScript (no DOM): gamma family (real and complex), error function, Bessel,
// Airy, orthogonal polynomials, Riemann zeta (real and complex, plus the Z function), Lambert W, elliptic
// integrals, Fresnel and exponential integrals. Checked against published values in tests/sci.mjs.

export type Cx = [number, number];
const PI = Math.PI, EULER = 0.5772156649015329;
export const EULER_GAMMA = EULER;

// ---------- Complex helpers ----------
export const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
export const csub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export function cdiv(a: Cx, b: Cx): Cx {
  const d = b[0] * b[0] + b[1] * b[1];
  if (Math.abs(b[0]) >= Math.abs(b[1])) { const r = b[1] / b[0], dd = b[0] + b[1] * r; return [(a[0] + a[1] * r) / dd, (a[1] - a[0] * r) / dd]; }
  const r = b[0] / b[1], dd = b[0] * r + b[1];
  return d === 0 ? [a[0] / 0, a[1] / 0] : [(a[0] * r + a[1]) / dd, (a[1] * r - a[0]) / dd];
}
export const cabs = (a: Cx) => Math.hypot(a[0], a[1]);
export const carg = (a: Cx) => Math.atan2(a[1], a[0]);
export const cexp = (a: Cx): Cx => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
export const clog = (a: Cx): Cx => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
export function cpow(a: Cx, b: Cx): Cx {
  if (a[0] === 0 && a[1] === 0) return b[0] > 0 ? [0, 0] : b[0] === 0 && b[1] === 0 ? [1, 0] : [Infinity, NaN];
  return cexp(cmul(b, clog(a)));
}
export function csin(a: Cx): Cx { return [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])]; }

// ---------- Gamma ----------
const LG = 7;
const LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

/** Gamma function Γ(x) for real x (poles at 0, −1, −2, … give NaN). */
export function gamma(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x === Infinity) return Infinity;
  if (x <= 0 && Number.isInteger(x)) return NaN;
  if (Number.isInteger(x) && x <= 171) { let r = 1; for (let k = 2; k < x; k++) r *= k; return r; }
  if (x < 0.5) return PI / (Math.sin(PI * x) * gamma(1 - x));
  if (x > 171.7) return Infinity;
  x -= 1;
  let a = LC[0];
  const t = x + LG + 0.5;
  for (let i = 1; i < LG + 2; i++) a += LC[i] / (x + i);
  return Math.sqrt(2 * PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}

/** ln|Γ(x)| for real x. */
export function lgamma(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x <= 0 && Number.isInteger(x)) return Infinity;
  if (x < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * x))) - lgamma(1 - x);
  if (x < 20) return Math.log(Math.abs(gamma(x)));
  return clgamma([x, 0])[0];
}
/** Sign of Γ(x). */
export function gammaSign(x: number): number { return x > 0 || Math.floor(x) % 2 === 0 ? 1 : -1; }

const B2 = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510, 43867 / 798, -174611 / 330, 854513 / 138, -236364091 / 2730];

/** ln Γ(z) for Re z > 0 on the continuous branch (Stirling series after shifting right). */
export function clgamma(z: Cx): Cx {
  let shift: Cx = [0, 0], w: Cx = z;
  while (w[0] < 15) { shift = cadd(shift, clog(w)); w = [w[0] + 1, w[1]]; }
  const lw = clog(w);
  let r: Cx = cadd(csub(cmul(csub(w, [0.5, 0]), lw), w), [0.5 * Math.log(2 * PI), 0]);
  const iw = cdiv([1, 0], w), iw2 = cmul(iw, iw);
  let p = iw;
  for (let k = 1; k <= 10; k++) {
    r = cadd(r, [(B2[k - 1] / (2 * k * (2 * k - 1))) * p[0], (B2[k - 1] / (2 * k * (2 * k - 1))) * p[1]]);
    p = cmul(p, iw2);
  }
  return csub(r, shift);
}

/** Complex gamma function Γ(z) (Lanczos, with the reflection formula for Re z < 1/2). */
export function cgamma(z: Cx): Cx {
  if (z[1] === 0) { const g = gamma(z[0]); return [g, 0]; }
  if (z[0] < 0.5) {
    const s = csin([PI * z[0], PI * z[1]]);
    return cdiv([PI, 0], cmul(s, cgamma([1 - z[0], -z[1]])));
  }
  const x: Cx = [z[0] - 1, z[1]];
  let a: Cx = [LC[0], 0];
  const t: Cx = [x[0] + LG + 0.5, x[1]];
  for (let i = 1; i < LG + 2; i++) a = cadd(a, cdiv([LC[i], 0], [x[0] + i, x[1]]));
  const e = cmul(cpow(t, [x[0] + 0.5, x[1]]), cexp([-t[0], -t[1]]));
  const r = cmul(e, a);
  return [Math.sqrt(2 * PI) * r[0], Math.sqrt(2 * PI) * r[1]];
}

/** Digamma ψ(x) = Γ'(x)/Γ(x). */
export function digamma(x: number): number {
  if (Number.isNaN(x) || (x <= 0 && Number.isInteger(x))) return NaN;
  if (x < 0) return digamma(1 - x) - PI / Math.tan(PI * x);
  let r = 0;
  while (x < 12) { r -= 1 / x; x += 1; }
  const i2 = 1 / (x * x);
  let s = 0, p = i2;
  for (let k = 1; k <= 8; k++) { s += B2[k - 1] / (2 * k) * p; p *= i2; }
  return r + Math.log(x) - 0.5 / x - s;
}

/** Beta function B(a, b) = Γ(a)Γ(b)/Γ(a+b). */
export function beta(a: number, b: number): number {
  if (a > 0 && b > 0 && a + b < 100) return gamma(a) * gamma(b) / gamma(a + b);
  if (a > 0 && b > 0) return Math.exp(lgamma(a) + lgamma(b) - lgamma(a + b));
  return gamma(a) * gamma(b) / gamma(a + b);
}

// ---------- Error function ----------
/** erfc(x) with good relative accuracy for large x. */
export function erfc(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x < 0) return 2 - erfc(-x);
  if (x < 2.5) return 1 - erf(x);
  if (x > 27) return 0;
  // Continued fraction (Lentz): erfc(x) = e^(−x²)/√π · 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + …))))
  let f = x, C = x, D = 0;
  for (let k = 1; k < 300; k++) {
    const a = k / 2;
    D = x + a * D; D = D === 0 ? 1e-300 : 1 / D;
    C = x + a / C; if (C === 0) C = 1e-300;
    const del = C * D; f *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / (Math.sqrt(PI) * f);
}
/** Error function erf(x). */
export function erf(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x < 0) return -erf(-x);
  if (x >= 2.5) return 1 - erfc(x);
  // erf x = 2/√π · e^(−x²) · Σ 2ⁿ x^(2n+1) / (1·3·5···(2n+1)), all terms positive
  let term = x, sum = x;
  for (let n = 1; n < 200; n++) { term *= 2 * x * x / (2 * n + 1); sum += term; if (term < sum * 1e-17) break; }
  return 2 / Math.sqrt(PI) * Math.exp(-x * x) * sum;
}

// ---------- Bessel functions (Temme + Steed continued fractions; Numerical Recipes' method) ----------
const EPS = 1e-16, FPMIN = 1e-300;
function gams(mu: number) {
  // gampl = 1/Γ(1+μ), gammi = 1/Γ(1−μ), gam2 = (gammi+gampl)/2, gam1 = (gammi−gampl)/(2μ)
  const gampl = 1 / gamma(1 + mu), gammi = 1 / gamma(1 - mu);
  const gam2 = (gammi + gampl) / 2;
  const gam1 = Math.abs(mu) < 0.01 ? -(EULER + -0.0420026350340952 * mu * mu + -0.0421977345555443 * mu ** 4) : (gammi - gampl) / (2 * mu);
  return { gam1, gam2, gampl, gammi };
}
/** J_ν(x), Y_ν(x) and their derivatives for x > 0 and ν ≥ 0. */
export function besselJY(x: number, nu: number): { j: number; y: number; jp: number; yp: number } {
  const nl = x < 2 ? Math.floor(nu + 0.5) : Math.max(0, Math.floor(nu - x + 1.5));
  const xmu = nu - nl, xmu2 = xmu * xmu, xi = 1 / x, xi2 = 2 * xi, w = xi2 / PI;
  let isign = 1, h = nu * xi; if (h < FPMIN) h = FPMIN;
  let b = xi2 * nu, d = 0, c = h;
  for (let i = 1; i < 100000; i++) {
    b += xi2; d = b - d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b - 1 / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = c * d; h = del * h; if (d < 0) isign = -isign;
    if (Math.abs(del - 1) < EPS) break;
  }
  let rjl = isign * FPMIN, rjpl = h * rjl; const rjl1 = rjl, rjp1 = rjpl;
  let fact = nu * xi;
  for (let l = nl; l >= 1; l--) { const t = fact * rjl + rjpl; fact -= xi; rjpl = fact * t - rjl; rjl = t; }
  if (rjl === 0) rjl = EPS;
  const f = rjpl / rjl;
  let rjmu: number, rymu: number, rymup: number, ry1: number;
  if (x < 2) {
    const x2 = 0.5 * x, pimu = PI * xmu;
    fact = Math.abs(pimu) < EPS ? 1 : pimu / Math.sin(pimu);
    d = -Math.log(x2); let e = xmu * d;
    const fact2 = Math.abs(e) < EPS ? 1 : Math.sinh(e) / e;
    const { gam1, gam2, gampl, gammi } = gams(xmu);
    let ff = 2 / PI * fact * (gam1 * Math.cosh(e) + gam2 * fact2 * d);
    e = Math.exp(e);
    let p = e / (gampl * PI), q = 1 / (e * PI * gammi);
    const pimu2 = 0.5 * pimu, fact3 = Math.abs(pimu2) < EPS ? 1 : Math.sin(pimu2) / pimu2;
    const r = PI * pimu2 * fact3 * fact3;
    c = 1; d = -x2 * x2;
    let sum = ff + r * q, sum1 = p;
    for (let i = 1; i < 10000; i++) {
      ff = (i * ff + p + q) / (i * i - xmu2);
      c *= d / i; p /= i - xmu; q /= i + xmu;
      const del = c * (ff + r * q); sum += del;
      sum1 += c * p - i * del;
      if (Math.abs(del) < (1 + Math.abs(sum)) * EPS) break;
    }
    rymu = -sum; ry1 = -sum1 * xi2; rymup = xmu * xi * rymu - ry1;
    rjmu = w / (rymup - f * rymu);
  } else {
    let a = 0.25 - xmu2, p = -0.5 * xi, q = 1;
    const br = 2 * x; let bi = 2;
    fact = a * xi / (p * p + q * q);
    let cr = br + q * fact, ci = bi + p * fact;
    let den = br * br + bi * bi, dr = br / den, di = -bi / den;
    let dlr = cr * dr - ci * di, dli = cr * di + ci * dr;
    let temp = p * dlr - q * dli; q = p * dli + q * dlr; p = temp;
    for (let i = 2; i < 100000; i++) {
      a += 2 * (i - 1); bi += 2;
      dr = a * dr + br; di = a * di + bi;
      if (Math.abs(dr) + Math.abs(di) < FPMIN) dr = FPMIN;
      fact = a / (cr * cr + ci * ci);
      cr = br + cr * fact; ci = bi - ci * fact;
      if (Math.abs(cr) + Math.abs(ci) < FPMIN) cr = FPMIN;
      den = dr * dr + di * di; dr /= den; di /= -den;
      dlr = cr * dr - ci * di; dli = cr * di + ci * dr;
      temp = p * dlr - q * dli; q = p * dli + q * dlr; p = temp;
      if (Math.abs(dlr - 1) + Math.abs(dli) < EPS) break;
    }
    const gam = (p - f) / q;
    rjmu = Math.sqrt(w / ((p - f) * gam + q));
    if (rjl < 0) rjmu = -rjmu;
    rymu = rjmu * gam; rymup = rymu * (p + q / gam); ry1 = xmu * xi * rymu - rymup;
  }
  const fc = rjmu / rjl;
  const j = rjl1 * fc, jp = rjp1 * fc;
  for (let i = 1; i <= nl; i++) { const t = (xmu + i) * xi2 * ry1 - rymu; rymu = ry1; ry1 = t; }
  return { j, y: rymu, jp, yp: nu * xi * rymu - ry1 };
}
/** I_ν(x), K_ν(x) and derivatives for x > 0 and ν ≥ 0. */
export function besselIK(x: number, nu: number): { i: number; k: number; ip: number; kp: number } {
  const nl = Math.floor(nu + 0.5), xmu = nu - nl, xmu2 = xmu * xmu, xi = 1 / x, xi2 = 2 * xi;
  let h = nu * xi; if (h < FPMIN) h = FPMIN;
  let b = xi2 * nu, d = 0, c = h;
  for (let i = 1; i < 100000; i++) {
    b += xi2; d = 1 / (b + d); c = b + 1 / c; const del = c * d; h = del * h;
    if (Math.abs(del - 1) < EPS) break;
  }
  let ril = FPMIN, ripl = h * ril; const ril1 = ril, rip1 = ripl;
  let fact = nu * xi;
  for (let l = nl; l >= 1; l--) { const t = fact * ril + ripl; fact -= xi; ripl = fact * t + ril; ril = t; }
  const f = ripl / ril;
  let rkmu: number, rk1: number;
  if (x < 2) {
    const x2 = 0.5 * x, pimu = PI * xmu;
    fact = Math.abs(pimu) < EPS ? 1 : pimu / Math.sin(pimu);
    d = -Math.log(x2); let e = xmu * d;
    const fact2 = Math.abs(e) < EPS ? 1 : Math.sinh(e) / e;
    const { gam1, gam2, gampl, gammi } = gams(xmu);
    let ff = fact * (gam1 * Math.cosh(e) + gam2 * fact2 * d);
    let sum = ff;
    e = Math.exp(e);
    let p = 0.5 * e / gampl, q = 0.5 / (e * gammi);
    c = 1; d = x2 * x2; let sum1 = p;
    for (let i = 1; i < 10000; i++) {
      ff = (i * ff + p + q) / (i * i - xmu2);
      c *= d / i; p /= i - xmu; q /= i + xmu;
      const del = c * ff; sum += del;
      sum1 += c * (p - i * ff);
      if (Math.abs(del) < Math.abs(sum) * EPS) break;
    }
    rkmu = sum; rk1 = sum1 * xi2;
  } else {
    b = 2 * (1 + x); d = 1 / b; h = d; let delh = d;
    let q1 = 0, q2 = 1; const a1 = 0.25 - xmu2; let q = a1; c = a1; let a = -a1;
    let s = 1 + q * delh;
    for (let i = 2; i < 100000; i++) {
      a -= 2 * (i - 1); c = -a * c / i;
      const qnew = (q1 - b * q2) / a; q1 = q2; q2 = qnew; q += c * qnew;
      b += 2; d = 1 / (b + a * d);
      delh = (b * d - 1) * delh; h += delh;
      const dels = q * delh; s += dels;
      if (Math.abs(dels / s) < EPS) break;
    }
    h = a1 * h;
    rkmu = Math.sqrt(PI / (2 * x)) * Math.exp(-x) / s;
    rk1 = rkmu * (xmu + x + 0.5 - h) * xi;
  }
  const rkmup = xmu * xi * rkmu - rk1;
  const rimu = xi / (f * rkmu - rkmup);
  const ri = rimu * ril1 / ril, rip = rimu * rip1 / ril;
  for (let i = 1; i <= nl; i++) { const t = (xmu + i) * xi2 * rk1 + rkmu; rkmu = rk1; rk1 = t; }
  return { i: ri, k: rkmu, ip: rip, kp: nu * xi * rkmu - rk1 };
}

const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-12;
/** Bessel function of the first kind J_ν(x). Real order; x < 0 only for integer ν. */
export function besselJ(nu: number, x: number): number {
  if (Number.isNaN(x) || Number.isNaN(nu)) return NaN;
  if (x === 0) return nu === 0 ? 1 : nu > 0 || isInt(nu) ? 0 : (isInt(nu) ? 0 : Infinity);
  if (x < 0) { if (!isInt(nu)) return NaN; return (Math.round(nu) % 2 === 0 ? 1 : -1) * besselJ(nu, -x); }
  if (nu >= 0) return besselJY(x, nu).j;
  if (isInt(nu)) return (Math.round(nu) % 2 === 0 ? 1 : -1) * besselJY(x, -nu).j;
  const m = -nu, r = besselJY(x, m);
  return Math.cos(m * PI) * r.j - Math.sin(m * PI) * r.y;
}
/** Bessel function of the second kind Y_ν(x), x > 0. */
export function besselY(nu: number, x: number): number {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN;
  if (nu >= 0) return besselJY(x, nu).y;
  if (isInt(nu)) return (Math.round(nu) % 2 === 0 ? 1 : -1) * besselJY(x, -nu).y;
  const m = -nu, r = besselJY(x, m);
  return Math.sin(m * PI) * r.j + Math.cos(m * PI) * r.y;
}
/** Modified Bessel function I_ν(x). */
export function besselI(nu: number, x: number): number {
  if (Number.isNaN(x) || Number.isNaN(nu)) return NaN;
  if (x === 0) return nu === 0 ? 1 : nu > 0 || isInt(nu) ? 0 : Infinity;
  if (x < 0) { if (!isInt(nu)) return NaN; return (Math.round(nu) % 2 === 0 ? 1 : -1) * besselI(nu, -x); }
  if (x > 700) return Infinity;
  if (nu >= 0) return besselIK(x, nu).i;
  if (isInt(nu)) return besselIK(x, -nu).i;
  const m = -nu, r = besselIK(x, m);
  return r.i + 2 / PI * Math.sin(m * PI) * r.k;
}
/** Modified Bessel function K_ν(x), x > 0. */
export function besselK(nu: number, x: number): number {
  if (!(x > 0)) return x === 0 ? Infinity : NaN;
  if (x > 700) return 0;
  return besselIK(x, Math.abs(nu)).k;
}
/** Spherical Bessel j_n(x) and y_n(x). */
export function sphericalJ(n: number, x: number): number {
  if (x === 0) return n === 0 ? 1 : 0;
  if (x < 0) return (Math.round(n) % 2 === 0 ? 1 : -1) * sphericalJ(n, -x);
  return Math.sqrt(PI / (2 * x)) * besselJY(x, n + 0.5).j;
}
export function sphericalY(n: number, x: number): number {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN;
  return Math.sqrt(PI / (2 * x)) * besselJY(x, n + 0.5).y;
}

// ---------- Airy functions ----------
const AI0 = 0.3550280538878172, AIP0 = 0.2588194037928068;
function airySeries(x: number) {
  const x3 = x * x * x;
  let tf = 1, tg = x, f = 1, g = x;
  for (let k = 0; k < 80; k++) {
    tf *= x3 / ((3 * k + 2) * (3 * k + 3)); tg *= x3 / ((3 * k + 3) * (3 * k + 4));
    f += tf; g += tg;
    if (Math.abs(tf) + Math.abs(tg) < 1e-18 * (Math.abs(f) + Math.abs(g))) break;
  }
  return { ai: AI0 * f - AIP0 * g, bi: Math.sqrt(3) * (AI0 * f + AIP0 * g) };
}
export function airy(x: number): { ai: number; bi: number } {
  if (Number.isNaN(x)) return { ai: NaN, bi: NaN };
  if (Math.abs(x) < 2) return airySeries(x);
  const ax = Math.abs(x), z = 2 / 3 * ax * Math.sqrt(ax);
  if (x > 0) {
    if (z > 700) return { ai: 0, bi: Infinity };
    const k = besselIK(z, 1 / 3), kk = besselIK(z, 2 / 3);
    // I_{−1/3} = I_{1/3} + (2/π) sin(π/3) K_{1/3}
    const im13 = k.i + 2 / PI * Math.sin(PI / 3) * k.k;
    void kk;
    return { ai: Math.sqrt(x / 3) * k.k / PI, bi: Math.sqrt(x / 3) * (im13 + k.i) };
  }
  const r = besselJY(z, 1 / 3);
  // J_{−1/3} = cos(π/3) J_{1/3} − sin(π/3) Y_{1/3}
  const jm = Math.cos(PI / 3) * r.j - Math.sin(PI / 3) * r.y;
  return { ai: Math.sqrt(ax) / 3 * (r.j + jm), bi: Math.sqrt(ax / 3) * (jm - r.j) };
}

// ---------- Orthogonal polynomials and Legendre functions ----------
export function legendreP(n: number, x: number): number {
  if (n === 0) return 1;
  let a = 1, b = x;
  for (let k = 1; k < n; k++) { const c = ((2 * k + 1) * x * b - k * a) / (k + 1); a = b; b = c; }
  return b;
}
/** Associated Legendre P_n^m(x) with the Condon–Shortley phase, |x| ≤ 1 (m ≥ 0, m ≤ n). */
export function legendrePm(n: number, m: number, x: number): number {
  if (m > n || m < 0) return 0;
  if (Math.abs(x) > 1) return NaN;
  let pmm = 1;
  if (m > 0) { const s = Math.sqrt((1 - x) * (1 + x)); let f = 1; for (let i = 1; i <= m; i++) { pmm *= -f * s; f += 2; } }
  if (n === m) return pmm;
  let pm1 = x * (2 * m + 1) * pmm;
  if (n === m + 1) return pm1;
  let pl = 0;
  for (let l = m + 2; l <= n; l++) { pl = (x * (2 * l - 1) * pm1 - (l + m - 1) * pmm) / (l - m); pmm = pm1; pm1 = pl; }
  return pl;
}
export function hermiteH(n: number, x: number): number {
  let a = 1, b = 2 * x;
  if (n === 0) return 1;
  for (let k = 1; k < n; k++) { const c = 2 * x * b - 2 * k * a; a = b; b = c; }
  return b;
}
export function laguerreL(n: number, x: number, alpha = 0): number {
  if (n === 0) return 1;
  let a = 1, b = 1 + alpha - x;
  for (let k = 1; k < n; k++) { const c = ((2 * k + 1 + alpha - x) * b - (k + alpha) * a) / (k + 1); a = b; b = c; }
  return b;
}
export function chebyshevT(n: number, x: number): number {
  if (n === 0) return 1;
  let a = 1, b = x;
  for (let k = 1; k < n; k++) { const c = 2 * x * b - a; a = b; b = c; }
  return b;
}
export function chebyshevU(n: number, x: number): number {
  if (n === 0) return 1;
  let a = 1, b = 2 * x;
  for (let k = 1; k < n; k++) { const c = 2 * x * b - a; a = b; b = c; }
  return b;
}

// ---------- Riemann zeta ----------
/** Riemann zeta function ζ(s) for complex s (Euler–Maclaurin; the functional equation for Re s < 0). Pole at s = 1. */
export function czeta(s: Cx): Cx {
  const [sr, si] = s;
  if (sr === 1 && si === 0) return [Infinity, NaN];
  if (sr < 0) {
    // ζ(s) = 2^s π^(s−1) sin(πs/2) Γ(1−s) ζ(1−s)
    if (si === 0 && Number.isInteger(sr) && sr % 2 === 0) return [0, 0];
    const one: Cx = [1 - sr, -si];
    const a = cexp(cmul(s, [Math.LN2, 0])), b = cexp(cmul([sr - 1, si], [Math.log(PI), 0]));
    const t = cmul(cmul(a, b), cmul(csin([PI * sr / 2, PI * si / 2]), cgamma(one)));
    return cmul(t, czeta(one));
  }
  const N = Math.max(12, Math.ceil(Math.hypot(sr, si) / 2) + 10);
  let sum: Cx = [0, 0];
  for (let k = 1; k < N; k++) {
    // k^(−s)
    const lk = Math.log(k), m = Math.exp(-sr * lk), ang = -si * lk;
    sum = [sum[0] + m * Math.cos(ang), sum[1] + m * Math.sin(ang)];
  }
  const lN = Math.log(N), Ns = cexp([-sr * lN, -si * lN]); // N^(−s)
  sum = cadd(sum, [0.5 * Ns[0], 0.5 * Ns[1]]);
  // N^(1−s)/(s−1) = N · N^(−s) / (s−1)
  sum = cadd(sum, cdiv([N * Ns[0], N * Ns[1]], [sr - 1, si]));
  // Σ B_2j/(2j)! · s(s+1)…(s+2j−2) · N^(−s−2j+1)
  let poch: Cx = s; // s(s+1)…(s+2j−2): starts as s for j = 1
  let pw: Cx = [Ns[0] / N, Ns[1] / N]; // N^(−s−1)
  let fact = 2; // (2j)!
  for (let j = 1; j <= 12; j++) {
    const term = cmul(poch, pw);
    const co = B2[j - 1] / fact;
    sum = cadd(sum, [co * term[0], co * term[1]]);
    poch = cmul(poch, cmul([sr + 2 * j - 1, si], [sr + 2 * j, si]));
    pw = [pw[0] / (N * N), pw[1] / (N * N)];
    fact *= (2 * j + 1) * (2 * j + 2);
  }
  return sum;
}
/** Real zeta ζ(x). */
export function zeta(x: number): number {
  if (x === 1) return Infinity;
  if (Number.isNaN(x)) return NaN;
  if (x > 60) return 1 + Math.pow(2, -x);
  if (x < 0 && Number.isInteger(x) && x % 2 === 0) return 0;
  return czeta([x, 0])[0];
}
/** Riemann–Siegel theta function θ(t). */
export function zetaTheta(t: number): number {
  const g = clgamma([0.25, t / 2]);
  return g[1] - t / 2 * Math.log(PI);
}
/** Hardy's Z function: real for real t, with the same zeros as ζ(1/2 + it). */
export function zetaZ(t: number): number {
  const z = czeta([0.5, t]), th = zetaTheta(t);
  const c = Math.cos(th), s = Math.sin(th);
  return z[0] * c - z[1] * s;
}
/** Zeros of Z(t) in (a, b), found by sign changes and bisection. */
export function zetaZeros(a: number, b: number, step = 0.25): number[] {
  const out: number[] = [];
  let t0 = a, z0 = zetaZ(a);
  for (let t = a + step; t <= b + 1e-9; t += step) {
    const z1 = zetaZ(t);
    if (z0 === 0 || z0 * z1 < 0) {
      let lo = t0, hi = t, flo = z0;
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, fm = zetaZ(m); if (fm * flo <= 0) hi = m; else { lo = m; flo = fm; } }
      out.push((lo + hi) / 2);
    }
    t0 = t; z0 = z1;
  }
  return out;
}

// ---------- Lambert W ----------
/** Lambert W: branch 0 (x ≥ −1/e) or branch −1 (−1/e ≤ x < 0). */
export function lambertW(x: number, branch: 0 | -1 = 0): number {
  const em = -Math.exp(-1);
  if (Number.isNaN(x) || x < em - 1e-15) return NaN;
  if (Math.abs(x - em) < 1e-15) return -1;
  let w: number;
  if (branch === 0) {
    if (x === 0) return 0;
    if (x < -0.25) { const p = Math.sqrt(2 * (Math.E * x + 1)); w = -1 + p - p * p / 3 + 11 / 72 * p ** 3; }
    else if (x < 3) w = Math.log1p(x) * (1 - Math.log1p(Math.log1p(x)) / (2 + Math.log1p(x)));
    else { const l1 = Math.log(x), l2 = Math.log(l1); w = l1 - l2 + l2 / l1; }
  } else {
    if (x >= 0) return NaN;
    if (x < -0.25) { const p = -Math.sqrt(2 * (Math.E * x + 1)); w = -1 + p - p * p / 3 + 11 / 72 * p ** 3; }
    else { const l1 = Math.log(-x), l2 = Math.log(-l1); w = l1 - l2 + l2 / l1; }
  }
  for (let i = 0; i < 50; i++) {
    const ew = Math.exp(w), f = w * ew - x;
    const d = ew * (w + 1) - (w + 2) * f / (2 * w + 2);
    if (d === 0) break;
    const dw = f / d; w -= dw;
    if (Math.abs(dw) < 1e-16 * (1 + Math.abs(w))) break;
  }
  return w;
}

// ---------- Elliptic integrals (modulus k, so m = k²) ----------
export function ellipticKE(k: number): { K: number; E: number } {
  const m = k * k;
  if (m > 1) return { K: NaN, E: NaN };
  if (m === 1) return { K: Infinity, E: 1 };
  let a = 1, b = Math.sqrt(1 - m), c = Math.abs(k), sum = 0.5 * m, p = 0.5;
  for (let i = 0; i < 40 && Math.abs(c) > 1e-17; i++) {
    const an = (a + b) / 2, cn = (a - b) / 2; b = Math.sqrt(a * b); a = an; c = cn;
    p *= 2; sum += p * c * c * 0.5 * 2 / 2;
  }
  // Σ 2^(n−1) c_n²: recomputed plainly for clarity
  let aa = 1, bb = Math.sqrt(1 - m), cc = Math.sqrt(m), s2 = 0.5 * cc * cc, pw = 0.5;
  for (let i = 0; i < 40 && Math.abs(cc) > 1e-17; i++) {
    const an = (aa + bb) / 2; cc = (aa - bb) / 2; bb = Math.sqrt(aa * bb); aa = an;
    pw *= 2; s2 += pw * cc * cc;
  }
  void sum;
  const K = PI / (2 * aa);
  return { K, E: K * (1 - s2) };
}

// ---------- sinc, Fresnel, exponential integrals ----------
export const sinc = (x: number) => (x === 0 ? 1 : Math.sin(x) / x);

let GL: { x: number[]; w: number[] } | null = null;
function gl16() {
  if (GL) return GL;
  const n = 16, x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(PI * (i + 0.75) / (n + 0.5)), dp = 1;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); }
      dp = n * (z * p1 - p2) / (z * z - 1);
      const dz = p1 / dp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * dp * dp));
  }
  return (GL = { x, w });
}
/** Fresnel integrals S(x) = ∫₀ˣ sin(πt²/2) dt and C(x) = ∫₀ˣ cos(πt²/2) dt, by composite Gauss–Legendre. */
export function fresnel(x: number): { S: number; C: number } {
  if (Number.isNaN(x)) return { S: NaN, C: NaN };
  const ax = Math.abs(x), sg = x < 0 ? -1 : 1;
  if (ax > 1e4) return { S: sg * 0.5, C: sg * 0.5 };
  const { x: gx, w: gw } = gl16();
  // panels end where the phase πt²/2 has grown by about 1.5 radians
  const panels = Math.max(1, Math.ceil(PI * ax * ax / 2 / 1.5));
  // uniform panels in t² keep the phase step even: t = sqrt(u)
  let S = 0, C = 0;
  const u1 = ax * ax;
  for (let p = 0; p < panels; p++) {
    const ua = u1 * p / panels, ub = u1 * (p + 1) / panels;
    const ta = Math.sqrt(ua), tb = Math.sqrt(ub), mid = (ta + tb) / 2, half = (tb - ta) / 2;
    for (let i = 0; i < 16; i++) {
      const t = mid + half * gx[i], ph = PI * t * t / 2;
      S += half * gw[i] * Math.sin(ph); C += half * gw[i] * Math.cos(ph);
    }
  }
  return { S: sg * S, C: sg * C };
}
/** E1(x) = ∫ₓ^∞ e^(−t)/t dt for x > 0. */
export function expint1(x: number): number {
  if (!(x > 0)) return x === 0 ? Infinity : NaN;
  if (x > 700) return 0;
  if (x <= 1) {
    let sum = 0, term = 1;
    for (let k = 1; k < 60; k++) { term *= -x / k; sum -= term / k; if (Math.abs(term / k) < 1e-18) break; }
    return -EULER - Math.log(x) + sum;
  }
  let b = x + 1, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) {
    const a = -i * i; b += 2; d = 1 / (a * d + b); c = b + a / c;
    const del = c * d; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  return h * Math.exp(-x);
}
/** Exponential integral Ei(x), principal value for x > 0. */
export function expintEi(x: number): number {
  if (x === 0) return -Infinity;
  if (x < 0) return -expint1(-x);
  if (x > 700) return Infinity;
  let sum = 0, term = 1;
  for (let k = 1; k < 3000; k++) { term *= x / k; sum += term / k; if (term / k < sum * 1e-17) break; }
  return EULER + Math.log(x) + sum;
}
