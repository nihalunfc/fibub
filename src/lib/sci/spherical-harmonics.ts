// Spherical harmonics for maps on the sphere: fully normalised Legendre functions by a stable recursion, Y_lm (complex and
// real), exact quadrature (Gauss-Legendre rings or equiangular rings with Clenshaw-Curtis-type weights, FFT around each
// ring), a_lm, angular power spectrum C_l, band limits and filters, rotation by Wigner D, Gaussian random maps from a C_l,
// and a Mollweide projection. Convention: Y_lm = P_lm(cos theta) e^{i m phi} with the Condon-Shortley phase, orthonormal
// over the unit sphere, the same as scipy.special.sph_harm. Plain TypeScript, no DOM.
export const idx = (l: number, m: number) => (l * (l + 1)) / 2 + m;
export const nAlm = (lmax: number) => ((lmax + 1) * (lmax + 2)) / 2;

/** P_lm(x), l = 0..lmax, m = 0..l, fully normalised (sphere integral of |Y|^2 is 1), Condon-Shortley phase included. */
export function plm(lmax: number, x: number, out = new Float64Array(nAlm(lmax))): Float64Array {
  const s = Math.sqrt(Math.max(0, (1 - x) * (1 + x)));
  let pmm = Math.sqrt(1 / (4 * Math.PI));
  for (let m = 0; m <= lmax; m++) {
    if (m > 0) pmm *= -Math.sqrt((2 * m + 1) / (2 * m)) * s;
    out[idx(m, m)] = pmm;
    if (m + 1 <= lmax) {
      let p1 = x * Math.sqrt(2 * m + 3) * pmm, p0 = pmm; out[idx(m + 1, m)] = p1;
      for (let l = m + 2; l <= lmax; l++) {
        const a = Math.sqrt(((4 * l * l - 1) / (l * l - m * m))), b = Math.sqrt(((l - 1) * (l - 1) - m * m) / (4 * (l - 1) * (l - 1) - 1));
        const p2 = a * (x * p1 - b * p0); out[idx(l, m)] = p2; p0 = p1; p1 = p2;
      }
    }
  }
  return out;
}
/** Complex Y_lm(theta, phi), any m from -l to l. theta is the colatitude. */
export function ylm(l: number, m: number, theta: number, phi: number): [number, number] {
  const am = Math.abs(m); if (am > l) return [0, 0];
  const p = plm(l, Math.cos(theta))[idx(l, am)];
  const c = Math.cos(am * phi), s = Math.sin(am * phi);
  if (m >= 0) return [p * c, p * s];
  const sg = am % 2 ? -1 : 1; return [sg * p * c, -sg * p * s]; // Y_{l,-m} = (-1)^m conj(Y_lm)
}
/** Real harmonic: m > 0 cosine-like, m < 0 sine-like, m = 0 zonal (orthonormal; sqrt 2 factors; Condon-Shortley phase removed). */
export function realYlm(l: number, m: number, theta: number, phi: number): number {
  const am = Math.abs(m), p = plm(l, Math.cos(theta))[idx(l, am)] * (am % 2 ? -1 : 1);
  if (m === 0) return p; return Math.SQRT2 * p * (m > 0 ? Math.cos(am * phi) : Math.sin(am * phi));
}

export function gaussLegendre(n: number): { x: Float64Array; w: Float64Array } {
  const x = new Float64Array(n), w = new Float64Array(n);
  for (let i = 0; i < Math.ceil(n / 2); i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; }
    x[i] = -z; x[n - 1 - i] = z; w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp);
  }
  return { x, w };
}

/** In-place FFT (power-of-two length); sign -1 forward. */
export function fft(re: Float64Array, im: Float64Array, sign = -1) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = sign * 2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = i + k + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
}
const isPow2 = (n: number) => n > 0 && (n & (n - 1)) === 0;
/** Fourier coefficients c_m = (1/n) sum_k f_k e^{-i m phi_k}, m = 0..M, for equally spaced samples (FFT when n is a power of two). */
export function ringFourier(f: ArrayLike<number>, M: number): { re: Float64Array; im: Float64Array } {
  const n = f.length, re = new Float64Array(M + 1), im = new Float64Array(M + 1);
  if (isPow2(n)) { const a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = f[i]; fft(a, b, -1); for (let m = 0; m <= Math.min(M, n - 1); m++) { re[m] = a[m] / n; im[m] = b[m] / n; } }
  else for (let m = 0; m <= M; m++) { let sr = 0, si = 0; for (let k = 0; k < n; k++) { const a = -2 * Math.PI * ((m * k) % n) / n; sr += f[k] * Math.cos(a); si += f[k] * Math.sin(a); } re[m] = sr / n; im[m] = si / n; }
  return { re, im };
}

