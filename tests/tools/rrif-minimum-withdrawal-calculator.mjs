// #T1175 RRIF calculator
import { factor, minimum, withholding, schedule } from '../../src/lib/money/rrif.ts';
export const path = '/money/rrif-minimum-withdrawal-calculator/';
export default async ({ page, check, BASE }) => {
  check(Math.abs(minimum(500000, 71) - 26400) < 0.01 && Math.abs(minimum(500000, 65) - 20000) < 0.01, 'rrif: 500,000 at 71 = 26,400; at 65 = 20,000');
  check(factor(94) === 0.1879 && factor(95) === 0.2 && factor(110) === 0.2, 'rrif: factor 18.79% at 94, 20% from 95');
  check(withholding(10000) === 2000 && withholding(3000, true) === 150 && withholding(0) === 0, 'rrif: withholding 20% of 10,000; Quebec 5% of 3,000; none on 0');
  const s = schedule({ balance: 100000, age: 71, spouseAge: 65, useSpouse: true, growth: 0, extra: 0, startYear: 2027 });
  check(Math.abs(s[0].min - 4000) < 0.01, 'rrif: younger spouse (65) gives 4% = 4,000');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.rf .rf-min')).includes('26,400'), 'rrif: page shows 26,400 (' + (await page.textContent('.rf .rf-min')) + ')');
  await page.fill('.rf [data-k="extra"]', '10000'); await page.waitForTimeout(100);
  check((await page.textContent('.rf .rf-wh')).includes('$2,000'), 'rrif: extra 10,000 shows 2,000 held back');
  await page.fill('.rf [data-k="bal"]', '0'); await page.waitForTimeout(100);
  check(await page.isVisible('.rf .rf-err') && !(await page.textContent('.rf')).includes('NaN'), 'rrif: zero balance shows a message');
};
