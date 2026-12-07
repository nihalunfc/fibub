// #T1423 Square Footage
export const path = '/everyday/square-footage-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/square-footage-calculator/`); await page.waitForTimeout(300);
  check(/Total 120\.00 sq ft/.test(await page.textContent('.sfc .sfc-main')), 'square-footage-calculator: 12 x 10 ft is 120 sq ft');
  check(/11\.15/.test(await page.textContent('.sfc .sfc-units')), 'square-footage-calculator: shows m2');
  await page.selectOption('.sfc [data-c=shape]', 'tri'); await page.waitForTimeout(100);
  await page.fill('.sfc [data-d="0"]', '10'); await page.fill('.sfc [data-d="1"]', '6'); await page.waitForTimeout(100);
  check(/Total 30\.00 sq ft/.test(await page.textContent('.sfc .sfc-main')), 'square-footage-calculator: triangle 10 x 6 is 30 sq ft');
  await page.click('.sfc .sfc-add'); await page.waitForTimeout(100);
  await page.locator('.sfc .sfc-rowbox').nth(1).locator('[data-d="0"]').fill('33');
  await page.locator('.sfc .sfc-rowbox').nth(1).locator('[data-d="1"]').fill('33'); await page.waitForTimeout(100);
  check(/Total 1,119\.00 sq ft/.test(await page.textContent('.sfc .sfc-main')), 'square-footage-calculator: rows add up');
  await page.fill('.sfc [data-k=price]', '2'); await page.waitForTimeout(100);
  check(/2,238\.00/.test(await page.textContent('.sfc .sfc-cost')), 'square-footage-calculator: cost at a price');
};
