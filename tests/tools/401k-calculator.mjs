// #T1185 401k-calculator
export const path = '/money/401k-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/401k-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$10,000.00') && a.includes('$4,000.00') && a.includes('$2,200.00'), '401k-calculator: 10% of 100k = 10,000, match 4,000, tax saved 2,200');
  await set('pct', '30');
  check((await all()).includes('over the $24,500.00 limit'), '401k-calculator: 30% hits the 24,500 limit warning');
  await set('age', '61'); await set('retire', '65');
  check((await all()).includes('$35,750.00'), '401k-calculator: age 61 limit is 35,750 (24,500 + 11,250)');
  await set('age', '35'); await set('pct', '10'); await set('bal', '0'); await set('ret', '0'); await set('raise', '0');
  check((await all()).includes('$420,000.00'), '401k-calculator: 30 years of 14,000 at 0% = 420,000');
  await set('salary', '');
  check((await line()).includes('Type your yearly salary') && !(await all()).includes('NaN'), '401k-calculator: blank salary gives a message');
};
