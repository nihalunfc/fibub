// #T1186 self-employment-tax-calculator
export const path = '/money/self-employment-tax-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/self-employment-tax-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$14,129.55') && a.includes('$11,451.40') && a.includes('$2,678.15'), 'self-employment-tax-calculator: 100k profit SE tax 14,129.55');
  check(a.includes('$11,615.75') && a.includes('$25,745.30'), 'self-employment-tax-calculator: income tax 11,615.75, total 25,745.30');
  check(a.includes('15 January 2027') && a.includes('15 April 2026'), 'self-employment-tax-calculator: four due dates');
  await set('wages', '184500');
  check((await all()).includes('Social Security 12.4%') && !(await all()).includes('$11,451.40'), 'self-employment-tax-calculator: wages at the wage base remove Social Security tax');
  await set('net', '');
  check((await line()).includes('Type your net profit') && !(await all()).includes('NaN'), 'self-employment-tax-calculator: blank gives a message');
};
