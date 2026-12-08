// #T2144 swp-calculator
export const path = '/money/swp-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/swp-calculator/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('47 years 3 months'), 'swp-calculator: 50 lakh, 40,000 a month at 10% lasts 47 years 3 months');
  check(a.includes('₹46.78 lakh') && (await page.locator('.mc table tbody tr').count()) === 20, 'swp-calculator: 46.78 lakh left after 20 years, 20 rows');
  await set('monthly', '60,000');
  check((await all()).includes('11 years 4 months'), 'swp-calculator: 60,000 a month lasts 11 years 4 months');
  await set('monthly', '30,000');
  check((await all()).includes('more than 100 years'), 'swp-calculator: 30,000 a month at 10% never runs out (steady amount about 39,871)');
  await page.selectOption('.mc [data-k="kind"]', 'none');
  check((await page.inputValue('.mc [data-k="tax"]')) === '0', 'swp-calculator: choosing no tax sets the rate to 0');
  await set('corpus', '');
  check((await all()).includes('Type the amount') && !(await all()).includes('NaN'), 'swp-calculator: blank amount gives a message');
  await set('corpus', '1000000'); await set('monthly', '2000000');
  check((await all()).includes('0 years 1 months') || (await all()).includes('lasts about'), 'swp-calculator: a huge withdrawal empties the fund at once');
};
