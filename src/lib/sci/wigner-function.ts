// Wigner function, Husimi Q function and friends for one bosonic mode in a truncated Fock basis.
// Convention (hbar = 1): x = (a + a†)/√2, p = (a − a†)/(i√2), α = (x + i p)/√2. This is QuTiP's default (g = √2).
// W is normalised so that ∫∫ W dx dp = 1; the vacuum has W(0) = 1/π. With g = 2 the axes are Re α and Im α
// (x = √2·Re α is replaced by Re α) and W, Q are re-normalised so the integral over the shown axes is still 1.
// No DOM here: this file is checked in Node (tests/research2/wigner-function.mjs).

export type Rho = { n: number; re: Float64Array; im: Float64Array };
export type Psi = { n: number; re: Float64Array; im: Float64Array };

export const SQ2 = Math.SQRT2;

export function zeroPsi(n: number): Psi { return { n, re: new Float64Array(n), im: new Float64Array(n) }; }

export function normalisePsi(p: Psi): number {
  let s = 0; for (let i = 0; i < p.n; i++) s += p.re[i] * p.re[i] + p.im[i] * p.im[i];
  const r = Math.sqrt(s);
  if (r > 0) for (let i = 0; i < p.n; i++) { p.re[i] /= r; p.im[i] /= r; }
  return r;
}

export function fock(n: number, k: number): Psi { const p = zeroPsi(n); if (k >= 0 && k < n) p.re[k] = 1; return p; }

/** Coherent state |α> (α = ar + i ai) in `n` levels, computed with an exact recurrence (not renormalised). */
export function coherent(n: number, ar: number, ai: number): Psi {
  const p = zeroPsi(n), a2 = ar * ar + ai * ai;
  let cr = Math.exp(-a2 / 2), ci = 0;
  for (let k = 0; k < n; k++) {
    p.re[k] = cr; p.im[k] = ci;
    const f = 1 / Math.sqrt(k + 1), nr = (cr * ar - ci * ai) * f, ni = (cr * ai + ci * ar) * f;
    cr = nr; ci = ni;
  }
  return p;
}

/** Squeezed vacuum S(ξ)|0>, ξ = r e^{iφ}, S = exp[(ξ* a² − ξ a†²)/2]. r > 0, φ = 0 squeezes x. */
export function squeezedVacuum(n: number, r: number, phi: number): Psi {
  const p = zeroPsi(n), t = Math.tanh(r), pre = 1 / Math.sqrt(Math.cosh(r));
  let cr = pre, ci = 0;
  const fr = -t * Math.cos(phi), fi = -t * Math.sin(phi);
  for (let m = 0; 2 * m < n; m++) {
    p.re[2 * m] = cr; p.im[2 * m] = ci;
    const f = Math.sqrt((2 * m + 1) * (2 * m + 2)) / (2 * (m + 1));
    const nr = (cr * fr - ci * fi) * f, ni = (cr * fi + ci * fr) * f;
    cr = nr; ci = ni;
  }
  return p;
}

/** D(α)|ψ>, built column by column with D|k+1> = (a† − α*) D|k> / √(k+1) in a larger working basis, then cut to n levels. */
export function displace(psi: Psi, ar: number, ai: number): { psi: Psi; kept: number } {
  const n = psi.n;
  if (ar === 0 && ai === 0) return { psi, kept: 1 };
  let top = 0; for (let k = 0; k < n; k++) if (psi.re[k] * psi.re[k] + psi.im[k] * psi.im[k] > 1e-26) top = k + 1;
  const M = n + Math.ceil(ar * ar + ai * ai) + 30;
  let col = coherent(M, ar, ai);
  const out = zeroPsi(M);
  for (let k = 0; k < top; k++) {
    const cr = psi.re[k], ci = psi.im[k];
    for (let j = 0; j < M; j++) { out.re[j] += cr * col.re[j] - ci * col.im[j]; out.im[j] += cr * col.im[j] + ci * col.re[j]; }
    if (k + 1 < top) {
      // next column = (a† − α*) col / √(k+1)
      const nx = zeroPsi(M), f = 1 / Math.sqrt(k + 1);
      for (let j = 0; j < M; j++) {
        let vr = -(ar * col.re[j] + ai * col.im[j]), vi = -(ar * col.im[j] - ai * col.re[j]); // −α* · col[j]
        if (j > 0) { const s = Math.sqrt(j); vr += s * col.re[j - 1]; vi += s * col.im[j - 1]; }
        nx.re[j] = vr * f; nx.im[j] = vi * f;
      }
      col = nx;
    }
  }
  let tot = 0, kept = 0;
  for (let j = 0; j < M; j++) { const v = out.re[j] ** 2 + out.im[j] ** 2; tot += v; if (j < n) kept += v; }
  const res = zeroPsi(n); for (let j = 0; j < n; j++) { res.re[j] = out.re[j]; res.im[j] = out.im[j]; }
  return { psi: res, kept: tot > 0 ? kept / tot : 1 };
}

