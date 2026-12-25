// Linear stability of classic flows. Closed-form dispersion relations for Rayleigh-Taylor (with surface tension),
// Kelvin-Helmholtz (with gravity and surface tension) and Rayleigh-Plateau (inviscid jet); Chebyshev collocation
// eigenvalue problems for Rayleigh-Benard onset (rigid or free walls), Taylor-Couette onset (axisymmetric, any gap)
// and the Orr-Sommerfeld equation for plane Poiseuille flow. No DOM.
// Sources: Chandrasekhar, S. (1961), Hydrodynamic and Hydromagnetic Stability (Oxford): RT and KH dispersion relations
// (ch. X and XI), Rayleigh-Benard critical values (ch. II), Couette flow equations (ch. VII); Rayleigh (1879) for the
// jet; Drazin and Reid (2004), Hydrodynamic Stability; Orszag, S. A. (1971), J. Fluid Mech. 50, 689 (Re_c = 5772.22);
// Trefethen, L. N. (2000), Spectral Methods in MATLAB (Chebyshev matrices, clamped fourth derivative, program 40).

// ---------- closed forms ----------
/** Rayleigh-Taylor: heavy fluid rho_h above light rho_l, gravity g, surface tension sigma. Growth rate n(k), 1/s. */
export function rtGrowth(k: number, rh: number, rl: number, g: number, sigma: number): number {
  const v = (rh - rl) * g * k / (rh + rl) - sigma * k ** 3 / (rh + rl);
  return v > 0 ? Math.sqrt(v) : 0;
}
export function rtSummary(rh: number, rl: number, g: number, sigma: number) {
  const A = (rh - rl) / (rh + rl);
  if (!(rh > rl)) return { A, unstable: false, kc: 0, kmax: 0, nmax: 0, lmax: 0 };
  if (sigma <= 0) return { A, unstable: true, kc: Infinity, kmax: Infinity, nmax: Infinity, lmax: 0 };
  const kc = Math.sqrt((rh - rl) * g / sigma), kmax = kc / Math.sqrt(3);
  return { A, unstable: true, kc, kmax, nmax: rtGrowth(kmax, rh, rl, g, sigma), lmax: 2 * Math.PI / kmax };
}

/**
 * Kelvin-Helmholtz: lower fluid (rho1, U1) under upper fluid (rho2, U2), gravity g, surface tension sigma.
 * omega = k (rho1 U1 + rho2 U2)/(rho1 + rho2) +- sqrt(D), D = (g k (rho1 - rho2) + sigma k^3)/(rho1 + rho2)
 * - k^2 rho1 rho2 (U1 - U2)^2 / (rho1 + rho2)^2. Unstable where D < 0; growth rate sqrt(-D).
 */
export function khGrowth(k: number, r1: number, U1: number, r2: number, U2: number, g: number, sigma: number) {
  const s = r1 + r2, D = (g * k * (r1 - r2) + sigma * k ** 3) / s - k * k * r1 * r2 * (U1 - U2) ** 2 / (s * s);
  return { growth: D < 0 ? Math.sqrt(-D) : 0, phase: (r1 * U1 + r2 * U2) / s, D };
}
/** Smallest velocity jump that can drive KH: dU^2 = 2 (rho1 + rho2)/(rho1 rho2) sqrt(g sigma (rho1 - rho2)). */
export function khMinShear(r1: number, r2: number, g: number, sigma: number): { dU: number; k: number } {
  if (r1 < r2) return { dU: 0, k: 0 }; // light under heavy: already Rayleigh-Taylor unstable
  const gs = g * (r1 - r2);
  if (sigma <= 0 || gs <= 0) return { dU: 0, k: sigma <= 0 && gs > 0 ? Infinity : 0 };
  return { dU: Math.sqrt(2 * (r1 + r2) / (r1 * r2) * Math.sqrt(gs * sigma)), k: Math.sqrt(gs / sigma) };
}

