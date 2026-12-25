// #T2004 Credit utilization calculator
export const path = '/money/credit-utilization-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/credit-utilization-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.cuc ${c}`)).trim();
  const rows = async () => await page.locator('.cuc-tbl tbody tr').allTextContents();
  check((await t('.cuc-overall')) === '22.8%', 'credit-utilization-calculator: 3,300 / 14,500 = 22.8% overall');
  let r = await rows();
  check(r[0].includes('48%') && r[0].includes('900.00') && r[1].includes('150.00') && r[2].includes('0.00'), 'credit-utilization-calculator: Visa 48% needs 900, store 150, Mastercard 0 to reach 30%');
  check((await t('.cuc-pay')).includes('pay 1,850.00') && (await t('.cuc-pay')).includes('pay 1,050.00'), 'credit-utilization-calculator: 1,850 to 10% overall, 1,050 each card to 30%');
  await page.fill('.cuc [data-k="t1"]', '20'); await page.waitForTimeout(100);
  check((await t('.cuc-pay')).includes('to 20%, pay 400.00'), 'credit-utilization-calculator: 20% target -> overall pay 3,300 - 2,900 = 400');
  await page.fill('.cuc [data-c="limit"] >> nth=0', '0'); await page.waitForTimeout(100);
  check(!(await page.locator('.cuc-msg').isHidden()) && !/NaN/.test(await page.textContent('.cuc')), 'credit-utilization-calculator: zero limit -> friendly message');
  await page.fill('.cuc [data-c="limit"] >> nth=0', '5000'); await page.click('.cuc-add'); await page.waitForTimeout(100);
  check((await rows()).length === 4, 'credit-utilization-calculator: add a card -> 4 rows');
};
