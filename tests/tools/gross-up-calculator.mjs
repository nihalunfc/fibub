// #T2000 Gross-up calculator
export const path = '/money/gross-up-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/gross-up-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.gu ${c}`)).trim();
  check((await t('.gu-gross')) === '1,603.85' && (await t('.gu-tax')) === '481.16' && (await t('.gu-net')) === '1,000.00', 'gross-up-calculator: 1,000 net at 30% + 7.65% -> 1,603.85 gross');
  check((await t('.gu-emp')) === '1,726.54', 'gross-up-calculator: employer cost 1,726.54');
  await page.fill('.gu [data-k="other"]', '0'); await page.fill('.gu [data-k="tax"]', '40'); await page.fill('.gu [data-k="emp"]', '0'); await page.waitForTimeout(100);
  check((await t('.gu-gross')) === '1,666.67', 'gross-up-calculator: 40% tax -> 1,000 / 0.6 = 1,666.67');
  await page.fill('.gu [data-k="tax"]', '30'); await page.fill('.gu [data-k="fixed"]', '50'); await page.waitForTimeout(100);
  check((await t('.gu-gross')) === '1,500.00' && (await t('.gu-net')) === '1,000.00', 'gross-up-calculator: fixed 50 -> (1,000 + 50) / 0.7 = 1,500');
  await page.fill('.gu [data-k="tax"]', '100'); await page.waitForTimeout(100);
  check(!(await page.locator('.gu-msg').isHidden()) && !/NaN/.test(await page.textContent('.gu')), 'gross-up-calculator: 100% tax -> friendly message');
  await page.fill('.gu [data-k="tax"]', '30'); await page.fill('.gu [data-k="net"]', ''); await page.waitForTimeout(100);
  check(!(await page.locator('.gu-msg').isHidden()), 'gross-up-calculator: blank target -> message');
};