/** Modified Bessel functions I0, I1 by their power series (fine for |x| < 30). */
export function besselI(nu: 0 | 1, x: number): number {
  let term = nu === 0 ? 1 : x / 2, sum = term; const q = x * x / 4;
  for (let m = 1; m < 200; m++) { term *= q / (m * (m + nu)); sum += term; if (Math.abs(term) < 1e-17 * Math.abs(sum)) break; }
  return sum;
}
/** Rayleigh-Plateau, inviscid jet: omega^2 = sigma / (rho a^3) x I1(x)/I0(x) (1 - x^2), x = k a. Returns omega sqrt(rho a^3/sigma). */
export function rpGrowthNd(x: number): number { if (!(x > 0 && x < 1)) return 0; return Math.sqrt(x * besselI(1, x) / besselI(0, x) * (1 - x * x)); }
export function rpFastest(): { x: number; w: number } {
  let a = 0.3, b = 0.95; const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a);
  for (let i = 0; i < 80; i++) { if (rpGrowthNd(c) > rpGrowthNd(d)) { b = d; d = c; c = b - gr * (b - a); } else { a = c; c = d; d = a + gr * (b - a); } }
  const x = (a + b) / 2; return { x, w: rpGrowthNd(x) };
}
/** Jet of radius a (m), density rho, surface tension sigma, speed U, initial disturbance eps (m). */
export function rpJet(a: number, rho: number, sigma: number, U: number, eps: number) {
  const f = rpFastest(), tc = Math.sqrt(rho * a ** 3 / sigma), w = f.w / tc, lambda = 2 * Math.PI * a / f.x;
  const drop = 2 * Math.cbrt(3 * a * a * lambda / 4), tb = Math.log(a / eps) / w;
  return { x: f.x, wNd: f.w, w, tc, lambda, drop, tb, Lb: U * tb, freq: U / lambda, We: rho * U * U * a / sigma };
}

// ---------- dense linear algebra (real and complex) ----------
/** Chebyshev points x_j = cos(pi j/N) and differentiation matrix (Trefethen, cheb.m), row-major (N+1)^2. */
export function cheb(N: number): { x: Float64Array; D: Float64Array } {
  const n = N + 1, x = new Float64Array(n), D = new Float64Array(n * n);
  for (let j = 0; j < n; j++) x[j] = Math.cos(Math.PI * j / N);
  const c = (j: number) => (j === 0 || j === N ? 2 : 1) * (j % 2 ? -1 : 1);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) if (i !== j) { const v = c(i) / c(j) / (x[i] - x[j]); D[i * n + j] = v; s += v; } D[i * n + i] = -s; }
  return { x, D };
}
export function matmul(A: Float64Array, B: Float64Array, n: number): Float64Array {
  const C = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const a = A[i * n + k]; if (a === 0) continue; for (let j = 0; j < n; j++) C[i * n + j] += a * B[k * n + j]; }
  return C;
}
/** LU with partial pivoting, in place. Returns pivots; throws on a singular matrix. */
export function lu(A: Float64Array, n: number): Int32Array {
  const p = new Int32Array(n);
  for (let k = 0; k < n; k++) {
    let m = k, mv = Math.abs(A[k * n + k]); for (let i = k + 1; i < n; i++) { const v = Math.abs(A[i * n + k]); if (v > mv) { mv = v; m = i; } }
    if (mv === 0) throw new Error('singular'); p[k] = m;
    if (m !== k) for (let j = k; j < n; j++) { const t = A[k * n + j]; A[k * n + j] = A[m * n + j]; A[m * n + j] = t; }
    const d = A[k * n + k];
    for (let i = k + 1; i < n; i++) { const f = (A[i * n + k] /= d); if (f !== 0) for (let j = k + 1; j < n; j++) A[i * n + j] -= f * A[k * n + j]; }
  }
  return p;
}
export function luSolve(A: Float64Array, p: Int32Array, b: Float64Array, n: number): Float64Array {
  const x = Float64Array.from(b);
  for (let k = 0; k < n; k++) { if (p[k] !== k) { const t = x[k]; x[k] = x[p[k]]; x[p[k]] = t; } for (let i = k + 1; i < n; i++) x[i] -= A[i * n + k] * x[k]; }
  for (let i = n - 1; i >= 0; i--) { let s = x[i]; for (let j = i + 1; j < n; j++) s -= A[i * n + j] * x[j]; x[i] = s / A[i * n + i]; }
  return x;
}

