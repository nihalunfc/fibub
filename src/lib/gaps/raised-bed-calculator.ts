// Raised bed soil maths. Lengths in metres, depth in centimetres, volumes in cubic metres (convert at the edges).
export type Bed =
  | { shape: 'rect'; length: number; width: number; depth: number; count: number }
  | { shape: 'round'; diameter: number; depth: number; count: number }
  | { shape: 'L'; length1: number; width1: number; length2: number; width2: number; depth: number; count: number };

export const M3_TO_L = 1000;
export const M3_TO_CUFT = 35.3146667;
export const M3_TO_CUYD = 1.30795062;
export const CUFT_TO_L = 28.3168466;

/** Area of one bed in square metres. An L bed is two arms that do not overlap. */
export function bedArea(b: Bed): number {
  if (b.shape === 'rect') return b.length * b.width;
  if (b.shape === 'round') return Math.PI * (b.diameter / 2) ** 2;
  return b.length1 * b.width1 + b.length2 * b.width2;
}
/** Soil volume for the bed(s), in m3. */
export function bedVolume(b: Bed): number { return bedArea(b) * (b.depth / 100) * b.count; }

export type Volumes = { m3: number; litres: number; cuft: number; cuyd: number };
export function volumes(m3: number): Volumes { return { m3, litres: m3 * M3_TO_L, cuft: m3 * M3_TO_CUFT, cuyd: m3 * M3_TO_CUYD }; }

/** Add an allowance (for settling) as a percentage. */
export function withExtra(m3: number, extraPct: number): number { return m3 * (1 + Math.max(0, extraPct) / 100); }

/** Whole bags needed, bag size in litres. */
export function bagsNeeded(litres: number, bagLitres: number): number {
  if (!(bagLitres > 0) || !(litres > 0)) return 0;
  return Math.ceil(litres / bagLitres - 1e-9);
}

export type Part = { name: string; pct: number };
export type RecipeLine = { name: string; share: number; litres: number; m3: number; cuft: number; bags: number };
/** Split the volume by the recipe. Percentages are scaled so they always add up to 100%. */
export function recipe(parts: Part[], totalLitres: number, bagLitres: number): { lines: RecipeLine[]; sum: number } {
  const clean = parts.filter((p) => p.name.trim() !== '' && p.pct > 0);
  const sum = clean.reduce((s, p) => s + p.pct, 0);
  const lines = clean.map((p) => {
    const share = p.pct / sum;
    const litres = totalLitres * share;
    return { name: p.name, share, litres, m3: litres / M3_TO_L, cuft: litres / CUFT_TO_L, bags: bagsNeeded(litres, bagLitres) };
  });
  return { lines, sum };
}

export type Layout = 'square' | 'row' | 'hex';
/** Plants that fit in an area (m2). spacing and rowGap in cm. Rows use spacing in the row and rowGap between rows. */
export function plantsFor(areaM2: number, layout: Layout, spacing: number, rowGap: number): number {
  if (!(spacing > 0) || !(areaM2 > 0)) return 0;
  const cm2 = areaM2 * 10000;
  let cell = spacing * spacing;
  if (layout === 'row') cell = spacing * (rowGap > 0 ? rowGap : spacing);
  if (layout === 'hex') cell = spacing * spacing * Math.sqrt(3) / 2;
  return Math.floor(cm2 / cell + 1e-9);
}
/** Square-foot style: plants in one 30 cm (1 ft) square. */
export function perSquareFoot(spacing: number): number {
  if (!(spacing > 0)) return 0;
  const n = Math.floor(30 / spacing + 1e-9);
  return Math.max(1, n) ** 2;
}

// Compost carbon-to-nitrogen mixing. Typical values only; real materials vary a lot.
export type Material = { id: string; name: string; cn: number; nPct: number; moisture: number; kind: 'green' | 'brown' };
// C:N and nitrogen (% of dry weight) are typical figures from Cornell Waste Management Institute and university extension composting tables; moisture is a typical as-collected %.
export const MATERIALS: Material[] = [
  { id: 'grass', name: 'Grass clippings', cn: 17, nPct: 3.0, moisture: 80, kind: 'green' },
  { id: 'veg', name: 'Vegetable scraps', cn: 15, nPct: 2.5, moisture: 80, kind: 'green' },
  { id: 'coffee', name: 'Coffee grounds', cn: 20, nPct: 2.0, moisture: 60, kind: 'green' },
  { id: 'weeds', name: 'Fresh weeds', cn: 20, nPct: 2.5, moisture: 75, kind: 'green' },
  { id: 'cow', name: 'Cow manure', cn: 19, nPct: 2.0, moisture: 80, kind: 'green' },
  { id: 'chicken', name: 'Chicken manure', cn: 10, nPct: 4.0, moisture: 60, kind: 'green' },
  { id: 'leaves', name: 'Dry leaves', cn: 60, nPct: 0.8, moisture: 30, kind: 'brown' },
  { id: 'straw', name: 'Straw', cn: 75, nPct: 0.6, moisture: 15, kind: 'brown' },
  { id: 'cardboard', name: 'Shredded cardboard', cn: 350, nPct: 0.12, moisture: 8, kind: 'brown' },
  { id: 'chips', name: 'Wood chips', cn: 300, nPct: 0.15, moisture: 30, kind: 'brown' },
  { id: 'sawdust', name: 'Sawdust', cn: 400, nPct: 0.1, moisture: 25, kind: 'brown' },
];

export type Amount = { cn: number; nPct: number; moisture: number; kg: number };
/** C:N of a mix. Amounts are as weighed; moisture is taken out first. Returns NaN with nothing in the pile. */
export function mixCN(items: Amount[]): number {
  let c = 0, n = 0;
  for (const it of items) {
    const dry = it.kg * (1 - it.moisture / 100);
    const nitrogen = dry * it.nPct / 100;
    n += nitrogen; c += nitrogen * it.cn;
  }
  return n > 0 ? c / n : NaN;
}
/** Kilograms (as weighed) of one brown to add to the greens so the mix reaches the target C:N. Returns NaN when impossible. */
export function brownNeeded(greens: Amount[], brown: Omit<Amount, 'kg'>, target = 30): number {
  let c = 0, n = 0;
  for (const it of greens) { const nit = it.kg * (1 - it.moisture / 100) * it.nPct / 100; n += nit; c += nit * it.cn; }
  if (brown.cn <= target) return NaN;
  const perDryN = brown.nPct / 100;
  const dry = (target * n - c) / (perDryN * (brown.cn - target));
  if (dry <= 0) return 0;
  return dry / (1 - brown.moisture / 100);
}
