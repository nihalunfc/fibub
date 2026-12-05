// #T1110 Atal Pension Yojana
export const path = '/money/atal-pension-yojana-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/atal-pension-yojana-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.apyc ${s}`)).trim();
  check((await t('.apyc-big')) === '₹376 a month for 35 years' && (await t('.apyc-sum')).includes('You pay ₹1,57,920 in all') && (await t('.apyc-sum')).includes('₹8,50,000'), 'atal-pension-yojana-calculator: age 25, 5000 -> 376 x 420 = 1,57,920, corpus 8.5 lakh');
  await page.fill('.apyc [data-k="age"]', '18'); await page.selectOption('.apyc [data-k="pen"]', '1000');
  check((await t('.apyc-big')) === '₹42 a month for 42 years' && (await t('.apyc-sum')).includes('₹1,70,000'), 'atal-pension-yojana-calculator: age 18, 1000 -> 42 a month, corpus 1.7 lakh');
  await page.fill('.apyc [data-k="age"]', '40'); await page.selectOption('.apyc [data-k="pen"]', '5000');
  check((await t('.apyc-big')) === '₹1,454 a month for 20 years', 'atal-pension-yojana-calculator: age 40, 5000 -> 1,454');
  check((await page.locator('.apyc .apyc-tbl tbody tr').count()) === 23 && (await page.locator('.apyc tr.now').count()) === 1, 'atal-pension-yojana-calculator: 23 rows, one highlighted');
  await page.fill('.apyc [data-k="age"]', '41');
  check((await t('.apyc-say')).includes('18 to 40') && (await t('.apyc-big')) === '', 'atal-pension-yojana-calculator: age 41 gives a message');
  await page.fill('.apyc [data-k="age"]', '-3');
  check(!(await page.textContent('.apyc')).includes('NaN'), 'atal-pension-yojana-calculator: negative age, no NaN');
};
