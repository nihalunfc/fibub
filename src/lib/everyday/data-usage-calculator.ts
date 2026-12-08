// Data usage calculator: monthly data from hours of each activity. Plain functions, no DOM.
// GB per hour are rounded planning figures (1 GB = 1000 MB). They are editable in the tool.
export type Activity = { id: string; label: string; gbPerHour: number; note: string };
export const ACTIVITIES: Activity[] = [
  { id: 'video-sd', label: 'Video, standard quality (SD)', gbPerHour: 0.7, note: 'about 0.7 GB an hour on large streaming services' },
  { id: 'video-hd', label: 'Video, HD (1080p)', gbPerHour: 3, note: 'up to about 3 GB an hour; many shows use less' },
  { id: 'video-4k', label: 'Video, 4K', gbPerHour: 7, note: 'up to about 7 GB an hour' },
  { id: 'music', label: 'Music streaming', gbPerHour: 0.07, note: 'about 160 kbit/s; 0.14 at 320 kbit/s' },
  { id: 'video-calls', label: 'Video calls', gbPerHour: 0.5, note: 'about 1 Mbit/s; group calls in HD use more' },
  { id: 'voice-calls', label: 'Voice calls over the internet', gbPerHour: 0.03, note: 'about 64 kbit/s' },
  { id: 'social', label: 'Social media and short videos', gbPerHour: 0.3, note: 'a mix of photos and auto-playing clips' },
  { id: 'browsing', label: 'Web browsing and email', gbPerHour: 0.1, note: 'pages, images, mail' },
  { id: 'games', label: 'Online gaming (playing only)', gbPerHour: 0.05, note: 'game updates are extra and can be 20 to 100 GB' },
];
export const PLANS = [2, 5, 10, 20, 30, 50, 75, 100, 150, 250, 500, 1000];
export type Inputs = { hours: Record<string, number>; rates?: Record<string, number>; days?: number; people?: number };
export type Row = { id: string; label: string; hoursPerDay: number; gbPerHour: number; gbMonth: number; share: number };

const ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
export const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/** Hours per day for each activity, over `days` days, for `people` people. */
export function monthly(inp: Inputs) {
  const days = ok(inp.days) && inp.days > 0 ? inp.days : 30, people = ok(inp.people) && inp.people > 0 ? inp.people : 1;
  const rows: Row[] = ACTIVITIES.map((a) => {
    const h = ok(inp.hours[a.id]) ? inp.hours[a.id] : 0, r = ok(inp.rates?.[a.id]) ? (inp.rates![a.id] as number) : a.gbPerHour;
    return { id: a.id, label: a.label, hoursPerDay: h, gbPerHour: r, gbMonth: h * r * days * people, share: 0 };
  });
  const total = rows.reduce((s, r) => s + r.gbMonth, 0);
  for (const r of rows) r.share = total ? r.gbMonth / total : 0;
  return { rows, total, perDay: total / days, days, people };
}

/** How a monthly total sits against a plan size. Warns above 80% and says when it goes over. */
export function planFit(totalGb: number, planGb: number) {
  if (!(planGb > 0)) return { level: 'none' as const, pct: 0, left: 0 };
  const pct = (totalGb / planGb) * 100;
  return { level: pct > 100 ? ('over' as const) : pct > 80 ? ('tight' as const) : ('ok' as const), pct, left: planGb - totalGb };
}

/** The smallest common plan that leaves `headroom` (0.2 = 20%) spare, or null above the largest. */
export function suggestPlan(totalGb: number, headroom = 0.2): number | null {
  const need = totalGb * (1 + headroom);
  return PLANS.find((p) => p >= need) ?? null;
}
