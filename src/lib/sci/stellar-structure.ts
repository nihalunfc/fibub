// Stellar structure: Lane-Emden polytropes, Chandrasekhar white dwarfs, TOV neutron stars and main-sequence homology.
// Plain TypeScript, no DOM. Every integration uses the same adaptive Dormand-Prince RK45 (below).

// ---------------------------------------------------------------- constants (CODATA 2018, IAU 2015 nominal solar values)
export const C = {
  G: 6.6743e-11, c: 299792458, me: 9.1093837015e-31, mu: 1.66053906660e-27, h: 6.62607015e-34, kB: 1.380649e-23,
  GMsun: 1.32712440018e20, Rsun: 6.957e8, Lsun: 3.828e26,
};
export const Msun = C.GMsun / C.G; // kg
// cgs
export const CGS = { G: 6.6743e-8, c: 2.99792458e10, Msun: C.GMsun * 1e6 / 6.6743e-8, GMsun: C.GMsun * 1e6 };

// ---------------------------------------------------------------- Dormand-Prince RK45
export type Rhs = (t: number, y: number[], dy: number[]) => void;
const A21 = 1 / 5, A31 = 3 / 40, A32 = 9 / 40, A41 = 44 / 45, A42 = -56 / 15, A43 = 32 / 9,
  A51 = 19372 / 6561, A52 = -25360 / 2187, A53 = 64448 / 6561, A54 = -212 / 729,
  A61 = 9017 / 3168, A62 = -355 / 33, A63 = 46732 / 5247, A64 = 49 / 176, A65 = -5103 / 18656,
  B1 = 35 / 384, B3 = 500 / 1113, B4 = 125 / 192, B5 = -2187 / 6784, B6 = 11 / 84,
  E1 = 71 / 57600, E3 = -71 / 16695, E4 = 71 / 1920, E5 = -17253 / 339200, E6 = 22 / 525, E7 = -1 / 40;

/** One Dormand-Prince step from (t, y) with k1 = f(t, y). Returns the 5th-order solution, an error estimate vector and f at the new point. */
export function dopriStep(f: Rhs, t: number, y: number[], h: number, k1: number[]) {
  const n = y.length, tmp = new Array<number>(n);
  const k2 = new Array<number>(n), k3 = new Array<number>(n), k4 = new Array<number>(n), k5 = new Array<number>(n), k6 = new Array<number>(n), k7 = new Array<number>(n);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * A21 * k1[i];
  f(t + h / 5, tmp, k2);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A31 * k1[i] + A32 * k2[i]);
  f(t + 0.3 * h, tmp, k3);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A41 * k1[i] + A42 * k2[i] + A43 * k3[i]);
  f(t + 0.8 * h, tmp, k4);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A51 * k1[i] + A52 * k2[i] + A53 * k3[i] + A54 * k4[i]);
  f(t + (8 / 9) * h, tmp, k5);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A61 * k1[i] + A62 * k2[i] + A63 * k3[i] + A64 * k4[i] + A65 * k5[i]);
  f(t + h, tmp, k6);
  const y5 = new Array<number>(n), err = new Array<number>(n);
  for (let i = 0; i < n; i++) y5[i] = y[i] + h * (B1 * k1[i] + B3 * k3[i] + B4 * k4[i] + B5 * k5[i] + B6 * k6[i]);
  f(t + h, y5, k7);
  for (let i = 0; i < n; i++) err[i] = h * (E1 * k1[i] + E3 * k3[i] + E4 * k4[i] + E5 * k5[i] + E6 * k6[i] + E7 * k7[i]);
  return { y: y5, err, k7 };
}

export type IntOpts = { rtol?: number; atol: number[]; h0?: number; hmax?: number; maxSteps?: number; event?: (t: number, y: number[]) => number };
export type IntResult = { t: number[]; y: number[][]; dy: number[][]; hit: boolean; steps: number; ok: boolean };

