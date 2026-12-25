// #T1270 Luggage size checker
export const path = '/everyday/luggage-size-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/luggage-size-checker/`); await page.waitForTimeout(500);
  const card = async (name) => (await page.locator('.lsc-list li', { hasText: name }).first().textContent());
  check((await card('Air Canada')).includes('Cabin bagFits'), 'luggage-size-checker: 55x38x22 fits Air Canada cabin');
  check((await card('WestJet')).includes('too big by 2 cm'), 'luggage-size-checker: WestJet 36 cm side is 2 cm over');
  check((await card('Emirates')).includes('too heavy by 1 kg'), 'luggage-size-checker: Emirates 7 kg limit, 1 kg over');
  check((await card('Ryanair')).includes('Not confirmed'), 'luggage-size-checker: unconfirmed airline says Not confirmed');
  await page.fill('.lsc [data-k="kg"]', '');
  check((await card('Emirates')).includes('Fits'), 'luggage-size-checker: no weight entered, size only');
  await page.check('.lsc input[value="in"]');
  check((await page.inputValue('.lsc [data-k="h"]')) === '21.7', 'luggage-size-checker: 55 cm shows as 21.7 in');
  await page.check('.lsc input[value="cm"]');
  await page.fill('.lsc [data-k="h"]', '-3');
  check((await page.textContent('.lsc-say')).includes('Enter the height') && !(await page.textContent('.lsc')).includes('NaN'), 'luggage-size-checker: negative size gives a message');
  await page.fill('.lsc [data-k="h"]', '10'); await page.fill('.lsc [data-k="w"]', '10'); await page.fill('.lsc [data-k="d"]', '10');
  await page.selectOption('.lsc [data-k="region"]', 'India');
  check((await page.locator('.lsc-list li').count()) === 5, 'luggage-size-checker: India filter shows 5 airlines');
};
