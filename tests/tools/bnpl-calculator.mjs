// #T1168 BNPL cost
export const path = '/money/bnpl-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/bnpl-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bn .${s}`)).trim();
  check((await t('bn-big')) === 'No extra cost with these numbers' && (await t('bn-apr')).includes('0%'), 'bnpl-calculator: pay in 4 is free, APR 0%');
  check((await page.locator('.bn .bn-t tbody tr').count()) === 4 && (await t('bn-say')).startsWith('You pay 200.00 in total'), 'bnpl-calculator: 4 payments, total 200');
  check((await t('bn-card')).includes('about 2.88 in interest'), 'bnpl-calculator: card comparison 2.88');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.bn [data-k="uf"]', '10');
  check((await t('bn-big')) === 'This plan costs 10.00 extra' && (await t('bn-say')).includes('5% more') && (await t('bn-apr')).includes('147.1%'), 'bnpl-calculator: 10 fee -> 210 total, 147.1% APR');
  await page.fill('.bn [data-k="uf"]', '0'); await page.fill('.bn [data-k="late"]', '1');
  check((await t('bn-apr')).includes('78.2%'), 'bnpl-calculator: one 7 late fee -> 78.2% APR');
  await page.fill('.bn [data-k="late"]', '0');
  await page.click('.bn [data-p="6"]');
  check((await t('bn-say')).startsWith('You pay 208.72 in total') && (await t('bn-apr')).includes('16.1%'), 'bnpl-calculator: 6 months at 15% -> 208.72, 16.1%');
  await page.fill('.bn [data-k="uf"]', '10');
  check((await t('bn-card')).includes('about 14.38 in interest'), 'bnpl-calculator: an upfront fee is not principal, card comparison stays 14.38');
  await page.fill('.bn [data-k="uf"]', '0');
  await page.fill('.bn [data-k="price"]', '0');
  check((await t('bn-say')).includes('more than 0') && !(await page.textContent('.bn')).includes('NaN'), 'bnpl-calculator: price 0 gives a message, no NaN');
};
