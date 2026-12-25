// Electricity bill from slab tariffs. Plain TypeScript, no DOM.
export type Slab = { upTo: number; rate: number; fixed: number }; // upTo = cumulative units; Infinity for the last
export type Tariff = { slabs: Slab[]; teleUpTo: number; extraFixed: number; dutyPct: number };
export const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

export function bill(units: number, t: Tariff) {
  const rows: { from: number; to: number; units: number; rate: number; cost: number }[] = [];
  const idx = t.slabs.findIndex((s) => units <= s.upTo);
  const band = idx < 0 ? t.slabs.length - 1 : idx;
  let energy = 0;
  if (units > t.teleUpTo) { // whole bill at the rate of the band reached
    const s = t.slabs[band]; energy = units * s.rate;
    rows.push({ from: 0, to: units, units, rate: s.rate, cost: r2(energy) });
  } else {
    let prev = 0;
    for (const s of t.slabs) {
      if (units <= prev) break;
      const u = Math.min(units, s.upTo) - prev;
      if (u > 0) { rows.push({ from: prev, to: prev + u, units: u, rate: s.rate, cost: r2(u * s.rate) }); energy += u * s.rate; }
      prev = s.upTo;
    }
  }
  energy = r2(energy);
  const fixed = r2((t.slabs[band]?.fixed || 0) + t.extraFixed);
  const duty = r2((energy * t.dutyPct) / 100);
  return { rows, energy, fixed, duty, total: r2(energy + fixed + duty) };
}

export type Preset = { id: string; name: string; sourceNote: string; tariff: Tariff };
const inf = Infinity;
export const PRESETS: Preset[] = [
  { id: 'kerala', name: 'Kerala (KSEB, domestic LT-1A, single phase)', sourceNote: 'KSEBL tariff revision circular dated 22.03.2025, rates from 1 April 2025 for 2025-26 and 2026-27 (KSERC order of 5 December 2024): up to 250 units a month each slab is charged for its own units; above 250 units the whole month is charged at the rate of the band reached, and the fixed charge also follows the band. Duty 10% of energy charges. KSEB bills every two months: enter half the two-month units and double the result. The 0 to 40 unit BPL slab is not included.', tariff: { teleUpTo: 250, extraFixed: 0, dutyPct: 10, slabs: [
    { upTo: 50, rate: 3.35, fixed: 50 }, { upTo: 100, rate: 4.25, fixed: 85 }, { upTo: 150, rate: 5.35, fixed: 105 }, { upTo: 200, rate: 7.2, fixed: 140 }, { upTo: 250, rate: 8.5, fixed: 160 },
    { upTo: 300, rate: 6.75, fixed: 220 }, { upTo: 350, rate: 7.6, fixed: 240 }, { upTo: 400, rate: 7.95, fixed: 260 }, { upTo: 500, rate: 8.25, fixed: 285 }, { upTo: inf, rate: 9.2, fixed: 310 }] } },
  { id: 'odisha', name: 'Odisha (OERC, domestic "others", FY 2026-27)', sourceNote: 'OERC common tariff order of 24.03.2026 (Case Nos. 124 to 139 of 2025), notified the same day, in force from 1 April 2026: energy charge 290, 470, 570 and 610 paise a unit for up to 50, 51 to 200, 201 to 400 and above 400 units a month. The fixed and customer charge and electricity duty (Odisha Electricity (Duty) Act, 1961) could not be confirmed from the notification, so they start at 0: type yours from your bill. Check that each slab is charged for its own units on your bill.', tariff: { teleUpTo: inf, extraFixed: 0, dutyPct: 0, slabs: [
    { upTo: 50, rate: 2.9, fixed: 0 }, { upTo: 200, rate: 4.7, fixed: 0 }, { upTo: 400, rate: 5.7, fixed: 0 }, { upTo: inf, rate: 6.1, fixed: 0 }] } },
  { id: 'custom', name: 'Any other state (type your own slabs)', sourceNote: 'Example numbers only, not a real tariff: copy the slabs, fixed charge and duty from your own bill or your electricity board\'s tariff order.', tariff: { teleUpTo: inf, extraFixed: 100, dutyPct: 5, slabs: [
    { upTo: 100, rate: 4, fixed: 0 }, { upTo: 300, rate: 6, fixed: 0 }, { upTo: inf, rate: 8, fixed: 0 }] } },
];
