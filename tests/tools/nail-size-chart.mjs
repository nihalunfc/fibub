// #T1929 Nail size chart
export const path = '/everyday/nail-size-chart/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/nail-size-chart/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.nc .${s}`)).trim();
  // 3/4 in x 3 = 2.25 in -> 7d
  check((await t('nc-big')).startsWith('7d nail, 2.25 in (57 mm)'), 'nail-size-chart: 3/4 in board x 3 = 2.25 in -> 7d');
  check((await page.locator('.nc-tbl tbody tr').count()) === 16 && (await page.locator('.nc-tbl tr.pick').textContent()).startsWith('7d'), 'nail-size-chart: 16 rows, 7d highlighted');
  await page.fill('.nc [data-k="th"]', '1.5');
  check((await t('nc-big')).startsWith('30d nail, 4.5 in (114 mm)'), 'nail-size-chart: 1.5 in x 3 = 4.5 in -> 30d');
  await page.fill('.nc [data-k="th"]', '3');
  check((await t('nc-big')).startsWith('Over 9'), 'nail-size-chart: 3 in board needs more than the longest nail');
  await page.fill('.nc [data-k="th"]', '0');
  check((await t('nc-say')).includes('more than 0') && !(await page.textContent('.nc')).includes('NaN'), 'nail-size-chart: 0 thickness gives a message');
  await page.selectOption('.nc [data-k="unit"]', 'mm'); await page.fill('.nc [data-k="th"]', '19');
  check((await t('nc-big')).startsWith('7d nail'), 'nail-size-chart: 19 mm board -> 7d');
  await page.selectOption('.nc [data-k="size"]', '16'); await page.fill('.nc [data-k="lb"]', '5');
  check((await t('nc-qty')).includes('245 nails'), 'nail-size-chart: 5 lb of 16d = 245 nails');
  await page.fill('.nc [data-k="cnt"]', '98');
  check((await t('nc-qty')).includes('2 lb'), 'nail-size-chart: 98 16d nails = 2 lb');
};
