// #T1471 Bike gears
export const path = '/everyday/bike-gear-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bike-gear-calculator/`); await page.waitForTimeout(300);
  await page.fill('.bg .bg-rings[data-s="a"]', '50');
  await page.fill('.bg .bg-cogs[data-s="a"]', '11');
  await page.fill('.bg .bg-rpm', '90');
  const row = (await page.innerText('.bg .bg-tbl tbody tr')).replace(/\s+/g, ' ');
  check(row.includes('50×11') && row.includes('4.55') && row.includes('120.3') && row.includes('9.60') && row.includes('8.85') && row.includes('51.8'), 'bike-gear-calculator: 50x11 on 700x25 gives 4.55, 120.3 in, 9.60 m, gain 8.85, 51.8 km/h');
  await page.selectOption('.bg .bg-wheel', '29-57');
  check((await page.innerText('.bg .bg-sum')).includes('736 mm'), 'bike-gear-calculator: 29er wheel is 736 mm tall');
  await page.fill('.bg .bg-rings[data-s="a"]', '50, x');
  check((await page.innerText('.bg .bg-err')).includes('Setup A'), 'bike-gear-calculator: bad teeth gives a message');
  await page.fill('.bg .bg-rings[data-s="a"]', '50, 34'); await page.fill('.bg .bg-cogs[data-s="a"]', '11, 12, 13, 14, 15, 17, 19, 21, 23, 25, 28');
  await page.check('.bg .bg-cmp');
  check((await page.innerText('.bg .bg-sum')).includes('Setup B') && (await page.locator('.bg .bg-tbl tbody tr').count()) === 22, 'bike-gear-calculator: compare shows setup B, table still Setup A (22 gears)');
};
