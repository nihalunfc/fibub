// Darts scoring: checkout search, bust rule, averages. Plain maths, no DOM.
export type Dart = { name: string; v: number; dbl: boolean };

export const DARTS: Dart[] = (() => {
  const d: Dart[] = [];
  for (let i = 1; i <= 20; i++) { d.push({ name: 'S' + i, v: i, dbl: false }, { name: 'D' + i, v: 2 * i, dbl: true }, { name: 'T' + i, v: 3 * i, dbl: false }); }
  d.push({ name: '25', v: 25, dbl: false }, { name: 'Bull', v: 50, dbl: true });
  return d;
})();

// A little preference so the first route shown is the one players expect: big treble and single 20 first,
// and a favourite double last (D20, D16, D8, D10, D12 ...). Fewest darts always comes first.
const DOUBLE_ORDER = [20, 16, 8, 10, 12, 18, 14, 6, 4, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1];
const setupCost = (a: Dart) => {
  if (a.name === 'T20') return 0; if (a.name === 'T19') return 0.3; if (a.name === 'T18') return 0.6;
  if (a.name === 'S20') return 0.5; if (a.name[0] === 'T') return 2.5; if (a.name === 'Bull') return 2; if (a.name === '25') return 2;
  if (a.name[0] === 'D') return 3; return 1;
};
const lastCost = (a: Dart) => (a.name === 'Bull' ? 1 : a.dbl ? DOUBLE_ORDER.indexOf(a.v / 2) * 0.1 : 3);

// Best finish for `score` in at most 3 darts. doubleOut: the last dart must be a double or the bull.
export const checkout = (score: number, doubleOut = true): Dart[] | null => {
  if (!Number.isInteger(score) || score < 1 || score > 180) return null;
  const finals = DARTS.filter((x) => (doubleOut ? x.dbl : true));
  let best: { route: Dart[]; key: [number, number] } | null = null;
  const consider = (route: Dart[]) => {
    const cost = route.slice(0, -1).reduce((s, x) => s + setupCost(x), 0) + lastCost(route[route.length - 1]);
    const key: [number, number] = [route.length, cost];
    if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && key[1] < best.key[1])) best = { route, key };
  };
  for (const f of finals) if (f.v === score) consider([f]);
  if (!best) for (const a of DARTS) for (const f of finals) if (a.v + f.v === score) consider([a, f]);
  if (!best) for (const a of DARTS) for (const b of DARTS) for (const f of finals) if (a.v + b.v + f.v === score) consider([a, b, f]);
  return best ? (best as { route: Dart[] }).route : null;
};

// Every total that three darts can make (0 to 180, with a few gaps such as 179).
const REACH = (() => {
  const s = new Set<number>(); const v = [0, ...DARTS.map((x) => x.v)];
  for (const a of v) for (const b of v) for (const c of v) s.add(a + b + c);
  return s;
})();
export const possibleVisit = (n: number) => Number.isInteger(n) && REACH.has(n);

export type Result = { ok: boolean; bust: boolean; remaining: number; won: boolean; message: string };
// Apply one visit (the total of up to three darts) to a remaining score.
export const applyVisit = (remaining: number, visit: number, doubleOut: boolean): Result => {
  if (!Number.isFinite(visit) || !Number.isInteger(visit) || visit < 0) return { ok: false, bust: false, remaining, won: false, message: 'Type a whole number from 0 to 180.' };
  if (visit > 180) return { ok: false, bust: false, remaining, won: false, message: 'Three darts cannot score more than 180.' };
  if (!possibleVisit(visit)) return { ok: false, bust: false, remaining, won: false, message: `${visit} cannot be made with three darts. Check the score.` };
  const left = remaining - visit;
  if (left < 0) return { ok: true, bust: true, remaining, won: false, message: 'Bust: that is more than is left, so the score stays at ' + remaining + '.' };
  if (doubleOut && left === 1) return { ok: true, bust: true, remaining, won: false, message: 'Bust: leaving 1 cannot be finished on a double, so the score stays at ' + remaining + '.' };
  if (left === 0) {
    if (doubleOut && !checkout(remaining, true)) return { ok: true, bust: true, remaining, won: false, message: `Bust: ${remaining} cannot be finished on a double, so the score stays at ${remaining}.` };
    return { ok: true, bust: false, remaining: 0, won: true, message: 'Game shot!' };
  }
  return { ok: true, bust: false, remaining: left, won: false, message: '' };
};

export const average3 = (scored: number, darts: number) => (darts > 0 ? (scored / darts) * 3 : 0);
export const routeText = (r: Dart[]) => r.map((x) => x.name).join(' ');
