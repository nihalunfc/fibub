// UK statutory redundancy pay. Weekly pay cap £751 and max £22,530 for dismissals on or after 6 April 2026 (GOV.UK).
export const RED = { cap: 751, maxYears: 20, minYears: 2 };
export function redundancy(i: { age: number; years: number; weekly: number; cap?: number }) {
  const cap = i.cap ?? RED.cap;
  const years = Math.max(0, Math.floor(i.years) || 0), age = Math.floor(i.age) || 0;
  const counted = Math.min(years, RED.maxYears);
  const weekly = Number.isFinite(i.weekly) && i.weekly > 0 ? i.weekly : 0;
  const used = Math.min(weekly, cap);
  let weeks = 0; const bands = { under22: 0, mid: 0, over41: 0 };
  // Year 1 is the most recent full year of service; age is the age at the start of that year of service.
  for (let k = 1; k <= counted; k++) {
    const a = age - (k - 1);
    if (a >= 41) { weeks += 1.5; bands.over41++; } else if (a >= 22) { weeks += 1; bands.mid++; } else { weeks += 0.5; bands.under22++; }
  }
  const qualifies = years >= RED.minYears;
  const total = qualifies ? Math.round(weeks * used * 100) / 100 : 0;
  return { qualifies, weeks, used, capped: weekly > cap, counted, bands, total, notice: noticeWeeks(years) };
}
// Statutory minimum notice from the employer: 1 week from 1 month to 2 years, then 1 week per year, max 12.
export function noticeWeeks(years: number) { const y = Math.floor(years); return y < 2 ? 1 : Math.min(12, y); }