/** Integrate y' = f(t, y) from t0 to tEnd. `event` is positive at the start; the run stops where it falls to zero (found by bisection on the last step). */
export function integrate(f: Rhs, t0: number, y0: number[], tEnd: number, o: IntOpts): IntResult {
  const rtol = o.rtol ?? 1e-10, n = y0.length, maxSteps = o.maxSteps ?? 400000;
  let t = t0, y = y0.slice(), k1 = new Array<number>(n); f(t, y, k1);
  const T = [t], Y = [y.slice()], D = [k1.slice()];
  let h = o.h0 ?? Math.abs(tEnd - t0) * 1e-4; const dir = Math.sign(tEnd - t0) || 1; h = Math.abs(h) * dir;
  let hit = false, steps = 0, ok = true;
  while ((tEnd - t) * dir > 1e-15 * Math.abs(tEnd) && steps < maxSteps) {
    if (o.hmax && Math.abs(h) > o.hmax) h = o.hmax * dir;
    if ((t + h - tEnd) * dir > 0) h = tEnd - t;
    const s = dopriStep(f, t, y, h, k1);
    let en = 0;
    for (let i = 0; i < n; i++) { const sc = o.atol[i] + rtol * Math.max(Math.abs(y[i]), Math.abs(s.y[i])); en = Math.max(en, Math.abs(s.err[i]) / sc); }
    if (!Number.isFinite(en)) { ok = false; break; }
    if (en <= 1) {
      const tn = t + h;
      if (o.event && o.event(tn, s.y) <= 0) {
        // bisect on the step length so the event function is zero at the end of the step
        let lo = 0, hi = h;
        for (let it = 0; it < 70; it++) {
          const mid = (lo + hi) / 2, r = dopriStep(f, t, y, mid, k1);
          if (o.event(t + mid, r.y) > 0) lo = mid; else hi = mid;
        }
        const r = dopriStep(f, t, y, hi, k1);
        T.push(t + hi); Y.push(r.y); D.push(r.k7); hit = true; steps++; break;
      }
      t = tn; y = s.y; k1 = s.k7; T.push(t); Y.push(y.slice()); D.push(k1.slice()); steps++;
    } else steps++;
    const fac = Math.min(5, Math.max(0.2, 0.9 * Math.pow(en || 1e-10, -0.2)));
    h *= fac;
  }
  if (steps >= maxSteps) ok = false;
  return { t: T, y: Y, dy: D, hit, steps, ok };
}

/** Cubic Hermite interpolation on stored steps. */
export function hermite(T: number[], Y: number[], D: number[], x: number[]): number[] {
  const out: number[] = []; let j = 0;
  for (const xv of x) {
    while (j < T.length - 2 && xv > T[j + 1]) j++;
    const h = T[j + 1] - T[j], s = h > 0 ? (xv - T[j]) / h : 0, s2 = s * s, s3 = s2 * s;
    out.push((2 * s3 - 3 * s2 + 1) * Y[j] + (s3 - 2 * s2 + s) * h * D[j] + (-2 * s3 + 3 * s2) * Y[j + 1] + (s3 - s2) * h * D[j + 1]);
  }
  return out;
}

// ================================================================ 1. Lane-Emden
export type LaneEmden = {
  n: number; xi1: number; omega: number; // omega = -xi1^2 theta'(xi1) (mass integral)
  finite: boolean; note: string;
  xi: number[]; theta: number[]; dtheta: number[]; // profile on a uniform grid in xi
  rhoRatio: number; // central to mean density = xi1^3 / (3 omega)
  /** M_r / M at each grid point (= -xi^2 theta' / omega). */
  massFrac: number[];
};

/** Series for theta and theta' near the centre. */
export function leSeries(n: number, xi: number): [number, number] {
  const x2 = xi * xi;
  const th = 1 - x2 / 6 + n * x2 * x2 / 120 - n * (8 * n - 5) * x2 * x2 * x2 / 15120 + n * (70 * n * n - 183 * n + 122) * x2 ** 4 / 3265920;
  const ph = -xi / 3 + n * xi * x2 / 30 - n * (8 * n - 5) * xi * x2 * x2 / 2520 + n * (70 * n * n - 183 * n + 122) * xi * x2 * x2 * x2 / 408240;
  return [th, ph];
}

