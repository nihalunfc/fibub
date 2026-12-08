// #T1990 Humidifier size
export const path = '/everyday/humidifier-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/humidifier-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.hs .${s}`)).trim();
  check((await t('hs-need')) === 'About 6.2 gallons a day', 'humidifier-size: 1,500 sq ft, average, 35% target, 20 F outside -> 6.2 gal a day');
  check((await t('hs-conv')).includes('= 23.5 litres a day') && (await t('hs-conv')).includes('7.5 gal'), 'humidifier-size: 23.5 L a day, 7.5 gal with 20% spare');
  check((await t('hs-unit')).includes('at least 8 gallons') && (await page.locator('.hs .hs-sizes li.pick').textContent()) === '8 gal', 'humidifier-size: pick the 8 gal size');
  await page.selectOption('.hs [data-k="tight"]', 'tight');
  check((await t('hs-need')) === 'About 3.6 gallons a day', 'humidifier-size: tight house -> 3.6 gal a day');
  await page.selectOption('.hs [data-k="tight"]', 'loose');
  check((await t('hs-need')) === 'About 10.4 gallons a day', 'humidifier-size: loose house -> 10.4 gal a day');
  await page.selectOption('.hs [data-k="tight"]', 'average');
  await page.fill('.hs [data-k="rh"]', '45');
  check((await t('hs-need')) !== 'About 6.2 gallons a day', 'humidifier-size: higher target changes the need');
  await page.fill('.hs [data-k="tout"]', '70'); await page.fill('.hs [data-k="rhout"]', '90');
  check((await t('hs-say')).includes('does not dry the house'), 'humidifier-size: humid outdoor air gives a "none needed" message');
  await page.fill('.hs [data-k="area"]', '-5');
  check((await t('hs-say')).includes('more than 0') && !(await page.textContent('.hs')).includes('NaN'), 'humidifier-size: negative area gives a message, no NaN');
  await page.click('.hs .hs-reset');
  await page.selectOption('.hs [data-k="units"]', 'm');
  check((await page.inputValue('.hs [data-k="tin"]')) === '21.1' && (await t('hs-need')) === 'About 6.2 gallons a day', 'humidifier-size: metric switch keeps the same answer');
};
