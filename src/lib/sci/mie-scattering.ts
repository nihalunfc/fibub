// Mie scattering by a homogeneous sphere (Bohren and Huffman 1983, chapter 4): the coefficients a_n and b_n by the
// logarithmic-derivative method (downward recurrence for D_n = psi_n'/psi_n of m x, upward for the Riccati-Bessel
// functions of x), efficiencies, S1 and S2, the phase function, cross sections for a given radius and wavelength,
// size-distribution averages and spectra. Plain TypeScript with no DOM. Time dependence exp(-i omega t), so the
// refractive index of an absorbing sphere is m = n + i k with k >= 0 (miepython uses n - i k; its numbers match
// when the sign of k is flipped).

export type C = [number, number];

export type MieResult = {
  x: number; m: C; nmax: number;
  qext: number; qsca: number; qabs: number; qback: number; g: number;
  /** Coefficients a_1..a_nmax and b_1..b_nmax (index 0 is n = 1). */
  are: Float64Array; aim: Float64Array; bre: Float64Array; bim: Float64Array;
};

/** Wiscombe's (1980) number of terms. */
export const termCount = (x: number) => Math.floor(x + 4 * Math.cbrt(x) + 2);

/** Mie coefficients and efficiencies for relative index m (sphere over medium) and size parameter x = 2 pi r n_med / lambda. */
export function mie(m: C, x: number): MieResult {
  if (!(x > 0) || !Number.isFinite(x)) throw new Error('The size parameter must be above 0.');
  if (!Number.isFinite(m[0]) || !Number.isFinite(m[1])) throw new Error('The refractive index must be a number.');
  const nmax = termCount(x);
  const mr = m[0], mi = m[1], yr = mr * x, yi = mi * x, y2 = yr * yr + yi * yi;
  const ymod = Math.sqrt(y2), nmx = Math.floor(Math.max(nmax, ymod) + 10 * Math.cbrt(ymod)) + 20; // generous start: BH's +15 is not enough when |mx| exceeds nmax
  // 1/y and D downward
  const iyr = yr / y2, iyi = -yi / y2;
  const Dr = new Float64Array(nmx + 1), Di = new Float64Array(nmx + 1);
  for (let n = nmx; n >= 1; n--) {
    const nr = n * iyr, ni = n * iyi; // n / y
    const tr = Dr[n] + nr, ti = Di[n] + ni, t2 = tr * tr + ti * ti;
    Dr[n - 1] = nr - tr / t2; Di[n - 1] = ni + ti / t2; // n/y - 1/t
  }
  const are = new Float64Array(nmax), aim = new Float64Array(nmax), bre = new Float64Array(nmax), bim = new Float64Array(nmax);
  // Riccati-Bessel functions: upward recurrence is stable for n below x; beyond it psi decays, so it is
  // continued with the downward-stable ratios psi_n / psi_{n-1} (a continued fraction started well above nmax).
  const psi = new Float64Array(nmax + 1), chi = new Float64Array(nmax + 1);
  psi[0] = Math.sin(x); chi[0] = Math.cos(x);
  psi[1] = x < 0.1 ? x * x * (1 / 3 - x * x * (1 / 30 - x * x * (1 / 840 - x * x / 45360))) : Math.sin(x) / x - Math.cos(x); chi[1] = Math.cos(x) / x + Math.sin(x);
  const n0 = Math.min(nmax, Math.max(1, Math.floor(x - 3 * Math.cbrt(x))));
  for (let n = 2; n <= nmax; n++) { const fn = (2 * n - 1) / x; chi[n] = fn * chi[n - 1] - chi[n - 2]; if (n <= n0) psi[n] = fn * psi[n - 1] - psi[n - 2]; }
  if (n0 < nmax) {
    const top = nmax + 60; let q = 0; const qs = new Float64Array(nmax + 2);
    for (let n = top; n > n0; n--) { q = 1 / ((2 * n + 1) / x - q); if (n <= nmax) qs[n] = q; }
    for (let n = n0 + 1; n <= nmax; n++) psi[n] = psi[n - 1] * qs[n];
  }
  const m2 = mr * mr + mi * mi;
  let qsca = 0, qext = 0, gsum = 0, sr = 0, si = 0;
  let pa_r = 0, pa_i = 0, pb_r = 0, pb_i = 0;
  for (let n = 1; n <= nmax; n++) {
    const ps = psi[n], ps1 = psi[n - 1];
    const xir = ps, xii = -chi[n], xi1r = ps1, xi1i = -chi[n - 1];
    // D/m
    const dmr = (Dr[n] * mr + Di[n] * mi) / m2, dmi = (Di[n] * mr - Dr[n] * mi) / m2;
    // m D
    const mdr = mr * Dr[n] - mi * Di[n], mdi = mr * Di[n] + mi * Dr[n];
    const nx = n / x;
    let gr = dmr + nx, gi = dmi; // D/m + n/x
    let nr = gr * ps - ps1, ni = gi * ps;
    let dr = gr * xir - xi1r - gi * xii, di = gr * xii + gi * xir - xi1i;
    let d2 = dr * dr + di * di;
    const ar = (nr * dr + ni * di) / d2, ai = (ni * dr - nr * di) / d2;
    gr = mdr + nx; gi = mdi;
    nr = gr * ps - ps1; ni = gi * ps;
    dr = gr * xir - xi1r - gi * xii; di = gr * xii + gi * xir - xi1i;
    d2 = dr * dr + di * di;
    const br = (nr * dr + ni * di) / d2, bi = (ni * dr - nr * di) / d2;
    are[n - 1] = ar; aim[n - 1] = ai; bre[n - 1] = br; bim[n - 1] = bi;
    const w = 2 * n + 1;
    qsca += w * (ar * ar + ai * ai + br * br + bi * bi);
    qext += w * (ar + br);
    const sgn = n % 2 ? -1 : 1;
    sr += sgn * w * (ar - br); si += sgn * w * (ai - bi);
    // asymmetry sums
    if (n > 1) {
      const k = n - 1;
      gsum += (k * (k + 2)) / (k + 1) * (pa_r * ar + pa_i * ai + pb_r * br + pb_i * bi);
    }
    gsum += (w / (n * (n + 1))) * (ar * br + ai * bi);
    pa_r = ar; pa_i = ai; pb_r = br; pb_i = bi;
  }
  const f = 2 / (x * x);
  qsca *= f; qext *= f;
  const g = qsca > 0 ? (2 * gsum * 2) / (x * x) / qsca : 0; // 4/x^2 sum / Qsca
  const qback = (sr * sr + si * si) / (x * x);
  return { x, m, nmax, qext, qsca, qabs: Math.max(0, qext - qsca), qback, g: qsca > 1e-300 ? g : 0, are, aim, bre, bim };
}

