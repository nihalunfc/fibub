// #T1588 Big number calculator
export const path = '/everyday/big-number-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/big-number-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.innerText(`.bnc .${c}`)).trim();
  check((await t('bnc-res')) === '1267650600228229401496703205376', 'big-number: 2^100 is shown by default');
  await page.selectOption('.bnc .bnc-op', 'fact'); await page.fill('.bnc .bnc-a', '30');
  check((await t('bnc-res')) === '265252859812191058636308480000000', 'big-number: 30!');
  await page.selectOption('.bnc .bnc-op', 'div'); await page.fill('.bnc .bnc-a', '1'); await page.fill('.bnc .bnc-b', '7'); await page.fill('.bnc .bnc-places', '30');
  check((await t('bnc-res')) === '0.142857142857142857142857142857', 'big-number: 1/7 to 30 places');
  await page.selectOption('.bnc .bnc-op', 'sub'); await page.fill('.bnc .bnc-a', '12345678901234567890'); await page.fill('.bnc .bnc-b', '98765432109876543210');
  check((await t('bnc-res')) === '-86419753208641975320', 'big-number: subtraction goes negative');
  await page.selectOption('.bnc .bnc-op', 'div'); await page.fill('.bnc .bnc-b', '0');
  check((await t('bnc-err')).includes('divide by zero'), 'big-number: divide by zero message');
};