/** Complex matrix as separate real and imaginary row-major arrays. */
export type CMat = { re: Float64Array; im: Float64Array; n: number };
/** Solve A X = B for complex A (n x n) and B (n x n), Gaussian elimination with partial pivoting. */
export function csolveMat(A: CMat, B: CMat): CMat {
  const n = A.n, ar = Float64Array.from(A.re), ai = Float64Array.from(A.im), br = Float64Array.from(B.re), bi = Float64Array.from(B.im);
  for (let k = 0; k < n; k++) {
    let m = k, mv = Math.hypot(ar[k * n + k], ai[k * n + k]); for (let i = k + 1; i < n; i++) { const v = Math.hypot(ar[i * n + k], ai[i * n + k]); if (v > mv) { mv = v; m = i; } }
    if (mv === 0) throw new Error('singular');
    if (m !== k) for (let j = 0; j < n; j++) { let t = ar[k * n + j]; ar[k * n + j] = ar[m * n + j]; ar[m * n + j] = t; t = ai[k * n + j]; ai[k * n + j] = ai[m * n + j]; ai[m * n + j] = t; t = br[k * n + j]; br[k * n + j] = br[m * n + j]; br[m * n + j] = t; t = bi[k * n + j]; bi[k * n + j] = bi[m * n + j]; bi[m * n + j] = t; }
    const dr = ar[k * n + k], di = ai[k * n + k], dd = dr * dr + di * di;
    for (let i = k + 1; i < n; i++) {
      const xr = ar[i * n + k], xi = ai[i * n + k]; if (xr === 0 && xi === 0) continue;
      const fr = (xr * dr + xi * di) / dd, fi = (xi * dr - xr * di) / dd;
      for (let j = k; j < n; j++) { const ur = ar[k * n + j], ui = ai[k * n + j]; ar[i * n + j] -= fr * ur - fi * ui; ai[i * n + j] -= fr * ui + fi * ur; }
      for (let j = 0; j < n; j++) { const ur = br[k * n + j], ui = bi[k * n + j]; br[i * n + j] -= fr * ur - fi * ui; bi[i * n + j] -= fr * ui + fi * ur; }
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    const dr = ar[i * n + i], di = ai[i * n + i], dd = dr * dr + di * di;
    for (let j = 0; j < n; j++) {
      let sr = br[i * n + j], si = bi[i * n + j];
      for (let k = i + 1; k < n; k++) { const xr = ar[i * n + k], xi = ai[i * n + k], yr = br[k * n + j], yi = bi[k * n + j]; sr -= xr * yr - xi * yi; si -= xr * yi + xi * yr; }
      br[i * n + j] = (sr * dr + si * di) / dd; bi[i * n + j] = (si * dr - sr * di) / dd;
    }
  }
  return { re: br, im: bi, n };
}

/** Eigenvalues of a complex matrix: Householder reduction to Hessenberg form, then shifted QR with Givens rotations. */
export function ceig(M: CMat): { re: number; im: number }[] {
  const n = M.n, hr = Float64Array.from(M.re), hi = Float64Array.from(M.im), I = (i: number, j: number) => i * n + j;
  for (let k = 0; k < n - 2; k++) {
    let nrm = 0; for (let i = k + 1; i < n; i++) nrm += hr[I(i, k)] ** 2 + hi[I(i, k)] ** 2; nrm = Math.sqrt(nrm); if (nrm === 0) continue;
    const x0r = hr[I(k + 1, k)], x0i = hi[I(k + 1, k)], a0 = Math.hypot(x0r, x0i), pr = a0 ? x0r / a0 : 1, pi = a0 ? x0i / a0 : 0;
    const vr = new Float64Array(n), vi = new Float64Array(n);
    for (let i = k + 1; i < n; i++) { vr[i] = hr[I(i, k)]; vi[i] = hi[I(i, k)]; }
    vr[k + 1] += pr * nrm; vi[k + 1] += pi * nrm; // v = x + e^{i arg x0} |x| e1
    let vn = 0; for (let i = k + 1; i < n; i++) vn += vr[i] ** 2 + vi[i] ** 2; vn = Math.sqrt(vn); if (vn === 0) continue;
    for (let i = k + 1; i < n; i++) { vr[i] /= vn; vi[i] /= vn; }
    for (let j = k; j < n; j++) { let sr = 0, si = 0; for (let i = k + 1; i < n; i++) { const a = hr[I(i, j)], b = hi[I(i, j)]; sr += vr[i] * a + vi[i] * b; si += vr[i] * b - vi[i] * a; } for (let i = k + 1; i < n; i++) { hr[I(i, j)] -= 2 * (vr[i] * sr - vi[i] * si); hi[I(i, j)] -= 2 * (vr[i] * si + vi[i] * sr); } }
    for (let i = 0; i < n; i++) { let sr = 0, si = 0; for (let j = k + 1; j < n; j++) { const a = hr[I(i, j)], b = hi[I(i, j)]; sr += a * vr[j] - b * vi[j]; si += a * vi[j] + b * vr[j]; } for (let j = k + 1; j < n; j++) { hr[I(i, j)] -= 2 * (sr * vr[j] + si * vi[j]); hi[I(i, j)] -= 2 * (si * vr[j] - sr * vi[j]); } }
    for (let i = k + 2; i < n; i++) { hr[I(i, k)] = 0; hi[I(i, k)] = 0; }
  }
  const out: { re: number; im: number }[] = [];
  let hiI = n - 1, iter = 0;
  const cs = new Float64Array(4 * n);
  while (hiI >= 0) {
    if (hiI === 0) { out.push({ re: hr[0], im: hi[0] }); break; }
    let l = hiI;
    for (; l > 0; l--) { const s = Math.hypot(hr[I(l, l)], hi[I(l, l)]) + Math.hypot(hr[I(l - 1, l - 1)], hi[I(l - 1, l - 1)]); if (Math.hypot(hr[I(l, l - 1)], hi[I(l, l - 1)]) <= 1e-15 * (s || 1)) { hr[I(l, l - 1)] = 0; hi[I(l, l - 1)] = 0; break; } }
    if (l === hiI) { out.push({ re: hr[I(hiI, hiI)], im: hi[I(hiI, hiI)] }); hiI--; iter = 0; continue; }
    if (++iter > 60 * n) throw new Error('QR did not converge');
    // Wilkinson shift from the trailing 2x2 block
    const ar = hr[I(hiI - 1, hiI - 1)], ai = hi[I(hiI - 1, hiI - 1)], br = hr[I(hiI - 1, hiI)], bi = hi[I(hiI - 1, hiI)], cr = hr[I(hiI, hiI - 1)], ci = hi[I(hiI, hiI - 1)], dr = hr[I(hiI, hiI)], di = hi[I(hiI, hiI)];
    let mr: number, mi: number;
    if (iter % 11 === 10) { mr = dr + Math.abs(cr) * 0.75; mi = di + Math.abs(ci) * 0.75; }
    else {
      const tr = (ar + dr) / 2, ti = (ai + di) / 2, hr2 = (ar - dr) / 2, hi2 = (ai - di) / 2;
      const zr = hr2 * hr2 - hi2 * hi2 + (br * cr - bi * ci), zi = 2 * hr2 * hi2 + (br * ci + bi * cr);
      const zm = Math.hypot(zr, zi), sr = Math.sqrt((zm + zr) / 2), si = (zi >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, (zm - zr) / 2));
      const m1r = tr + sr, m1i = ti + si, m2r = tr - sr, m2i = ti - si;
      if (Math.hypot(m1r - dr, m1i - di) < Math.hypot(m2r - dr, m2i - di)) { mr = m1r; mi = m1i; } else { mr = m2r; mi = m2i; }
    }
    for (let j = l; j <= hiI; j++) { hr[I(j, j)] -= mr; hi[I(j, j)] -= mi; }
    for (let j = l; j < hiI; j++) {
      const xr = hr[I(j, j)], xi = hi[I(j, j)], yr = hr[I(j + 1, j)], yi = hi[I(j + 1, j)], r = Math.sqrt(xr * xr + xi * xi + yr * yr + yi * yi);
      const c_r = r ? xr / r : 1, c_i = r ? xi / r : 0, s_r = r ? yr / r : 0, s_i = r ? yi / r : 0;
      cs[4 * j] = c_r; cs[4 * j + 1] = c_i; cs[4 * j + 2] = s_r; cs[4 * j + 3] = s_i;
      for (let k = j; k <= hiI; k++) {
        const pr = hr[I(j, k)], pi = hi[I(j, k)], qr = hr[I(j + 1, k)], qi = hi[I(j + 1, k)];
        hr[I(j, k)] = c_r * pr + c_i * pi + s_r * qr + s_i * qi; hi[I(j, k)] = c_r * pi - c_i * pr + s_r * qi - s_i * qr;
        hr[I(j + 1, k)] = -(s_r * pr - s_i * pi) + (c_r * qr - c_i * qi); hi[I(j + 1, k)] = -(s_r * pi + s_i * pr) + (c_r * qi + c_i * qr);
      }
    }
    for (let j = l; j < hiI; j++) {
      const c_r = cs[4 * j], c_i = cs[4 * j + 1], s_r = cs[4 * j + 2], s_i = cs[4 * j + 3];
      for (let k = l; k <= Math.min(j + 2, hiI); k++) {
        const pr = hr[I(k, j)], pi = hi[I(k, j)], qr = hr[I(k, j + 1)], qi = hi[I(k, j + 1)];
        hr[I(k, j)] = (pr * c_r - pi * c_i) + (qr * s_r - qi * s_i); hi[I(k, j)] = (pr * c_i + pi * c_r) + (qr * s_i + qi * s_r);
        hr[I(k, j + 1)] = -(pr * s_r + pi * s_i) + (qr * c_r + qi * c_i); hi[I(k, j + 1)] = -(pi * s_r - pr * s_i) + (qi * c_r - qr * c_i);
      }
    }
    for (let j = l; j <= hiI; j++) { hr[I(j, j)] += mr; hi[I(j, j)] += mi; }
  }
  return out;
}