/** S1 and S2 at scattering angle theta (degrees): complex amplitudes (Bohren and Huffman 4.74). */
export function amplitude(r: MieResult, thetaDeg: number): { s1: C; s2: C } {
  const mu = Math.cos((thetaDeg * Math.PI) / 180);
  let pi0 = 0, pi1 = 1, s1r = 0, s1i = 0, s2r = 0, s2i = 0;
  for (let n = 1; n <= r.are.length; n++) {
    const tau = n * mu * pi1 - (n + 1) * pi0;
    const f = (2 * n + 1) / (n * (n + 1));
    const ar = r.are[n - 1], ai = r.aim[n - 1], br = r.bre[n - 1], bi = r.bim[n - 1];
    s1r += f * (ar * pi1 + br * tau); s1i += f * (ai * pi1 + bi * tau);
    s2r += f * (ar * tau + br * pi1); s2i += f * (ai * tau + bi * pi1);
    const pin = ((2 * n + 1) * mu * pi1 - (n + 1) * pi0) / n; // pi_{n+1}
    pi0 = pi1; pi1 = pin;
  }
  return { s1: [s1r, s1i], s2: [s2r, s2i] };
}

export type Angular = { theta: number[]; i1: number[]; i2: number[]; phase: number[]; pol: number[]; s1: C[]; s2: C[] };
/** Angular scattering for n+1 equally spaced angles from 0 to 180 degrees: |S1|^2, |S2|^2, the unpolarised phase function
 * p = 2(|S1|^2+|S2|^2)/(x^2 Qsca) (average over the sphere = 1) and the polarisation (|S1|^2-|S2|^2)/(|S1|^2+|S2|^2). */
