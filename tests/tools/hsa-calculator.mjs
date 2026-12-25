// #T1188 hsa-calculator
export const path = '/money/hsa-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/hsa-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$1,304.60') && a.includes('$3,095.40'), 'hsa-calculator: 4,400 at 85k single saves 1,304.60, costs 3,095.40');
  check(a.includes('$968.00') && a.includes('$336.60'), 'hsa-calculator: federal 968 and FICA 336.60');
  await set('c', '9000');
  check((await all()).includes('only $4,400.00 counts'), 'hsa-calculator: over the limit is capped at 4,400');
  await set('age', '55'); await set('c', '5400');
  check((await all()).includes('$5,400.00') && !(await all()).includes('counts after'), 'hsa-calculator: age 55 limit 5,400');
  await set('pay', '0');
  check((await line()).includes('Type your yearly pay') && !(await all()).includes('NaN'), 'hsa-calculator: zero pay gives a message');
};