/** Cat state N (|α> + e^{iθ}|−α>): θ = 0 even, θ = π odd, θ = π/2 Yurke-Stoler. */
export function cat(n: number, ar: number, ai: number, theta: number): Psi | null {
  const c = coherent(n, ar, ai), p = zeroPsi(n), er = Math.cos(theta), ei = Math.sin(theta);
  for (let k = 0; k < n; k++) {
    const s = k % 2 ? -1 : 1, fr = 1 + s * er, fi = s * ei;
    p.re[k] = c.re[k] * fr - c.im[k] * fi; p.im[k] = c.re[k] * fi + c.im[k] * fr;
  }
  return normalisePsi(p) > 1e-9 ? p : null;
}

export function pureRho(p: Psi): Rho {
  const n = p.n, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    re[i * n + j] = p.re[i] * p.re[j] + p.im[i] * p.im[j];
    im[i * n + j] = p.im[i] * p.re[j] - p.re[i] * p.im[j];
  }
  return { n, re, im };
}

export function thermal(n: number, nbar: number): Rho {
  const re = new Float64Array(n * n), im = new Float64Array(n * n), q = nbar / (1 + nbar);
  let v = 1 / (1 + nbar);
  for (let k = 0; k < n; k++) { re[k * n + k] = v; v *= q; }
  return { n, re, im };
}