export function angular(r: MieResult, n = 360): Angular {
  const theta: number[] = [], i1: number[] = [], i2: number[] = [], phase: number[] = [], pol: number[] = [], s1: C[] = [], s2: C[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (180 * i) / n, a = amplitude(r, t);
    const p1 = a.s1[0] ** 2 + a.s1[1] ** 2, p2 = a.s2[0] ** 2 + a.s2[1] ** 2;
    theta.push(t); i1.push(p1); i2.push(p2); s1.push(a.s1); s2.push(a.s2);
    phase.push(r.qsca > 0 ? (2 * (p1 + p2)) / (r.x * r.x * r.qsca) : 0);
    pol.push(p1 + p2 > 0 ? (p1 - p2) / (p1 + p2) : 0);
  }
  return { theta, i1, i2, phase, pol, s1, s2 };
}

/** Rayleigh-limit efficiencies for x << 1 and |m| x << 1: Qsca = (8/3) x^4 |K|^2, Qabs = 4 x Im K, K = (m^2-1)/(m^2+2). */
export function rayleigh(m: C, x: number): { qsca: number; qabs: number; qext: number } {
  const m2r = m[0] * m[0] - m[1] * m[1], m2i = 2 * m[0] * m[1];
  const nr = m2r - 1, ni = m2i, dr = m2r + 2, di = m2i, d2 = dr * dr + di * di;
  const kr = (nr * dr + ni * di) / d2, ki = (ni * dr - nr * di) / d2;
  const qsca = (8 / 3) * x ** 4 * (kr * kr + ki * ki), qabs = 4 * x * ki;
  return { qsca, qabs, qext: qsca + qabs };
}

// ---------- real sizes: cross sections ----------
export type Particle = { m: C; nmed: number; lambda: number; r: number };
export type Section = { x: number; mrel: C; res: MieResult; area: number; Cext: number; Csca: number; Cabs: number; Cback: number };
/** m_particle / n_medium. */
export const relative = (m: C, nmed: number): C => [m[0] / nmed, m[1] / nmed];

/** Efficiencies and cross sections (same unit as r, squared) for a sphere of radius r in a medium at vacuum wavelength lambda
 * (r and lambda in the same unit). The sphere's index m is absolute; the medium's index is nmed. */
export function section(m: C, nmed: number, lambda: number, r: number): Section {
  if (!(nmed > 0) || !(lambda > 0) || !(r > 0)) throw new Error('Radius, wavelength and medium index must be above 0.');
  const x = (2 * Math.PI * r * nmed) / lambda, mrel = relative(m, nmed), res = mie(mrel, x), area = Math.PI * r * r;
  return { x, mrel, res, area, Cext: res.qext * area, Csca: res.qsca * area, Cabs: res.qabs * area, Cback: res.qback * area };
}

// ---------- size distributions ----------
export type Dist = { kind: 'mono' } | { kind: 'lognormal'; sg: number } | { kind: 'normal'; sd: number };
export type Averaged = {
  n: number; rMean: number; reff: number; r2: number; r3: number;
  Cext: number; Csca: number; Cabs: number; Cback: number; g: number; omega: number;
  /** Mean efficiencies defined as <C> / (pi <r^2>). */
  qext: number; qsca: number; qabs: number; qback: number;
};

/** Averages over a number distribution of radii (r0 is the geometric median for lognormal, the mean for normal).
 * sg is the geometric standard deviation (> 1), sd the standard deviation in the radius unit. */
export function sizeSamples(nmed: number, lambda: number, r0: number, dist: Dist, maxPoints = 1500): { rs: number[]; ws: number[] } {
  if (dist.kind === 'mono') return { rs: [r0], ws: [1] };
  const rs: number[] = [], ws: number[] = [], k = (2 * Math.PI * nmed) / lambda;
  if (dist.kind === 'lognormal') {
    if (!(dist.sg > 1)) throw new Error('The geometric standard deviation must be above 1.');
    const ls = Math.log(dist.sg), span = 4.5 * ls;
    const dx = k * r0 * (Math.exp(span) - Math.exp(-span));
    const N = Math.min(maxPoints, Math.max(61, Math.ceil(dx / 0.04)));
    for (let i = 0; i < N; i++) { const t = -4.5 + (9 * i) / (N - 1); rs.push(r0 * Math.exp(t * ls)); ws.push(Math.exp(-0.5 * t * t)); }
  } else {
    if (!(dist.sd > 0)) throw new Error('The standard deviation must be above 0.');
    const lo = Math.max(r0 - 4.5 * dist.sd, r0 * 1e-3), hi = r0 + 4.5 * dist.sd;
    const N = Math.min(maxPoints, Math.max(61, Math.ceil((k * (hi - lo)) / 0.04)));
    for (let i = 0; i < N; i++) { const r = lo + ((hi - lo) * i) / (N - 1); rs.push(r); ws.push(Math.exp(-0.5 * ((r - r0) / dist.sd) ** 2)); }
  }
  return { rs, ws };
}

