// #T1975 CD calculator
export const path = '/money/cd-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/cd-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cdc ${s}`)).trim();
  check((await t('.out-mat')).includes('10,450.00'), 'cd-calculator: 10,000 at 4.5% APY 12 months -> 10,450');
  check((await t('.out-apy')).includes('APY 4.500%') && (await t('.out-apy')).includes('4.402%'), 'cd-calculator: APY 4.5 -> APR 4.402');
  const pen = await t('.out-pen');
  check(pen.includes('110.05') && pen.includes('10,112.48') && pen.includes('month 3'), 'cd-calculator: penalty 110.05, net 10,112.48 at month 6, break-even month 3');
  await page.selectOption('.cdc [data-k="type"]', 'apr'); await page.fill('.cdc [data-k="rate"]', '4.4');
  check((await t('.out-apy')).includes('APY 4.498%'), 'cd-calculator: 4.4% APR daily -> APY 4.498');
  await page.selectOption('.cdc [data-k="type"]', 'apy'); await page.fill('.cdc [data-k="rate"]', '4.5');
  check((await t('.lad-sum')).includes('2,100.00') && (await t('.lad-sum')).includes('4.20%'), 'cd-calculator: ladder first year 2,100 at 4.20%');
  await page.fill('.cdc [data-k="mo"]', '0');
  check((await t('.out-say')).includes('term in months') && !(await page.textContent('.cdc')).includes('NaN'), 'cd-calculator: zero term gives a message');
};