export function laneEmden(n: number, npts = 400): LaneEmden {
  if (!(n >= 0) || !Number.isFinite(n)) throw new Error('The polytropic index n must be a number from 0 up.');
  const f: Rhs = (x, y, d) => { const th = y[0] > 0 ? y[0] : 0; d[0] = y[1]; d[1] = -(n === 0 ? 1 : Math.pow(th, n)) - 2 * y[1] / x; };
  const x0 = 1e-2, [t0, p0] = leSeries(n, x0);
  if (n >= 5) {
    // no surface: integrate out to a large xi, report that the star is unbounded
    const xmax = n === 5 ? 200 : 60;
    const r = integrate(f, x0, [t0, p0], xmax, { atol: [1e-14, 1e-14], rtol: 1e-10 });
    const xl = r.t[r.t.length - 1], m = -(xl * xl) * r.y[r.y.length - 1][1];
    const xi = linspace(0, xmax, npts), th = [1, ...hermite(r.t, r.y.map((v) => v[0]), r.dy.map((v) => v[0]), xi.slice(1))];
    const dth = [0, ...hermite(r.t, r.y.map((v) => v[1]), r.dy.map((v) => v[1]), xi.slice(1))];
    return { n, xi1: Infinity, omega: n === 5 ? Math.sqrt(3) : Infinity, finite: false, note: n === 5 ? 'n = 5 (Schuster-Emden): the radius is infinite, theta = (1 + xi²/3)^(-1/2), and the mass is finite (omega = √3).' : 'For n > 5 the polytrope has infinite radius and infinite mass.', xi, theta: th, dtheta: dth, rhoRatio: Infinity, massFrac: xi.map((x, i) => (n === 5 ? -x * x * dth[i] / Math.sqrt(3) : m ? -x * x * dth[i] / m : 0)) };
  }
  const r = integrate(f, x0, [t0, p0], 1e5, { atol: [1e-14, 1e-14], rtol: 1e-11, event: (_x, y) => y[0], maxSteps: 2000000 });
  if (!r.hit) throw new Error('The solution did not reach zero (n is too close to 5 for this solver).');
  const last = r.t.length - 1, xi1 = r.t[last], dth1 = r.y[last][1], omega = -xi1 * xi1 * dth1;
  const xi = linspace(0, xi1, npts);
  const th = hermite([0, ...r.t], [1, ...r.y.map((v) => v[0])], [0, ...r.dy.map((v) => v[0])], xi);
  const dth = hermite([0, ...r.t], [0, ...r.y.map((v) => v[1])], [-1 / 3, ...r.dy.map((v) => v[1])], xi);
  th[0] = 1; th[npts - 1] = 0; dth[0] = 0;
  return { n, xi1, omega, finite: true, note: '', xi, theta: th, dtheta: dth, rhoRatio: xi1 ** 3 / (3 * omega), massFrac: xi.map((x, i) => Math.min(1, Math.max(0, -x * x * dth[i] / omega))) };
}
export const linspace = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

/** Exact solutions for n = 0, 1, 5. */
export function leExact(n: number, xi: number): number | null {
  if (n === 0) return 1 - xi * xi / 6;
  if (n === 1) return xi === 0 ? 1 : Math.sin(xi) / xi;
  if (n === 5) return 1 / Math.sqrt(1 + xi * xi / 3);
  return null;
}