export function average(m: C, nmed: number, lambda: number, r0: number, dist: Dist, maxPoints = 1500): Averaged {
  if (dist.kind === 'mono') {
    const s = section(m, nmed, lambda, r0);
    return { n: 1, rMean: r0, reff: r0, r2: r0 * r0, r3: r0 ** 3, Cext: s.Cext, Csca: s.Csca, Cabs: s.Cabs, Cback: s.Cback, g: s.res.g, omega: s.res.qsca / s.res.qext, qext: s.res.qext, qsca: s.res.qsca, qabs: s.res.qabs, qback: s.res.qback };
  }
  const { rs, ws } = sizeSamples(nmed, lambda, r0, dist, maxPoints);
  let W = 0, Ce = 0, Cs = 0, Cb = 0, gs = 0, r1 = 0, r2 = 0, r3 = 0;
  for (let i = 0; i < rs.length; i++) {
    const s = section(m, nmed, lambda, rs[i]), w = ws[i];
    W += w; Ce += w * s.Cext; Cs += w * s.Csca; Cb += w * s.Cback; gs += w * s.Csca * s.res.g;
    r1 += w * rs[i]; r2 += w * rs[i] ** 2; r3 += w * rs[i] ** 3;
  }
  Ce /= W; Cs /= W; Cb /= W; gs /= W; r1 /= W; r2 /= W; r3 /= W;
  const area = Math.PI * r2;
  return { n: rs.length, rMean: r1, reff: r3 / r2, r2, r3, Cext: Ce, Csca: Cs, Cabs: Math.max(0, Ce - Cs), Cback: Cb, g: Cs > 0 ? gs / Cs : 0, omega: Ce > 0 ? Cs / Ce : 0, qext: Ce / area, qsca: Cs / area, qabs: Math.max(0, Ce - Cs) / area, qback: Cb / area };
}

/** Angular scattering of a size distribution: intensities |S1|^2 and |S2|^2 averaged over the number distribution (so the
 * result is the ensemble's differential cross section times k^2), the phase function normalised with the mean Csca, and the polarisation. */
export function averageAngular(m: C, nmed: number, lambda: number, r0: number, dist: Dist, nAng = 180, maxPoints = 300): Angular {
  const { rs, ws } = sizeSamples(nmed, lambda, r0, dist, maxPoints);
  const k = (2 * Math.PI * nmed) / lambda, W = ws.reduce((a, b) => a + b, 0);
  const theta = Array.from({ length: nAng + 1 }, (_, i) => (180 * i) / nAng);
  const i1 = new Array(nAng + 1).fill(0), i2 = new Array(nAng + 1).fill(0);
  let Cs = 0;
  rs.forEach((r, j) => {
    const res = mie(relative(m, nmed), k * r), w = ws[j] / W;
    Cs += w * res.qsca * Math.PI * r * r;
    theta.forEach((t, i) => { const a = amplitude(res, t); i1[i] += w * (a.s1[0] ** 2 + a.s1[1] ** 2) / (k * k); i2[i] += w * (a.s2[0] ** 2 + a.s2[1] ** 2) / (k * k); });
  });
  // i1, i2 are now ensemble averages of |S|^2 / k^2 (area units); p = 4 pi dsigma/dOmega / Csca with dsigma/dOmega = (i1+i2)/2
  const phase = theta.map((_, i) => (Cs > 0 ? (2 * Math.PI * (i1[i] + i2[i])) / Cs : 0));
  const pol = theta.map((_, i) => (i1[i] + i2[i] > 0 ? (i1[i] - i2[i]) / (i1[i] + i2[i]) : 0));
  return { theta, i1: i1.map((v) => v * k * k), i2: i2.map((v) => v * k * k), phase, pol, s1: [], s2: [] };
}

/** Optical properties of a cloud of particles: extinction coefficient (1/m) for N particles per cm^3, mass extinction efficiency (m^2/g)
 * for a particle density rho (g/cm^3). Cross sections and radii must be in nm. */
