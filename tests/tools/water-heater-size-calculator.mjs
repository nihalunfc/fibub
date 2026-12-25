// #T1216 Water heater size
export const path = '/everyday/water-heater-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/water-heater-size-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.whs .${s}`)).trim();
  // DOE example: 3 showers (60) + 1 shave (2) + 1 hand dishwashing (3) = 65 gallons = 246 L
  check((await t('whs-main')) === 'First hour rating needed: 65 gallons' && (await t('whs-l1')).includes('246 L'), 'water-heater-size-calculator: DOE example 65 gallons (246 L)');
  await page.fill('.whs [data-u="dish"]', '1'); await page.fill('.whs [data-u="top"]', '1');
  check((await t('whs-main')).includes('97 gallons'), 'water-heater-size-calculator: + dishwasher 7 + top-loader 25 = 97');
  await page.selectOption('.whs [data-k="units"]', 'm');
  check((await t('whs-main')).includes('367 litres'), 'water-heater-size-calculator: 97 gal = 367 litres');
  await page.selectOption('.whs [data-k="units"]', 'us');
  await page.selectOption('.whs [data-k="mode"]', 'tankless');
  // DOE example: 0.75 + 2.5 = 3.25 gpm, 70 F rise -> 113,841 BTU/h = 33.4 kW; gas at 92% = 123,740
  check((await t('whs-main')).includes('3.25 gal/min') && (await t('whs-main')).includes('70 °F'), 'water-heater-size-calculator: 3.25 gpm at 70 F rise');
  check((await t('whs-l1')).includes('113,841 BTU/h = 33.4 kW') && (await t('whs-l1')).includes('123,740'), 'water-heater-size-calculator: 113,841 BTU/h, 33.4 kW, gas 123,740');
  await page.fill('.whs [data-k="tin"]', '130');
  check((await t('whs-main')).includes('must be higher'), 'water-heater-size-calculator: cold above hot gives a message');
  await page.fill('.whs [data-k="tin"]', '30');
  check((await t('whs-main')).includes('90 °F'), 'water-heater-size-calculator: colder inlet 30 F -> 90 F rise');
  await page.fill('.whs [data-k="tout"]', '-4');
  check(!(await page.textContent('.whs')).includes('NaN'), 'water-heater-size-calculator: odd input gives no NaN');
};
