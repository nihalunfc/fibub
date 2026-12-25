// #T1169 Commission
export const path = '/money/commission-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/commission-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cm .${s}`)).trim();
  check((await t('cm-big')) === 'Commission 1,450.00' && (await t('cm-say')).includes('4.83%'), 'commission-calculator: marginal tiers 1,450 (4.83%)');
  check((await t('cm-need')).includes('49,375.00'), 'commission-calculator: 3,000 pay needs 49,375 sales');
  check((await page.locator('.cm .cm-t tbody tr').count()) === 3, 'commission-calculator: 3 tier rows');
  await page.selectOption('.cm [data-k="mode"]', 'whole');
  check((await t('cm-big')) === 'Commission 2,400.00' && (await t('cm-need')).includes('37,500.00'), 'commission-calculator: whole-amount 2,400, target needs 37,500');
  await page.selectOption('.cm [data-k="mode"]', 'flat');
  check((await t('cm-big')) === 'Commission 1,500.00' && (await t('cm-need')).includes('60,000.00'), 'commission-calculator: flat 5% 1,500, target 60,000');
  await page.fill('.cm [data-k="base"]', '2000');
  check((await t('cm-say')).includes('Total pay with 2,000.00 base: 3,500.00') && (await t('cm-need')).includes('20,000.00'), 'commission-calculator: base 2,000 + 1,500 = 3,500; target needs 20,000');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.cm [data-k="draw"]', '2000');
  check((await t('cm-draw')).includes('500.00 short'), 'commission-calculator: draw 2,000 vs 1,500 earned -> 500 short');
  await page.fill('.cm [data-k="sales"]', '0');
  check((await t('cm-big')) === 'Commission 0.00', 'commission-calculator: zero sales -> 0');
  await page.fill('.cm [data-k="sales"]', '-1');
  check((await t('cm-say')).includes('0 or more') && !(await page.textContent('.cm')).includes('NaN'), 'commission-calculator: negative sales gives a message, no NaN');
};
