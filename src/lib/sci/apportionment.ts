// Apportionment: sharing a fixed number of seats among states (or parties) in proportion to a count.
// Hamilton (largest remainder) and the divisor methods Jefferson (D'Hondt), Webster (Sainte-Lague),
// Adams and Huntington-Hill, with quota checks and the three classic paradoxes. No DOM.

export type MethodId = 'hamilton' | 'jefferson' | 'webster' | 'adams' | 'hill';
export const METHODS: { id: MethodId; name: string; alias: string; divisor: boolean }[] = [
  { id: 'hamilton', name: 'Hamilton', alias: 'largest remainder', divisor: false },
  { id: 'jefferson', name: 'Jefferson', alias: "D'Hondt", divisor: true },
  { id: 'webster', name: 'Webster', alias: 'Sainte-Laguë', divisor: true },
  { id: 'adams', name: 'Adams', alias: 'round up', divisor: true },
  { id: 'hill', name: 'Huntington-Hill', alias: 'US House since 1941', divisor: true },
];

/** d(n): the "rounding point" between n and n+1 seats. A state with population p and n seats bids p / d(n) for the next seat. */
export const D: Record<Exclude<MethodId, 'hamilton'>, (n: number) => number> = {
  jefferson: (n) => n + 1,
  webster: (n) => n + 0.5,
  adams: (n) => n,
  hill: (n) => Math.sqrt(n * (n + 1)),
};

const EPS = 1e-9;
export const total = (p: number[]) => p.reduce((a, b) => a + b, 0);
export const quotas = (p: number[], h: number) => { const T = total(p); return p.map((x) => (T > 0 ? (x * h) / T : 0)); };

export type Result = { seats: number[]; quotas: number[]; tie: boolean; lo?: number; hi?: number };

function bid(p: number, n: number, m: Exclude<MethodId, 'hamilton'>): number {
  if (!(p > 0)) return -1;
  const d = D[m](n);
  return d === 0 ? Infinity : p / d;
}

/** The order in which seats are awarded (state indexes), one at a time, highest bid first, ties to the earlier state. */
export function sequence(p: number[], m: Exclude<MethodId, 'hamilton'>, hmax: number): { order: number[]; tieAfter: boolean[] } {
  const n = p.length, a = new Array(n).fill(0), order: number[] = [], tieAfter: boolean[] = [];
  for (let s = 0; s < hmax; s++) {
    let best = -1, bv = -Infinity, second = -Infinity;
    for (let i = 0; i < n; i++) { const v = bid(p[i], a[i], m); if (v > bv) { second = bv; bv = v; best = i; } else if (v > second) second = v; }
    if (best < 0 || bv < 0) break;
    a[best]++; order.push(best);
    // a tie at the cut: the next seat would be won by two states with equal bids (for infinite bids, ordering is by index and is not a real tie)
    tieAfter.push(Number.isFinite(bv) && Math.abs(bv - second) <= EPS * Math.max(1, bv));
  }
  return { order, tieAfter };
}

export function hamilton(p: number[], h: number): Result {
  const q = quotas(p, h), n = p.length, seats = q.map((x) => Math.floor(x + EPS));
  let left = h - seats.reduce((a, b) => a + b, 0);
  const idx = [...Array(n).keys()].sort((i, j) => (q[j] - seats[j]) - (q[i] - seats[i]) || i - j);
  let tie = false;
  for (let k = 0; k < left; k++) seats[idx[k]]++;
  if (left > 0 && left < n) { const r = (i: number) => q[i] - Math.floor(q[i] + EPS); tie = Math.abs(r(idx[left - 1]) - r(idx[left])) <= 1e-9; }
  return { seats, quotas: q, tie };
}

export function apportion(p: number[], h: number, m: MethodId): Result {
  if (m === 'hamilton') return hamilton(p, h);
  const q = quotas(p, h), { order, tieAfter } = sequence(p, m, h), seats = new Array(p.length).fill(0);
  order.forEach((i) => seats[i]++);
  const tie = order.length === h && h > 0 ? tieAfter[h - 1] : false;
  let lo = 0, hi = Infinity;
  p.forEach((x, i) => { if (!(x > 0)) return; lo = Math.max(lo, bid(x, seats[i], m)); if (seats[i] >= 1) hi = Math.min(hi, x / D[m](seats[i] - 1)); });
  if (!Number.isFinite(lo)) lo = 0;
  return { seats, quotas: q, tie, lo, hi };
}

