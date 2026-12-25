// #T1787 Dehumidifier size
export const path = '/everyday/dehumidifier-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dehumidifier-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dh .${s}`)).trim();
  check((await t('dh-need')) === 'About 17 pints a day (8 litres a day)' && (await t('dh-unit')).includes('20 pints'), 'dehumidifier-size: 1,000 sq ft very damp -> 17 pints, 8 L, next size 20');
  await page.fill('.dh [data-k="h"]', '9');
  check((await t('dh-need')).startsWith('About 19 pints'), 'dehumidifier-size: 9 ft ceiling -> 17 x 9/8 = 19 pints');
  await page.fill('.dh [data-k="h"]', '8');
  await page.selectOption('.dh [data-k="level"]', 'wet'); await page.fill('.dh [data-k="area"]', '1500');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.dh [data-k="extra"]', '5');
  check((await t('dh-need')).startsWith('About 31 pints') && (await t('dh-unit')).includes('35 pints'), 'dehumidifier-size: 1,500 sq ft wet + 5 laundry -> 31 pints, box 35');
  await page.selectOption('.dh [data-k="test"]', 'new');
  check((await t('dh-need')).startsWith('About 22 pints'), 'dehumidifier-size: newer label x 0.7 -> 22 pints');
  await page.selectOption('.dh [data-k="test"]', 'old'); await page.fill('.dh [data-k="extra"]', '0'); await page.fill('.dh [data-k="area"]', '750');
  await page.selectOption('.dh [data-k="level"]', 'moderate');
  check((await t('dh-need')).startsWith('About 12 pints'), 'dehumidifier-size: 750 sq ft moderate is between rows -> 12 pints');
  await page.selectOption('.dh [data-k="units"]', 'm');
  check((await page.inputValue('.dh [data-k="area"]')) === '69.7', 'dehumidifier-size: switching to metres converts 750 sq ft to 69.7 m2');
  await page.fill('.dh [data-k="area"]', '-4');
  check((await t('dh-say')).includes('more than 0') && !(await page.textContent('.dh')).includes('NaN'), 'dehumidifier-size: negative area gives a message, no NaN');
  await page.fill('.dh [data-k="area"]', '');
  check((await t('dh-say')).includes('more than 0'), 'dehumidifier-size: blank area gives a message');
};
