// #T1405 Fund Fees
export const path = '/money/fund-fee-impact/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/fund-fee-impact/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ffi .${s}`)).trim();
  check((await t('ffi-main')).startsWith('Fund B ends 47,'), 'fund-fee-impact: 1% vs 0.2% over 30 years leaves Fund B about 47,500 ahead');
  check((await t('ffi-l2')).includes('29,062'), 'fund-fee-impact: Fund A pays 29,062 in fees');
  await page.fill('.ffi [data-k="feeB"]', '1');
  check((await t('ffi-main')).includes('0 ahead'), 'fund-fee-impact: equal fees leave no gap');
  await page.fill('.ffi [data-k="years"]', '0');
  check((await t('ffi-main')).includes('Check the numbers'), 'fund-fee-impact: 0 years gives a message');
  check((await page.locator('.ffi .ffi-cv').count()) === 1, 'fund-fee-impact: chart canvas present');
};
