// #T1400 APR Calculator
export const path = '/money/apr-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/apr-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.apr .${s}`)).trim();
  check((await t('apr-main')) === 'APR 8.06%', 'apr-calculator: 10,000 at 6% for 36 months with a 300 fee gives APR 8.06%');
  check((await t('apr-l2')).includes('304.22'), 'apr-calculator: monthly payment 304.22');
  await page.fill('.apr [data-k="up"]', '0');
  check((await t('apr-main')) === 'APR 6.00%', 'apr-calculator: no fee, APR equals the rate');
  await page.fill('.apr [data-k="fin"]', '300');
  check((await t('apr-main')) !== 'APR 6.00%', 'apr-calculator: a financed fee raises the APR');
  await page.fill('.apr [data-k="months"]', '0');
  check((await t('apr-main')).includes('term'), 'apr-calculator: bad term gives a message');
};
