// #T1862 Severance pay calculator
export const path = '/money/severance-pay-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/severance-pay-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.sev ${c}`)).trim();
  await page.fill('.sev [data-k="start"]', '2019-03-08'); await page.fill('.sev [data-k="end"]', '2026-12-08'); await page.fill('.sev [data-k="weekly"]', '1000'); await page.waitForTimeout(100);
  check((await t('.sev-svc')).includes('7 years and 9 months'), 'severance-pay-calculator: 7 years 9 months');
  check((await t('.sev-sp')) === '$7,750.00' && (await t('.sev-tp')) === '$7,000.00' && (await t('.sev-total')) === '$15,030.00', 'severance-pay-calculator: Ontario severance 7,750, termination 7,000, total 15,030 (' + (await t('.sev-total')) + ')');
  await page.selectOption('.sev [data-k="payroll"]', 'no'); await page.waitForTimeout(100);
  check((await t('.sev-sp')) === 'Not owed', 'severance-pay-calculator: small payroll -> no Ontario severance');
  await page.selectOption('.sev [data-k="region"]', 'FED'); await page.waitForTimeout(100);
  check((await t('.sev-sp')) === '$2,800.00' && (await t('.sev-total')) === '$9,800.00', 'severance-pay-calculator: federal 14 days x 200 = 2,800, total 9,800');
  await page.fill('.sev [data-k="end"]', '2019-01-01'); await page.waitForTimeout(100);
  check(!(await page.locator('.sev-msg').isHidden()) && !/NaN/.test(await page.textContent('.sev')), 'severance-pay-calculator: end before start -> friendly message');
};
