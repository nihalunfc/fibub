// Trim (skirting, crown, casing) lengths, stock pieces and a cut list. All lengths in feet inside; no DOM.
export type Room = { name: string; l: number; w: number; doors: number };
/** The four wall runs of a room, longest first. */
export const walls = (r: Room) => [r.l, r.w, r.l, r.w].sort((a, b) => b - a);
/** Baseboard wall runs after taking door openings out of the longest walls (one door per wall, then more if needed). */
export function baseRuns(r: Room, doorW: number): number[] {
  const ws = walls(r);
  let left = Math.max(0, Math.floor(r.doors));
  let i = 0;
  while (left > 0) { ws[i % 4] = Math.max(0, ws[i % 4] - doorW); left--; i++; }
  return ws.filter((x) => x > 1e-9);
}
export const crownRuns = (r: Room) => walls(r);
export type Open = { w: number; h: number; n: number };
/** Casing pieces: two legs and one head per opening and side. */
export function casingRuns(o: Open, sides: number, casingW: number, reveal = 0.25 / 12): number[] {
  const legs = o.h + reveal, head = o.w + 2 * (casingW + reveal);
  const out: number[] = [];
  for (let i = 0; i < Math.round(o.n) * sides; i++) out.push(legs, legs, head);
  return out;
}
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Split any run longer than the stock length into full pieces plus a remainder. */
export function splitLong(runs: number[], stock: number): { pieces: number[]; joins: number } {
  const pieces: number[] = []; let joins = 0;
  for (const r of runs) {
    let left = r;
    while (left > stock + 1e-9) { pieces.push(stock); left -= stock; joins++; }
    if (left > 1e-9) pieces.push(left);
  }
  return { pieces, joins };
}
/** First-fit decreasing: which cuts come from which stock length. */
export function pack(pieces: number[], stock: number, kerf = 0.125 / 12): number[][] {
  const bins: number[][] = [], room: number[] = [];
  for (const p of [...pieces].sort((a, b) => b - a)) {
    let k = room.findIndex((r) => r + 1e-9 >= p + kerf);
    if (k < 0) { bins.push([]); room.push(stock); k = bins.length - 1; }
    bins[k].push(p); room[k] -= p + kerf;
  }
  return bins;
}
export function plan(runs: number[], stock: number, wastePct: number) {
  const net = sum(runs);
  const { pieces, joins } = splitLong(runs, stock);
  const bins = pack(pieces, stock);
  const withWaste = Math.ceil((net * (1 + wastePct / 100)) / stock - 1e-9);
  const buy = Math.max(bins.length, withWaste);
  return { net, joins, bins, packed: bins.length, byWaste: withWaste, buy, bought: buy * stock, spare: buy * stock - net };
}
