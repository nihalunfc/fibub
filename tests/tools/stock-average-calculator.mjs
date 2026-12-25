// #T1404 Stock Average
export const path = '/money/stock-average-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/stock-average-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sav .${s}`)).trim();
  check((await t('sav-main')) === 'Average price 46.6667', 'stock-average-calculator: 100 at 50 and 50 at 40 average 46.6667');
  check((await t('sav-l2')).includes('Buy 50 more'), 'stock-average-calculator: 50 more shares at 40 reach 45');
  check((await t('sav-l3')).includes('1,250.00'), 'stock-average-calculator: profit 1,250 at 55');
  await page.fill('.sav .sav-r:nth-child(3) .sq', '10'); await page.fill('.sav .sav-r:nth-child(3) .sp', '30'); await page.fill('.sav .sav-r:nth-child(3) .sf', '5');
  check((await t('sav-l1')).includes('7,305.00'), 'stock-average-calculator: a third buy with a fee adds to the cost');
};