export function bulk(av: Averaged, N_cm3: number, rho: number) {
  const beta = N_cm3 * 1e6 * av.Cext * 1e-18, betaS = N_cm3 * 1e6 * av.Csca * 1e-18;
  const massPer = (4 / 3) * Math.PI * av.r3 * 1e-27 * rho * 1e6; // grams per particle (r^3 in nm^3 -> m^3; rho g/m^3)
  return { beta, betaS, betaA: beta - betaS, mee: av.Cext * 1e-18 / massPer, mass: massPer, volume: N_cm3 * 1e6 * (4 / 3) * Math.PI * av.r3 * 1e-27 };
}

// ---------- n(lambda) table ----------
export type NKTable = { lambda: number[]; n: number[]; k: number[] };
export function parseNK(text: string): NKTable | string {
  const rows: number[][] = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim(); if (!t || /^[#%/]/.test(t)) continue;
    const parts = t.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (parts.some((v) => !Number.isFinite(v))) { if (rows.length === 0) continue; return `Cannot read the line "${t.slice(0, 40)}". Use three numbers: wavelength (nm), n, k.`; }
    if (parts.length < 2) return `Cannot read the line "${t.slice(0, 40)}". Use three numbers: wavelength (nm), n, k.`;
    rows.push([parts[0], parts[1], parts[2] ?? 0]);
  }
  if (rows.length < 2) return 'Give at least two lines: wavelength (nm), n, k.';
  rows.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < rows.length; i++) { if (!(rows[i][0] > 0)) return 'Wavelengths must be above 0.'; if (i && rows[i][0] === rows[i - 1][0]) return 'Two lines have the same wavelength.'; if (rows[i][2] < 0) return 'k must be 0 or more (the convention here is n + ik).'; }
  return { lambda: rows.map((r) => r[0]), n: rows.map((r) => r[1]), k: rows.map((r) => r[2]) };
}
/** Linear interpolation; null outside the table. */
export function atLambda(t: NKTable, lam: number): C | null {
  const L = t.lambda; if (lam < L[0] - 1e-9 || lam > L[L.length - 1] + 1e-9) return null;
  let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (L[mid] <= lam) lo = mid; else hi = mid; }
  const f = L[hi] === L[lo] ? 0 : Math.min(1, Math.max(0, (lam - L[lo]) / (L[hi] - L[lo])));
  return [t.n[lo] + f * (t.n[hi] - t.n[lo]), t.k[lo] + f * (t.k[hi] - t.k[lo])];
}

// ---------- scans ----------
export type ScanPoint = { v: number; x: number; m: C; qext: number; qsca: number; qabs: number; qback: number; g: number; Cext: number; Csca: number; Cabs: number };
/** A scan over wavelength (nm) at fixed radius (nm) or over radius (nm) at fixed wavelength. `index(lambda)` gives the sphere's index. */
export function scan(kind: 'lambda' | 'radius', from: number, to: number, n: number, fixed: number, index: (lam: number) => C, nmed: number, dist: Dist, log = false): ScanPoint[] {
  const out: ScanPoint[] = [];
  for (let i = 0; i < n; i++) {
    const f = n === 1 ? 0 : i / (n - 1), v = log ? from * Math.pow(to / from, f) : from + (to - from) * f;
    const lam = kind === 'lambda' ? v : fixed, r = kind === 'lambda' ? fixed : v, m = index(lam);
    const a = average(m, nmed, lam, r, dist, 400);
    out.push({ v, x: (2 * Math.PI * r * nmed) / lam, m, qext: a.qext, qsca: a.qsca, qabs: a.qabs, qback: a.qback, g: a.g, Cext: a.Cext, Csca: a.Csca, Cabs: a.Cabs });
  }
  return out;
}

export const PRESETS = {
  water: { name: 'Water droplet in air (cloud, 550 nm)', n: 1.333, k: 0, nmed: 1, r: 10000, lambda: 550 },
  gold: { name: 'Gold nanoparticle in water (20 nm diameter)', n: 0.5, k: 2.2, nmed: 1.333, r: 10, lambda: 520 },
  polystyrene: { name: 'Polystyrene bead in water (1 µm diameter, 633 nm)', n: 1.5875, k: 0, nmed: 1.333, r: 500, lambda: 633 },
  soot: { name: 'Soot (black carbon) in air (200 nm diameter, 550 nm)', n: 1.75, k: 0.63, nmed: 1, r: 100, lambda: 550 },
};
