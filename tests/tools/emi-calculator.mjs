// #T1107 EMI calculator
export const path = '/money/emi-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/emi-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.ec .${s}`)).trim();
  check((await t('ec-emi')) === 'EMI Rs. 8,678.23 a month', 'emi-calculator: 10 lakh, 8.5%, 20 y -> EMI 8,678.23');
  check((await t('ec-int')).includes('10,82,775.76') && (await t('ec-tot')).includes('20,82,775.76'), 'emi-calculator: total interest 10,82,775.76, total 20,82,775.76');
  check((await page.locator('.ec-tbl tbody tr').count()) === 20, 'emi-calculator: yearly schedule has 20 rows');
  await page.click('.ec-seg [data-v="m"]');
  check((await page.locator('.ec-tbl tbody tr').count()) === 240, 'emi-calculator: monthly schedule has 240 rows');
  await page.evaluate(() => document.querySelector('.ec-more').open = true);
  await page.fill('.ec [data-k="one"]', '100000');
  check((await t('ec-save')).includes('3,20,738.15') && (await t('ec-save')).includes('16 years'), 'emi-calculator: 1 lakh prepaid after EMI 12 saves 3,20,738.15 and ends in 16 years');
  await page.selectOption('.ec [data-k="mode"]', 'emi');
  check((await t('ec-save')).includes('9,80,894.16') && (await t('ec-save')).includes('EMI drops'), 'emi-calculator: lower-EMI mode keeps 240 months, interest 9,80,894.16');
  await page.fill('.ec [data-k="one"]', ''); await page.fill('.ec [data-k="rate"]', '0'); await page.fill('.ec [data-k="amt"]', '120000'); await page.fill('.ec [data-k="len"]', '12'); await page.selectOption('.ec [data-k="unit"]', 'm');
  check((await t('ec-emi')) === 'EMI Rs. 10,000.00 a month' && (await t('ec-int')).includes('0.00'), 'emi-calculator: 0% rate gives equal parts, no interest');
  await page.fill('.ec [data-k="amt"]', '-5');
  check((await t('ec-say')).includes('more than 0') && !(await page.textContent('.ec')).includes('NaN'), 'emi-calculator: negative amount gives a message, no NaN');
};
