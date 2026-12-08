// #T2205 Grocery budget calculator
export const path = '/money/grocery-budget-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/grocery-budget-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gb .${s}`)).trim();
  // Reference family of four, moderate: 91.60 + 77.50 + 70.20 + 80.70 = 320.00 a week, x 52/12 = 1,386.67
  check((await t('gb-big')) === '$1,386.67 a month' && (await t('gb-sub')).includes('$320.00 a week for 4 people'), 'grocery-budget: family of four moderate = 320.00 a week, 1,386.67 a month');
  await page.selectOption('.gb [data-k="plan"]', 'thrifty');
  check((await t('gb-big')) === '$1,023.10 a month', 'grocery-budget: thrifty family of four = 236.10 a week');
  // One woman, moderate: 77.50 x 1.2 = 93.00
  for (const id of ['m19', 'c6', 'c9']) await page.fill(`.gb [data-g="${id}"]`, '0');
  await page.selectOption('.gb [data-k="plan"]', 'moderate');
  check((await t('gb-sub')).includes('$93.00 a week for 1 person'), 'grocery-budget: one woman moderate 77.50 x 1.2 = 93.00');
  await page.uncheck('.gb [data-k="adj"]');
  check((await t('gb-sub')).includes('$77.50 a week'), 'grocery-budget: size adjustment off = 77.50');
  await page.fill('.gb [data-k="now"]', '400');
  check((await t('gb-say')).includes('You spend $'), 'grocery-budget: compares with what you spend now');
  await page.selectOption('.gb [data-k="where"]', 'own');
  check((await t('gb-say')).includes('average adult'), 'grocery-budget: own prices ask for an adult weekly cost');
  await page.fill('.gb [data-k="adult"]', '100'); await page.fill('.gb [data-k="cur"]', '£');
  check((await t('gb-sub')).startsWith('£') && !(await t('gb-sub')).includes('$'), 'grocery-budget: own currency sign used');
  await page.fill('.gb [data-g="f19"]', '0');
  check((await t('gb-say')).includes('at least one person') && !(await page.textContent('.gb')).includes('NaN'), 'grocery-budget: nobody gives a message, no NaN');
};
