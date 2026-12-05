// #T1187 student-loan-repayment-calculator
export const path = '/money/student-loan-repayment-calculator/';
import { loanPlans } from '../../src/lib/money/student-loan.ts';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser: the RAP match tops a small principal cut up to $50 and stops once principal paid is $50 or more.
  const rap = (agi) => loanPlans({ balance: 30000, apr: 6.5, agi, household: 1, dependents: 0, oldIbr: false, raise: 0 }).find((p) => p.id === 'rap');
  check(Math.abs(rap(50000).forgiven - 4899.08) < 0.05, 'student-loan-repayment-calculator: RAP 30k at 6.5%, AGI 50k flat, forgives about 4,899');
  check(rap(150000).forgiven === 0 && rap(150000).total < 40877.27, 'student-loan-repayment-calculator: RAP at high income pays off with no match once principal is over $50');
  await page.goto(`${BASE}/money/student-loan-repayment-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$340.64') && a.includes('$40,877.27'), 'student-loan-repayment-calculator: 30k at 6.5% 10 years is 340.64, 40,877.27 total');
  check(a.includes('$166.67'), 'student-loan-repayment-calculator: RAP at 50k AGI is 166.67 a month');
  check(a.includes('$217.17'), 'student-loan-repayment-calculator: IBR 10% payment 217.17');
  await set('agi', '8000');
  check((await all()).includes('$10.00'), 'student-loan-repayment-calculator: low income RAP pays the 10 minimum');
  await set('bal', '0');
  check((await line()).includes('Type your loan balance') && !(await all()).includes('NaN'), 'student-loan-repayment-calculator: zero balance gives a message');
};
