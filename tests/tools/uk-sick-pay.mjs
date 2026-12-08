// #T2141 UK sick pay
import { ssp } from '../../src/lib/money/uk-sick-pay.ts';
export const path = '/money/uk-sick-pay/';
export default async ({ page, check, BASE }) => {
  const a = ssp({ avg: 400, daysPerWeek: 5, daysOff: 10 });
  check(a.weekly === 123.25 && a.daily === 24.65 && a.paidDays === 10 && a.total === 246.5, 'uk-sick-pay: £400 a week, 10 days: £123.25 a week, £246.50');
  const b = ssp({ avg: 100, daysPerWeek: 5, daysOff: 5 });
  check(b.weekly === 80 && !b.capped && b.total === 80, 'uk-sick-pay: 80% of £100 = £80 is below the weekly rate');
  check(ssp({ avg: 400, daysPerWeek: 5, daysOff: 5, waitingDays: 3 }).paidDays === 2 && ssp({ avg: 400, daysPerWeek: 5, daysOff: 2, waitingDays: 3 }).total === 0, 'uk-sick-pay: 3 waiting days are unpaid; short spells pay nothing');
  const c = ssp({ avg: 400, daysPerWeek: 5, daysOff: 200 });
  check(c.paidDays === 140 && c.overMax, 'uk-sick-pay: stops after 28 weeks');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.usp-big')).includes('246.50'), 'uk-sick-pay: page shows £246.50');
  await page.fill('.usp [data-k=wait]', '3'); await page.waitForTimeout(100);
  check((await page.textContent('.usp-big')).includes('172.55'), 'uk-sick-pay: 3 waiting days leave 7 paid days = £172.55');
};
