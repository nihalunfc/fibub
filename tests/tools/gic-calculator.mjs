// #T1974 GIC calculator
export const path = '/money/gic-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/gic-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gc ${s}`)).trim();
  check((await t('.out-mat')).includes('11,411.66') && (await t('.out-int')).includes('1,411.66'), 'gic-calculator: 10,000 at 4.5% 3 years yearly -> 11,411.66');
  await page.selectOption('.gc [data-k="mode"]', 'monthly');
  check((await t('.out-mat')).includes('11,442.48'), 'gic-calculator: monthly -> 11,442.48');
  await page.selectOption('.gc [data-k="mode"]', 'simple');
  check((await t('.out-mat')).includes('11,350.00'), 'gic-calculator: simple at maturity -> 11,350.00');
  await page.selectOption('.gc [data-k="mode"]', 'payout');
  check((await t('.out-int')).includes('450.00 a year'), 'gic-calculator: paid out -> 450 a year');
  await page.selectOption('.gc [data-k="mode"]', 'annual');
  check((await t('.lad-sum')).includes('2,050.00') && (await t('.lad-sum')).includes('4.10%'), 'gic-calculator: ladder first-year interest 2,050, 4.10%');
  await page.fill('.gc [data-k="p"]', '-5');
  check((await t('.out-say')).includes('more than 0') && !(await page.textContent('.gc')).includes('NaN'), 'gic-calculator: negative amount gives a message, no NaN');
};
