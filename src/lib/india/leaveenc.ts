// Leave encashment tax maths, India: section 10(10AA). Plain TypeScript, no DOM.
export const LIMIT = 2500000; // CBDT Notification 31/2023, from 1 April 2023
export type LeaveIn = { who: 'govt' | 'other'; when: 'leaving' | 'working'; last: number; avg: number; days: number; balance: number; years: number; taken: number; received: number; earlier: number; limit: number };

export function leaveEnc(i: LeaveIn) {
  const received = i.received > 0 ? i.received : (i.last / 30) * i.days;
  const cap = i.years > 0 ? Math.max(0, 30 * i.years - Math.max(0, i.taken)) : Infinity;
  const eligible = Math.min(i.balance > 0 ? i.balance : i.days, cap);
  const perDay = i.avg / 30;
  const a = received, b = 10 * i.avg, c = perDay * eligible, d = Math.max(0, i.limit - Math.max(0, i.earlier));
  let exempt = 0, why = '';
  if (i.when === 'working') { exempt = 0; why = 'Leave encashed while you are still working is fully taxable as salary.'; }
  else if (i.who === 'govt') { exempt = received; why = 'Central and state government employees: the whole amount is exempt (section 10(10AA)(i)).'; }
  else {
    exempt = Math.max(0, Math.min(a, b, c, d));
    const names = ['the amount you received', '10 months of average pay', 'the cash value of your allowed leave days', 'the lifetime limit left'];
    const vals = [a, b, c, d];
    why = `Exempt part = the least of four: ${vals.map((v, k) => `${names[k]} (${Math.round(v).toLocaleString('en-IN')})`).join(', ')}.`;
  }
  exempt = Math.round(exempt * 100) / 100;
  return { received: Math.round(received * 100) / 100, exempt, taxable: Math.round((received - exempt) * 100) / 100, a, b, c, d, eligible, why };
}
