// #T1994 Can size chart
export const path = '/everyday/can-size-chart/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/can-size-chart/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.csc .${s}`)).trim();
  check((await t('csc-big')).startsWith('#303 = 2 cups') && (await t('csc-sub')).startsWith('473 ml, 16 US fl oz'), 'can-size-chart: #303 = 2 cups, 473 ml, 16 fl oz');
  check((await t('csc-eq')) === 'One #10 holds about 6.86 #300 cans.', 'can-size-chart: a #10 holds 6.86 #300 cans');
  await page.selectOption('.csc [data-k="can"]', 'm400'); await page.fill('.csc [data-k="n"]', '3');
  check((await t('csc-big')).startsWith('3 x 400 g tin (metric) = 5.07 cups') && (await t('csc-big')).includes('about 5'), 'can-size-chart: 3 x 400 g tin = 1200 ml = 5.07 cups');
  // 3 cups = 709.8 ml -> two 400 g tins (800 ml, 90 over); one 800 g tin covers it alone
  await page.fill('.csc [data-k="n"]', '1');
  check((await t('csc-need')).includes('710 ml needs 2 x 400 g tin') && (await t('csc-need')).includes('800 g tin'), 'can-size-chart: 3 cups needs two 400 g tins or one 800 g tin');
  await page.fill('.csc [data-k="n"]', '0');
  check((await t('csc-big')).includes('more than 0') && !(await page.textContent('.csc')).includes('NaN'), 'can-size-chart: zero cans gives a message');
  await page.fill('.csc [data-k="amt"]', '-2');
  check((await t('csc-need')).includes('more than 0'), 'can-size-chart: negative amount gives a message');
  check((await page.locator('.csc-tbl tbody tr').count()) === 13, 'can-size-chart: table has 13 sizes');
};