/** Complex number from text such as 1, -0.5, 2i, 1+2i, 0.3-1e-2i, i, -i, 1/sqrt(2), (1+i)/2 is NOT supported: keep it simple. */
export function parseComplex(s: string): { re: number; im: number } | null {
  let t = s.trim().replace(/\s+/g, '').replace(/[jJ]/g, 'i').replace(/−/g, '-');
  if (!t) return null;
  const num = '(?:\\d+\\.?\\d*(?:[eE][+-]?\\d+)?|\\.\\d+(?:[eE][+-]?\\d+)?|sqrt\\(\\d+\\.?\\d*\\)|pi)';
  const val = (x: string) => x === 'pi' ? Math.PI : x.startsWith('sqrt') ? Math.sqrt(+x.slice(5, -1)) : +x;
  // a/b or a/sqrt(b) division of a real part: allow "1/sqrt(2)" as a single real number
  const term = (x: string): number | null => {
    const m = x.match(new RegExp(`^([+-]?)(${num})(?:/(${num}))?$`));
    if (!m) return null;
    const v = val(m[2]) / (m[3] ? val(m[3]) : 1);
    return m[1] === '-' ? -v : v;
  };
  const imagTerm = (x: string): number | null => {
    if (!x.endsWith('i')) return null;
    const b = x.slice(0, -1);
    if (b === '' || b === '+') return 1;
    if (b === '-') return -1;
    return term(b);
  };
  const whole = imagTerm(t); if (whole !== null) return { re: 0, im: whole };
  const r0 = term(t); if (r0 !== null) return { re: r0, im: 0 };
  // a ± bi : split at the last + or - that is not at the start and not after e/E or (/
  for (let i = t.length - 2; i > 0; i--) {
    if ((t[i] === '+' || t[i] === '-') && !/[eE(\/]/.test(t[i - 1])) {
      const a = term(t.slice(0, i)), b = imagTerm(t.slice(i));
      if (a !== null && b !== null) return { re: a, im: b };
      break;
    }
  }
  return null;
}

/** Typed amplitudes c0, c1, c2 ... (separated by spaces, commas or new lines) of a superposition of Fock states. */
export function parseAmplitudes(text: string, n: number): { psi: Psi } | { error: string } {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (!parts.length) return { error: 'Type the amplitudes of |0>, |1>, |2> ... for example 1, 0, 0.5i, 1+i.' };
  if (parts.length > n) return { error: `That is ${parts.length} amplitudes, but only ${n} Fock levels are kept. Raise N or type fewer.` };
  const p = zeroPsi(n);
  for (let i = 0; i < parts.length; i++) {
    const c = parseComplex(parts[i]);
    if (!c) return { error: `Amplitude ${i} ("${parts[i]}") is not a number. Use forms like 0.5, -2, 0.5i, 1+i or 1/sqrt(2).` };
    p.re[i] = c.re; p.im[i] = c.im;
  }
  if (normalisePsi(p) === 0) return { error: 'All amplitudes are zero: there is no state to draw.' };
  return { psi: p };
}

/** A density matrix typed or pasted, one row per line, entries separated by spaces or commas. */
export function parseRho(text: string, n: number): { rho: Rho; notes: string[] } | { error: string } {
  const rows = text.split(/\n/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(/[\s,;]+/).filter(Boolean));
  if (!rows.length) return { error: 'Type the density matrix: one row per line, entries separated by spaces (complex like 0.2+0.1i).' };
  const d = rows.length;
  if (rows.some((r) => r.length !== d)) return { error: `The matrix must be square: ${d} rows, but a row has a different number of entries.` };
  if (d > n) return { error: `The matrix is ${d} x ${d}, but only ${n} Fock levels are kept. Raise N.` };
  const re = new Float64Array(n * n), im = new Float64Array(n * n), notes: string[] = [];
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) {
    const c = parseComplex(rows[i][j]);
    if (!c) return { error: `Entry (${i},${j}) ("${rows[i][j]}") is not a number.` };
    re[i * n + j] = c.re; im[i * n + j] = c.im;
  }
  let asym = 0;
  for (let i = 0; i < d; i++) for (let j = i; j < d; j++) {
    const a = re[i * n + j] - re[j * n + i], b = im[i * n + j] + im[j * n + i];
    asym = Math.max(asym, Math.hypot(a, b));
    const mr = (re[i * n + j] + re[j * n + i]) / 2, mi = (im[i * n + j] - im[j * n + i]) / 2;
    re[i * n + j] = mr; im[i * n + j] = mi; re[j * n + i] = mr; im[j * n + i] = -mi;
  }
  if (asym > 1e-6) notes.push(`The matrix was not Hermitian (largest mismatch ${asym.toPrecision(2)}); it was symmetrised.`);
  let tr = 0; for (let i = 0; i < d; i++) tr += re[i * n + i];
  if (!(tr > 1e-12)) return { error: 'The trace of the matrix must be positive.' };
  if (Math.abs(tr - 1) > 1e-9) { notes.push(`The trace was ${+tr.toPrecision(6)}; it was scaled to 1.`); for (let i = 0; i < n * n; i++) { re[i] /= tr; im[i] /= tr; } }
  for (let i = 0; i < d; i++) if (re[i * n + i] < -1e-12) return { error: `Diagonal entry ${i} is negative: probabilities cannot be below zero.` };
  // positivity: all 2x2 principal minors must be >= 0 (a quick necessary test)
  for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) {
    const m = re[i * n + i] * re[j * n + j] - (re[i * n + j] ** 2 + im[i * n + j] ** 2);
    if (m < -1e-9) return { error: `Not a valid density matrix: |ρ(${i},${j})|² is larger than ρ(${i},${i})·ρ(${j},${j}).` };
  }
  return { rho: { n, re, im }, notes };
}

// ------------------------------------------------------------------ dynamics

/** Highest Fock level that carries probability above `tol` (plus one). */
export function effectiveLevels(r: Rho, tol = 1e-22): number {
  let top = 1; for (let k = 0; k < r.n; k++) if (r.re[k * r.n + k] > tol) top = k + 1;
  return top;
}

/** Kerr phase: H = (K/2) a†a†aa, so level k gains energy K k(k−1)/2; rho_jk gets exp(−i(E_j−E_k)t). */
export function kerrPhase(r: Rho, K: number, t: number): Rho {
  const n = r.n, re = new Float64Array(r.re), im = new Float64Array(r.im);
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const ph = -(K / 2) * (j * (j - 1) - k * (k - 1)) * t, c = Math.cos(ph), s = Math.sin(ph), a = re[j * n + k], b = im[j * n + k];
    re[j * n + k] = a * c - b * s; im[j * n + k] = a * s + b * c;
  }
  return { n, re, im };
}

