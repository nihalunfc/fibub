// #T1107 Simple interest calculator
export const path = '/money/simple-interest-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/simple-interest-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.si .${s}`)).trim();
  check((await t('si-main')) === 'Interest 300.00' && (await t('si-total')).includes('1,300.00'), 'simple-interest: 1,000 at 6% for 5 y -> interest 300, total 1,300');
  check((await t('si-c1')).includes('338.23') && (await t('si-c2')).includes('38.23'), 'simple-interest: compound yearly 338.23, 38.23 more');
  await page.selectOption('.si [data-k="mode"]', 'principal'); await page.fill('.si [data-k="I"]', '300');
  check((await t('si-main')) === 'Principal 1,000.00', 'simple-interest: solve principal -> 1,000');
  await page.selectOption('.si [data-k="mode"]', 'rate'); await page.fill('.si [data-k="P"]', '1000');
  check((await t('si-main')) === 'Rate 6% a year', 'simple-interest: solve rate -> 6%');
  await page.selectOption('.si [data-k="mode"]', 'time'); await page.fill('.si [data-k="R"]', '6');
  check((await t('si-main')).startsWith('Time 5 years'), 'simple-interest: solve time -> 5 years');
  await page.selectOption('.si [data-k="mode"]', 'interest'); await page.selectOption('.si [data-k="unit"]', 'd'); await page.fill('.si [data-k="P"]', '5000'); await page.fill('.si [data-k="R"]', '7.5'); await page.fill('.si [data-k="T"]', '90');
  check((await t('si-main')) === 'Interest 92.47', 'simple-interest: 5,000 at 7.5% for 90 days -> 92.47');
  await page.fill('.si [data-k="P"]', '-5');
  check((await t('si-say')).includes('cannot be negative') && !(await page.textContent('.si')).includes('NaN'), 'simple-interest: negative principal gives a message, no NaN');
  await page.selectOption('.si [data-k="mode"]', 'rate'); await page.fill('.si [data-k="P"]', '0');
  check((await t('si-say')).includes('more than 0'), 'simple-interest: rate with principal 0 gives a message');
};
