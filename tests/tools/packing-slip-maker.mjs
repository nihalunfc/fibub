// #T1560 Packing slip maker
export const path = '/documents/packing-slip-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/packing-slip-maker/`); await page.waitForTimeout(300);
  const sum = async () => (await page.textContent('.ps .ps-sum')).trim();
  check((await page.textContent('.ps .ps-say')).includes('Add at least one item'), 'packing-slip-maker: blank slip gives a message');
  await page.fill('.ps [data-f="desc"]', 'Notebook'); await page.fill('.ps [data-f="qty"]', '3');
  await page.click('.ps .ps-add');
  await page.locator('.ps [data-f="desc"]').nth(1).fill('Pen'); await page.locator('.ps [data-f="qty"]').nth(1).fill('12');
  check((await sum()) === '2 lines, 15 units', 'packing-slip-maker: 3 + 12 = 15 units on 2 lines');
  check(!(await page.textContent('.ps .ps-doc')).includes('Amount'), 'packing-slip-maker: no price column by default');
  await page.check('.ps .ps-prices'); await page.locator('.ps [data-f="price"]').nth(0).fill('2.5');
  check((await page.textContent('.ps .ps-doc')).includes('Amount') && (await page.textContent('.ps .ps-doc')).includes('7.50'), 'packing-slip-maker: show prices adds Amount, 3 x 2.50 = 7.50');
  await page.locator('.ps [data-f="qty"]').nth(1).fill('abc');
  check((await page.textContent('.ps .ps-say')).includes('0 or more') && !(await page.textContent('.ps')).includes('NaN'), 'packing-slip-maker: bad quantity gives a message, no NaN');
  const csv = 'Order,Customer,Address,SKU,Description,Qty\n5001,Asha Rao,"12 Lake Rd, Pune",NB-1,Notebook,3\n5001,Asha Rao,"12 Lake Rd, Pune",PN-2,Pen,12\n5002,Bo Lee,1 Main St,TP-9,Tape,1\n';
  await page.setInputFiles('.ps .ps-file', { name: 'o.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.waitForTimeout(300);
  check((await page.textContent('.ps .ps-batch')).includes('2 orders found, 3 lines'), 'packing-slip-maker: CSV groups 3 rows into 2 orders');
  check((await page.textContent('.ps .ps-doc')).includes('12 Lake Rd, Pune') && (await sum()) === '2 lines, 15 units', 'packing-slip-maker: first order shown with quoted comma address');
  await page.setInputFiles('.ps .ps-file', { name: 'bad.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') });
  await page.waitForTimeout(300);
  check((await page.textContent('.ps .ps-batch')).includes('No order column'), 'packing-slip-maker: CSV without an order column gives a message');
};
