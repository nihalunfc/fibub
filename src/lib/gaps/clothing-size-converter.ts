// #T1542 Clothing size converter: one rounded chart per group, lookups by size or by body measurements. Pure TypeScript.
export type Sys = 'us' | 'uk' | 'eu' | 'au' | 'jp' | 'letter';
export type Rng = [number, number];
export type Row = { us: string; uk: string; eu: string; au: string; jp: string; letter: string; bust?: Rng; waist: Rng; hip?: Rng };
export type GroupId = 'w-tops' | 'w-trousers' | 'm-tops' | 'm-trousers';
export type Group = { id: GroupId; label: string; gender: 'w' | 'm'; item: 'tops' | 'trousers'; sys: { k: Sys; label: string }[]; measures: ('bust' | 'waist' | 'hip')[]; rows: Row[]; note: string };

// Ranges join up: a size covers from halfway to the size below up to halfway to the size above (whole cm, no overlaps).
function ranges(c: number[]): Rng[] {
  const lo = c.map((x, i) => Math.round(i === 0 ? x - (c[1] - x) / 2 : (c[i - 1] + x) / 2 + 0.01));
  return c.map((x, i) => [lo[i], i === c.length - 1 ? Math.round(x + (x - c[i - 1]) / 2) : lo[i + 1] - 1] as Rng);
}
// Women's body measurements in cm (centre of each size), the same chart for tops, dresses, trousers and skirts.
const W: [number, string, string, string, number, string, number, number, number][] = [
  // US, UK, EU, AU, JP, letter, bust, waist, hip
  [0, '4', '32', '4', 3, 'XXS', 80, 60, 86],
  [2, '6', '34', '6', 5, 'XS', 83, 63, 89],
  [4, '8', '36', '8', 7, 'S', 86, 66, 92],
  [6, '10', '38', '10', 9, 'S', 89, 69, 95],
  [8, '12', '40', '12', 11, 'M', 93, 73, 99],
  [10, '14', '42', '14', 13, 'M', 97, 77, 103],
  [12, '16', '44', '16', 15, 'L', 101, 81, 107],
  [14, '18', '46', '18', 17, 'XL', 105.5, 86.5, 111.5],
  [16, '20', '48', '20', 19, 'XXL', 110.5, 91.5, 116.5],
];
const wB = ranges(W.map((x) => x[6])), wW = ranges(W.map((x) => x[7])), wH = ranges(W.map((x) => x[8]));
const womenRows: Row[] = W.map(([us, uk, eu, au, jp, letter], i) => ({ us: String(us), uk, eu, au, jp: String(jp), letter, bust: wB[i], waist: wW[i], hip: wH[i] }));

// Men's tops: US and UK size = chest in inches, EU = chest cm / 2, AU = chest in cm. JP letter sizes (S, M, L, LL, 3L).
// JP letters run about one size small: US/UK 34 = JP S, 36 = M, 38 = L, 40 = LL, 42 = 3L (Mercari Japan size chart, checked 2026-12-08).
const MT: [number, string, string][] = [[34, 'XS', 'S'], [36, 'S', 'M'], [38, 'M', 'L'], [40, 'L', 'LL'], [42, 'XL', '3L'], [44, 'XXL', '3L'], [46, '3XL', '4L'], [48, '4XL', '4L']];
const mtB = ranges(MT.map(([n]) => n * 2.54)), mtW = ranges(MT.map(([n]) => n * 2.54 - 15));
const menTops: Row[] = MT.map(([n, letter, jp], i) => ({ us: String(n), uk: String(n), eu: String(n + 10), au: String(Math.round(n * 2.54)), jp, letter, bust: mtB[i], waist: mtW[i] }));
// Men's trousers: US and UK size = waist in inches, EU = inches + 16, AU = waist in cm.
const MR: [number, string, string][] = [[28, 'XS', 'S'], [30, 'S', 'S'], [32, 'M', 'M'], [34, 'L', 'L'], [36, 'XL', 'LL'], [38, 'XXL', '3L'], [40, '3XL', '4L']];
const mrW = ranges(MR.map(([n]) => n * 2.54)), mrH = ranges(MR.map(([n]) => n * 2.54 + 16));
const menTrousers: Row[] = MR.map(([n, letter, jp], i) => ({ us: String(n), uk: String(n), eu: String(n + 16), au: String(Math.round(n * 2.54)), jp, letter, waist: mrW[i], hip: mrH[i] }));

