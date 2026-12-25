// #T2011 String lights calculator
export const path = '/everyday/string-lights-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/string-lights-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.slc .${s}`)).trim();
  // 7 ft x 100 = 700 lights, 7 strands, 35 W, 8.4 kWh, 1.34
  check((await t('slc-out')) === '700 lights, 7 strands' && (await t('slc-more')).startsWith('35 W (0.29 A, 2% of a 15 A circuit) · 1 plug · about 1.34 for the season (8.4 kWh)'), 'string-lights-calculator: 7 ft LED tree -> 700 lights, 7 strands, 35 W, 1.34 a season');
  await page.selectOption('.slc [data-k="kind"]', 'inc-mini');
  check((await t('slc-more')).startsWith('280 W') && (await t('slc-say')).includes('Do not join more than 3 strands'), 'string-lights-calculator: incandescent 280 W, max 3 strands warning');
  await page.selectOption('.slc [data-k="place"]', 'roofline'); await page.selectOption('.slc [data-k="kind"]', 'led-c9');
  await page.fill('.slc [data-k="amount"]', '40'); await page.fill('.slc [data-k="space"]', '12');
  check((await t('slc-out')) === '40 lights, 2 strands', 'string-lights-calculator: 40 ft roofline at 12 in -> 40 bulbs, 2 strands of 25');
  await page.selectOption('.slc [data-k="place"]', 'railing'); await page.fill('.slc [data-k="amount"]', '10'); await page.fill('.slc [data-k="space"]', '4'); await page.check('.slc [data-k="wrap"]');
  await page.selectOption('.slc [data-k="kind"]', 'led-mini');
  check((await t('slc-out')) === '90 lights, 1 strand', 'string-lights-calculator: 10 ft wrapped rail at 4 in = 30 x 3 = 90 lights');
  await page.fill('.slc [data-k="amount"]', '0');
  check((await t('slc-say')).includes('more than 0') && !(await page.textContent('.slc')).includes('NaN'), 'string-lights-calculator: zero gives a message, no NaN');
};
