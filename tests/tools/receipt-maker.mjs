// #T1611 Receipt maker
export const path = '/documents/receipt-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/receipt-maker/`); await page.waitForTimeout(300);
  const total = async () => (await page.textContent('.rc .rc-total')).trim();
  check((await page.textContent('.rc .rc-say')).includes('Add at least one item') && !(await page.textContent('.rc')).includes('NaN'), 'receipt-maker: blank receipt gives a message, no NaN');
  await page.fill('.rc [data-f="desc"]', 'Coffee beans'); await page.fill('.rc [data-f="qty"]', '2'); await page.fill('.rc [data-f="rate"]', '14.5');
  await page.click('.rc .rc-add');
  await page.locator('.rc [data-f="desc"]').nth(1).fill('Mug'); await page.locator('.rc [data-f="rate"]').nth(1).fill('9.99');
  check((await total()) === 'Total $38.99 · paid in full', 'receipt-maker: 29.00 + 9.99 = $38.99, paid in full');
  await page.fill('.rc [data-k="taxRate"]', '8');
  check((await total()).startsWith('Total $42.11'), 'receipt-maker: 8% tax 3.12 -> $42.11');
  await page.fill('.rc [data-k="paid"]', '50');
  check((await total()) === 'Total $42.11 · change $7.89', 'receipt-maker: paid 50 -> change $7.89');
  await page.fill('.rc [data-k="paid"]', '40');
  check((await total()) === 'Total $42.11 · balance due $2.11', 'receipt-maker: paid 40 -> balance due $2.11');
  await page.fill('.rc [data-k="number"]', 'R-0099'); await page.click('.rc .rc-next');
  check((await page.inputValue('.rc [data-k="number"]')) === 'R-0100', 'receipt-maker: next number keeps zeros');
  await page.locator('.rc [data-f="qty"]').nth(0).fill('-3');
  check((await page.textContent('.rc .rc-say')).includes('negative') && !(await page.textContent('.rc')).includes('NaN'), 'receipt-maker: negative quantity gives a message');
};
