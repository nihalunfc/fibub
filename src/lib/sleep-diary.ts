// Sleep diary maths (no DOM). Sleep efficiency = time asleep / time in bed.
export type Night = { date: string; inBed: string; outBed: string; latency: number; awake: number; wakeups: number };
export const toMin = (hhmm: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || ''); if (!m) return null;
  const h = +m[1], mi = +m[2]; return h > 23 || mi > 59 ? null : h * 60 + mi;
};
/** Minutes from getting into bed to getting out; crosses midnight if out is earlier. */
export const bedMinutes = (a: string, b: string): number | null => {
  const x = toMin(a), y = toMin(b); if (x === null || y === null) return null;
  const d = y - x; return d > 0 ? d : d + 1440;
};
export type Result = { tib: number; asleep: number; eff: number } | { error: string };
export const night = (n: Night): Result | null => {
  const tib = bedMinutes(n.inBed, n.outBed);
  if (tib === null) return null;
  const lat = Math.max(0, Number(n.latency) || 0), aw = Math.max(0, Number(n.awake) || 0);
  if (lat + aw >= tib) return { error: 'Minutes to fall asleep plus minutes awake are as long as the time in bed. Check them.' };
  const asleep = tib - lat - aw;
  return { tib, asleep, eff: (asleep / tib) * 100 };
};
export const hm = (m: number) => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min`;
export const summary = (ns: Night[]) => {
  const ok = ns.map(night).filter((r): r is { tib: number; asleep: number; eff: number } => !!r && !('error' in r));
  if (!ok.length) return null;
  const avg = (f: (r: { tib: number; asleep: number; eff: number }) => number) => ok.reduce((s, r) => s + f(r), 0) / ok.length;
  const used = ns.filter((n) => { const r = night(n); return r && !('error' in r); });
  return { nights: ok.length, tib: avg((r) => r.tib), asleep: avg((r) => r.asleep), eff: avg((r) => r.eff),
    overall: (ok.reduce((s, r) => s + r.asleep, 0) / ok.reduce((s, r) => s + r.tib, 0)) * 100,
    wakeups: used.reduce((s, n) => s + (Number(n.wakeups) || 0), 0) / used.length };
};
