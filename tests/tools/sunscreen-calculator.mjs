// #T2231 Sunscreen calculator
export const path = '/everyday/sunscreen-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sunscreen-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ssc .${s}`)).trim();
  // 170 cm, 70 kg: BSA sqrt(170 x 70 / 3600) = 1.818 m²; 99% x 18,181 cm² x 2 mg = 36.0 g = 36.0 mL = 7.2 tsp
  check((await t('ssc-big')) === '36.0 mL each time (7.2 teaspoons)', 'sunscreen: whole body 170 cm 70 kg = 36.0 mL, 7.2 tsp');
  check((await t('ssc-times')).includes('again at 12:00, 14:00') && (await t('ssc-times')).includes('3 applications today: 108 mL') && (await t('ssc-bottle')).includes('about 5 applications') && (await t('ssc-bottle')).includes('1.9 days'), 'sunscreen: 6 h from 10:00 every 2 h = 3 coats, 108 mL; 200 mL bottle = 5 coats');
  await page.selectOption('.ssc [data-k="every"]', '80');
  check((await t('ssc-times')).includes('11:20, 12:40, 14:00, 15:20') && (await t('ssc-times')).includes('5 applications'), 'sunscreen: every 80 min while swimming = 5 coats');
  await page.selectOption('.ssc [data-k="preset"]', 'face');
  check((await t('ssc-big')) === '1.6 mL each time (0.33 of a teaspoon)', 'sunscreen: face 4.5% = 1.6 mL');
  await page.selectOption('.ssc [data-k="preset"]', 'swim');
  await page.selectOption('.ssc [data-k="units"]', 'us');
  check((await page.inputValue('.ssc [data-k="h"]')) === '66.9' && (await t('ssc-big')).startsWith('36.0 mL'), 'sunscreen: inches and pounds give the same 36.0 mL');
  await page.uncheck('#ssc-face'); await page.uncheck('#ssc-head'); await page.uncheck('#ssc-arms'); await page.uncheck('#ssc-lowerLegs'); await page.uncheck('#ssc-upperLegs'); await page.uncheck('#ssc-front'); await page.uncheck('#ssc-back');
  check((await t('ssc-sub')).includes('at least one part') && !(await page.textContent('.ssc')).includes('NaN'), 'sunscreen: nothing ticked gives a message, no NaN');
};