/** Exact amplitude-damping map for a time with η = exp(−γt) (zero-temperature loss), Kraus operators A_k. */
export function loss(r: Rho, eta: number): Rho {
  const n = r.n, re = new Float64Array(n * n), im = new Float64Array(n * n);
  if (eta >= 1) return r;
  const binom: number[][] = [];
  for (let m = 0; m < n; m++) { binom[m] = [1]; for (let k = 1; k <= m; k++) binom[m][k] = k === m ? 1 : binom[m - 1][k - 1] + binom[m - 1][k]; }
  const q = 1 - eta;
  // A_k |m> = sqrt(C(m,k) η^{m−k} (1−η)^k) |m−k>
  const coef = (m: number, k: number) => Math.sqrt(binom[m][k] * Math.pow(eta, m - k) * Math.pow(q, k));
  for (let k = 0; k < n; k++) {
    for (let m = k; m < n; m++) {
      const cm = coef(m, k);
      for (let l = k; l < n; l++) {
        const f = cm * coef(l, k);
        re[(m - k) * n + (l - k)] += f * r.re[m * n + l]; im[(m - k) * n + (l - k)] += f * r.im[m * n + l];
      }
    }
  }
  return { n, re, im };
}

/** Kerr plus loss for a time t. With both present the two are interleaved in `steps` Strang steps. */
export function evolve(r: Rho, K: number, gamma: number, t: number, steps = 60): Rho {
  if (t === 0 || (K === 0 && gamma === 0)) return r;
  if (gamma === 0) return kerrPhase(r, K, t);
  if (K === 0) return loss(r, Math.exp(-gamma * t));
  const dt = t / steps, eta = Math.exp(-gamma * dt);
  let s = r;
  for (let i = 0; i < steps; i++) s = kerrPhase(loss(kerrPhase(s, K, dt / 2), eta), K, dt / 2);
  return s;
}

// ------------------------------------------------------------------ phase-space functions

/**
 * Wigner function on a grid of x (columns) by p (rows). g = √2 gives (x, p); g = 2 gives (Re α, Im α). Row-major, rows = p.
 * W(α) = (g²/2)(e^{−2|A|²}/π) Σ_d w_d Re[ (2A)^d/√d! · Σ_m (−1)^m ρ_{m,m+d} u_m^{(d)}(4|A|²) ], A = gα/… = (g/2)(x + ip),
 * with u_m^{(d)} = √(m!/(m+d)!) L_m^{(d)} summed by Clenshaw's recurrence (stable for large |A|), w_0 = 1, w_d = 2.
 */
export function wignerGrid(r: Rho, xs: ArrayLike<number>, ps: ArrayLike<number>, g = SQ2, rowFrom = 0, rowTo = ps.length, out?: Float64Array): Float64Array {
  const M = effectiveLevels(r), n = r.n, nx = xs.length;
  const res = out ?? new Float64Array(nx * ps.length);
  // point-independent tables: sa[d][m] = 1/√((m+1)(m+d+1)), sb[d][m] = √(m(m+d)/((m+1)(m+d+1)))
  const sa: Float64Array[] = [], sb: Float64Array[] = [];
  for (let d = 0; d < M; d++) {
    const a = new Float64Array(M + 1), b = new Float64Array(M + 1);
    for (let m = 0; m <= M; m++) { a[m] = 1 / Math.sqrt((m + 1) * (m + d + 1)); b[m] = Math.sqrt((m * (m + d)) / ((m + 1) * (m + d + 1))); }
    sa.push(a); sb.push(b);
  }
  const cr = new Float64Array(M), ci = new Float64Array(M), isq = new Float64Array(M + 1);
  for (let k = 1; k <= M; k++) isq[k] = 1 / Math.sqrt(k);
  const scale = 0.5 * g * g / Math.PI;
  for (let iy = rowFrom; iy < rowTo; iy++) for (let ix = 0; ix < nx; ix++) {
    const ar = 0.5 * g * xs[ix], ai = 0.5 * g * ps[iy], B = ar * ar + ai * ai, x = 4 * B;
    let tr = 1, ti = 0, total = 0;
    for (let d = 0; d < M; d++) {
      if (d > 0) { const f = 2 * isq[d], a = tr * ar - ti * ai, b = tr * ai + ti * ar; tr = f * a; ti = f * b; }
      const K = M - 1 - d, A = sa[d], Bt = sb[d];
      let b1r = 0, b1i = 0, b2r = 0, b2i = 0;
      for (let m = K; m >= 0; m--) {
        const sgn = m & 1 ? -1 : 1, idx = m * n + m + d;
        const al = (2 * m + d + 1 - x) * A[m], be = -Bt[m + 1];
        const nr = sgn * r.re[idx] + al * b1r + be * b2r, ni = sgn * r.im[idx] + al * b1i + be * b2i;
        b2r = b1r; b2i = b1i; b1r = nr; b1i = ni;
      }
      // u_0^{(d)} = 1/√d!, already inside t_d = (2A)^d/√d!
      const v = tr * b1r - ti * b1i;
      total += d ? 2 * v : v;
    }
    res[iy * nx + ix] = scale * total * Math.exp(-2 * B);
  }
  return res;
}

