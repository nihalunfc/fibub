// Duct sizing helpers: equal friction (friction rate) or velocity, round and rectangular. Plain TypeScript, no DOM. #T2151
// Friction loss in round galvanised duct (ASHRAE Fundamentals, as printed in ACCA Manual D style charts):
//   dp = 0.109136 x Q^1.9 / D^5.02   (dp in inches of water per 100 ft, Q in cfm, D in inches).
// Round equivalent of a rectangular duct (Huebscher): De = 1.30 (a b)^0.625 / (a + b)^0.25.
export const CFM_LS = 0.47194745; // 1 cfm = 0.4719 L/s
export const INWG_PA = 249.08891; // 1 in. w.g. = 249.09 Pa
export const IN_MM = 25.4;
/** 1 in. w.g. per 100 ft expressed in Pa per m. */
export const FR_PA_M = INWG_PA / (100 * 0.3048);
export const STD_ROUND = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 36, 42, 48];

/** Friction in in.w.g. per 100 ft for round duct. */
export const frictionRound = (cfm: number, dIn: number) => (0.109136 * Math.pow(cfm, 1.9)) / Math.pow(dIn, 5.02);
/** Round diameter (in) for a flow and a friction rate. */
export const diameterFromFriction = (cfm: number, fr: number) => Math.pow((0.109136 * Math.pow(cfm, 1.9)) / fr, 1 / 5.02);
/** Round diameter (in) for a flow and a velocity in fpm. */
export const diameterFromVelocity = (cfm: number, fpm: number) => Math.sqrt((4 * cfm * 144) / (Math.PI * fpm));
/** Velocity (fpm) in a round duct. */
export const velocityRound = (cfm: number, dIn: number) => (cfm * 144) / (Math.PI * dIn * dIn / 4);
export const velocityRect = (cfm: number, a: number, b: number) => (cfm * 144) / (a * b);
/** Equivalent round diameter (in) of an a x b (in) rectangular duct (same friction at the same flow). */
export const equivRound = (a: number, b: number) => (1.3 * Math.pow(a * b, 0.625)) / Math.pow(a + b, 0.25);
/** Other side (in) of a rectangle with one side a that is equivalent to a round of diameter d. NaN if impossible. */
export function otherSide(d: number, a: number) {
  if (!(d > 0) || !(a > 0)) return NaN;
  // De rises with b and approaches 1.3 a^0.625 b^0.375... bounded only as b grows; search up to 60 x d.
  let lo = a * 0.2, hi = Math.max(d, a) * 60;
  if (equivRound(a, hi) < d) return NaN;
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (equivRound(a, m) < d) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export const nextStd = (d: number) => STD_ROUND.find((s) => s >= d - 1e-9) ?? null;
/** Rounded-up rectangle other side to the next whole inch (ducts come in 1 in. steps). */
export const ceilIn = (x: number) => Math.ceil(x - 1e-9);
/** Rule-of-thumb comfort ceilings in fpm (rough, for quiet homes): branches, mains. */
export const FPM_BRANCH = 600, FPM_MAIN = 900;
