// #T2052 UK dividend tax
export const path = '/money/uk-dividend-tax/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/uk-dividend-tax/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.dvt ${s}`)).trim();
  check((await t('.dvt-tax')) === '£3,396.25' && (await t('.dvt-net')) === '£6,603.75', 'uk-dividend-tax: 50,000 pay + 10,000 dividends -> £3,396.25 tax');
  await page.fill('.dvt [data-k="other"]', '0');
  check((await t('.dvt-tax')) === '£0.00', 'uk-dividend-tax: 10,000 dividends alone sit in the personal allowance, £0');
  await page.fill('.dvt [data-k="other"]', '20000');
  // PA 12,570 -> other taxable 7,430, dividends 10,000 all basic; 500 allowance -> 9,500 x 10.75% = 1,021.25
  check((await t('.dvt-tax')) === '£1,021.25', 'uk-dividend-tax: basic-rate taxpayer pays 10.75% on 9,500 = £1,021.25');
  await page.fill('.dvt [data-k="other"]', '130000');
  check((await t('.dvt-tax')) === '£3,738.25' && (await t('.dvt-marg')) === '£39.35', 'uk-dividend-tax: 130,000 pay -> additional rate 39.35% on 9,500 = £3,738.25');
  await page.fill('.dvt [data-k="div"]', '300'); await page.fill('.dvt [data-k="other"]', '60000');
  check((await t('.dvt-tax')) === '£0.00', 'uk-dividend-tax: 300 of dividends is under the £500 allowance');
  await page.fill('.dvt [data-k="div"]', '0');
  check((await t('.dvt-err')).length > 0 && !(await page.textContent('.dvt')).includes('NaN'), 'uk-dividend-tax: no dividends gives a message, no NaN');
};
