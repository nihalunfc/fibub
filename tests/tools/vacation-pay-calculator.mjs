// #T1860 Vacation pay calculator
export const path = '/money/vacation-pay-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/vacation-pay-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.vpc ${c}`)).trim();
  await page.selectOption('.vpc [data-k="region"]', 'ON');
  await page.fill('.vpc [data-k="years"]', '3'); await page.fill('.vpc [data-k="wages"]', '52000'); await page.waitForTimeout(100);
  check((await t('.vpc-amt')) === '$2,080.00' && (await t('.vpc-pct')) === '4%', 'vacation-pay-calculator: Ontario 3 years, 4% of 52,000 = 2,080 (' + (await t('.vpc-amt')) + ')');
  await page.fill('.vpc [data-k="years"]', '6'); await page.fill('.vpc [data-k="paid"]', '1000'); await page.waitForTimeout(100);
  check((await t('.vpc-amt')) === '$3,120.00' && (await t('.vpc-weeks')) === '3 weeks' && (await t('.vpc-left')) === '$2,120.00', 'vacation-pay-calculator: 6 years -> 6%, 3 weeks, 2,120 left');
  await page.selectOption('.vpc [data-k="region"]', 'FED'); await page.fill('.vpc [data-k="years"]', '10'); await page.fill('.vpc [data-k="paid"]', ''); await page.waitForTimeout(100);
  check((await t('.vpc-pct')) === '8%' && (await t('.vpc-amt')) === '$4,160.00', 'vacation-pay-calculator: federal 10 years = 8% = 4,160');
  await page.selectOption('.vpc [data-k="region"]', 'NU'); await page.waitForTimeout(100);
  check(!(await page.locator('.vpc-warn').isHidden()), 'vacation-pay-calculator: unconfirmed place shows a warning');
  await page.fill('.vpc [data-k="wages"]', '0'); await page.waitForTimeout(100);
  check(!(await page.locator('.vpc-msg').isHidden()) && !/NaN/.test(await page.textContent('.vpc')), 'vacation-pay-calculator: zero wages -> friendly message, no NaN');
};
