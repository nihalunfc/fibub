// 401(k): 2026 limits, employer match formulas and growth to retirement.
// Limits (IRS, IR-2025-111 and Notice 2025-67, checked 2026-12-05): employee deferral 24,500; catch-up 8,000 from age 50;
// 11,250 instead at ages 60 to 63; total additions (415(c)) 72,000; pay counted for the match capped at 360,000 (401(a)(17)).
export const L = { deferral: 24500, catch50: 8000, catch60: 11250, total: 72000, comp: 360000 };
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export const catchUp = (age: number) => (age >= 60 && age <= 63 ? L.catch60 : age >= 50 ? L.catch50 : 0);
export const employeeLimit = (age: number) => L.deferral + catchUp(age);
/** A match is a list of tiers: the employer adds `rate` for each dollar you put in, on the next `upTo` percent of pay. */
export interface Tier { upTo: number; rate: number }
export const MATCHES: Record<string, { name: string; tiers: Tier[] }> = {
  none: { name: 'No match', tiers: [] },
  full3: { name: '100% of the first 3% (and 50% of the next 2%)', tiers: [{ upTo: 3, rate: 1 }, { upTo: 2, rate: 0.5 }] },
  half6: { name: '50% of the first 6%', tiers: [{ upTo: 6, rate: 0.5 }] },
  full4: { name: '100% of the first 4%', tiers: [{ upTo: 4, rate: 1 }] },
  full6: { name: '100% of the first 6%', tiers: [{ upTo: 6, rate: 1 }] },
};
export function match(payPct: number, pay: number, tiers: Tier[]) {
  let left = pos(payPct), m = 0;
  for (const t of tiers) { const used = Math.min(left, pos(t.upTo)); m += (used / 100) * pos(t.rate) * pay; left -= used; }
  return r2(m);
}
export interface KInput { age: number; retire: number; salary: number; pct: number; tiers: Tier[]; balance: number; ret: number; raise: number; infl: number; marginal: number }
export function yearNow(i: KInput) {
  const pay = Math.min(pos(i.salary), L.comp);
  const lim = employeeLimit(i.age);
  const want = (pos(i.salary) * pos(i.pct)) / 100;
  const emp = Math.min(want, lim);
  const effPct = pay > 0 ? Math.min(pos(i.pct), (emp / pay) * 100) : 0;
  const er = match(Math.min(pos(i.pct), (emp / Math.max(pay, 1)) * 100), pay, i.tiers);
  const total = emp + er;
  const room = L.total + catchUp(i.age);
  const tiersMax = i.tiers.reduce((a, t) => a + t.upTo, 0);
  const missed = pos(i.pct) < tiersMax ? r2(match(tiersMax, pay, i.tiers) - er) : 0;
  return { want: r2(want), emp: r2(emp), capped: want > lim, lim, er, total: r2(total), overTotal: total > room, room, missed, taxSaved: r2(emp * pos(i.marginal) / 100), effPct };
}
export function grow(i: KInput) {
  const years = Math.max(0, Math.floor(pos(i.retire) - pos(i.age)));
  let bal = pos(i.balance), sal = pos(i.salary), eeSum = 0, erSum = 0;
  const rows: { age: number; emp: number; er: number; bal: number }[] = [];
  const m = Math.pow(1 + pos(i.ret) / 100, 1 / 12) - 1;
  for (let y = 0; y < years; y++) {
    const age = i.age + y;
    const s = yearNow({ ...i, age, salary: sal });
    for (let k = 0; k < 12; k++) bal = bal * (1 + m) + (s.emp + s.er) / 12;
    eeSum += s.emp; erSum += s.er;
    rows.push({ age, emp: s.emp, er: s.er, bal: r2(bal) });
    sal *= 1 + pos(i.raise) / 100;
  }
  const real = bal / Math.pow(1 + pos(i.infl) / 100, years);
  return { years, balance: r2(bal), real: r2(real), emp: r2(eeSum), er: r2(erSum), growth: r2(bal - pos(i.balance) - eeSum - erSum), rows };
}
