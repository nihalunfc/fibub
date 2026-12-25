// #T2001 Price per sq ft
export const path = '/money/price-per-square-foot/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/price-per-square-foot/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ppsf ${s}`)).trim();
  check((await t('.ppsf-big')) === 'Home A costs 233.33 per sq ft', 'price-per-square-foot: (450,000 - 30,000) / 1,800 = 233.33');
  check((await t('.ppsf-rows')).includes('2,512 per m²') && (await t('.ppsf-rows')).includes('6.40%') && (await t('.ppsf-rows')).includes('15.6'), 'price-per-square-foot: 2,512 per m2, rent 6.40% of price, price/rent 15.6');
  check((await t('.ppsf-cmp')).includes('1.3% less per sq ft than Home B') && (await t('.ppsf-cmp')).includes('236.36'), 'price-per-square-foot: A is 1.3% below B (236.36)');
  await page.selectOption('.ppsf [data-k="unit"]', 'm');
  await page.locator('.ppsf fieldset').nth(0).locator('[data-k="area"]').fill('167');
  check((await t('.ppsf-big')).startsWith('Home A costs 2,514.97 per m²'), 'price-per-square-foot: 420,000 / 167 m2 = 2,514.97');
  await page.locator('.ppsf fieldset').nth(0).locator('[data-k="area"]').fill('0');
  check((await t('.ppsf-warn')).includes('more than 0') && !(await t('')).includes('NaN'), 'price-per-square-foot: zero area gives a message, no NaN');
  await page.locator('.ppsf fieldset').nth(0).locator('[data-k="area"]').fill('1800'); await page.locator('.ppsf fieldset').nth(0).locator('[data-k="adj"]').fill('450000');
  check((await t('.ppsf-warn')).includes('less than the price'), 'price-per-square-foot: extras equal to the price gives a message');
};