// ---------- Rayleigh-Benard ----------
export type Wall = 'rigid' | 'free';
/** Critical Rayleigh number at wavenumber k (in units of 1/d) for the given walls, by inverse iteration. */
export function rbRayleigh(k: number, bottom: Wall, top: Wall, N = 36): { Ra: number; z: number[]; W: number[]; T: number[] } {
  const { x, D } = cheb(N), n = N + 1;
  const D1 = D.map((v) => 2 * v), D2 = matmul(D1, D1, n); // z = (x + 1)/2 in [0, 1]
  const Lm = Float64Array.from(D2); for (let i = 0; i < n; i++) Lm[i * n + i] -= k * k;
  const A1 = Lm.map((v) => -v); for (let j = 0; j < n; j++) { A1[j] = j === 0 ? 1 : 0; A1[N * n + j] = j === N ? 1 : 0; }
  const A2 = matmul(Lm, Lm, n);
  // row 0 is x = 1 (top), row N is x = -1 (bottom)
  for (let j = 0; j < n; j++) {
    A2[j] = j === 0 ? 1 : 0; A2[N * n + j] = j === N ? 1 : 0;
    A2[1 * n + j] = top === 'rigid' ? D1[j] : D2[j];
    A2[(N - 1) * n + j] = bottom === 'rigid' ? D1[N * n + j] : D2[N * n + j];
  }
  const p1 = lu(A1, n), p2 = lu(A2, n);
  let W = new Float64Array(n); for (let i = 0; i < n; i++) W[i] = 1 - x[i] * x[i];
  let lam = 0, T = new Float64Array(n);
  for (let it = 0; it < 300; it++) {
    const rhs1 = Float64Array.from(W); rhs1[0] = 0; rhs1[N] = 0;
    T = luSolve(A1, p1, rhs1, n);
    const rhs2 = T.map((v) => k * k * v); rhs2[0] = rhs2[1] = rhs2[N - 1] = rhs2[N] = 0;
    const Wn = luSolve(A2, p2, rhs2, n);
    let num = 0, den = 0, nn = 0; for (let i = 0; i < n; i++) { num += Wn[i] * W[i]; den += W[i] * W[i]; nn += Wn[i] * Wn[i]; }
    const l2 = num / den, nrm = Math.sqrt(nn); W = Wn.map((v) => v / nrm);
    if (Math.abs(l2 - lam) < 1e-14 * Math.abs(l2)) { lam = l2; break; }
    lam = l2;
  }
  const z = Array.from(x, (v) => (v + 1) / 2); let wm = 0, tm = 0; for (let i = 0; i < n; i++) { wm = Math.max(wm, Math.abs(W[i])); tm = Math.max(tm, Math.abs(T[i])); }
  return { Ra: 1 / lam, z, W: Array.from(W, (v) => v / wm), T: Array.from(T, (v) => v / (tm || 1)) };
}
/** Golden-section minimum of f over [a, b]. */
export function goldenMin(f: (x: number) => number, a: number, b: number, tol = 1e-9): { x: number; f: number } {
  const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = f(c), fd = f(d);
  while (Math.abs(b - a) > tol * (Math.abs(a) + Math.abs(b) + 1e-12)) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = f(d); } }
  const x = (a + b) / 2; return { x, f: f(x) };
}
export function rbCritical(bottom: Wall, top: Wall, N = 36) { const m = goldenMin((k) => rbRayleigh(k, bottom, top, N).Ra, 1.5, 4.5, 1e-10); return { k: m.x, Ra: m.f }; }

