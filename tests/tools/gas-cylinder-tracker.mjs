// #T2235 Gas cylinder tracker
export const path = '/everyday/gas-cylinder-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/gas-cylinder-tracker/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gct .${s}`)).trim();
  await page.fill('.gct [data-k="start"]', '2026-12-01');
  await page.fill('.gct [data-k="cur"]', 'Rs ');
  // 14.2 kg lasting 35 days: 0.406 kg a day; runs out 5 Jan 2027, book 29 Dec 2026; 850 / 35 = 24.29 a day, x 30.44 = 739.26 a month, / 3 = 8.10 a meal
  check((await t('gct-big')) === 'Lasts about 35 days', 'gas-cylinder: 14.2 kg over 35 days lasts 35 days');
  check((await t('gct-dates')).includes('5 Jan 2027') && (await t('gct-dates')).includes('29 Dec 2026'), 'gas-cylinder: runs out 5 Jan 2027, book by 29 Dec 2026');
  check((await t('gct-cost')).includes('Rs 24.29 a day, Rs 739.26 a month') && (await t('gct-cost')).includes('Rs 8.10 a meal'), 'gas-cylinder: 24.29 a day, 739.26 a month, 8.10 a meal');
  // cooking way: 120 min x 1.75 kW / 12.8 = 0.273 kg a day -> 51.9 days
  await page.selectOption('.gct [data-k="mode"]', 'cooking');
  check(await page.isVisible('.gct [data-k="minutes"]') && (await t('gct-big')) === 'Lasts about 51.9 days' && (await t('gct-dates')).includes('21 Jan 2027'), 'gas-cylinder: 120 min at 1.75 kW = 51.9 days, runs out 21 Jan 2027');
  await page.selectOption('.gct [data-k="preset"]', '5');
  check((await page.inputValue('.gct [data-k="size"]')) === '5' && (await t('gct-big')) === 'Lasts about 18.3 days', 'gas-cylinder: 5 kg preset = 18.3 days');
  await page.fill('.gct [data-k="minutes"]', '0');
  check((await t('gct-dates')).includes('more than 0') && !(await page.textContent('.gct')).includes('NaN'), 'gas-cylinder: zero minutes gives a message, no NaN');
  check(!(await page.isChecked('.gct [data-k="keep"]')) && (await page.evaluate(() => localStorage.getItem('fibub-gas-cylinder-v1'))) === null, 'gas-cylinder: nothing saved unless ticked');
};