export interface Alm { lmax: number; re: Float64Array; im: Float64Array }
export const newAlm = (lmax: number): Alm => ({ lmax, re: new Float64Array(nAlm(lmax)), im: new Float64Array(nAlm(lmax)) });

export interface Ring { theta: number; w: number; values: ArrayLike<number> }
/** Weights for N cell-centred equiangular rings theta_j = (j + 1/2) pi / N (exact for band limits up to (N-1)/2 ... see tests). */
export function equiangularWeights(N: number, poles = false): { theta: Float64Array; w: Float64Array } {
  const theta = new Float64Array(N), w = new Float64Array(N);
  if (!poles) {
    for (let j = 0; j < N; j++) { theta[j] = (j + 0.5) * Math.PI / N; let s = 0; for (let k = 0; k < N; k++) { const Ik = k % 2 ? 0 : 2 / (1 - k * k); s += (k === 0 ? 0.5 : 1) * Math.cos(k * theta[j]) * Ik; } w[j] = 2 * s / N; }
  } else { // rings at the poles included: theta_j = j pi / (N - 1), Clenshaw-Curtis
    const n = N - 1;
    for (let j = 0; j <= n; j++) { theta[j] = j * Math.PI / n; let s = 0; for (let k = 0; k <= n; k++) { const Ik = k % 2 ? 0 : 2 / (1 - k * k), e = k === 0 || k === n ? 0.5 : 1; s += e * Math.cos(k * theta[j]) * Ik; } w[j] = (2 / n) * s * (j === 0 || j === n ? 0.5 : 1); }
  }
  return { theta, w };
}
/** a_lm of a real map from rings of equally spaced longitudes (phi_k = phi0 + 2 pi k / n). */
export function analysis(rings: Ring[], lmax: number, phi0 = 0): Alm {
  const out = newAlm(lmax), P = new Float64Array(nAlm(lmax));
  for (const r of rings) {
    plm(lmax, Math.cos(r.theta), P);
    const F = ringFourier(r.values, lmax), wq = r.w * 2 * Math.PI; // sum over phi gives 2 pi c_m
    for (let m = 0; m <= lmax; m++) { const cr = F.re[m] * Math.cos(m * phi0) + F.im[m] * Math.sin(m * phi0), ci = F.im[m] * Math.cos(m * phi0) - F.re[m] * Math.sin(m * phi0); for (let l = m; l <= lmax; l++) { const p = P[idx(l, m)] * wq; out.re[idx(l, m)] += p * cr; out.im[idx(l, m)] += p * ci; } }
  }
  return out;
}
/** Map values on rings at the given colatitudes with n equally spaced longitudes starting at phi0. */
export function synthesis(a: Alm, thetas: ArrayLike<number>, nphi: number, phi0 = 0, lmin = 0, lmaxUse = a.lmax): Float64Array[] {
  const P = new Float64Array(nAlm(a.lmax)), rows: Float64Array[] = [];
  for (let j = 0; j < thetas.length; j++) {
    plm(a.lmax, Math.cos(thetas[j]), P); const Sr = new Float64Array(a.lmax + 1), Si = new Float64Array(a.lmax + 1);
    for (let m = 0; m <= lmaxUse; m++) for (let l = Math.max(m, lmin); l <= lmaxUse; l++) { Sr[m] += a.re[idx(l, m)] * P[idx(l, m)]; Si[m] += a.im[idx(l, m)] * P[idx(l, m)]; }
    const row = new Float64Array(nphi);
    if (isPow2(nphi) && a.lmax < nphi / 2) { const re = new Float64Array(nphi), im = new Float64Array(nphi); re[0] = Sr[0]; for (let m = 1; m <= a.lmax; m++) { const c = Math.cos(m * phi0), s = Math.sin(m * phi0), xr = Sr[m] * c - Si[m] * s, xi = Sr[m] * s + Si[m] * c; re[m] = xr; im[m] = xi; re[nphi - m] = xr; im[nphi - m] = -xi; } fft(re, im, +1); for (let k = 0; k < nphi; k++) row[k] = re[k]; }
    else for (let k = 0; k < nphi; k++) { const ph = phi0 + 2 * Math.PI * k / nphi; let v = Sr[0]; for (let m = 1; m <= a.lmax; m++) v += 2 * (Sr[m] * Math.cos(m * ph) - Si[m] * Math.sin(m * ph)); row[k] = v; }
    rows.push(row);
  }
  return rows;
}
/** Evaluate a map at one point. */
export function evalAt(a: Alm, theta: number, phi: number): number {
  const P = plm(a.lmax, Math.cos(theta)); let v = 0;
  for (let l = 0; l <= a.lmax; l++) { v += a.re[idx(l, 0)] * P[idx(l, 0)]; for (let m = 1; m <= l; m++) v += 2 * P[idx(l, m)] * (a.re[idx(l, m)] * Math.cos(m * phi) - a.im[idx(l, m)] * Math.sin(m * phi)); }
  return v;
}
/** Gauss-Legendre rings (lmax + 1 rings, 2 lmax + 2 longitudes rounded up to a power of two) for a function f(theta, phi). */
export function glGrid(lmax: number) { const g = gaussLegendre(lmax + 1), theta = Array.from(g.x, (x) => Math.acos(-x)).sort((a, b) => a - b), w = Array.from(theta, (t) => { const x = Math.cos(t); let best = 0; for (let i = 0; i < g.x.length; i++) if (Math.abs(g.x[i] - x) < 1e-12) best = g.w[i]; return best; }); let nphi = 1; while (nphi < 2 * lmax + 2) nphi <<= 1; return { theta, w, nphi }; }
export function sampleFunction(f: (theta: number, phi: number) => number, lmax: number): Ring[] {
  const g = glGrid(lmax); return g.theta.map((theta, j) => ({ theta, w: g.w[j], values: Float64Array.from({ length: g.nphi }, (_, k) => f(theta, 2 * Math.PI * k / g.nphi)) }));
}