export type PolyInput = { mode: 'MR' | 'KRHO' | 'MK'; n: number; M?: number; R?: number; K?: number; rhoc?: number; mu?: number }; // SI, M in kg, R in m, K in SI, rhoc kg/m3
export type PolyStar = {
  n: number; M: number; R: number; rhoc: number; K: number; a: number; Pc: number; rhobar: number; rhoRatio: number;
  W: number; // gravitational energy (negative), J
  Tc?: number; // central temperature if mu given (ideal gas, no radiation)
  r: number[]; rho: number[]; P: number[]; m: number[]; T?: number[];
};
/** Physical profile of a polytrope. Units: SI. */
export function polytrope(le: LaneEmden, inp: PolyInput): PolyStar {
  const n = le.n; if (!le.finite) throw new Error('This polytrope has no surface, so M and R are not defined.');
  const { G } = C, xi1 = le.xi1, om = le.omega;
  let M: number, R: number, rhoc: number, K: number, a: number;
  const kFromA = (a_: number, rc: number) => (4 * Math.PI * G * a_ * a_ * Math.pow(rc, 1 - 1 / n)) / (n + 1);
  if (inp.mode === 'MR') {
    M = inp.M!; R = inp.R!; if (!(M > 0) || !(R > 0)) throw new Error('Mass and radius must both be above zero.');
    a = R / xi1; rhoc = M / (4 * Math.PI * a ** 3 * om); K = n === 0 ? NaN : kFromA(a, rhoc);
  } else if (inp.mode === 'KRHO') {
    K = inp.K!; rhoc = inp.rhoc!; if (!(K > 0) || !(rhoc > 0)) throw new Error('K and the central density must both be above zero.');
    if (n === 0) throw new Error('n = 0 has constant density: use mass and radius instead.');
    a = Math.sqrt(((n + 1) * K * Math.pow(rhoc, 1 / n - 1)) / (4 * Math.PI * G)); R = a * xi1; M = 4 * Math.PI * a ** 3 * rhoc * om;
  } else {
    K = inp.K!; M = inp.M!; if (!(K > 0) || !(M > 0)) throw new Error('K and the mass must both be above zero.');
    if (n === 0) throw new Error('n = 0 has constant density: use mass and radius instead.');
    if (Math.abs(n - 3) < 1e-9) throw new Error('For n = 3 the mass is fixed by K alone (M = 4π ω3 ((K/πG)^(3/2))): the central density drops out, so give two of M, R, ρc instead.');
    const base = 4 * Math.PI * om * Math.pow(((n + 1) * K) / (4 * Math.PI * G), 1.5); // M = base * rhoc^((3-n)/(2n))
    rhoc = Math.pow(M / base, (2 * n) / (3 - n)); a = Math.sqrt(((n + 1) * K * Math.pow(rhoc, 1 / n - 1)) / (4 * Math.PI * G)); R = a * xi1;
  }
  const Pc = n === 0 ? (2 * Math.PI / 3) * G * rhoc * rhoc * R * R : K * Math.pow(rhoc, 1 + 1 / n);
  const rho = le.theta.map((t) => rhoc * (n === 0 ? 1 : Math.pow(Math.max(t, 0), n)));
  const P = le.theta.map((t) => (n === 0 ? 0 : K * Math.pow(rhoc * Math.pow(Math.max(t, 0), n), 1 + 1 / n)));
  if (n === 0) for (let i = 0; i < P.length; i++) P[i] = Pc * (1 - (le.xi[i] / xi1) ** 2);
  const rr = le.xi.map((x) => x * a), mm = le.massFrac.map((f) => f * M);
  const star: PolyStar = { n, M, R, rhoc, K, a, Pc, rhobar: (3 * M) / (4 * Math.PI * R ** 3), rhoRatio: le.rhoRatio, W: n >= 5 ? NaN : (-3 / (5 - n)) * G * M * M / R, r: rr, rho, P, m: mm };
  if (inp.mu && inp.mu > 0) {
    const f = (inp.mu * C.mu) / C.kB;
    star.Tc = f * Pc / rhoc; star.T = rho.map((d, i) => (d > 0 ? (f * P[i]) / d : NaN));
  }
  return star;
}

// ================================================================ 2. White dwarfs (Chandrasekhar equation of state)
const RU = 1e6; // length unit for the integration, m
/** Pressure of a fully degenerate electron gas, Pa, at x = p_F / (m_e c). */
export function wdPressure(x: number): number {
  const A = (Math.PI * C.me ** 4 * C.c ** 5) / (3 * C.h ** 3);
  return A * (x * (2 * x * x - 3) * Math.sqrt(1 + x * x) + 3 * Math.asinh(x));
}
export const wdDensity = (x: number, muE: number) => ((8 * Math.PI * C.me ** 3 * C.c ** 3) / (3 * C.h ** 3)) * muE * C.mu * x ** 3;
export const wdX = (rho: number, muE: number) => Math.cbrt(rho / (((8 * Math.PI * C.me ** 3 * C.c ** 3) / (3 * C.h ** 3)) * muE * C.mu));

