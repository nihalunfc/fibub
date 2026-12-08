// #T2148 Rowing split
export const path = '/everyday/rowing-split-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rowing-split-calculator/`); await page.waitForTimeout(300);
  const big = async () => (await page.textContent('.rs .rs-big')).trim();
  check((await big()) === '2:05.0 per 500 m = 179 watts', 'rowing-split: 2:05 = 179 W (Concept2 example 179.2)');
  check((await page.textContent('.rs .rs-out')).includes('2,000 m takes 8:20.0') && (await page.textContent('.rs .rs-out')).includes('about 86 kcal'), 'rowing-split: 2000 m in 8:20.0, 86 kcal');
  check((await page.locator('.rs tbody tr').count()) === 9 && (await page.textContent('.rs tbody tr.now')).includes('2:05'), 'rowing-split: table has 9 rows, 2:05 marked');
  await page.fill('.rs [data-k="w"]', '202.5');
  check((await big()).startsWith('2:00.0 per 500 m'), 'rowing-split: 202.5 W = 2:00.0 split');
  await page.fill('.rs [data-k="w"]', '-3');
  check((await big()).includes('above 0') && !(await page.textContent('.rs')).includes('NaN'), 'rowing-split: negative watts gives a message');
  await page.fill('.rs [data-k="w"]', ''); await page.fill('.rs [data-k="sp"]', '0:10');
  check((await big()).includes('between 0:40 and 10:00'), 'rowing-split: 0:10 split is out of range');
};
