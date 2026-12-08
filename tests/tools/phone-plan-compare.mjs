// #T2237 Phone plan compare
export const path = '/money/phone-plan-compare/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/phone-plan-compare/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ppc .${s}`)).trim();
  // example, 24 months, 8 GB, 13% tax: A (45+30) x 24 + 50 = 1,850 x 1.13 = 2,090.50; B 35x24 + 3 GB x 10 x 24 + 700 = 2,260 x 1.13 = 2,553.80; C 80 x 24 = 1,920 x 1.13 = 2,169.60
  check((await t('ppc-big')) === 'Plan A is cheapest: $2,090.50 over 24 months ($87.10 a month)', 'phone-plan: Plan A cheapest at 2,090.50, 87.10 a month');
  const tb = await t('ppc-table');
  check(tb.includes('$2,553.80') && tb.includes('+$463.30') && tb.includes('$2,169.60') && tb.includes('+$79.10'), 'phone-plan: B 2,553.80 (+463.30), C 2,169.60 (+79.10)');
  check(tb.includes('$6.36') && tb.includes('$9.18') && (await t('ppc-msg')).includes('Plan B is 3 GB a month short'), 'phone-plan: per GB used 6.36 and 9.18; B is 3 GB short');
  await page.fill('.ppc [data-k="tax"]', '0');
  check((await t('ppc-big')).includes('$1,850.00'), 'phone-plan: 0% tax gives 1,850');
  await page.fill('.ppc [data-k="months"]', '12');
  // 12 months: A 75 x 12 + 50 = 950; B 35x12 + 360 + 700 = 1,480; C 80 x 12 = 960
  check((await t('ppc-big')).startsWith('Plan A is cheapest: $950.00') && (await t('ppc-table')).includes('$960.00'), 'phone-plan: 12 months A 950, C 960');
  await page.click('.ppc-add');
  check((await page.locator('.ppc-plans > section').count()) === 4 && await page.isHidden('.ppc-add'), 'phone-plan: fourth plan added, add button hidden at 4');
  await page.fill('.ppc [data-k="months"]', '0');
  check((await t('ppc-msg')).includes('from 1 to 120') && !(await page.textContent('.ppc')).includes('NaN'), 'phone-plan: zero months gives a message, no NaN');
};