export type WD = { xc: number; rhoc: number; M: number; R: number; r: number[]; rho: number[]; P: number[]; m: number[]; ok: boolean };
/** Hydrostatic white dwarf for central x = p_F/(m_e c) and mean molecular weight per electron muE. M in solar masses, R in metres, rho in kg/m3. */
export function whiteDwarf(xc: number, muE: number, profile = false): WD {
  if (!(xc > 0) || !(muE > 0)) throw new Error('The central density and mu_e must be above zero.');
  const B = (8 * Math.PI * C.me ** 3 * C.c ** 3 * muE * C.mu) / (3 * C.h ** 3); // rho = B x^3
  const kap = (C.G * Msun * muE * C.mu) / (C.me * C.c ** 2 * RU);
  const f: Rhs = (r, y, d) => { const yy = Math.max(y[0], 0); d[0] = (-2 * kap * y[1] * Math.sqrt(1 + yy)) / (r * r); d[1] = (4 * Math.PI * RU ** 3 * B * Math.pow(yy, 1.5) * r * r) / Msun; };
  const r0 = 1e-4 * Math.min(1, 1 / Math.cbrt(xc)), y0 = [xc * xc, ((4 * Math.PI) / 3) * RU ** 3 * B * xc ** 3 * r0 ** 3 / Msun];
  const res = integrate(f, r0, y0, 1e3, { atol: [1e-12 * xc * xc, 1e-12 * y0[1] + 1e-16], rtol: 1e-10, event: (_r, y) => y[0], h0: r0, maxSteps: 400000 });
  const last = res.t.length - 1;
  const out: WD = { xc, rhoc: B * xc ** 3, M: res.y[last][1], R: res.t[last] * RU, r: [], rho: [], P: [], m: [], ok: res.hit && res.ok };
  if (profile) {
    const N = 300, rs = linspace(0, res.t[last], N);
    const yy = hermite([0, ...res.t], [xc * xc, ...res.y.map((v) => v[0])], [0, ...res.dy.map((v) => v[0])], rs), mm = hermite([0, ...res.t], [0, ...res.y.map((v) => v[1])], [0, ...res.dy.map((v) => v[1])], rs);
    out.r = rs.map((v) => v * RU); out.m = mm; out.rho = yy.map((v) => B * Math.pow(Math.max(v, 0), 1.5)); out.P = yy.map((v) => wdPressure(Math.sqrt(Math.max(v, 0))));
    out.rho[0] = B * xc ** 3; out.P[0] = wdPressure(xc); out.m[0] = 0;
  }
  return out;
}
/** Mass-radius relation over a log grid of central densities (kg/m3). */
export function wdCurve(muE: number, rhoLo: number, rhoHi: number, n = 60) {
  const pts: { rhoc: number; xc: number; M: number; R: number }[] = [];
  for (let i = 0; i < n; i++) { const rhoc = rhoLo * Math.pow(rhoHi / rhoLo, i / (n - 1)), xc = wdX(rhoc, muE), w = whiteDwarf(xc, muE); if (w.ok && Number.isFinite(w.M)) pts.push({ rhoc, xc, M: w.M, R: w.R }); }
  return pts;
}
/** Chandrasekhar's limiting mass in solar masses from the n = 3 Lane-Emden solution: M = omega_3 sqrt(3 pi) / 2 (hbar c / G)^(3/2) / (muE m_u)^2. */
export function chandrasekharMass(muE: number, omega3 = laneEmden(3, 8).omega): number {
  const hbar = C.h / (2 * Math.PI);
  return ((omega3 * Math.sqrt(3 * Math.PI)) / 2) * Math.pow((hbar * C.c) / C.G, 1.5) / (muE * C.mu) ** 2 / Msun;
}

