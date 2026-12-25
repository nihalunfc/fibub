// #T1726 Fuel economy converter
export const path = '/vehicles/fuel-economy-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/fuel-economy-converter/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.fec .${s}`)).trim();
  check((await t('fec-say')).startsWith('30 mpg (US) = 7.84 L/100 km = 30 mpg (US) = 36 mpg (UK)'), 'fuel-economy-converter: 30 US mpg = 7.84 L/100 km = 36 UK mpg');
  check((await t('fec-year')).includes('1,514 litres (400 US gallons, 333 imperial gallons)'), 'fuel-economy-converter: 12,000 miles at 30 mpg = 1,514 L, 400 US gal');
  await page.selectOption('.fec [data-k="u"]', 'l100'); await page.fill('.fec [data-k="v"]', '5');
  check((await t('fec-say')).includes('47 mpg (US) = 56.5 mpg (UK)'), 'fuel-economy-converter: 5 L/100 km = 47 US mpg, 56.5 UK mpg');
  await page.fill('.fec [data-k="v"]', '0');
  check((await t('fec-say')).includes('more than 0') && !(await page.textContent('.fec')).includes('NaN') && !(await page.textContent('.fec')).includes('Infinity'), 'fuel-economy-converter: 0 gives a message, no NaN or Infinity');
  await page.selectOption('.fec [data-k="u"]', 'mpgus'); await page.fill('.fec [data-k="v"]', '30');
  await page.fill('.fec [data-k="p"]', '1.5'); await page.evaluate(() => document.querySelectorAll('.fec details').forEach((d) => (d.open = true)));
  await page.fill('.fec [data-k="v2"]', '45');
  check((await t('fec-year')).includes('costing about 2,271 a year') && (await t('fec-cmp')).includes('505 litres a year less (757 a year saved)'), 'fuel-economy-converter: cost 2,271 a year; 45 mpg car saves 505 L and 757');
  check((await page.locator('.fec .fec-tbl tbody tr').count()) === 9, 'fuel-economy-converter: quick table has 9 rows');
};
