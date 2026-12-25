/**
 * Corona onset (inception) for the standard high-voltage geometries: Peek's law for cylinders,
 * the parallel-wire and bundle forms built on it, concentric spheres, and a sphere above a plane.
 *
 * All of this is plain TypeScript with no DOM, so `tests/sci-tools/corona-onset.mjs` can check it.
 *
 * Units used throughout: lengths in cm (Peek's constants are tied to cm), voltages in kV,
 * fields in kV/cm, pressure in kPa, temperature in °C.
 *
 * Where the numbers come from
 * ---------------------------
 * - Peek, F. W., *Dielectric Phenomena in High Voltage Engineering* (McGraw-Hill, 1929). The
 *   disruptive critical gradient of a smooth cylindrical conductor in air is the empirical fit
 *       E0 = 31 · m · δ · (1 + 0.308 / sqrt(δ · r))   kV/cm, PEAK, r in cm.
 *   The 0.308 coefficient is the value quoted in most modern HV texts; Peek's own papers and some
 *   books print 0.301 or 0.30 instead, so both constants are editable on the page.
 * - Peek's companion fit for a sphere is usually quoted as
 *       E0 = 27.2 · m · δ · (1 + 0.54 / sqrt(δ · r))  kV/cm, peak.
 *   Texts differ on these two constants more than on the cylinder ones; they are editable too.
 * - Relative air density δ = (p / p0) · (T0 / T). Peek's reference is 25 °C and 76 cm Hg
 *   (760 mmHg = 101.325 kPa), which makes δ exactly 1 there. The familiar shorthand
 *   δ = 3.92 b / (273 + t) with b in cm Hg is the same thing rounded (298.15 / 76 = 3.923).
 *   IEC 60060-1 instead references 20 °C and 101.3 kPa; both are offered.
 * - Humidity: the IEC 60060-1 humidity correction k2 = [1 + 0.012 (h/δ − 11)]^w, with h the
 *   absolute humidity in g/m³ and w = 1 for AC. It was fitted for sparkover, not for corona
 *   inception, so it is a small, clearly-labelled extra here, not part of Peek's law.
 *
 * Nothing here is a first-principles result: Peek's law is a curve fitted to spark-gap and
 * corona-cage measurements in air, and the constants carry the reference conditions with them.
 */

/** Reference conditions for the relative air density δ. */
export type Ref = { id: string; name: string; t: number; p: number };
export const REFS: Ref[] = [
  { id: 'peek', name: "Peek: 25 °C, 760 mmHg (101.325 kPa)", t: 25, p: 101.325 },
  { id: 'iec', name: 'IEC 60060-1: 20 °C, 101.3 kPa', t: 20, p: 101.3 },
];
export const refById = (id: string) => REFS.find((r) => r.id === id) ?? REFS[0];

/** Pressure units, as kPa per unit. */
export const PRESSURE: Record<string, number> = {
  kpa: 1,
  pa: 1e-3,
  hpa: 0.1,
  mbar: 0.1,
  bar: 100,
  atm: 101.325,
  mmhg: 101.325 / 760,
  inhg: 101.325 / 760 * 25.4,
  psi: 6.894757293168361,
};

/** Lengths, as cm per unit. */
export const LENGTH: Record<string, number> = { um: 1e-4, mm: 0.1, cm: 1, m: 100, in: 2.54, ft: 30.48 };

/** Typical surface irregularity factors m, as quoted in HV texts. */
export const ROUGHNESS = [
  { id: 'polished', name: 'Polished, clean wire', m: 1 },
  { id: 'smooth', name: 'Smooth, weathered solid conductor', m: 0.93 },
  { id: 'stranded7', name: 'Stranded, 7 strands', m: 0.83 },
  { id: 'stranded', name: 'Stranded, dirty or many strands', m: 0.75 },
  { id: 'rough', name: 'Rough, scratched or with raised strands', m: 0.7 },
];

/** Relative air density δ = (p / p0) · (T0 / T). δ = 1 exactly at the reference conditions. */
export function airDensity(tC: number, pKPa: number, ref: Ref = REFS[0]): number {
  return (pKPa / ref.p) * ((ref.t + 273.15) / (tC + 273.15));
}

