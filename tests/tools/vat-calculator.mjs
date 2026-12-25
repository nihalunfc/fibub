// #T1545 VAT calculator
export const path = '/money/vat-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/vat-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.vc ${s}`)).trim();
  check((await t('.vc-say')) === 'Net £100.00 + VAT £20.00 = Gross £120.00', 'vat-calculator: 100 + 20% = 120');
  await page.selectOption('.vc [data-k="mode"]', 'remove'); await page.fill('.vc .vc-line .a', '120');
  check((await t('.vc-say')) === 'Net £100.00 + VAT £20.00 = Gross £120.00', 'vat-calculator: remove 20% from 120 -> net 100');
  await page.selectOption('.vc .vc-line .r', '5'); await page.fill('.vc .vc-line .a', '105');
  check((await t('.vc-say')) === 'Net £100.00 + VAT £5.00 = Gross £105.00', 'vat-calculator: remove 5% from 105');
  await page.selectOption('.vc [data-k="mode"]', 'add');
  await page.click('.vc .vc-add');
  await page.locator('.vc .vc-line').nth(1).locator('.a').fill('49.99');
  await page.locator('.vc .vc-line').nth(0).locator('.a').fill('100');
  await page.locator('.vc .vc-line').nth(1).locator('.r').selectOption('5');
  // line 1: 100 @5% = 5.00; line 2: 49.99 @5% = 2.50 (2.4995 rounds up) -> net 149.99, vat 7.50
  check((await t('.vc-say')) === 'Net £149.99 + VAT £7.50 = Gross £157.49', 'vat-calculator: two lines add up (149.99 + 7.50)');
  await page.selectOption('.vc [data-k="region"]', 'de');
  check((await page.locator('.vc .vc-line').nth(0).locator('.r').inputValue()) === '19' && (await t('.vc-src')).includes('europa.eu'), 'vat-calculator: Germany 19% with source');
  await page.locator('.vc .vc-line').nth(0).locator('.a').fill('-5');
  check((await t('.vc-say')).includes('negative') && !(await page.textContent('.vc')).includes('NaN'), 'vat-calculator: negative amount gives a message');
  await page.locator('.vc .vc-line').nth(1).locator('.x').click();
  await page.locator('.vc .vc-line').nth(0).locator('.a').fill('0');
  check((await t('.vc-tbl tfoot')).includes('0.00'), 'vat-calculator: zero amount gives zero VAT');
};
