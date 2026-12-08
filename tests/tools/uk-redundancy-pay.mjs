// #T2032 UK redundancy pay
import { redundancy, noticeWeeks } from '../../src/lib/money/uk-redundancy-pay.ts';
export const path = '/money/uk-redundancy-pay/';
export default async ({ page, check, BASE }) => {
  const a = redundancy({ age: 45, years: 10, weekly: 900 });
  check(a.weeks === 12.5 && a.used === 751 && a.total === 9387.5, 'uk-redundancy-pay: age 45, 10 years, £900 capped at £751: 12.5 weeks = £9,387.50');
  check(redundancy({ age: 30, years: 3, weekly: 500 }).total === 1500, 'uk-redundancy-pay: age 30, 3 years, £500: 3 weeks = £1,500');
  check(redundancy({ age: 62, years: 30, weekly: 2000 }).total === 22530, 'uk-redundancy-pay: maximum is £22,530 (20 years x 1.5 x £751)');
  check(!redundancy({ age: 40, years: 1, weekly: 500 }).qualifies && redundancy({ age: 40, years: 1, weekly: 500 }).total === 0, 'uk-redundancy-pay: under 2 years gets nothing');
  check(redundancy({ age: 24, years: 4, weekly: 400 }).weeks === 3.5 && noticeWeeks(1) === 1 && noticeWeeks(5) === 5 && noticeWeeks(20) === 12, 'uk-redundancy-pay: ages 24 down to 21 give 1+1+1+0.5 weeks; notice 1 to 12 weeks');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.urp-big')).includes('9,387.50'), 'uk-redundancy-pay: page shows £9,387.50');
  await page.fill('.urp [data-k=years]', '1'); await page.waitForTimeout(100);
  check((await page.textContent('.urp-say')).includes('2 years'), 'uk-redundancy-pay: 1 year shows the 2-year rule');
};
