// #T2202 Closing costs calculator
export const path = '/money/closing-costs-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/closing-costs-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ccc .${s}`)).trim();
  // Canada 500,000, 20% down: 1500+350+500+400+5000+600 = 8,350; cash 108,350
  check((await t('ccc-big')) === 'Cash to close: $108,350' && (await t('ccc-sub')).includes('closing costs $8,350 (1.67% of the price)'), 'closing-costs: Canada 500k = 8,350 closing, 108,350 cash');
  await page.fill('.ccc [data-i="tax"]', '1.5');
  check((await t('ccc-big')) === 'Cash to close: $110,850', 'closing-costs: transfer tax 1.5% = 7,500 -> 110,850');
  await page.selectOption('.ccc [data-k="country"]', 'us');
  check((await t('ccc-big')) === 'Cash to close: $111,050' && (await t('ccc-sub')).includes('Loan: $400,000'), 'closing-costs: US 500k = 11,050 closing (1% of the loan = 4,000)');
  await page.selectOption('.ccc [data-k="country"]', 'uk');
  check((await t('ccc-big')) === 'Cash to close: £113,750', 'closing-costs: UK 500k = 13,750 closing, pound sign');
  check((await page.locator('.ccc-taxlink a').getAttribute('href')) === '/money/stamp-duty-calculator/', 'closing-costs: UK links to the stamp duty calculator');
  await page.fill('.ccc [data-k="down"]', '150');
  check((await t('ccc-say')).includes('0 to 100') && !(await page.textContent('.ccc')).includes('NaN'), 'closing-costs: down payment over 100 gives a message, no NaN');
  await page.fill('.ccc [data-k="down"]', '0'); await page.fill('.ccc [data-k="price"]', '');
  check((await t('ccc-say')).includes('home price'), 'closing-costs: blank price gives a message');
};
