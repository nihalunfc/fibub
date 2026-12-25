// Cash counter maths (#T1171). Plain TypeScript, no DOM. Money is worked in minor units (cents, paise, fils)
// so 0.1 + 0.2 never drifts.
export type Kind = 'note' | 'coin';
export interface Denom { value: number; kind: Kind }
export interface CashSet { code: string; name: string; unit: number; denoms: Denom[] }

const n = (...v: number[]): Denom[] => v.map((value) => ({ value, kind: 'note' as Kind }));
const c = (...v: number[]): Denom[] => v.map((value) => ({ value, kind: 'coin' as Kind }));

export const CASH: CashSet[] = [
  { code: 'INR', name: 'Indian rupee', unit: 100, denoms: [...n(500, 200, 100, 50, 20, 10), ...c(20, 10, 5, 2, 1)] },
  { code: 'CAD', name: 'Canadian dollar', unit: 100, denoms: [...n(100, 50, 20, 10, 5), ...c(2, 1, 0.25, 0.1, 0.05)] },
  { code: 'USD', name: 'US dollar', unit: 100, denoms: [...n(100, 50, 20, 10, 5, 2, 1), ...c(1, 0.5, 0.25, 0.1, 0.05, 0.01)] },
  { code: 'GBP', name: 'Pound sterling', unit: 100, denoms: [...n(50, 20, 10, 5), ...c(2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01)] },
  { code: 'AED', name: 'UAE dirham', unit: 100, denoms: [...n(1000, 500, 200, 100, 50, 20, 10, 5), ...c(1, 0.5, 0.25)] },
];

/** Reads "100, 50, 20.5" into denominations (all counted as notes); drops junk, zero, negatives and repeats. */
export function parseCustom(s: string): Denom[] {
  const seen = new Set<number>();
  const out: Denom[] = [];
  for (const part of s.split(/[,\s;]+/)) {
    if (part.startsWith('-')) continue;
    const v = parseFloat(part.replace(/[^\d.]/g, ''));
    if (Number.isFinite(v) && v > 0 && v < 1e9 && !seen.has(v)) { seen.add(v); out.push({ value: v, kind: 'note' }); }
  }
  return out.sort((a, b) => b.value - a.value);
}

/** A whole, non-negative count from typed text; anything else is 0. Huge values are capped. */
export const wholeCount = (s: string): number => {
  if (String(s).trim().startsWith('-')) return 0;
  const v = Math.floor(parseFloat(String(s).replace(/[^\d.]/g, '')));
  return Number.isFinite(v) && v > 0 ? Math.min(v, 1e9) : 0;
};

export interface Line { value: number; kind: Kind; count: number; minor: number; bundles: number; loose: number }
export interface Tally { lines: Line[]; totalMinor: number; notes: number; coins: number; noteMinor: number; coinMinor: number; bundles: number }

/** Totals for counts in the same order as `denoms`. `bundleSize` is how many notes make one bundle (0 = no bundles). */
export function tally(denoms: Denom[], counts: number[], bundleSize = 100, unit = 100): Tally {
  const lines: Line[] = denoms.map((d, i) => {
    const count = Math.max(0, Math.floor(counts[i] || 0));
    const minor = Math.round(d.value * unit) * count;
    const size = d.kind === 'note' ? Math.floor(bundleSize) : 0;
    return { value: d.value, kind: d.kind, count, minor, bundles: size > 0 ? Math.floor(count / size) : 0, loose: size > 0 ? count % size : count };
  });
  const sum = (f: (l: Line) => number, k?: Kind) => lines.filter((l) => !k || l.kind === k).reduce((s, l) => s + f(l), 0);
  return {
    lines, totalMinor: sum((l) => l.minor), notes: sum((l) => l.count, 'note'), coins: sum((l) => l.count, 'coin'),
    noteMinor: sum((l) => l.minor, 'note'), coinMinor: sum((l) => l.minor, 'coin'), bundles: sum((l) => l.bundles),
  };
}