// ================================================================ 3. Neutron stars (TOV)
// Geometric units G = c = Msun = 1: length 1.4766 km, density Msun / L^3.
const Lg = CGS.GMsun / CGS.c ** 2; // cm
export const GEO = { L: Lg, rho: CGS.Msun / Lg ** 3 /* g/cm3 per unit */, P: (CGS.Msun * CGS.c ** 2) / Lg ** 3 /* erg/cm3 per unit */ };

export type Piece = { rho0: number; Gamma: number; K: number }; // cgs; P = K rho^Gamma for rho >= rho0 (g/cm3)
export type Eos = { pieces: Piece[]; a: number[]; Pb: number[]; };
/** Build a piecewise polytrope from its pieces (P continuous at each boundary; energy density continuous too). K of the first piece is used as given, later K follow from continuity. */
export function buildEos(rows: { rho0: number; Gamma: number; K?: number }[]): Eos {
  if (!rows.length) throw new Error('Give at least one polytrope piece.');
  const pieces: Piece[] = [];
  rows.forEach((r, i) => {
    if (!(r.Gamma > 1)) throw new Error('Each Gamma must be above 1.');
    if (i === 0) { if (!(r.K! > 0)) throw new Error('The first piece needs K above 0.'); pieces.push({ rho0: 0, Gamma: r.Gamma, K: r.K! }); }
    else {
      if (!(r.rho0 > rows[i - 1].rho0)) throw new Error('The boundary densities must increase down the table.');
      const p = pieces[i - 1], Pb = p.K * Math.pow(r.rho0, p.Gamma);
      pieces.push({ rho0: r.rho0, Gamma: r.Gamma, K: Pb / Math.pow(r.rho0, r.Gamma) });
    }
  });
  const a: number[] = [0], Pb: number[] = [0];
  for (let i = 1; i < pieces.length; i++) {
    const p = pieces[i - 1], q = pieces[i], rho = q.rho0, P = q.K * Math.pow(rho, q.Gamma);
    const eps = (1 + a[i - 1]) * rho + P / CGS.c ** 2 / (p.Gamma - 1); // energy density in g/cm3 units (eps/c^2), continuous at the boundary
    a.push(eps / rho - 1 - P / CGS.c ** 2 / ((q.Gamma - 1) * rho)); Pb.push(P);
  }
  return { pieces, a, Pb };
}
/** Read, Lackey, Owen and Friedman (2009, PRD 79, 124032) parametrisation: one crust polytrope and three core pieces from log10 p1 (dyn/cm2 at 10^14.7 g/cm3) and Gamma1..3. */
export function readEos(logP1: number, G1: number, G2: number, G3: number, crustK = 3.99873692e-8, crustG = 1.35692395): Eos {
  const rho1 = Math.pow(10, 14.7), rho2 = Math.pow(10, 15), p1 = Math.pow(10, logP1);
  const K1 = p1 / Math.pow(rho1, G1), rho0 = Math.pow(crustK / K1, 1 / (G1 - crustG));
  if (!(rho0 < rho1) || !Number.isFinite(rho0)) throw new Error('These parameters give no crust-core transition below 10^14.7 g/cm³: check log p1 and Γ1.');
  return buildEos([{ rho0: 0, Gamma: crustG, K: crustK }, { rho0, Gamma: G1 }, { rho0: rho1, Gamma: G2 }, { rho0: rho2, Gamma: G3 }]);
}
const pieceOfRho = (e: Eos, rho: number) => { let i = e.pieces.length - 1; while (i > 0 && rho < e.pieces[i].rho0) i--; return i; };
const pieceOfP = (e: Eos, P: number) => { let i = e.pieces.length - 1; while (i > 0 && P < e.Pb[i]) i--; return i; };
/** Pressure (dyn/cm2) of a given rest-mass density (g/cm3). */
export const eosP = (e: Eos, rho: number) => { const p = e.pieces[pieceOfRho(e, rho)]; return p.K * Math.pow(rho, p.Gamma); };
/** Rest-mass density from pressure. */
export const eosRho = (e: Eos, P: number) => { const p = e.pieces[pieceOfP(e, P)]; return Math.pow(P / p.K, 1 / p.Gamma); };
/** Total energy density / c^2 (g/cm3) from rest-mass density. */
export const eosEps = (e: Eos, rho: number) => { const i = pieceOfRho(e, rho), p = e.pieces[i]; return (1 + e.a[i]) * rho + (p.K * Math.pow(rho, p.Gamma)) / CGS.c ** 2 / (p.Gamma - 1); };
/** Sound speed squared over c^2 at a rest-mass density. */
export function eosCs2(e: Eos, rho: number) { const i = pieceOfRho(e, rho), p = e.pieces[i], P = (p.K * Math.pow(rho, p.Gamma)) / CGS.c ** 2, dP = (p.Gamma * P) / rho, dE = 1 + e.a[i] + (p.Gamma * P) / ((p.Gamma - 1) * rho); return dP / dE; }

