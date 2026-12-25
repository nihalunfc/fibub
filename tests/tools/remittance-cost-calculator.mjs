// #T1171 Remittance cost
export const path = '/money/remittance-cost-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/remittance-cost-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rm .${s}`)).trim();
  check((await t('rm-big')) === 'Best: Transfer app', 'remittance-cost-calculator: best is the transfer app');
  const tb = await t('rm-tbl');
  check(tb.includes('1,015.00') && tb.includes('81,200.00') && tb.includes('2.17%') && tb.includes('36.69 (3.61%)'), 'remittance-cost-calculator: bank 1,015 paid, 81,200 got, 2.17% margin, 36.69 cost');
  check(tb.includes('10.01 (1%)') && tb.includes('13.25 (1.33%)'), 'remittance-cost-calculator: app 10.01, agent 13.25');
  check((await t('rm-say')).includes('2,180.80 INR more'), 'remittance-cost-calculator: 2,180.80 INR more than the bank');
  await page.selectOption('.rm [data-k="mode"]', 'in');
  check((await t('rm-tbl')).includes('79,982.00'), 'remittance-cost-calculator: fee taken out -> (1000-15) x 81.2 = 79,982');
  await page.click('.rm .rm-add');
  check((await t('rm-say')).includes('1 provider skipped'), 'remittance-cost-calculator: a provider without a rate is skipped');
  await page.fill('.rm [data-k="mid"]', '0');
  check((await t('rm-say')).includes('more than 0') && !(await page.textContent('.rm')).includes('NaN'), 'remittance-cost-calculator: mid-market 0 gives a message, no NaN');
};
