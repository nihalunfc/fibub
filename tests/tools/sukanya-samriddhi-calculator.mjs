// #T1173 Sukanya Samriddhi calculator
import { ssy } from '../../src/lib/money/sukanya.ts';
export const path = '/money/sukanya-samriddhi-calculator/';
export default async ({ page, check, BASE }) => {
  const r = ssy({ deposit: 150000, rate: 8.2, timing: 'start' });
  check(r.length === 21 && Math.abs(r[14].balance - 4475989) < 2 && Math.abs(r[20].balance - 7182119) < 2, 'sukanya: 1.5 lakh at 8.2% = 44,75,989 at year 15 and 71,82,119 at 21');
  check(r[15].paid === 0 && r[20].deposits === 2250000, 'sukanya: no deposits after year 15, total paid 22,50,000');
  check(ssy({ deposit: 150000, rate: 8.2, timing: 'end' }).at(-1).balance < ssy({ deposit: 150000, rate: 8.2, timing: 'monthly' }).at(-1).balance, 'sukanya: paying at the year end earns less than monthly');
  check(Math.abs(ssy({ deposit: 250, rate: 0.0001, timing: 'start' }).at(-1).deposits - 3750) < 1, 'sukanya: minimum 250 for 15 years = 3,750 paid in');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.sy .sy-fv')).includes('71,82,119'), 'sukanya: page shows 71,82,119 (' + (await page.textContent('.sy .sy-fv')) + ')');
  check((await page.$$('.sy .sy-body tr')).length === 21, 'sukanya: 21 rows in the table');
  await page.fill('.sy [data-k="dep"]', '100'); await page.waitForTimeout(100);
  check(await page.isVisible('.sy .sy-err') && !(await page.textContent('.sy')).includes('NaN'), 'sukanya: 100 a year shows a limit message');
};