export type NS = { rhoc: number; M: number; R: number; C: number; Mb: number; ok: boolean; r: number[]; rho: number[]; P: number[]; m: number[]; Mnewt?: number; Rnewt?: number };
/** Solve the TOV equations (relativistic = true) or Newtonian hydrostatic equilibrium (false) for one central density (g/cm3). M in solar masses, R in km. */
export function tov(e: Eos, rhoc: number, relativistic = true, profile = false): NS {
  const Pc = eosP(e, rhoc) / GEO.P;
  if (!(rhoc > 0) || !(Pc > 0)) throw new Error('The central density must be above zero.');
  const epsOfP = (P: number) => eosEps(e, eosRho(e, P * GEO.P)) / GEO.rho, rhoOfP = (P: number) => eosRho(e, P * GEO.P) / GEO.rho;
  const f: Rhs = (r, y, d) => {
    const P = Math.max(y[0], 0), m = y[1], eps = epsOfP(P);
    if (relativistic) { d[0] = (-(eps + P) * (m + 4 * Math.PI * r ** 3 * P)) / (r * (r - 2 * m)); d[1] = 4 * Math.PI * r * r * eps; d[2] = 4 * Math.PI * r * r * rhoOfP(P) / Math.sqrt(1 - 2 * m / r); }
    else { const rho = rhoOfP(P); d[0] = (-rho * m) / (r * r); d[1] = 4 * Math.PI * r * r * rho; d[2] = d[1]; }
  };
  const epsc = eosEps(e, rhoc) / GEO.rho, Rscale = Math.sqrt(Pc / (epsc + 1e-300)) / Math.sqrt(4 * Math.PI * Math.max(epsc, 1e-30)) ; // rough length of the star ~ sqrt(P/(G rho^2))
  const r0 = 1e-5 * Math.sqrt(1 / (4 * Math.PI * epsc)) + 1e-12 * Rscale, m0 = (4 * Math.PI / 3) * epsc * r0 ** 3;
  const Pcut = Pc * 1e-10;
  const res = integrate(f, r0, [Pc, m0, m0], 1e4, { atol: [1e-13 * Pc, 1e-13 * Math.max(m0, 1e-6), 1e-13], rtol: 1e-9, event: (_r, y) => y[0] - Pcut, h0: r0 * 10, maxSteps: 300000 });
  const last = res.t.length - 1, P = res.y[last][0], dP = res.dy[last][0], pe = Math.max(1 / (e.pieces[pieceOfP(e, P * GEO.P)].Gamma - 1), 0.5);
  const Rg = res.t[last] + (dP < 0 ? ((pe + 1) * P) / -dP : 0), M = res.y[last][1], Mb = res.y[last][2];
  const out: NS = { rhoc, M, R: Rg * GEO.L / 1e5, C: relativistic ? M / Rg : M / Rg, Mb, ok: res.hit && res.ok && Number.isFinite(M), r: [], rho: [], P: [], m: [] };
  if (profile) {
    const rs = linspace(0, res.t[last], 240), sub = (k: number) => hermite([0, ...res.t], [k === 0 ? Pc : 0, ...res.y.map((v) => v[k])], [0, ...res.dy.map((v) => v[k])], rs);
    const Ps = sub(0), ms = sub(1);
    out.r = rs.map((v) => (v * GEO.L) / 1e5); out.m = ms; out.P = Ps.map((v) => Math.max(v, 0) * GEO.P); out.rho = Ps.map((v) => (v > 0 ? rhoOfP(v) * GEO.rho : 0));
    out.rho[0] = rhoc; out.P[0] = Pc * GEO.P; out.m[0] = 0;
  }
  return out;
}
export type NSCurve = { rhoc: number; M: number; R: number; C: number; Mnewt: number; Rnewt: number }[];
export function tovCurve(e: Eos, rhoLo: number, rhoHi: number, n = 60, newt = true): NSCurve {
  const out: NSCurve = [];
  for (let i = 0; i < n; i++) {
    const rhoc = rhoLo * Math.pow(rhoHi / rhoLo, i / (n - 1)), s = tov(e, rhoc);
    if (!s.ok) continue; const nw = newt ? tov(e, rhoc, false) : null;
    out.push({ rhoc, M: s.M, R: s.R, C: s.C, Mnewt: nw?.M ?? NaN, Rnewt: nw?.R ?? NaN });
  }
  return out;
}
/** Maximum mass: scan, then golden-section on log rho_c around the largest M. */
export function maxMass(e: Eos, rhoLo = 1e14, rhoHi = 1e16, n = 50) {
  const lo = Math.log(rhoLo), hi = Math.log(rhoHi), g: { x: number; M: number }[] = [];
  for (let i = 0; i < n; i++) { const x = lo + ((hi - lo) * i) / (n - 1), s = tov(e, Math.exp(x)); g.push({ x, M: s.ok ? s.M : -1 }); }
  let k = 0; for (let i = 1; i < n; i++) if (g[i].M > g[k].M) k = i;
  if (k === 0 || k === n - 1) return { found: false, rhoc: Math.exp(g[k].x), M: g[k].M, R: tov(e, Math.exp(g[k].x)).R, C: tov(e, Math.exp(g[k].x)).C };
  let a = g[k - 1].x, b = g[k + 1].x; const phi = (Math.sqrt(5) - 1) / 2; let c = b - phi * (b - a), d = a + phi * (b - a), fc = tov(e, Math.exp(c)).M, fd = tov(e, Math.exp(d)).M;
  for (let it = 0; it < 40; it++) { if (fc > fd) { b = d; d = c; fd = fc; c = b - phi * (b - a); fc = tov(e, Math.exp(c)).M; } else { a = c; c = d; fc = fd; d = a + phi * (b - a); fd = tov(e, Math.exp(d)).M; } }
  const x = (a + b) / 2, s = tov(e, Math.exp(x));
  return { found: true, rhoc: Math.exp(x), M: s.M, R: s.R, C: s.C };
}

