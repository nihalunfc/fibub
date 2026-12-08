// #T1926 Formula calculator
export const path = '/everyday/formula-amount-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/formula-amount-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.fac .${c}`)).trim();
  // 10 lb x 2.5 = 25 fl oz; 2 months = 6 feeds -> 4.17 -> 4.25 (nearest quarter)
  check((await t('fac-day')) === '25 fl oz' && (await t('fac-say')).includes('in 6 feeds'), 'formula-amount-calculator: 10 lb at 2 months = 25 fl oz in 6 feeds');
  check((await t('fac-feed')) === '4.25 fl oz' && (await t('fac-work')).includes('4.17 fl oz each (123 ml)'), 'formula-amount-calculator: about 4.17 fl oz a feed');
  await page.selectOption('.fac [data-k="ou"]', 'ml');
  check((await t('fac-day')) === '740 ml', 'formula-amount-calculator: 25 fl oz = 740 ml');
  await page.selectOption('.fac [data-k="wu"]', 'kg'); await page.fill('.fac [data-k="w"]', '5');
  check((await t('fac-work')).includes('11.02 lb') && (await t('fac-day')) === '815 ml', 'formula-amount-calculator: 5 kg = 11.02 lb = 27.6 fl oz = 815 ml');
  await page.fill('.fac [data-k="w"]', '9'); await page.fill('.fac [data-k="age"]', '6');
  check((await t('fac-work')).includes('held to the usual limit of 32') && (await t('fac-day')) === '945 ml', 'formula-amount-calculator: 9 kg capped at 32 fl oz (945 ml)');
  await page.fill('.fac [data-k="age"]', '20');
  check((await t('fac-say')).includes('up to 12 months') && (await t('fac-day')) === '', 'formula-amount-calculator: age over 12 months gives a message');
  await page.fill('.fac [data-k="w"]', '0');
  check((await t('fac-say')).includes('above 0') && !(await page.textContent('.fac')).includes('NaN'), 'formula-amount-calculator: zero weight gives a message, no NaN');
};
