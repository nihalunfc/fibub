// #T1861 Stat holiday pay
export const path = '/money/stat-holiday-pay/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/stat-holiday-pay/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.shp ${c}`)).trim();
  await page.selectOption('.shp [data-k="region"]', 'ON'); await page.fill('.shp [data-k="wages"]', '4000'); await page.waitForTimeout(100);
  check((await t('.shp-amt')) === '$208.00', 'stat-holiday-pay: Ontario (4000 + 4%) / 20 = 208 (' + (await t('.shp-amt')) + ')');
  await page.check('.shp [data-k="worked"]'); await page.fill('.shp [data-k="rate"]', '20'); await page.fill('.shp [data-k="hoursWorked"]', '8'); await page.waitForTimeout(100);
  check((await t('.shp-wamt')).startsWith('$448.00'), 'stat-holiday-pay: worked 8 h at 1.5x adds 240 -> 448');
  check((await t('.shp-alt')).includes('$368.00'), 'stat-holiday-pay: Ontario substitute-day option 368');
  await page.selectOption('.shp [data-k="region"]', 'BC'); await page.fill('.shp [data-k="wages"]', '3000'); await page.fill('.shp [data-k="days"]', '20'); await page.fill('.shp [data-k="rate"]', '25'); await page.fill('.shp [data-k="hoursWorked"]', '14'); await page.waitForTimeout(100);
  check((await t('.shp-amt')) === '$150.00' && (await t('.shp-wamt')).startsWith('$700.00'), 'stat-holiday-pay: BC average day 150, 14 h shift = 700');
  await page.fill('.shp [data-k="days"]', '0'); await page.waitForTimeout(100);
  check(!(await page.locator('.shp-msg').isHidden()) && !/NaN|Infinity/.test(await page.textContent('.shp')), 'stat-holiday-pay: zero days -> friendly message');
};
