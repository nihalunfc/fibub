// #T1177 Home loan prepayment calculator
import { compare } from '../../src/lib/money/prepayment.ts';
export const path = '/money/home-loan-prepayment-calculator/';
export default async ({ page, check, BASE }) => {
  const a = { principal: 5000000, rate: 8.5, months: 240, oneOff: 500000, oneOffMonth: 12, regular: 0, every: 12, from: 12, mode: 'tenure', invest: 8, taxRate: 30 };
  const c = compare(a);
  check(Math.abs(c.base.emi - 43391) < 1 && Math.abs(c.interestSaved - 1603691) < 5 && c.monthsSaved === 48, 'prepay: 50 lakh, 8.5%, 20 yr, 5 lakh in month 12 saves 16,03,691 and 48 months');
  const e = compare({ ...a, mode: 'emi' });
  check(e.monthsSaved === 0 && e.newEmi < e.base.emi && e.interestSaved > 0, 'prepay: reduce-EMI mode keeps the end date and lowers the EMI');
  check(compare({ ...a, taxRate: 0 }).taxLost === 0 && c.taxLost > 0, 'prepay: no tax loss at 0%, some at 30%');
  check(compare({ ...a, oneOff: 0, regular: 10000, every: 1, from: 1 }).interestSaved > c.interestSaved * 0.5, 'prepay: 10,000 a month saves interest');
  check(Math.abs(compare({ ...a, invest: 8.5 }).race.diff) < 1 && Math.abs(compare({ ...a, invest: 8.5, mode: 'emi' }).race.diff) < 1, 'prepay: investing at the loan rate ends level with prepaying (both modes)');
  const yr = { principal: 3000000, rate: 8.75, months: 180, oneOff: 0, oneOffMonth: 1, regular: 50000, every: 12, from: 12, mode: 'tenure', invest: 7, taxRate: 0 };
  check(compare(yr).race.diff > 0 && compare({ ...yr, invest: 9.5 }).race.diff < 0, 'prepay: yearly prepayments past the loan end are not counted against prepaying (7% loses to an 8.75% loan, 9.5% beats it)');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.hp .hp-saved')).includes('16,03,6'), 'prepay: page shows 16,03,6xx (' + (await page.textContent('.hp .hp-saved')) + ')');
  await page.fill('.hp [data-k="one"]', '0'); await page.waitForTimeout(100);
  check(await page.isVisible('.hp .hp-err') && !(await page.textContent('.hp')).includes('NaN'), 'prepay: no prepayment shows a message');
  await page.fill('.hp [data-k="one"]', '500000'); await page.fill('.hp [data-k="onem"]', '999'); await page.waitForTimeout(100);
  check((await page.textContent('.hp .hp-err')).includes('between 1 and 240'), 'prepay: month beyond the loan shows a message');
};
