// #T1406 inventory-reorder

export const path = '/money/inventory-reorder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/inventory-reorder/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.ir ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.ir [data-k="${k}"]`, v);
  check((await txt('.ir-main')).includes('Order 707 units when stock falls to 252'), 'inventory-reorder: worked example 707 units, reorder at 252');
  check((await txt('.ir-rows')).includes('17.0'), 'inventory-reorder: about 17 orders a year');
  await fill('holding', '40');
  check((await txt('.ir-main')).includes('Order 500 units'), 'inventory-reorder: doubling the holding cost lowers the order size to 500');
  await page.selectOption('.ir [data-k="method"]', 'maxmin');
  check((await txt('.ir-rows')).includes('Safety stock'), 'inventory-reorder: max-min method shows safety stock');
  await fill('holding', '0');
  check((await txt('.ir-say')).includes('Holding cost'), 'inventory-reorder: zero holding cost gives a message');
};
