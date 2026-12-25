// #T1402 Bond Yield
export const path = '/money/bond-yield-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/bond-yield-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bnd .${s}`)).trim();
  check((await t('bnd-main')) === 'Price 925.61', 'bond-yield-calculator: 5% bond at 6% yield costs 925.61');
  check((await t('bnd-l2')).includes('5.402%'), 'bond-yield-calculator: current yield 5.402%');
  await page.selectOption('.bnd [data-k="mode"]', 'ytm'); await page.fill('.bnd [data-k="price"]', '1000');
  check((await t('bnd-main')).includes('5.000%'), 'bond-yield-calculator: price at face value gives yield equal to coupon');
  await page.check('.bnd [data-k="zero"]'); await page.selectOption('.bnd [data-k="mode"]', 'price'); await page.fill('.bnd [data-k="years"]', '5'); await page.fill('.bnd [data-k="ytm"]', '4');
  check((await t('bnd-main')) === 'Price 821.93', 'bond-yield-calculator: zero coupon 5 years at 4% costs 821.93');
};
