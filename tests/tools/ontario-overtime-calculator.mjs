// #T1184 ontario-overtime-calculator
export const path = '/money/ontario-overtime-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/ontario-overtime-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$1,060.00') && a.includes('6 overtime'), 'ontario-overtime-calculator: 50 h at 20 = 1,060 with 6 overtime hours');
  check(a.includes('$30.00'), 'ontario-overtime-calculator: overtime rate 30');
  await set('paid', '1000');
  check((await all()).includes('$60.00 lower'), 'ontario-overtime-calculator: stub 60 short');
  await page.selectOption('.mc [data-k="n"]', '2'); await set('w2', '38'); await page.check('.mc [data-k="avg"]'); await page.waitForTimeout(80);
  check((await line()).includes('0 overtime') && (await line()).includes('$1,760.00'), 'ontario-overtime-calculator: averaging 50 + 38 has no overtime, 1,760');
  await set('rate', '17'); await page.waitForTimeout(80);
  check((await all()).includes('under the Ontario minimum of $17.95'), 'ontario-overtime-calculator: 17 an hour is under the 17.95 minimum');
  await set('rate', '0');
  check((await line()).includes('Type your hourly pay') && !(await all()).includes('NaN'), 'ontario-overtime-calculator: zero rate gives a message');
};
