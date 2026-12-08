// Pure maths for the Snowboard size calculator (#T1736). No DOM. Rules of thumb; board makers' own charts differ.
export type Style = 'freestyle' | 'allmountain' | 'freeride';
export type BootSystem = 'us-men' | 'us-women' | 'eu';
export const STYLES: { id: Style; name: string; off: number; note: string }[] = [
  { id: 'freestyle', name: 'Park and freestyle', off: -3, note: 'Shorter boards spin and flip more easily.' },
  { id: 'allmountain', name: 'All-mountain', off: 0, note: 'The middle of the range.' },
  { id: 'freeride', name: 'Freeride, powder and speed', off: 3, note: 'Longer boards float and are steadier at speed.' },
];
/** Weight (lb) to board length (cm): anchors from REI's chart (115 lb = 132 cm, 157.5 lb = 158 cm, 170 lb = 160 cm), the rest filled in smoothly. */
const ANCHORS: [number, number][] = [[45, 90], [60, 100], [75, 110], [90, 120], [115, 132], [135, 145], [157.5, 158], [170, 160], [190, 164], [220, 168], [250, 172]];
export function lengthForWeightLb(lb: number): number {
  if (lb <= ANCHORS[0][0]) return ANCHORS[0][1];
  for (let i = 1; i < ANCHORS.length; i++) {
    const [x0, y0] = ANCHORS[i - 1], [x1, y1] = ANCHORS[i];
    if (lb <= x1) return y0 + ((y1 - y0) * (lb - x0)) / (x1 - x0);
  }
  return ANCHORS[ANCHORS.length - 1][1];
}
/** Convert a boot size to US men's. US women's is 1.5 smaller; EU 42 is about US men's 9. */
export const toUsMen = (size: number, sys: BootSystem) => (sys === 'us-men' ? size : sys === 'us-women' ? size - 1.5 : size - 33);
/** Waist width range (mm) by boot size, from REI's chart (US men's bands; women's bands are the same chart read in women's sizes). */
export function waistWidthMm(size: number, sys: BootSystem): { min: number; max: number; wide: boolean } {
  const m = toUsMen(size, sys);
  if (sys === 'us-women') {
    const w = size;
    if (w <= 9) return { min: 235, max: 245, wide: false };
    if (w <= 11) return { min: 245, max: 255, wide: false };
    if (w <= 12.5) return { min: 255, max: 260, wide: false };
    return { min: 260, max: 265, wide: true };
  }
  if (m <= 7.5) return { min: 235, max: 245, wide: false };
  if (m <= 9.5) return { min: 245, max: 255, wide: false };
  if (m <= 11.5) return { min: 255, max: 260, wide: false };
  return { min: 260, max: 265, wide: true };
}
export type BoardResult = { ok: boolean; message: string; lengthCm: number; minCm: number; maxCm: number; heightMinCm: number; heightMaxCm: number; width?: { min: number; max: number; wide: boolean }; notes: string[] };
export function boardSize(heightCm: number, weightKg: number, bootSize: number, sys: BootSystem, style: Style, beginner: boolean): BoardResult {
  const bad = (message: string): BoardResult => ({ ok: false, message, lengthCm: 0, minCm: 0, maxCm: 0, heightMinCm: 0, heightMaxCm: 0, notes: [] });
  if (!(weightKg > 0)) return bad('Type your weight: boards are matched to weight first.');
  if (weightKg < 20 || weightKg > 160) return bad('That weight is outside what this tool covers (20 to 160 kg, 44 to 353 lb).');
  const notes: string[] = [];
  let len = lengthForWeightLb(weightKg / 0.45359237);
  const s = STYLES.find((x) => x.id === style)!;
  len += s.off;
  if (beginner) { len -= 2; notes.push('Beginner: 2 cm shorter is easier to turn.'); }
  len = Math.round(len);
  const hmin = heightCm > 0 ? Math.round(heightCm * 0.84) : 0, hmax = heightCm > 0 ? Math.round(heightCm * 0.91) : 0;
  if (heightCm > 0 && (len < hmin - 5 || len > hmax + 5)) notes.push(`Your height suggests ${hmin} to ${hmax} cm (chin to nose). Weight comes first, but if you are very tall or short for your weight, try a size towards that range.`);
  const out: BoardResult = { ok: true, message: '', lengthCm: len, minCm: len - 3, maxCm: len + 3, heightMinCm: hmin, heightMaxCm: hmax, notes };
  if (bootSize > 0) {
    out.width = waistWidthMm(bootSize, sys);
    if (out.width.wide) notes.push('Big boots: look for a wide board so your toes and heels do not drag.');
  }
  return out;
}
