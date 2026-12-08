// #T2030 UK maternity pay
import { smp } from '../../src/lib/money/uk-maternity-pay.ts';
export const path = '/money/uk-maternity-pay/';
export default async ({ page, check, BASE }) => {
  const a = smp({ avg: 600, weeksEmployed: 52 });
  check(a.eligible && a.first === 540 && a.later === 194.32 && a.total === 9652.56, 'uk-maternity-pay: £600 a week: 6 x 540 + 33 x 194.32 = £9,652.56');
  const b = smp({ avg: 150, weeksEmployed: 52 });
  check(b.later === 135 && !b.laterIsFlat && b.total === 5265, 'uk-maternity-pay: low pay: 90% (£135) is below the flat rate for all 39 weeks');
  check(!smp({ avg: 120, weeksEmployed: 52 }).eligible && !smp({ avg: 600, weeksEmployed: 20 }).eligible && smp({ avg: 0, weeksEmployed: 52 }).total === 0, 'uk-maternity-pay: below the lower earnings limit, under 26 weeks or no pay: not eligible');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.ump-big')).includes('9,652.56'), 'uk-maternity-pay: page shows £9,652.56');
  await page.fill('.ump [data-k=weeksEmployed]', '10'); await page.waitForTimeout(100);
  check((await page.textContent('.ump-say')).includes('may not qualify'), 'uk-maternity-pay: 10 weeks shows not eligible');
};