// ---------- spectra, filters ----------
export function powerSpectrum(a: Alm, cross?: Alm): Float64Array {
  const C = new Float64Array(a.lmax + 1), b = cross ?? a;
  for (let l = 0; l <= a.lmax; l++) { let s = a.re[idx(l, 0)] * b.re[idx(l, 0)] + a.im[idx(l, 0)] * b.im[idx(l, 0)]; for (let m = 1; m <= l; m++) s += 2 * (a.re[idx(l, m)] * b.re[idx(l, m)] + a.im[idx(l, m)] * b.im[idx(l, m)]); C[l] = s / (2 * l + 1); }
  return C;
}
export function bandLimit(a: Alm, lmin: number, lmaxKeep: number, beamFwhmRad = 0): Alm {
  const o = newAlm(a.lmax), s2 = (beamFwhmRad / (2 * Math.sqrt(2 * Math.log(2)))) ** 2;
  for (let l = 0; l <= a.lmax; l++) { const keep = l >= lmin && l <= lmaxKeep, b = keep ? Math.exp(-0.5 * l * (l + 1) * s2) : 0; for (let m = 0; m <= l; m++) { o.re[idx(l, m)] = a.re[idx(l, m)] * b; o.im[idx(l, m)] = a.im[idx(l, m)] * b; } }
  return o;
}
/** Remove the best-fit monopole and dipole (l = 0, 1), and optionally the quadrupole too. */
export const removeLow = (a: Alm, upTo: 1 | 2) => bandLimit(a, upTo + 1, a.lmax);

// ---------- random maps ----------
export function randn(rnd: () => number) { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); }
/** Gaussian random a_lm with <|a_lm|^2> = C_l (real map: a_l0 real with variance C_l, others complex with variance C_l / 2 per part). */
export function randomAlm(C: ArrayLike<number>, lmax: number, rnd: () => number): Alm {
  const a = newAlm(lmax);
  for (let l = 0; l <= lmax; l++) { const c = Math.max(0, C[l] ?? 0); a.re[idx(l, 0)] = Math.sqrt(c) * randn(rnd); for (let m = 1; m <= l; m++) { a.re[idx(l, m)] = Math.sqrt(c / 2) * randn(rnd); a.im[idx(l, m)] = Math.sqrt(c / 2) * randn(rnd); } }
  return a;
}

