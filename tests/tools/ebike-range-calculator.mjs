// #T1984 E-bike range calculator
export const path = '/vehicles/ebike-range-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/ebike-range-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.eb ${s}`)).trim();
  check((await t('.out-r')) === 'About 75 km per charge' && (await t('.out-w')).includes('6.0 Wh per km'), 'ebike: 500 Wh tour rolling 100 kg -> 75 km, 6.0 Wh/km');
  await page.fill('.eb [data-k="tc"]', '0');
  check((await t('.out-r')) === 'About 64 km per charge', 'ebike: 0 C -> 64 km');
  await page.fill('.eb [data-k="tc"]', '20'); await page.selectOption('.eb [data-k="lv"]', 'turbo');
  check((await t('.out-r')) === 'About 40 km per charge', 'ebike: turbo -> 40 km');
  await page.selectOption('.eb [data-k="lv"]', 'eco');
  check((await t('.out-r')) === 'About 164 km per charge', 'ebike: eco -> 164 km');
  await page.selectOption('.eb [data-k="lv"]', 'tour'); await page.selectOption('.eb [data-k="un"]', 'mi');
  check((await t('.out-r')) === 'About 47 miles per charge', 'ebike: miles -> 47');
  await page.evaluate(() => document.querySelectorAll('.eb details').forEach((d) => (d.open = true)));
  await page.fill('.eb [data-k="pr"]', '0.15');
  check((await t('.out-c')).includes('0.08'), 'ebike: charge cost 0.08 at 0.15 per kWh');
  await page.fill('.eb [data-k="wh"]', '0');
  check((await t('.out-say')).includes('battery size') && !(await page.textContent('.eb')).includes('NaN'), 'ebike: zero battery gives a message');
};
