// Knitting gauge maths. Gauge counts are stitches (or rows) over a swatch of some size; lengths can be in any one unit (cm or inches).
export const gaugePerUnit = (count: number, over: number) => (count > 0 && over > 0 ? count / over : NaN);

// Stitches for a target width, optionally rounded to "edge stitches + a multiple of N" (e.g. a rib or lace repeat).
export function castOn(count: number, over: number, target: number, multiple = 1, edge = 0) {
  const exact = gaugePerUnit(count, over) * target;
  const m = Math.max(1, Math.round(multiple) || 1), e = Math.max(0, Math.round(edge) || 0);
  const k = Math.max(0, Math.round((exact - e) / m));
  const rounded = e + k * m;
  return { exact, rounded, actual: rounded / gaugePerUnit(count, over) }; // actual = width you get with the rounded count
}

// A pattern written for gauge A, knitted at gauge B: scale a stitch (or row) count by B / A.
export function resize(patternCount: number, patternGauge: number, yourGauge: number) {
  if (!(patternGauge > 0) || !(yourGauge > 0)) return NaN;
  return (patternCount * yourGauge) / patternGauge;
}
// Size you get if you follow the pattern's count with your gauge (bigger or smaller than it says).
export const sizeFollowing = (patternCount: number, yourPerUnit: number) => patternCount / yourPerUnit;

export interface YarnIn { swatchW: number; swatchH: number; swatchGrams?: number; swatchLength?: number; w: number; h: number; extra: number; skeinGrams?: number; skeinLength?: number }
export function yarnNeeded(i: YarnIn) {
  const sa = i.swatchW * i.swatchH, pa = i.w * i.h;
  if (!(sa > 0) || !(pa > 0)) return { ok: false as const };
  const f = (pa / sa) * (1 + Math.max(i.extra || 0, 0) / 100);
  const grams = i.swatchGrams && i.swatchGrams > 0 ? i.swatchGrams * f : NaN;
  const length = i.swatchLength && i.swatchLength > 0 ? i.swatchLength * f : NaN;
  // If only one of weight or length was measured, the skein label (grams and length) converts it to the other.
  const g2 = Number.isFinite(grams) ? grams : Number.isFinite(length) && i.skeinGrams && i.skeinLength ? (length / i.skeinLength) * i.skeinGrams : NaN;
  const l2 = Number.isFinite(length) ? length : Number.isFinite(grams) && i.skeinGrams && i.skeinLength ? (grams / i.skeinGrams) * i.skeinLength : NaN;
  const skeins = Number.isFinite(g2) && i.skeinGrams && i.skeinGrams > 0 ? Math.ceil(g2 / i.skeinGrams - 1e-9)
    : Number.isFinite(l2) && i.skeinLength && i.skeinLength > 0 ? Math.ceil(l2 / i.skeinLength - 1e-9) : NaN;
  return { ok: true as const, factor: f, grams: g2, length: l2, skeins };
}