/** Husimi Q = <α|ρ|α> g²/(4π) on the same grid (integrates to 1 over the shown axes). */
export function husimiGrid(r: Rho, xs: ArrayLike<number>, ps: ArrayLike<number>, g = SQ2): Float64Array {
  const M = effectiveLevels(r), n = r.n, nx = xs.length, out = new Float64Array(nx * ps.length);
  const vr = new Float64Array(M), vi = new Float64Array(M);
  for (let iy = 0; iy < ps.length; iy++) for (let ix = 0; ix < nx; ix++) {
    const ar = 0.5 * g * xs[ix], ai = 0.5 * g * ps[iy];
    let cr = Math.exp(-(ar * ar + ai * ai) / 2), ci = 0;
    for (let k = 0; k < M; k++) {
      vr[k] = cr; vi[k] = ci;
      const f = 1 / Math.sqrt(k + 1), a = cr * ar - ci * ai, b = cr * ai + ci * ar; cr = a * f; ci = b * f;
    }
    let s = 0;
    for (let m = 0; m < M; m++) for (let k = 0; k < M; k++) {
      // conj(v_m) ρ_mk v_k, real part
      const pr = r.re[m * n + k] * vr[k] - r.im[m * n + k] * vi[k], pi = r.re[m * n + k] * vi[k] + r.im[m * n + k] * vr[k];
      s += vr[m] * pr + vi[m] * pi;
    }
    out[iy * nx + ix] = (g * g / (4 * Math.PI)) * s;
  }
  return out;
}

/** Probability density of the rotated quadrature x_θ = x cosθ + p sinθ at the points xs: P = Σ e^{−i(m−k)θ} ψ_m ρ_mk ψ_k (Hermite functions). */
export function quadratureDistribution(r: Rho, xs: ArrayLike<number>, theta: number): Float64Array {
  const M = effectiveLevels(r), n = r.n, out = new Float64Array(xs.length), h = new Float64Array(M);
  const cr = new Float64Array(M), ci = new Float64Array(M);
  for (let k = 0; k < M; k++) { cr[k] = Math.cos(k * theta); ci[k] = -Math.sin(k * theta); } // e^{−ikθ}
  for (let ix = 0; ix < xs.length; ix++) {
    const x = xs[ix];
    h[0] = Math.pow(Math.PI, -0.25) * Math.exp(-x * x / 2);
    if (M > 1) h[1] = Math.SQRT2 * x * h[0];
    for (let k = 2; k < M; k++) h[k] = Math.sqrt(2 / k) * x * h[k - 1] - Math.sqrt((k - 1) / k) * h[k - 2];
    // P = Σ_mk (e^{−imθ} h_m) ρ_mk (e^{ikθ} h_k) = Re Σ conj(u_m) ρ_mk... with u_m = e^{imθ} h_m
    let s = 0;
    for (let m = 0; m < M; m++) for (let k = 0; k < M; k++) {
      // u_m* = h_m (cos(mθ) − i sin(mθ)) = h_m (cr + i ci);  u_k = h_k (cos kθ + i sin kθ) = h_k(cr − i ci)
      const ar = h[m] * cr[m], ai = h[m] * ci[m], br = h[k] * cr[k], bi = -h[k] * ci[k];
      const tr = ar * br - ai * bi, ti = ar * bi + ai * br; // product of the two phases
      s += tr * r.re[m * n + k] - ti * r.im[m * n + k];
    }
    out[ix] = s;
  }
  return out;
}

