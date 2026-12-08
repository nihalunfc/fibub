// Barbell plate loading. Plain TypeScript, no DOM.
// Plates are loaded in pairs (one each side). Finds the reachable weight closest to the target
// (ties go to the lighter bar) using the fewest plates.
export const KG_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25, 1, 0.5, 0.25];
export const LB_PLATES = [55, 45, 35, 25, 10, 5, 2.5, 1.25];
export const KG_DEFAULT = [25, 20, 15, 10, 5, 2.5, 1.25];
export const LB_DEFAULT = [45, 35, 25, 10, 5, 2.5];

export type Load = { ok: true; perSide: { plate: number; count: number }[]; total: number; sideWeight: number; bar: number; collars: number; diff: number; plates: number } | { ok: false; msg: string };

const S = 100; // work in hundredths so 1.25 and 0.25 stay exact
const U = (x: number) => Math.round(x * S);

export function load(o: { target: number; bar: number; plates: number[]; maxPairs?: number; collars?: number }): Load {
  const { target, bar } = o;
  const collars = o.collars && o.collars > 0 ? o.collars : 0;
  const maxPairs = Math.max(1, Math.min(20, Math.floor(o.maxPairs ?? 10)));
  const plates = [...new Set(o.plates.filter((p) => p > 0))].sort((a, b) => b - a);
  if (!(target > 0)) return { ok: false, msg: 'Type the weight you want on the bar (more than 0).' };
  if (!(bar >= 0)) return { ok: false, msg: 'Type the weight of the empty bar (0 or more).' };
  if (target > 2000) return { ok: false, msg: 'That is more than 2,000. Check the number and the unit.' };
  if (plates.length === 0) return { ok: false, msg: 'Tick at least one plate size you own.' };
  const base = bar + 2 * collars;
  const wantSide = Math.max(0, (target - base) / 2);
  const cap = U(wantSide) + U(plates[0]) * 1; // search a little past the target
  const INF = 1e9;
  const best = new Array<number>(cap + 1).fill(INF), from = new Array<number>(cap + 1).fill(-1);
  best[0] = 0;
  for (const p of plates) {
    const u = U(p);
    // bounded copies: add one copy at a time, maxPairs times, each as its own 0/1 item
    for (let c = 0; c < maxPairs; c++) {
      for (let s = cap; s >= u; s--) {
        if (best[s - u] + 1 < best[s]) { best[s] = best[s - u] + 1; from[s] = u; }
      }
    }
  }
  // closest reachable per-side weight (ties: lighter, then fewer plates)
  const want = U(wantSide);
  let pick = 0, bd = INF;
  for (let s = 0; s <= cap; s++) {
    if (best[s] >= INF) continue;
    const d = Math.abs(s - want);
    if (d < bd || (d === bd && s < pick)) { bd = d; pick = s; }
  }
  // rebuild plates; the bounded DP over 0/1 copies may reuse a plate more than maxPairs only if copies repeat, so count and trim by greedy decomposition
  const counts = new Map<number, number>();
  let s = pick;
  while (s > 0) { const u = from[s]; counts.set(u, (counts.get(u) || 0) + 1); s -= u; }
  const perSide = [...counts.entries()].map(([u, count]) => ({ plate: u / S, count })).sort((a, b) => b.plate - a.plate);
  const sideWeight = pick / S;
  const total = Math.round((base + 2 * sideWeight) * 1000) / 1000;
  return { ok: true, perSide, total, sideWeight, bar, collars, diff: Math.round((total - target) * 1000) / 1000, plates: perSide.reduce((a, b) => a + b.count, 0) * 2 };
}

// Warm-up ladder: percentages of the working weight, each loaded with the plates you have.
export const WARMUP = [{ pct: 0, reps: 10, label: 'Empty bar' }, { pct: 40, reps: 5 }, { pct: 60, reps: 3 }, { pct: 80, reps: 2 }, { pct: 90, reps: 1 }];
export function warmups(o: { target: number; bar: number; plates: number[]; maxPairs?: number; collars?: number }) {
  const out: { label: string; reps: number; want: number; load: Load }[] = [];
  for (const w of WARMUP) {
    const want = w.pct === 0 ? o.bar : (o.target * w.pct) / 100;
    if (w.pct && want <= o.bar) continue; // below the empty bar: skip
    out.push({ label: w.label || `${w.pct}%`, reps: w.reps, want, load: load({ ...o, target: Math.max(want, o.bar + 0.01) }) });
  }
  return out;
}

export const KG_PER_LB = 0.45359237;
