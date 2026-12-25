// Glasses power to soft contact lens power. Plain TypeScript, no DOM. #T2190
// Vertex formula: F_cl = F / (1 - d x F), F in dioptres, d = vertex distance in metres (about 12 mm for glasses).
// An estimate only: an optometrist must fit and check contact lenses.
export const VERTEX_MM = 12;       // typical glasses-to-eye distance, editable
export const CONVERT_AT = 4;       // convert when the strongest meridian is at or beyond +/-4.00 D, editable
export const TORIC_AT = 0.75;      // cylinder at or beyond this suggests a toric lens (rule of thumb, editable)

/** Round to the nearest step (0.25 D), halves away from zero. */
export const roundStep = (p: number, step = 0.25) => {
  const s = p < 0 ? -1 : 1;
  const r = Math.round(Math.abs(p) / step + 1e-9) * step;
  return r === 0 ? 0 : s * r;
};
/** Effective power at the cornea for a lens power F worn dMm millimetres from the eye. */
export const vertexConvert = (f: number, dMm = VERTEX_MM) => {
  const d = dMm / 1000, den = 1 - d * f;
  return den > 0.05 ? f / den : NaN;
};
/** Signed dioptre text such as +1.25, -3.00 or 0.00. */
export const fmtD = (p: number) => (!Number.isFinite(p) ? '' : Math.abs(p) < 1e-9 ? '0.00' : (p > 0 ? '+' : '-') + Math.abs(p).toFixed(2));

export type EyeIn = { sph: number; cyl?: number; axis?: number };
export type Opts = { vertexMm?: number; convertAt?: number; toricAt?: number; step?: number };
export type EyeOut = {
  ok: boolean; why?: string;
  converted: boolean;            // vertex correction applied
  strongest: number;             // strongest meridian in glasses, D
  sphere: number;                // soft sphere lens power (from spherical equivalent), rounded
  sphereExact: number;
  toric: { sph: number; cyl: number; axis: number } | null; // when the cylinder is large enough
  sphereOk: boolean;             // true when a sphere lens is a reasonable first guess
  se: number;                    // spherical equivalent in glasses
};

export function convertEye(e: EyeIn, o: Opts = {}): EyeOut {
  const d = o.vertexMm ?? VERTEX_MM, at = o.convertAt ?? CONVERT_AT, tAt = o.toricAt ?? TORIC_AT, step = o.step ?? 0.25;
  const bad = (why: string): EyeOut => ({ ok: false, why, converted: false, strongest: NaN, sphere: NaN, sphereExact: NaN, toric: null, sphereOk: true, se: NaN });
  const sph = e.sph, cyl = e.cyl ?? 0, axis = e.axis ?? 0;
  if (!Number.isFinite(sph) || !Number.isFinite(cyl)) return bad('Type the sphere (and the cylinder, if there is one) as numbers.');
  if (Math.abs(sph) > 25 || Math.abs(cyl) > 10) return bad('That power looks too large to be a glasses prescription. Check the numbers.');
  if (!Number.isFinite(d) || d < 0 || d > 30) return bad('Vertex distance is usually 10 to 14 mm. Type a number from 0 to 30.');
  const m1 = sph, m2 = sph + cyl;
  const strongest = Math.abs(m1) >= Math.abs(m2) ? m1 : m2;
  const converted = Math.abs(strongest) >= at - 1e-9 && d > 0;
  const conv = (p: number) => (converted ? vertexConvert(p, d) : p);
  const se = sph + cyl / 2;
  const c1 = conv(m1), c2 = conv(m2), cse = conv(se);
  if (![c1, c2, cse].every(Number.isFinite)) return bad('That power cannot be converted at this vertex distance.');
  const needToric = Math.abs(cyl) >= tAt - 1e-9;
  const t = { sph: roundStep(c1, step), cyl: roundStep(c2 - c1, step), axis: Math.round(axis) };
  return {
    ok: true, converted, strongest, se, sphereExact: cse, sphere: roundStep(cse, step),
    toric: needToric ? t : null, sphereOk: !needToric,
  };
}
/** The text a person copies. */
export const eyeLine = (name: string, r: EyeOut) =>
  !r.ok ? `${name}: ${r.why}` : r.toric
    ? `${name}: toric ${fmtD(r.toric.sph)} ${fmtD(r.toric.cyl)} x ${r.toric.axis} (sphere-only guess ${fmtD(r.sphere)})`
    : `${name}: sphere ${fmtD(r.sphere)}`;
