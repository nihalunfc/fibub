// #T1999 Paycheck frequency converter
export const path = '/money/paycheck-frequency-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/paycheck-frequency-converter/`); await page.waitForTimeout(300);
  const tbl = async () => (await page.locator('.pfc-tbl tbody tr').allTextContents());
  check((await page.textContent('.pfc-annual')) === '52,000.00', 'paycheck-frequency-converter: 2,000 x 26 = 52,000 a year');
  let t = await tbl();
  check(t[0].includes('1,000.00') && t[2].includes('2,166.67') && t[3].includes('4,333.33'), 'paycheck-frequency-converter: weekly 1,000, twice a month 2,166.67, monthly 4,333.33');
  check((await page.textContent('.pfc-cmp')).includes('2,000.00 every two weeks') && (await page.textContent('.pfc-cmp')).includes('166.67 more'), 'paycheck-frequency-converter: 26 vs 24 cheques comparison');
  check((await page.textContent('.pfc-cal-sum')).includes('26 pay dates') && (await page.textContent('.pfc-cal-sum')).includes('Jan and Jul'), 'paycheck-frequency-converter: 2026 from 2 Jan has 26 pay dates, three in Jan and Jul');
  await page.selectOption('.pfc [data-k="freq"]', 'monthly'); await page.fill('.pfc [data-k="amt"]', '4000'); await page.waitForTimeout(100);
  check((await page.textContent('.pfc-annual')) === '48,000.00' && (await tbl())[0].includes('923.08'), 'paycheck-frequency-converter: monthly 4,000 -> 48,000 a year, weekly 923.08');
  await page.selectOption('.pfc [data-k="step"]', '7'); await page.waitForTimeout(100);
  check((await page.textContent('.pfc-cal-sum')).includes('52 pay dates') && (await page.textContent('.pfc-cal-sum')).includes('Five cheques'), 'paycheck-frequency-converter: weekly schedule has 52 dates and five-cheque months');
  await page.fill('.pfc [data-k="amt"]', '0'); await page.waitForTimeout(100);
  check(!(await page.locator('.pfc-msg').isHidden()) && !/NaN/.test(await page.textContent('.pfc')), 'paycheck-frequency-converter: zero -> friendly message, no NaN');
};
