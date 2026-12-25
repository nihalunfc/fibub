// Heating oil tank maths. Plain TypeScript, no DOM. #T1991
// Volume at a depth for the usual tank shapes, scaled to the tank's stated capacity.
export const IN = 0.0254, GAL = 3.785411784, GAL_CUIN = 231;
export type Shape = 'oval' | 'hcyl' | 'vcyl';
/** Standard oval ("obround") home tanks lie with the long side across: 44 in high, 27 in wide, 60 or 75 in long. */
export const PRESETS = {
  oval275: { name: '275 gallon oval (44 x 27 x 60 in)', shape: 'oval' as Shape, h: 44, w: 27, len: 60, nominal: 275 },
  oval330: { name: '330 gallon oval (44 x 27 x 75 in)', shape: 'oval' as Shape, h: 44, w: 27, len: 75, nominal: 330 },
};
/** Area (any unit squared) of a circle segment of depth d in a circle of radius r (0 <= d <= 2r). */
export const segment = (r: number, d: number) => {
  d = Math.min(Math.max(d, 0), 2 * r);
  if (d === 0) return 0;
  if (d === 2 * r) return Math.PI * r * r;
  return r * r * Math.acos((r - d) / r) - (r - d) * Math.sqrt(2 * r * d - d * d);
};
/** Cross-section area of a stadium shape (width w, height h >= w) filled to depth d. */
export const stadiumArea = (w: number, h: number, d: number) => {
  const r = w / 2, s = h - w;
  d = Math.min(Math.max(d, 0), h);
  if (d <= r) return segment(r, d);
  if (d >= h) return Math.PI * r * r + w * s;
  if (d <= r + s) return (Math.PI * r * r) / 2 + w * (d - r);
  return stadiumArea(w, h, h) - segment(r, h - d);
};
/** Share of the tank's volume (0..1) at depth d, for dimensions in the same unit. */
export function fillFraction(shape: Shape, d: number, h: number, w: number): number {
  if (!(h > 0) || !(d >= 0)) return NaN;
  if (shape === 'vcyl') return Math.min(d, h) / h;
  if (shape === 'hcyl') return segment(h / 2, d) / (Math.PI * (h / 2) ** 2); // h = diameter
  return stadiumArea(w, h, d) / stadiumArea(w, h, h);
}
/** Depth (same unit as h) for a volume share, by bisection. */
export function depthFor(shape: Shape, frac: number, h: number, w: number) {
  let lo = 0, hi = h;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (fillFraction(shape, m, h, w) < frac) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Capacity in US gallons for a cylinder or the oval geometry (dimensions in inches). */
export const geometricGallons = (shape: Shape, h: number, w: number, len: number) =>
  (shape === 'oval' ? stadiumArea(w, h, h) * len : shape === 'hcyl' ? Math.PI * (h / 2) ** 2 * len : Math.PI * (w / 2) ** 2 * h) / GAL_CUIN;
export const daysLeft = (gal: number, perDay: number) => (gal >= 0 && perDay > 0 ? gal / perDay : NaN);
