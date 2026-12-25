// #T1109 Discount calculator
export const path = '/money/discount-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/discount-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.dc .${s}`)).trim();
  check((await t('dc-main')) === 'You pay 80.00' && (await t('dc-save')).startsWith('You save 20.00 (20% off 100.00)'), 'discount-calculator: 20% off 100 -> 80, save 20');
  await page.fill('.dc [data-k="v2"]', '10');
  check((await t('dc-main')) === 'You pay 72.00' && (await t('dc-say')).includes('28% off'), 'discount-calculator: 20% then 10% -> 72, 28% off');
  await page.fill('.dc [data-k="tax"]', '10');
  check((await t('dc-tax')).includes('79.20'), 'discount-calculator: 10% tax after discount -> 79.20');
  await page.selectOption('.dc [data-k="t2"]', 'amt'); await page.fill('.dc [data-k="v2"]', '15');
  check((await t('dc-main')) === 'You pay 65.00', 'discount-calculator: 20% then 15 off -> 65');
  await page.fill('.dc [data-k="v2"]', '500');
  check((await t('dc-main')) === 'You pay 0.00' && (await t('dc-say')).includes('stops at 0'), 'discount-calculator: discount bigger than price stops at 0');
  await page.click('.dc-seg [data-m="bx"]'); await page.fill('.dc [data-k="price"]', '50'); await page.fill('.dc [data-k="tax"]', '');
  check((await t('dc-main')) === '3 items cost 100.00' && (await t('dc-steps')).includes('33.33'), 'discount-calculator: buy 2 get 1 free at 50 -> 100 for 3, 33.33 each');
  check((await t('dc-say')).includes('33.33% off'), 'discount-calculator: buy 2 get 1 free is 33.33% off');
  await page.fill('.dc [data-k="price"]', '0');
  check((await t('dc-say')).includes('more than 0') && !(await page.textContent('.dc')).includes('NaN'), 'discount-calculator: price 0 gives a message, no NaN');
};
