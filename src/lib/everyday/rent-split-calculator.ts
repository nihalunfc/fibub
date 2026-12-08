// #T1998 Rent split calculator: pure maths, no DOM. Standard proportional arithmetic, no outside rates.
export const fm = (n: number): string => (Number.isFinite(n) ? n : 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Share `totalCents` over `weights` so the parts add up exactly; odd cents go to the largest remainders. */
export function allocate(totalCents: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!weights.length) return [];
  if (!(sum > 0)) return allocate(totalCents, weights.map(() => 1));
  const raw = weights.map((w) => (totalCents * w) / sum);
  const out = raw.map(Math.floor);
  let left = totalCents - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]]++;
  return out;
}

export type Person = { name: string; size: number; bath: boolean; parking: boolean; use: number };
export type Input = { rent: number; utilities: number; commonPct: number; bathPct: number; parkingFee: number; utilBy: 'even' | 'use'; people: Person[] };
export type Row = { name: string; weight: number; common: number; room: number; parking: number; rent: number; utilities: number; total: number; pct: number };
export type Result = { ok: true; rows: Row[]; rentTotal: number; utilTotal: number; steps: string[] } | { ok: false; msg: string };

export function split(i: Input): Result {
  const n = i.people.length;
  if (n < 1) return { ok: false, msg: 'Add at least one person.' };
  if (!(i.rent > 0)) return { ok: false, msg: 'Type the monthly rent (more than 0).' };
  if (i.rent > 1e8 || i.utilities > 1e8) return { ok: false, msg: 'That amount looks too big. Check it.' };
  if (i.people.some((p) => !(p.size > 0))) return { ok: false, msg: 'Give every room a size above 0 (any unit, as long as it is the same for all).' };
  if (!(i.commonPct >= 0 && i.commonPct <= 100)) return { ok: false, msg: 'Shared space must be between 0 and 100 percent.' };
  if (!(i.bathPct >= 0 && i.bathPct <= 500)) return { ok: false, msg: 'Private bath extra must be between 0 and 500 percent.' };
  if (!(i.parkingFee >= 0)) return { ok: false, msg: 'Parking fee cannot be negative.' };
  if (!(i.utilities >= 0)) return { ok: false, msg: 'Utilities cannot be negative.' };
  const rentC = Math.round(i.rent * 100), parkC = Math.round(i.parkingFee * 100);
  const parkers = i.people.map((p) => p.parking);
  const parkTotal = parkC * parkers.filter(Boolean).length;
  if (parkTotal >= rentC) return { ok: false, msg: 'The parking fees add up to the whole rent or more. Lower the parking fee.' };
  const base = rentC - parkTotal;
  const commonC = Math.round((base * i.commonPct) / 100), roomC = base - commonC;
  const commonParts = allocate(commonC, i.people.map(() => 1));
  const roomParts = allocate(roomC, i.people.map((p) => p.size * (1 + (p.bath ? i.bathPct / 100 : 0))));
  const utilC = Math.round(i.utilities * 100);
  const utilParts = allocate(utilC, i.utilBy === 'use' ? i.people.map((p) => (p.use > 0 ? p.use : 0)) : i.people.map(() => 1));
  const rows: Row[] = i.people.map((p, k) => {
    const rent = commonParts[k] + roomParts[k] + (parkers[k] ? parkC : 0);
    return { name: p.name || `Person ${k + 1}`, weight: p.size * (1 + (p.bath ? i.bathPct / 100 : 0)), common: commonParts[k] / 100, room: roomParts[k] / 100, parking: (parkers[k] ? parkC : 0) / 100, rent: rent / 100, utilities: utilParts[k] / 100, total: (rent + utilParts[k]) / 100, pct: (rent / rentC) * 100 };
  });
  const steps = [
    `Rent ${fm(i.rent)}${parkTotal ? ` minus ${fm(parkTotal / 100)} of parking fees = ${fm(base / 100)} to share` : ' to share'}.`,
    `${i.commonPct}% (${fm(commonC / 100)}) is shared space, split evenly between ${n}.`,
    `The other ${fm(roomC / 100)} is split by room size${i.bathPct > 0 ? `, counting a private bath as ${i.bathPct}% extra room` : ''}.`,
    i.utilBy === 'use' ? `Utilities ${fm(i.utilities)} split by each person's use weight.` : `Utilities ${fm(i.utilities)} split evenly.`,
  ];
  return { ok: true, rows, rentTotal: rentC / 100, utilTotal: utilC / 100, steps };
}