// ---------- Taylor-Couette ----------
/**
 * Axisymmetric onset between cylinders, radius ratio eta = R1/R2, rotation ratio mu = Omega2/Omega1, gap d = 1,
 * nu = 1. Marginal equations (Chandrasekhar 1961, ch. VII): (DD* - k^2)^2 u = 2 k^2 Omega(r) v,
 * (DD* - k^2) v = 2 A u, Omega = A + B/r^2, u = Du = v = 0 at the walls. Returns the inner Reynolds number
 * Re = Omega1 R1 d / nu and the Taylor number Ta = -4 A Omega1 d^4 / nu^2 at wavenumber k.
 */
export function tcReynolds(k: number, eta: number, mu: number, N = 32): { Re: number; Ta: number; r: number[]; u: number[]; v: number[] } | null {
  const { x, D } = cheb(N), n = N + 1, R1 = eta / (1 - eta), R2 = 1 / (1 - eta);
  const r = Array.from(x, (t) => R1 + (t + 1) / 2);
  const D1 = D.map((v) => 2 * v), D2 = matmul(D1, D1, n);
  const L = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L[i * n + j] = D2[i * n + j] + D1[i * n + j] / r[i] - (i === j ? 1 / (r[i] * r[i]) + k * k : 0);
  const Ah = (mu * R2 * R2 - R1 * R1) / (R2 * R2 - R1 * R1), Bh = R1 * R1 * R2 * R2 * (1 - mu) / (R2 * R2 - R1 * R1);
  const Om = r.map((rr) => Ah + Bh / (rr * rr));
  const Av = Float64Array.from(L); for (let j = 0; j < n; j++) { Av[j] = j === 0 ? 1 : 0; Av[N * n + j] = j === N ? 1 : 0; }
  const Au = matmul(L, L, n); for (let j = 0; j < n; j++) { Au[j] = j === 0 ? 1 : 0; Au[N * n + j] = j === N ? 1 : 0; Au[n + j] = D1[j]; Au[(N - 1) * n + j] = D1[N * n + j]; }
  let pv: Int32Array, pu: Int32Array; try { pv = lu(Av, n); pu = lu(Au, n); } catch { return null; }
  let u = new Float64Array(n); for (let i = 0; i < n; i++) u[i] = (1 - x[i] * x[i]) ** 2;
  let lam = 0, v = new Float64Array(n);
  for (let it = 0; it < 400; it++) {
    const b = u.map((val) => 2 * Ah * val); b[0] = 0; b[N] = 0; v = luSolve(Av, pv, b, n);
    const c = v.map((val, i) => 2 * k * k * Om[i] * val); c[0] = c[1] = c[N - 1] = c[N] = 0;
    const un = luSolve(Au, pu, c, n);
    let num = 0, den = 0, nn = 0; for (let i = 0; i < n; i++) { num += un[i] * u[i]; den += u[i] * u[i]; nn += un[i] * un[i]; }
    const l2 = num / den, nrm = Math.sqrt(nn) * Math.sign(un[N >> 1] || 1); u = un.map((val) => val / nrm);
    if (Math.abs(l2 - lam) < 1e-13 * Math.abs(l2)) { lam = l2; break; }
    lam = l2;
  }
  if (!(lam > 0)) return null;
  const O1 = Math.sqrt(1 / lam); let um = 0, vm = 0; for (let i = 0; i < n; i++) { um = Math.max(um, Math.abs(u[i])); vm = Math.max(vm, Math.abs(v[i])); }
  return { Re: O1 * R1, Ta: -4 * Ah * O1 * O1, r, u: Array.from(u, (t) => t / um), v: Array.from(v, (t) => t / (vm || 1)) };
}
export function tcCritical(eta: number, mu: number, N = 32): { k: number; Re: number; Ta: number } | null {
  if (mu >= eta * eta) return null; // Rayleigh stable
  const m = goldenMin((k) => tcReynolds(k, eta, mu, N)?.Re ?? Infinity, 1.5, 6, 1e-9);
  if (!Number.isFinite(m.f)) return null;
  const r = tcReynolds(m.x, eta, mu, N)!; return { k: m.x, Re: r.Re, Ta: r.Ta };
}

