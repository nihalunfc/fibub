// #T1176 TDS on salary calculator
import { tds } from '../../src/lib/money/tds-salary.ts';
export const path = '/money/tds-on-salary-calculator/';
export default async ({ page, check, BASE }) => {
  const b = { age: 'under60', salary: 1800000, other: 0, hra: 0, c80: 0, d80: 0, d80parents: 0, parentsSenior: false, home: 0, nps: 0 };
  const n = tds(b, 'new');
  check(n.yearTax === 150800 && n.monthly === 12567 && n.cheaper === 'new' && n.saving === 200200, 'tds: 18 lakh new regime = 1,50,800 a year, 12,567 a month');
  check(tds({ ...b, salary: 1200000 }, 'new').yearTax === 0, 'tds: 12 lakh gross new regime is tax-free (75,000 standard deduction + 87A)');
  const half = tds(b, 'new', 6, 50000);
  check(half.monthly === Math.round((150800 - 50000) / 6), 'tds: 6 months left and 50,000 already cut');
  check(tds({ ...b, hra: 240000, c80: 150000 }, 'old').yearTax < tds(b, 'old').yearTax, 'tds: old regime declarations lower the tax');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.td .td-mon')).includes('12,567'), 'tds: page shows 12,567 (' + (await page.textContent('.td .td-mon')) + ')');
  await page.selectOption('.td [data-k="reg"]', 'old'); await page.waitForTimeout(100);
  check((await page.textContent('.td .td-year')).includes('3,51,000'), 'tds: old regime 3,51,000');
  await page.fill('.td [data-k="left"]', '0'); await page.waitForTimeout(100);
  check(await page.isVisible('.td .td-err') && !(await page.textContent('.td')).includes('NaN'), 'tds: 0 months shows a message');
};
