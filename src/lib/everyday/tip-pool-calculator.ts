// Pure maths for the Tip pool calculator (#T1731). No DOM. Works in whole cents so the shares always add up to the pool.
export type Method = 'hours' | 'points' | 'percent';
export type Person = { name: string; role: string; hours: number; points: number };
export type Share = { name: string; role: string; hours: number; cents: number; pct: number };
export type Result = { ok: boolean; message: string; shares: Share[]; poolCents: number; keptCents: number; sharedCents: number; perHourCents: number };

const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Split `total` cents over `weights` (largest remainder, so the parts add up exactly). */
export function splitCents(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!(sum > 0) || total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]]++;
  return out;
}

/**
 * pool: money amount. setAsidePct: percent taken off the top first (for kitchen or support staff, paid out separately).
 * hours: share by hours worked. points: share by hours x points (a role weight). percent: each role gets its own percent
 * of the shared pool (rolePct, by role name, in percent), then people in a role share it by hours.
 */
export function splitTips(pool: number, people: Person[], method: Method, setAsidePct = 0, rolePct: Record<string, number> = {}): Result {
  const poolCents = Math.round(clean(pool) * 100);
  const empty = (message: string): Result => ({ ok: false, message, shares: [], poolCents, keptCents: 0, sharedCents: 0, perHourCents: 0 });
  if (poolCents <= 0) return empty('Type the tips to share: an amount above 0.');
  const ppl = people.filter((p) => p.name.trim() !== '' || p.hours > 0).map((p) => ({ ...p, hours: clean(p.hours), points: clean(p.points) }));
  if (ppl.length === 0) return empty('Add at least one person with hours worked.');
  const sa = Math.min(100, clean(setAsidePct));
  const keptCents = Math.round((poolCents * sa) / 100);
  const sharedCents = poolCents - keptCents;
  let weights: number[];
  if (method === 'hours') weights = ppl.map((p) => p.hours);
  else if (method === 'points') weights = ppl.map((p) => p.hours * p.points);
  else {
    const roles = [...new Set(ppl.map((p) => p.role.trim() || 'Staff'))];
    const pcts = roles.map((r) => clean(rolePct[r] ?? 0));
    const totalPct = pcts.reduce((a, b) => a + b, 0);
    if (totalPct <= 0) return empty('Give each role a percent of the pool.');
    const roleHours = roles.map((r) => ppl.filter((p) => (p.role.trim() || 'Staff') === r).reduce((a, p) => a + p.hours, 0));
    // A role with no hours cannot be paid: its percent is shared out among the other roles in proportion.
    const live = roles.map((_, i) => (roleHours[i] > 0 ? pcts[i] : 0));
    if (live.reduce((a, b) => a + b, 0) <= 0) return empty('The roles with a percent have no hours yet.');
    weights = ppl.map((p) => {
      const i = roles.indexOf(p.role.trim() || 'Staff');
      return roleHours[i] > 0 ? (live[i] * p.hours) / roleHours[i] : 0;
    });
  }
  if (!(weights.reduce((a, b) => a + b, 0) > 0)) return empty(method === 'points' ? 'Hours and points must be above 0 for someone.' : 'Add hours worked: at least one person needs more than 0.');
  const cents = splitCents(sharedCents, weights);
  const totalHours = ppl.reduce((a, p) => a + p.hours, 0);
  return {
    ok: true, message: '', poolCents, keptCents, sharedCents,
    perHourCents: totalHours > 0 ? sharedCents / totalHours : 0,
    shares: ppl.map((p, i) => ({ name: p.name.trim() || `Person ${i + 1}`, role: p.role.trim() || 'Staff', hours: p.hours, cents: cents[i], pct: sharedCents > 0 ? (cents[i] / sharedCents) * 100 : 0 })),
  };
}
