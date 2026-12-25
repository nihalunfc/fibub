// Kepler's equation and the pieces built on it (plain TypeScript, no DOM). Shared by the MCMC fitter's radial-velocity
// formulas, the transit fitter's eccentric orbits and anything else that needs a position on an ellipse.

/** Eccentric anomaly E (radians) from the mean anomaly M (radians) and eccentricity 0 <= e < 1: solves M = E - e sin E.
 * Newton's method with a starter that works up to e = 0.999 (Danby 1988 style, safeguarded by bisection). NaN if e is outside [0, 1). */
export function keplerE(M: number, e: number): number {
  if (!(e >= 0 && e < 1) || !Number.isFinite(M)) return NaN;
  const TWO_PI = 2 * Math.PI;
  let m = M - TWO_PI * Math.floor((M + Math.PI) / TWO_PI); // wrap to [-pi, pi)
  if (e === 0) return m + (M - m);
  let E = e < 0.8 ? m + e * Math.sin(m) : (m >= 0 ? Math.PI : -Math.PI);
  let lo = -Math.PI, hi = Math.PI;
  for (let i = 0; i < 60; i++) {
    const f = E - e * Math.sin(E) - m;
    if (f > 0) hi = Math.min(hi, E); else lo = Math.max(lo, E);
    const fp = 1 - e * Math.cos(E);
    let En = E - f / fp;
    if (!(En > lo && En < hi)) En = 0.5 * (lo + hi);
    if (Math.abs(En - E) < 1e-15 * Math.max(1, Math.abs(E))) { E = En; break; }
    E = En;
  }
  return E + (M - m);
}

/** True anomaly (radians) from the eccentric anomaly. */
export const trueFromE = (E: number, e: number) => 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
/** Eccentric anomaly from the true anomaly. */
export const eFromTrue = (f: number, e: number) => 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(f / 2), Math.sqrt(1 + e) * Math.cos(f / 2));
/** True anomaly (radians) from the mean anomaly. */
export const trueAnomaly = (M: number, e: number) => trueFromE(keplerE(M, e), e);

/** Radial velocity of a star with a Keplerian orbit: gamma + K [cos(f + w) + e cos w], time t, period P, periastron time tp, w in radians. */
export function rvKeplerian(t: number, P: number, K: number, e: number, w: number, tp: number, gamma = 0): number {
  const f = trueAnomaly((2 * Math.PI * (t - tp)) / P, e);
  return gamma + K * (Math.cos(f + w) + e * Math.cos(w));
}

/** Time of periastron from the time of a transit (conjunction, true anomaly pi/2 - w), the period, e and w (radians). */
export function periastronFromTransit(tTransit: number, P: number, e: number, w: number): number {
  const f = Math.PI / 2 - w, E = eFromTrue(f, e), M = E - e * Math.sin(E);
  return tTransit - (M / (2 * Math.PI)) * P;
}
