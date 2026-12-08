// #T2143 rmd-calculator
export const path = '/money/rmd-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rmd-calculator/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  check((await all()).includes('$18,867.92') && (await all()).includes('26.5'), 'rmd-calculator: born 1953, $500,000 in 2026 (age 73): 500,000 / 26.5 = $18,867.92');
  await set('birth', '1951');
  check((await all()).includes('$20,325.20') && (await all()).includes('24.6'), 'rmd-calculator: born 1951 is 75 in 2026, divisor 24.6, RMD $20,325.20');
  await set('birth', '1960');
  check((await all()).includes('No RMD is due for 2026') && (await all()).includes('2035'), 'rmd-calculator: born 1960 starts at 75, so 2035, no RMD in 2026');
  await set('birth', '1953'); await set('bal', '0');
  check((await all()).includes('$0.00') && !(await all()).includes('NaN'), 'rmd-calculator: zero balance gives a $0.00 RMD');
  await set('bal', '');
  check((await all()).includes('Type the balance') && !(await all()).includes('NaN'), 'rmd-calculator: blank balance gives a message');
  await set('bal', '500000'); await set('birth', '1953'); await page.selectOption('.mc [data-k="year"]', '2026');
  check((await all()).includes('$') && (await page.locator('.mc table tbody tr').count()) === 23, 'rmd-calculator: table runs from age 73 to 95 (23 rows)');
};
