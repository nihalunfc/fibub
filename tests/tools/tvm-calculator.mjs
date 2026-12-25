// #T1401 Money Timeline
export const path = '/money/tvm-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/tvm-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tvm .${s}`)).trim();
  check((await t('tvm-main')).includes('16,387.93'), 'tvm-calculator: 100 a month at 6% for 10 years gives FV 16,387.93');
  await page.selectOption('.tvm [data-k="when"]', 'begin');
  check((await t('tvm-main')).includes('16,469.87'), 'tvm-calculator: payments at the start give 16,469.87');
  await page.selectOption('.tvm [data-k="when"]', 'end');
  await page.selectOption('.tvm [data-k="u"]', 'pmt');
  await page.fill('.tvm [data-k="pv"]', '200000'); await page.fill('.tvm [data-k="fv"]', '0'); await page.fill('.tvm [data-k="rate"]', '5'); await page.fill('.tvm [data-k="nper"]', '30');
  check((await t('tvm-main')).includes('-1,073.64'), 'tvm-calculator: mortgage payment -1,073.64');
  await page.selectOption('.tvm [data-k="u"]', 'rate');
  await page.fill('.tvm [data-k="pmt"]', '-1073.6432');
  check((await t('tvm-main')).includes('5.00'), 'tvm-calculator: solving the rate gives 5%');
};