/** Seats a state gets when the divisor is lam: the number of n >= 1 with p / d(n-1) >= lam. */
export function seatsAtDivisor(pop: number, m: Exclude<MethodId, 'hamilton'>, lam: number): number {
  if (!(pop > 0) || !(lam > 0)) return 0;
  const q = pop / lam, d = D[m];
  let n = Math.max(0, Math.floor(q)) + 1;
  if (n > 1e7) return n;
  while (n > 0 && q < d(n - 1) - 1e-12 * q) n--;
  while (q >= d(n) - 1e-12 * q && d(n) > 0 || (d(n) === 0 && q >= 0)) n++;
  return n;
}

export type Flags = { low: boolean; high: boolean }[];
/** Quota rule: a state should get its quota rounded down or up. */
export function quotaFlags(seats: number[], q: number[]): Flags {
  return seats.map((s, i) => ({ low: s < Math.floor(q[i] + 1e-9), high: s > Math.ceil(q[i] - 1e-9) }));
}
export const breaksQuota = (seats: number[], q: number[]) => quotaFlags(seats, q).some((f) => f.low || f.high);

/** Seats for each house size in [from, to]. Divisor methods read prefixes of one award sequence, so they are house-monotone by construction. */
export function allocations(p: number[], m: MethodId, from: number, to: number): number[][] {
  const out: number[][] = [];
  if (m === 'hamilton') { for (let h = from; h <= to; h++) out.push(hamilton(p, h).seats); return out; }
  const { order } = sequence(p, m, to), a = new Array(p.length).fill(0);
  for (let s = 0; s < Math.min(from, order.length); s++) a[order[s]]++;
  for (let h = from; h <= to; h++) { if (h > from && h - 1 < order.length) a[order[h - 1]]++; out.push(a.slice()); }
  return out;
}

export type Alabama = { h: number; state: number; before: number; after: number };
/** Every place where adding one seat to the house takes a seat from some state. */
export function alabamaScan(p: number[], m: MethodId, from: number, to: number): Alabama[] {
  const A = allocations(p, m, from, to), ev: Alabama[] = [];
  for (let k = 0; k + 1 < A.length; k++) A[k].forEach((s, i) => { if (A[k + 1][i] < s) ev.push({ h: from + k, state: i, before: s, after: A[k + 1][i] }); });
  return ev;
}

export type PopPair = { lose: number; gain: number; loseGrowth: number; gainGrowth: number };
/** Population paradox: state i has the higher growth rate yet loses a seat to state j, house size unchanged. */
export function populationParadox(p0: number[], p1: number[], h: number, m: MethodId): PopPair[] {
  const a = apportion(p0, h, m).seats, b = apportion(p1, h, m).seats, out: PopPair[] = [];
  const g = p0.map((x, i) => (x > 0 ? p1[i] / x : NaN));
  for (let i = 0; i < p0.length; i++) for (let j = 0; j < p0.length; j++) {
    if (i === j || !(b[i] < a[i]) || !(b[j] > a[j]) || !Number.isFinite(g[i]) || !Number.isFinite(g[j])) continue;
    if (g[i] > g[j] + 1e-12) out.push({ lose: i, gain: j, loseGrowth: g[i] - 1, gainGrowth: g[j] - 1 });
  }
  return out;
}

export type NewState = { extra: number; before: number[]; after: number[]; newSeats: number; changed: { state: number; before: number; after: number }[]; paradox: boolean };
/** New-states paradox: add a state and the seats it deserves (its quota rounded); the old states should keep their seats. */
export function newStateEffect(p: number[], h: number, m: MethodId, newPop: number): NewState {
  const T = total(p), extra = Math.max(1, Math.round((newPop * h) / T));
  const before = apportion(p, h, m).seats, r = apportion([...p, newPop], h + extra, m).seats;
  const after = r.slice(0, p.length), newSeats = r[p.length];
  const changed = after.map((s, i) => ({ state: i, before: before[i], after: s })).filter((c) => c.before !== c.after);
  return { extra, before, after, newSeats, changed, paradox: newSeats === extra && changed.length > 0 };
}

/** The relative unfairness measure: seats per person for each state, relative to the national average (1 = exactly fair). */
export const advantage = (p: number[], seats: number[], h: number) => { const T = total(p); return p.map((x, i) => (x > 0 ? (seats[i] * T) / (x * h) : NaN)); };

/** Small deterministic generator for the preset search and tests. */
export function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
