// #T1228 Thawing time calculator
export const path = '/everyday/thawing-time-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/thawing-time-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.th .${c}`)).trim();
  check((await t('th-fridge')).startsWith('About 2.8 days to 3.5 days') && (await t('th-fridge')).includes('3 to 4 days'), 'thawing-time: 14 lb turkey fridge 2.8 to 3.5 days, USDA chart 3 to 4 days');
  check((await t('th-water')).startsWith('About 7 hours') && (await t('th-water')).includes('6 to 8 hours'), 'thawing-time: 14 lb turkey cold water 7 hours, chart 6 to 8 hours');
  check((await t('th-fstart')).includes('Tue 22 Dec, 03:00') && (await t('th-wstart')).includes('Fri 25 Dec, 08:00'), 'thawing-time: start by 22 Dec 03:00 (fridge) and 25 Dec 08:00 (cold water)');
  await page.selectOption('.th [data-k="unit"]', 'kg');
  check((await page.inputValue('.th [data-k="wt"]')) === '6.4' && (await t('th-sum')).includes('14'), 'thawing-time: 14 lb shows as 6.4 kg');
  await page.selectOption('.th [data-k="kind"]', 'ground'); await page.fill('.th [data-k="wt"]', '0.45');
  check((await t('th-fridge')).includes('8 hours to 24 hours') && (await t('th-fridge')).includes('overnight'), 'thawing-time: 1 lb of mince at least overnight (8 to 24 hours)');
  await page.fill('.th [data-k="wt"]', '-2');
  check((await t('th-sum')).includes('more than 0') && !(await page.textContent('.th')).includes('NaN'), 'thawing-time: negative weight gives a message, no NaN');
  await page.fill('.th [data-k="wt"]', '500');
  check((await t('th-sum')).includes('heavier than a household'), 'thawing-time: huge weight gives a message');
};