// ---------- rotation by Wigner D ----------
/** Rotate a map by the Euler angles (alpha, beta, gamma) in the z-y-z convention: g(R x) = f(x), R = Rz(alpha) Ry(beta) Rz(gamma). a'_lm = sum_m' D^l_mm'(alpha, beta, gamma) a_lm'. */
export function rotateAlm(a: Alm, alpha: number, beta: number, gamma: number): Alm {
  const o = newAlm(a.lmax);
  for (let l = 0; l <= a.lmax; l++) {
    const n = 2 * l + 1, vr = new Float64Array(n), vi = new Float64Array(n);
    // full m = -l..l vector, with a_{l,-m} = (-1)^m conj(a_lm); first apply exp(-i m' gamma)
    for (let m = -l; m <= l; m++) { const am = Math.abs(m), r = a.re[idx(l, am)], i = m >= 0 ? a.im[idx(l, am)] : -a.im[idx(l, am)], sg = m < 0 && am % 2 ? -1 : 1, rr = sg * r, ii = sg * i, c = Math.cos(m * gamma), s = Math.sin(-m * gamma); vr[m + l] = rr * c - ii * s; vi[m + l] = rr * s + ii * c; }
    wignerD(l, beta, vr); wignerD(l, beta, vi);
    for (let m = 0; m <= l; m++) { const c = Math.cos(m * alpha), s = Math.sin(-m * alpha); o.re[idx(l, m)] = vr[m + l] * c - vi[m + l] * s; o.im[idx(l, m)] = vr[m + l] * s + vi[m + l] * c; }
  }
  return o;
}
/** v <- d^l(beta) v, the small Wigner matrix exp(-i beta J_y) applied to a vector by a short Taylor series (exact to rounding). */
export function wignerD(l: number, beta: number, v: Float64Array) {
  const n = 2 * l + 1, up = new Float64Array(n), lad = (m: number) => Math.sqrt(l * (l + 1) - m * (m + 1)); // <m+1|J+|m>
  for (let m = -l; m < l; m++) up[m + l] = lad(m);
  const steps = Math.max(1, Math.ceil(Math.abs(beta) * (l + 1) / 1.5)), h = beta / steps, t = new Float64Array(n), u = new Float64Array(n);
  // -i beta Jy = -(beta/2)(J+ - J-): real, antisymmetric tridiagonal. (K v)_m = -(1/2)(up[m-1] v_{m-1} - up[m] v_{m+1})
  for (let s = 0; s < steps; s++) {
    t.set(v); // term_0
    for (let k = 1; k <= 30; k++) {
      for (let i = 0; i < n; i++) u[i] = -0.5 * h * ((i > 0 ? up[i - 1] * t[i - 1] : 0) - (i < n - 1 ? up[i] * t[i + 1] : 0)) / k;
      let mx = 0; for (let i = 0; i < n; i++) { t[i] = u[i]; v[i] += u[i]; mx = Math.max(mx, Math.abs(u[i])); }
      if (mx < 1e-17) break;
    }
  }
}

// ---------- Mollweide ----------
/** Mollweide projection of (lon, lat) in radians to (x, y) with x in [-2 sqrt 2, 2 sqrt 2], y in [-sqrt 2, sqrt 2]. */
export function mollweide(lon: number, lat: number): [number, number] {
  let t = lat; if (Math.abs(lat) < Math.PI / 2 - 1e-9) for (let i = 0; i < 50; i++) { const d = (2 * t + Math.sin(2 * t) - Math.PI * Math.sin(lat)) / (2 + 2 * Math.cos(2 * t)); t -= d; if (Math.abs(d) < 1e-14) break; } else t = Math.sign(lat) * Math.PI / 2;
  return [2 * Math.SQRT2 / Math.PI * lon * Math.cos(t), Math.SQRT2 * Math.sin(t)];
}
/** Inverse: (x, y) to (lon, lat), or null outside the ellipse. */
export function mollweideInv(x: number, y: number): [number, number] | null {
  const s = y / Math.SQRT2; if (Math.abs(s) > 1) return null; const t = Math.asin(s), lon = Math.PI * x / (2 * Math.SQRT2 * Math.cos(t));
  if (Math.abs(lon) > Math.PI + 1e-9) return null; return [lon, Math.asin((2 * t + Math.sin(2 * t)) / Math.PI)];
}
