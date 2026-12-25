// #T1559 Purchase order maker
export const path = '/documents/purchase-order-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/purchase-order-maker/`); await page.waitForTimeout(300);
  const total = async () => (await page.textContent('.po .po-total')).trim();
  check((await page.textContent('.po .po-say')).includes('Add at least one item'), 'purchase-order-maker: blank order gives a message, no NaN');
  await page.fill('.po [data-f="desc"]', 'Paper'); await page.fill('.po [data-f="qty"]', '10'); await page.fill('.po [data-f="rate"]', '12.5');
  check((await total()) === 'Total $125.00', 'purchase-order-maker: 10 x 12.50 = $125.00');
  await page.click('.po .po-add');
  await page.locator('.po [data-f="desc"]').nth(1).fill('Toner'); await page.locator('.po [data-f="qty"]').nth(1).fill('4'); await page.locator('.po [data-f="rate"]').nth(1).fill('30');
  await page.fill('.po [data-k="taxRate"]', '8'); await page.fill('.po [data-k="shipping"]', '15');
  check((await total()) === 'Total $279.60', 'purchase-order-maker: 245 + 8% tax 19.60 + 15 shipping = $279.60');
  await page.fill('.po [data-k="disc"]', '10');
  check((await total()) === 'Total $253.14', 'purchase-order-maker: 10% discount -> 220.50 + 17.64 tax + 15 = $253.14');
  await page.fill('.po [data-k="number"]', 'PO-0099'); await page.click('.po .po-next');
  check((await page.inputValue('.po [data-k="number"]')) === 'PO-0100', 'purchase-order-maker: next number keeps zeros');
  await page.locator('.po [data-f="qty"]').nth(0).fill('-3');
  check((await page.textContent('.po .po-say')).includes('negative') && !(await page.textContent('.po')).includes('NaN'), 'purchase-order-maker: negative quantity gives a message');
};
