// #T1844 Lakh crore converter
export const path = '/everyday/lakh-crore-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/lakh-crore-converter/`); await page.waitForTimeout(400);
  const t = (s) => page.textContent(`.lcc .${s}`);
  const cell = async (name) => (await page.locator('.lcc .lcc-res tbody tr', { hasText: name }).locator('td').nth(1).textContent()).trim();
  check((await t('lcc-big')) === '15,000,000 (1,50,00,000)', `lcc: 1.5 crore = 15,000,000 (${await t('lcc-big')})`);
  check((await cell('Million')) === '15' && (await cell('Lakh')) === '150' && (await cell('Billion')) === '0.015', 'lcc: 15 million, 150 lakh, 0.015 billion');
  check((await t('lcc-wi')) === 'One Crore Fifty Lakh' && (await t('lcc-wn')) === 'Fifteen Million', `lcc: words in both systems (${await t('lcc-wi')} / ${await t('lcc-wn')})`);
  await page.selectOption('.lcc [data-k="u"]', 'one'); await page.fill('.lcc [data-k="n"]', '2,50,000'); await page.waitForTimeout(80);
  check((await t('lcc-intl')) === '250,000' && (await cell('Lakh')) === '2.5' && (await cell('Thousand')) === '250', 'lcc: 2,50,000 ones = 250,000 = 2.5 lakh');
  await page.selectOption('.lcc [data-k="u"]', 'arab'); await page.fill('.lcc [data-k="n"]', '1'); await page.waitForTimeout(80);
  check((await cell('Billion')) === '1' && (await cell('Crore')) === '100' && (await t('lcc-ind')) === '1,00,00,00,000', 'lcc: 1 arab = 1 billion = 100 crore');
  await page.fill('.lcc [data-k="n"]', '-5'); await page.waitForTimeout(80);
  check((await t('lcc-say')).includes('zero or more') && (await t('lcc-big')) === '', 'lcc: negative gives a message');
  await page.fill('.lcc [data-k="n"]', '9999999999999999'); await page.waitForTimeout(80);
  check((await t('lcc-say')).includes('15 digits') && !(await page.textContent('.lcc')).includes('NaN'), 'lcc: too big gives a message, no NaN');
  await page.fill('.lcc [data-k="n"]', ''); await page.waitForTimeout(80);
  check((await t('lcc-say')).includes('Type a number'), 'lcc: blank gives a message');
};