/** Pressure of the standard atmosphere at a height z metres, in kPa (ISA troposphere). */
export const pressureAtKPa = (zM: number) => 101.325 * (1 - 2.25577e-5 * zM) ** 5.2559;

/** Saturation vapour pressure of water over liquid, in kPa (Magnus-Tetens, t in °C). */
export const satVapour = (tC: number) => 0.61094 * Math.exp((17.625 * tC) / (tC + 243.04));

/** Absolute humidity in g/m³ from air temperature (°C) and relative humidity (%). */
export function absHumidity(tC: number, rhPct: number): number {
  const pv = (Math.max(0, Math.min(100, rhPct)) / 100) * satVapour(tC) * 1000; // Pa
  return (pv * 0.018015) / (8.314462618 * (tC + 273.15)) * 1000; // g/m³
}

/**
 * IEC 60060-1 humidity correction k2 = [1 + 0.012 (h/δ − 11)]^w (w = 1 for AC).
 * `valid` is false outside the 1 to 15 g/m³ band the fit was made over.
 */
export function humidityFactor(hAbs: number, delta: number, w = 1): { k2: number; valid: boolean } {
  const x = hAbs / delta;
  return { k2: (1 + 0.012 * (x - 11)) ** w, valid: x >= 1 && x <= 15 };
}

/** Peek's disruptive critical gradient for a cylinder, in kV/cm PEAK. r in cm. */
export function peekField(rCm: number, m = 1, delta = 1, k = 31, a = 0.308): number {
  return k * m * delta * (1 + a / Math.sqrt(delta * rCm));
}

/** Peek's companion fit for a sphere, in kV/cm peak. r in cm. */
export function sphereField(rCm: number, m = 1, delta = 1, k = 27.2, a = 0.54): number {
  return k * m * delta * (1 + a / Math.sqrt(delta * rCm));
}

/**
 * Geometric mean radius of a bundle of n subconductors of radius r on a circle, with neighbours
 * s apart: Req = (n · r · A^(n−1))^(1/n) with A = s / (2 sin(π/n)) the bundle-circle radius.
 * n = 1 gives r; n = 2 gives sqrt(r·s); n = 4 gives (sqrt2 · r · s³)^(1/4).
 */
export function bundleRadius(n: number, rCm: number, sCm: number): number {
  if (n <= 1) return rCm;
  const A = sCm / (2 * Math.sin(Math.PI / n));
  return (n * rCm * A ** (n - 1)) ** (1 / n);
}

/**
 * Field at the sphere surface nearest a grounded plane, per volt applied (units 1/cm), from the
 * exact bispherical image series: charges q_n/(4πε₀) = r V sinh α / sinh(n α) at heights
 * z_n = r sinh α coth(n α), each with a mirror −q_n at −z_n, where cosh α = h / r and h = r + d.
 * `cRatio` is C / (4πε₀ r) from the same series (1.3412 at h/r = 2), a handy independent check.
 */
export function spherePlaneK(rCm: number, dCm: number, maxTerms = 40000): { k: number; cRatio: number; terms: number; converged: boolean } {
  const h = rCm + dCm, alpha = Math.acosh(h / rCm), sa = Math.sinh(alpha), zP = h - rCm;
  let k = 0, cRatio = 0, n = 1, converged = false;
  for (; n <= maxTerms; n++) {
    const sh = Math.sinh(n * alpha);
    if (!Number.isFinite(sh) || sh > 1e300) { converged = true; break; }
    const q = (rCm * sa) / sh, zn = (rCm * sa) / Math.tanh(n * alpha);
    const term = q * (1 / (zn - zP) ** 2 + 1 / (zn + zP) ** 2);
    k += term;
    cRatio += q / rCm;
    if (n > 5 && term < 1e-14 * k) { converged = true; break; }
  }
  return { k, cRatio, terms: Math.min(n, maxTerms), converged };
}