const WS = [{ k: 'us' as Sys, label: 'US' }, { k: 'uk' as Sys, label: 'UK' }, { k: 'eu' as Sys, label: 'EU' }, { k: 'au' as Sys, label: 'Australia' }, { k: 'jp' as Sys, label: 'Japan' }, { k: 'letter' as Sys, label: 'Letter (XS to XXL)' }];
const MS = [{ k: 'us' as Sys, label: 'US / UK' }, { k: 'eu' as Sys, label: 'EU' }, { k: 'au' as Sys, label: 'Australia' }, { k: 'jp' as Sys, label: 'Japan' }, { k: 'letter' as Sys, label: 'Letter (XS to 4XL)' }];
export const GROUPS: Group[] = [
  { id: 'w-tops', label: "Women's tops and dresses", gender: 'w', item: 'tops', sys: WS, measures: ['bust', 'waist', 'hip'], rows: womenRows, note: 'Dresses and tops are chosen by bust, waist and hip together. If you fall between sizes, most people pick the larger one.' },
  { id: 'w-trousers', label: "Women's trousers and skirts", gender: 'w', item: 'trousers', sys: WS, measures: ['waist', 'hip'], rows: womenRows, note: 'Waist and hip decide the fit. Many brands also label trousers by waist in inches, so check the brand chart.' },
  { id: 'm-tops', label: "Men's shirts, jackets and jumpers", gender: 'm', item: 'tops', sys: MS, measures: ['bust', 'waist'], rows: menTops, note: "Men's US and UK sizes are the chest in inches. Dress shirts use neck size and sleeve length instead, so they are not on this chart." },
  { id: 'm-trousers', label: "Men's trousers and jeans", gender: 'm', item: 'trousers', sys: MS, measures: ['waist', 'hip'], rows: menTrousers, note: "Men's US and UK trouser sizes are the waist in inches. Jeans often add a leg length (inseam), which this chart does not cover." },
];
export const group = (id: string) => GROUPS.find((g) => g.id === id) ?? GROUPS[0];
export const MEASURE_LABEL = (g: Group, m: 'bust' | 'waist' | 'hip') => (m === 'bust' && g.gender === 'm' ? 'Chest' : m === 'bust' ? 'Bust' : m === 'waist' ? 'Waist' : 'Hip');
export const rangeOf = (row: Row, m: 'bust' | 'waist' | 'hip') => row[m];

/** Every size value of one system, in chart order, without repeats. */
export function values(g: Group, s: Sys): string[] { return [...new Set(g.rows.map((x) => x[s]))]; }
/** Rows whose size in system s equals v (a letter like M can match more than one row). */
export function bySize(g: Group, s: Sys, v: string): Row[] { return g.rows.filter((x) => x[s].toLowerCase() === v.toLowerCase()); }

export type Fit = { rows: Row[]; index: number; driver: string; notes: string[] } | { error: string };
/** Pick the size from body measurements in cm: the largest size any entered measurement needs. */
export function byMeasure(g: Group, m: Partial<Record<'bust' | 'waist' | 'hip', number>>): Fit {
  const entries = (Object.entries(m) as ['bust' | 'waist' | 'hip', number][]).filter(([k, v]) => g.measures.includes(k) && v !== undefined && !Number.isNaN(v));
  if (!entries.length) return { error: 'Type at least one measurement.' };
  let best = -1, driver = ''; const notes: string[] = [];
  for (const [k, v] of entries) {
    if (!(v > 0) || v > 250) return { error: `${MEASURE_LABEL(g, k)} needs a number above 0 and under 250 cm.` };
    const rows = g.rows;
    let i = rows.findIndex((x) => v <= x[k]![1]);
    if (i < 0) { i = rows.length - 1; notes.push(`${MEASURE_LABEL(g, k)} ${Math.round(v)} cm is above this chart, so the largest size is shown. Look at plus-size or made-to-measure ranges.`); }
    else if (v < rows[0][k]![0]) notes.push(`${MEASURE_LABEL(g, k)} ${Math.round(v)} cm is below this chart, so the smallest size is shown.`);
    if (i > best) { best = i; driver = MEASURE_LABEL(g, k).toLowerCase(); }
  }
  return { rows: [g.rows[best]], index: best, driver, notes };
}
export const cmFromIn = (x: number) => x * 2.54;