// ================================================================ 4. Main-sequence homology
export type Homology = { name: string; a: number; b: number; lambda: number; nu: number };
export const OPACITY = { kramers: { a: 1, b: 3.5, name: 'Kramers (bound-free, free-free)' }, electron: { a: 0, b: 0, name: 'Electron scattering' } };
export const ENERGY = { pp: { lambda: 1, nu: 4, name: 'pp chain (T^4)' }, cno: { lambda: 1, nu: 16, name: 'CNO cycle (T^16)' } };
/** Exponents of L ~ mu^p M^q R^s (radiative transport) and the nuclear balance giving R ~ mu^u M^v, hence L ~ mu^lp M^lq. */
export function homology(a: number, b: number, lambda: number, nu: number) {
  const trans = { mu: 4 + b, M: 3 + b - a, R: 3 * a - b };
  const D = 3 * a - b + 3 * lambda + nu;
  if (Math.abs(D) < 1e-12) throw new Error('These exponents leave the radius undetermined.');
  const Rmu = (nu - 4 - b) / D, RM = (lambda + nu - 2 - b + a) / D;
  return { trans, R: { mu: Rmu, M: RM }, L: { mu: trans.mu + trans.R * Rmu, M: trans.M + trans.R * RM }, T: { mu: 1 - Rmu, M: 1 - RM }, rho: { mu: -3 * Rmu, M: 1 - 3 * RM } };
}