export type Geom =
  /** Coaxial cylinder or a wire inside a cylinder: inner radius r, inner radius of the outer R. */
  | { kind: 'coax'; r: number; R: number }
  /** Parallel wires: conductor radius r, spacing D, optional bundle of n subconductors s apart. */
  | { kind: 'line'; r: number; D: number; n?: number; s?: number; phases?: 1 | 3 }
  /** Concentric spheres: inner radius r, inner radius of the outer shell R. */
  | { kind: 'spheres'; r: number; R: number }
  /** A sphere of radius r with a gap d to a flat grounded plane. */
  | { kind: 'sphere-plane'; r: number; d: number };

export const GEOMS = [
  { id: 'coax', name: 'Wire inside a cylinder (coaxial)' },
  { id: 'line', name: 'Two parallel wires or an overhead line' },
  { id: 'spheres', name: 'Concentric spheres' },
  { id: 'sphere-plane', name: 'Sphere above a plane' },
] as const;

/**
 * The surface field per volt applied, in 1/cm, so that E_surface = k · V. The onset voltage is
 * then simply E0 / k. For the line the applied voltage means the conductor-to-neutral voltage.
 * `note` names the published form each k comes from; `enhancement` is k·d where a gap d exists.
 */
export function fieldPerVolt(g: Geom): { k: number; note: string; rLocal: number; detail?: Record<string, number> } {
  if (g.kind === 'coax') {
    return { k: 1 / (g.r * Math.log(g.R / g.r)), rLocal: g.r, note: 'Coaxial field E(r) = V / (r ln(R/r)), exact for infinite cylinders.' };
  }
  if (g.kind === 'line') {
    const n = Math.max(1, Math.round(g.n ?? 1)), s = g.s ?? 0;
    const req = n > 1 ? bundleRadius(n, g.r, s) : g.r;
    return {
      k: 1 / (n * g.r * Math.log(g.D / req)),
      rLocal: g.r,
      note: n > 1
        ? 'Average bundle gradient E = V / (n r ln(D/Req)), with Req the bundle geometric mean radius.'
        : 'Two-wire line, E = V / (r ln(D/r)) with V measured conductor to neutral.',
      detail: { req, n },
    };
  }
  if (g.kind === 'spheres') {
    return { k: g.R / (g.r * (g.R - g.r)), rLocal: g.r, note: 'Concentric spheres, E(r) = V R / (r (R − r)), exact from Gauss’s law.' };
  }
  const sp = spherePlaneK(g.r, g.d);
  return { k: sp.k, rLocal: g.r, note: 'Sphere above a plane, exact bispherical image series (C/4πε₀r = ' + sp.cRatio.toFixed(4) + ').', detail: { cRatio: sp.cRatio, terms: sp.terms, converged: sp.converged ? 1 : 0 } };
}

export type Input = {
  geom: Geom;
  /** Surface irregularity factor m (1 = polished). */
  m: number;
  /** Air temperature in °C and pressure in kPa. */
  t: number;
  p: number;
  ref?: Ref;
  /** Absolute humidity in g/m³; leave out or 0 for no humidity correction. */
  hAbs?: number;
  /** Peek constants, so a user can switch to the 0.301 variant or a textbook's sphere pair. */
  kc?: number;
  ac?: number;
  ks?: number;
  as?: number;
  /** An operating voltage to compare against, in kV, and whether it is given as peak or RMS. */
  opV?: number;
  opIsRms?: boolean;
};

export type Result = {
  delta: number;
  /** Onset surface gradient, kV/cm peak. */
  E0: number;
  /** Which Peek fit supplied E0. */
  fit: 'cylinder' | 'sphere';
  k: number;
  note: string;
  /** Onset voltage across the geometry, kV peak and kV RMS. */
  V0peak: number;
  V0rms: number;
  /** For a line: the same onset expressed line-to-line (two-wire ×2, three-phase ×√3). */
  lineToLinePeak?: number;
  lineToLineRms?: number;
  req?: number;
  humidity?: { k2: number; valid: boolean; V0peak: number };
  /** Margin against the operating voltage: ratio and percent headroom, both peak-for-peak. */
  margin?: { opPeak: number; ratio: number; percent: number; corona: boolean; surfaceField: number };
  warnings: string[];
};

const SQRT2 = Math.SQRT2;