// ---------- Orr-Sommerfeld, plane Poiseuille U = 1 - y^2 ----------
/** Matrices A, B with A v = c B v on interior Chebyshev points (clamped walls via the (1 - x^2) trick). */
export function osMatrices(alpha: number, Re: number, N: number): { A: CMat; B: CMat; x: Float64Array } {
  const { x, D } = cheb(N), n = N + 1, D2 = matmul(D, D, n), D3 = matmul(D2, D, n), D4 = matmul(D3, D, n);
  // clamped fourth derivative: (diag(1 - x^2) D^4 - 8 diag(x) D^3 - 12 D^2) diag(1/(1 - x^2)) on interior points
  const m = N - 1, A = { re: new Float64Array(m * m), im: new Float64Array(m * m), n: m }, B = { re: new Float64Array(m * m), im: new Float64Array(m * m), n: m };
  const a2 = alpha * alpha, iaR = 1 / (alpha * Re);
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
    const s = 1 / (1 - x[j] * x[j]), d4 = ((1 - x[i] * x[i]) * D4[i * n + j] - 8 * x[i] * D3[i * n + j] - 12 * D2[i * n + j]) * s, d2 = D2[i * n + j], id = (i - 1) * m + (j - 1), dl = i === j ? 1 : 0;
    const U = 1 - x[i] * x[i];
    B.re[id] = d2 - a2 * dl;
    // A = U (D2 - a^2) - U'' - (1/(i alpha Re)) (D4 - 2 a^2 D2 + a^4) ;  -1/(i aR) = +i/(aR)
    A.re[id] = U * (d2 - a2 * dl) + 2 * dl;
    A.im[id] = iaR * (d4 - 2 * a2 * d2 + a2 * a2 * dl);
  }
  return { A, B, x };
}
/** All eigenvalues c = c_r + i c_i of the Orr-Sommerfeld problem, sorted by c_i descending. */
export function osSpectrum(alpha: number, Re: number, N = 80): { re: number; im: number }[] {
  const { A, B } = osMatrices(alpha, Re, N), M = csolveMat(B, A);
  return ceig(M).sort((p, q) => q.im - p.im);
}
export const osLeast = (alpha: number, Re: number, N = 80) => osSpectrum(alpha, Re, N)[0];
/** Neutral Reynolds number at alpha (where the least stable c_i crosses 0), by secant in log Re. */
export function osNeutralRe(alpha: number, N = 80, guess = 6000): number | null {
  let r0 = Math.log(guess * 0.9), r1 = Math.log(guess * 1.1), f0 = osLeast(alpha, Math.exp(r0), N).im, f1 = osLeast(alpha, Math.exp(r1), N).im;
  for (let it = 0; it < 40; it++) {
    if (f1 === f0) break; const r2 = r1 - f1 * (r1 - r0) / (f1 - f0); if (!Number.isFinite(r2) || r2 > Math.log(1e7) || r2 < Math.log(50)) return null;
    r0 = r1; f0 = f1; r1 = r2; f1 = osLeast(alpha, Math.exp(r1), N).im; if (Math.abs(r1 - r0) < 1e-11) break;
  }
  return Math.abs(f1) < 1e-9 ? Math.exp(r1) : null;
}
export function osCritical(N = 80): { alpha: number; Re: number; c: number } {
  let g = 5772; const m = goldenMin((a) => { const r = osNeutralRe(a, N, g); if (r) g = r; return r ?? Infinity; }, 0.95, 1.1, 1e-8);
  return { alpha: m.x, Re: m.f, c: osLeast(m.x, m.f, N).re };
}
