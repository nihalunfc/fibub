// #T1580 Pivot table
export const path = '/documents/pivot-table/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/pivot-table/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.pvt ${s}`)).replace(/\s+/g, ' ');
  await page.click('.pvt .pvt-ex'); await page.waitForTimeout(200);
  let t = await txt('.pvt-table');
  check(t.includes('South 550') && t.includes('Grand total 1440.5'), 'pivot-table: sales by region sums to 550 for South and 1440.5 overall');
  await page.selectOption('.pvt .pvt-a1', 'count'); await page.waitForTimeout(100);
  check((await txt('.pvt-table')).includes('Grand total 8'), 'pivot-table: count of rows is 8');
  await page.selectOption('.pvt .pvt-a1', 'sum'); await page.selectOption('.pvt .pvt-c', 'Product'); await page.waitForTimeout(100);
  t = await txt('.pvt-table');
  check(t.includes('Region Bag Book Pen Total') && t.includes('South 300 250 550'), 'pivot-table: product columns spread across the top');
  await page.selectOption('.pvt .pvt-c', ''); await page.selectOption('.pvt .pvt-pct', 'pct'); await page.waitForTimeout(100);
  check((await txt('.pvt-table')).includes('South 38.2%'), 'pivot-table: percent of total shows 38.2% for South');
  await page.selectOption('.pvt .pvt-pct', 'val');
  await page.selectOption('.pvt .pvt-fc', 'Product'); await page.fill('.pvt .pvt-fv', 'Pen'); await page.click('.pvt .pvt-fadd'); await page.waitForTimeout(100);
  check((await txt('.pvt-table')).includes('Grand total 390'), 'pivot-table: filter to Pen leaves 390');
};
