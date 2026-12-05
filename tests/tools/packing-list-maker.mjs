// #T1261 Packing list maker
export const path = '/everyday/packing-list-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/packing-list-maker/`); await page.waitForTimeout(500);
  const qty = async (name) => { const li = page.locator('.pk .pk-groups li', { hasText: name }).first(); return (await li.locator('.q').textContent()).trim(); };
  const stored = () => page.evaluate(() => localStorage.getItem('fibub-packing-v1'));
  await page.selectOption('.pk [data-k="weather"]', 'hot');
  check((await qty('Underwear')) === '8×' && (await qty('Socks')) === '7×' && (await qty('T-shirts')) === '7×', 'packing-list-maker: beach 7 days no laundry = 8 underwear, 7 socks, 7 tops');
  check((await qty('Swimwear')) === '2×' && (await page.textContent('.pk .pk-title')).includes('Beach trip, 7 days'), 'packing-list-maker: beach adds 2 swimwear');
  await page.fill('.pk [data-k="days"]', '14'); await page.selectOption('.pk [data-k="laundry"]', 'yes');
  check((await qty('Underwear')) === '8×' && (await page.textContent('.pk .pk-progress')).includes('7 days, then you wash'), 'packing-list-maker: 14 days with laundry packs for 7');
  await page.click('.pk [data-t="baby"]');
  check((await qty('Nappies')) === '102×', 'packing-list-maker: baby 14 days = 14 x 7 + 4 = 102 nappies');
  await page.fill('.pk [data-k="days"]', '0');
  check((await page.textContent('.pk .pk-err')).includes('whole number from 1 to 90') && !(await page.textContent('.pk')).includes('NaN'), 'packing-list-maker: 0 days gives a message');
  await page.fill('.pk [data-k="days"]', '400');
  check((await page.textContent('.pk .pk-err')).includes('over 90'), 'packing-list-maker: 400 days gives a message');
  await page.fill('.pk [data-k="days"]', '7'); await page.selectOption('.pk [data-k="laundry"]', 'no');
  await page.fill('.pk [data-k="cname"]', 'Camera'); await page.fill('.pk [data-k="cqty"]', '2'); await page.click('.pk .pk-add button');
  check((await qty('Camera')) === '2×', 'packing-list-maker: own item added');
  await page.click('.pk .pk-groups li >> nth=0 >> input');
  check((await page.textContent('.pk .pk-progress')).startsWith('1 of '), 'packing-list-maker: ticking counts as packed');
  check((await stored()) === null, 'packing-list-maker: nothing stored until the box is ticked');
  await page.check('.pk [data-k="keep"]');
  await page.reload(); await page.waitForTimeout(500);
  check((await qty('Camera')) === '2×' && (await page.textContent('.pk .pk-progress')).startsWith('1 of '), 'packing-list-maker: kept list and tick are back after reload');
  await page.click('.pk .pk-clear');
  check((await stored()) === null && !(await page.isChecked('.pk [data-k="keep"]')), 'packing-list-maker: Clear saved list wipes the stored copy');
};
