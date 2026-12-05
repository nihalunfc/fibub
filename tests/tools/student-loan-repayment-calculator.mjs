// #T1187 student-loan-repayment-calculator
export const path = '/money/student-loan-repayment-calculator/';
export default async ({ page, check, BASE }) => {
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