export type Stats = {
  photonMean: number; photonVar: number; mandelQ: number; purity: number; trace: number; parityW0: number;
  meanX: number; meanP: number; varX: number; varP: number; covXP: number; product: number;
  minVar: number; squeezeDb: number; entropy: number | null;
  probs: number[];
};

export function stats(r: Rho): Stats {
  const n = r.n, probs: number[] = []; let trace = 0, nm = 0, n2 = 0, purity = 0, parity = 0;
  for (let k = 0; k < n; k++) { const p = r.re[k * n + k]; probs.push(p); trace += p; nm += k * p; n2 += k * k * p; parity += (k % 2 ? -1 : 1) * p; }
  for (let i = 0; i < n * n; i++) purity += r.re[i] * r.re[i] + r.im[i] * r.im[i];
  let a1r = 0, a1i = 0, a2r = 0, a2i = 0;
  for (let k = 1; k < n; k++) { a1r += r.re[k * n + k - 1] * Math.sqrt(k); a1i += r.im[k * n + k - 1] * Math.sqrt(k); }
  for (let k = 2; k < n; k++) { const f = Math.sqrt(k * (k - 1)); a2r += r.re[k * n + k - 2] * f; a2i += r.im[k * n + k - 2] * f; }
  const meanX = SQ2 * a1r, meanP = SQ2 * a1i;
  const vx = a2r + nm + 0.5 - 2 * a1r * a1r, vp = -a2r + nm + 0.5 - 2 * a1i * a1i, cxp = a2i - 2 * a1r * a1i;
  const half = (vx + vp) / 2, lam = half - Math.sqrt(((vx - vp) / 2) ** 2 + cxp * cxp);
  const varN = n2 - nm * nm;
  return {
    photonMean: nm, photonVar: varN, mandelQ: nm > 1e-12 ? (varN - nm) / nm : 0, purity, trace, parityW0: parity / Math.PI,
    meanX, meanP, varX: vx, varP: vp, covXP: cxp, product: Math.sqrt(Math.max(0, vx * vp - cxp * cxp)),
    minVar: lam, squeezeDb: lam > 0 ? 10 * Math.log10(2 * lam) : -Infinity, entropy: null, probs,
  };
}

/** Axis half width that holds the state: the outermost point where a quadrature distribution (4 angles) is still above 1e-4 of its peak, plus a margin. */
export function autoRange(r: Rho, g = SQ2): number {
  const top = effectiveLevels(r, 1e-9), lim = Math.sqrt(2 * top + 1) + 3 + Math.hypot(stats(r).meanX, stats(r).meanP);
  const xs = linspace(-lim, lim, 241); let ext = 1.5;
  for (const th of [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) {
    const P = quadratureDistribution(r, xs, th); let pk = 0; for (const v of P) pk = Math.max(pk, v);
    for (let i = 0; i < xs.length; i++) if (P[i] > pk * 1e-4) ext = Math.max(ext, Math.abs(xs[i]));
  }
  return (Math.ceil((ext + 0.5) * 2) / 2) * SQ2 / g;
}

export function linspace(lo: number, hi: number, n: number): Float64Array {
  const a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = lo + ((hi - lo) * i) / (n - 1); return a;
}

/** Negativity volume δ = (∫|W| − 1)/2 on a square grid of half width R with `n` points per side. */
export function negativityVolume(r: Rho, R: number, n = 81, g = SQ2): number {
  const xs = linspace(-R, R, n), W = wignerGrid(r, xs, xs, g), d = xs[1] - xs[0];
  let a = 0, s = 0; for (let i = 0; i < W.length; i++) { a += Math.abs(W[i]); s += W[i]; }
  return (a - s) * d * d / 2;
}

export function gridStats(W: Float64Array, d: number) {
  let sum = 0, abs = 0, mn = Infinity, mx = -Infinity;
  for (let i = 0; i < W.length; i++) { const v = W[i]; sum += v; abs += Math.abs(v); if (v < mn) mn = v; if (v > mx) mx = v; }
  const dA = d * d;
  return { integral: sum * dA, negativity: (abs * dA - sum * dA) / 2, min: mn, max: mx };
}
