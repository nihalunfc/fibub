// Notice of termination, termination pay and severance pay for Ontario (ESA) and federal (Canada Labour Code)
// employees. Plain TypeScript, no DOM. Rules from ontario.ca and canada.ca, opened 2026-12-08.
// Not legal advice: courts can award far more than these statutory minimums ("reasonable notice").

export type Service = { years: number; months: number; totalMonths: number; ok: boolean };

/** Completed years and months between two ISO dates (YYYY-MM-DD); end day counts as worked. */
export function service(start: string, end: string): Service {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start), b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(end);
  if (!a || !b) return { years: 0, months: 0, totalMonths: 0, ok: false };
  let m = (+b[1] - +a[1]) * 12 + (+b[2] - +a[2]);
  if (+b[3] < +a[3]) m -= 1;
  if (m < 0) return { years: 0, months: 0, totalMonths: 0, ok: false };
  return { years: Math.floor(m / 12), months: m % 12, totalMonths: m, ok: true };
}

/** Ontario ESA notice weeks for completed years of service (employed 3 months or more). */
export function onNoticeWeeks(totalMonths: number): number {
  if (totalMonths < 3) return 0;
  const y = Math.floor(totalMonths / 12);
  if (y < 1) return 1;
  if (y < 3) return 2;
  return Math.min(8, y);
}
/** Federal notice weeks: 2 weeks from 3 months; 1 week per completed year from 3 years, at most 8. */
export function fedNoticeWeeks(totalMonths: number): number {
  if (totalMonths < 3) return 0;
  const y = Math.floor(totalMonths / 12);
  return y >= 3 ? Math.min(8, y) : 2;
}

export type In = { region: 'ON' | 'FED'; totalMonths: number; weekly: number; noticeGiven: number; payroll: 'yes' | 'no' | 'closure'; daysPerWeek: number; vacPct: number };
export type Out = {
  noticeWeeks: number; shortWeeks: number; terminationPay: number; vacOnNotice: number;
  sevEligible: boolean; sevWhy: string; sevWeeks: number; severance: number; total: number; steps: string[];
};
const c2 = (n: number) => Math.round(n * 100 + 1e-7) / 100;

export function severance(i: In): Out {
  const steps: string[] = [];
  const y = Math.floor(i.totalMonths / 12), mo = i.totalMonths % 12;
  const noticeWeeks = i.region === 'ON' ? onNoticeWeeks(i.totalMonths) : fedNoticeWeeks(i.totalMonths);
  const shortWeeks = Math.max(0, noticeWeeks - Math.max(0, i.noticeGiven));
  const terminationPay = c2(shortWeeks * i.weekly);
  const vacOnNotice = i.region === 'ON' ? c2(terminationPay * i.vacPct / 100) : 0;
  steps.push(`Service: ${y} years and ${mo} months. Notice owed: ${noticeWeeks} weeks.`);
  if (noticeWeeks === 0) steps.push(i.region === 'ON' ? 'Under 3 months: no notice or termination pay under the ESA.' : 'Under 3 months: no notice owed under the Code.');
  else steps.push(`Notice owed ${noticeWeeks} wk, given ${Math.max(0, i.noticeGiven)} wk, paid in lieu ${shortWeeks} wk x ${i.weekly.toFixed(2)} = ${terminationPay.toFixed(2)}.`);
  if (vacOnNotice) steps.push(`Vacation pay on termination pay: ${i.vacPct}% = ${vacOnNotice.toFixed(2)}.`);
  let sevEligible = false, sevWhy = '', sevWeeks = 0, severance = 0;
  if (i.region === 'ON') {
    if (i.totalMonths < 60) sevWhy = 'Ontario severance pay needs 5 or more years of employment.';
    else if (i.payroll === 'no') sevWhy = 'Ontario severance pay also needs a payroll of $2.5 million or more (or 50+ people let go in 6 months because of a permanent closure).';
    else { sevEligible = true; sevWeeks = Math.min(26, y + mo / 12); severance = c2(sevWeeks * i.weekly); steps.push(`Severance: (${y} + ${mo}/12) = ${+sevWeeks.toFixed(4)} weeks (max 26) x ${i.weekly.toFixed(2)} = ${severance.toFixed(2)}.`); }
  } else {
    if (i.totalMonths < 12) sevWhy = 'Federal severance needs 12 consecutive months of employment.';
    else {
      sevEligible = true;
      const dailyDays = Math.max(2 * y, 5), daily = i.weekly / Math.max(1, i.daysPerWeek);
      severance = c2(dailyDays * daily); sevWeeks = dailyDays / Math.max(1, i.daysPerWeek);
      steps.push(`Severance: the greater of 2 days x ${y} years = ${2 * y} days or 5 days, so ${dailyDays} days x ${daily.toFixed(2)} = ${severance.toFixed(2)}.`);
    }
  }
  if (sevWhy) steps.push(sevWhy);
  return { noticeWeeks, shortWeeks, terminationPay, vacOnNotice, sevEligible, sevWhy, sevWeeks, severance, total: c2(terminationPay + vacOnNotice + severance), steps };
}
export const fm = (n: number) => '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