/** The whole calculation: δ, the onset gradient, the onset voltage and the margin. */
export function onset(i: Input): Result {
  const ref = i.ref ?? REFS[0];
  const delta = airDensity(i.t, i.p, ref);
  const f = fieldPerVolt(i.geom);
  const isSphere = i.geom.kind === 'spheres' || i.geom.kind === 'sphere-plane';
  const E0 = isSphere
    ? sphereField(f.rLocal, i.m, delta, i.ks ?? 27.2, i.as ?? 0.54)
    : peekField(f.rLocal, i.m, delta, i.kc ?? 31, i.ac ?? 0.308);
  const V0peak = E0 / f.k;
  const out: Result = {
    delta, E0, fit: isSphere ? 'sphere' : 'cylinder', k: f.k, note: f.note,
    V0peak, V0rms: V0peak / SQRT2, warnings: [],
  };
  if (i.geom.kind === 'line') {
    const mult = (i.geom.phases ?? 1) === 3 ? Math.sqrt(3) : 2;
    out.lineToLinePeak = V0peak * mult;
    out.lineToLineRms = out.lineToLinePeak / SQRT2;
    if (f.detail?.req) out.req = f.detail.req;
  }
  if (i.hAbs && i.hAbs > 0) {
    const h = humidityFactor(i.hAbs, delta);
    out.humidity = { ...h, V0peak: V0peak * h.k2 };
  }
  if (i.opV && i.opV > 0) {
    const opPeak = i.opIsRms ? i.opV * SQRT2 : i.opV;
    out.margin = {
      opPeak,
      ratio: V0peak / opPeak,
      percent: (V0peak / opPeak - 1) * 100,
      corona: opPeak >= V0peak,
      surfaceField: opPeak * f.k,
    };
  }
  // Where the fit stops being trustworthy.
  if (f.rLocal < 0.025) out.warnings.push('The conductor radius is below about 0.25 mm. Peek fitted his constants on wires larger than this; below it the measured onset flattens off and the formula reads too low.');
  if (delta < 0.6) out.warnings.push('δ is below 0.6 (very high altitude or a partial vacuum). Peek’s linear-in-δ scaling is only tested near δ = 1, and below about 0.5 the discharge changes character.');
  if (delta > 1.5) out.warnings.push('δ is above 1.5, outside the range the constants were fitted over.');
  if (i.geom.kind === 'coax' && i.geom.R / i.geom.r < 2.7) out.warnings.push('R/r is below about e (2.72), so the gap is nearly uniform: at that point the gap sparks over at, or just after, corona onset rather than sitting in stable corona.');
  if (i.geom.kind === 'sphere-plane' && i.geom.d < 0.1 * i.geom.r) out.warnings.push('The gap is under a tenth of the sphere radius, where the image series converges slowly and the field is nearly uniform: expect sparkover rather than stable corona.');
  if (i.geom.kind === 'line' && i.geom.D / i.geom.r < 15) out.warnings.push('The wires are closer than about 15 radii, where the proximity effect this form neglects starts to matter.');
  if (out.humidity && !out.humidity.valid) out.warnings.push('The humidity correction is outside the 1 to 15 g/m³ band IEC 60060-1 fitted it over.');
  return out;
}

/** Onset voltage and surface gradient against conductor (or sphere) radius, for the table and chart. */
export function vsRadius(i: Input, radii: number[]): { r: number; E0: number; V0peak: number; V0rms: number }[] {
  return radii.map((r) => {
    let g: Geom;
    if (i.geom.kind === 'coax') g = { ...i.geom, r };
    else if (i.geom.kind === 'line') g = { ...i.geom, r };
    else if (i.geom.kind === 'spheres') g = { ...i.geom, r };
    else g = { ...i.geom, r };
    const o = onset({ ...i, geom: g, opV: 0 });
    return { r, E0: o.E0, V0peak: o.V0peak, V0rms: o.V0rms };
  }).filter((p) => Number.isFinite(p.V0peak) && p.V0peak > 0);
}

/** A log-spaced set of radii in cm, for the chart. */
export function radiusSweep(rCm: number, nPts = 40, span = 10): number[] {
  const lo = rCm / Math.sqrt(span), hi = rCm * Math.sqrt(span), out: number[] = [];
  for (let i = 0; i < nPts; i++) out.push(lo * (hi / lo) ** (i / (nPts - 1)));
  return out;
}
