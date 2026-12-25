// #T1540 Ring size
export const path = '/everyday/ring-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ring-size/`); await page.waitForTimeout(400);
  const row = async (name) => (await page.locator('.rs .rs-res tr', { hasText: name }).first().locator('td').nth(1).textContent()).trim();
  check((await row('US')) === '7' && (await row('UK')) === 'N 1/2' && (await row('EU')) === '54' && (await row('India')) === '14' && (await row('Japan')) === '14', 'ring-size: 54.4 mm -> US 7, UK N 1/2, EU 54, India 14, Japan 14');
  await page.selectOption('.rs .rs-mode', 'd'); await page.fill('.rs .rs-in', '17.3');
  check((await row('US')) === '7' && (await row('Circumference')).startsWith('54.3'), 'ring-size: inner diameter 17.3 mm -> US 7, 54.3 mm around');
  await page.selectOption('.rs .rs-mode', 'c'); await page.fill('.rs .rs-in', '51.9');
  check((await row('US')) === '6' && (await row('UK')) === 'L 1/2', 'ring-size: 51.9 mm -> US 6, UK L 1/2');
  await page.fill('.rs .rs-in', '64.6');
  check((await row('India')) === '25' && (await row('Japan')) === '23', 'ring-size: 64.6 mm (US 11) -> India 25, Japan 23 (Japan is not linear)');
  await page.selectOption('.rs .rs-unit', 'in'); await page.fill('.rs .rs-in', '2');
  check((await row('EU')) === '51', 'ring-size: 2 inches around -> EU 51');
  check((await page.locator('.rs .rs-tbl tbody tr').count()) === 21 && (await page.locator('.rs .rs-tbl tr.now').count()) === 1, 'ring-size: chart has 21 rows with one highlighted');
  await page.fill('.rs .rs-in', '-3');
  check((await page.textContent('.rs .rs-say')).includes('above 0') && !(await page.textContent('.rs')).includes('NaN'), 'ring-size: negative gives a message');
  await page.fill('.rs .rs-in', '500');
  check((await page.textContent('.rs .rs-say')).includes('outside the usual'), 'ring-size: huge value gives a message');
};
