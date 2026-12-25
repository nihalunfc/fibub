// #T1230 Party food calculator
export const path = '/everyday/party-food-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/party-food-calculator/`); await page.waitForTimeout(300);
  const row = async (n) => (await page.locator('.pfc tbody tr').nth(n).innerText()).replace(/\s+/g, ' ');
  check((await row(0)).includes('4.1 kg (9.1 lb)') && (await row(3)).includes('27 L (108 servings)') && (await row(4)).includes('13.5 kg'), 'party-food-calculator: 20 adults + 10 children, buffet 3 h -> 4.1 kg mains, 27 L drinks, 13.5 kg ice');
  check((await row(2)).includes('42 pieces'), 'party-food-calculator: 42 dessert pieces');
  await page.selectOption('.pfc [data-k="ty"]', 'snacks'); await page.fill('.pfc [data-k="ch"]', '0'); await page.fill('.pfc [data-k="ad"]', '10'); await page.fill('.pfc [data-k="hr"]', '2'); await page.fill('.pfc [data-k="ex"]', '0');
  check((await row(0)).includes('100 pieces'), 'party-food-calculator: snacks 10 adults 2 h -> 100 pieces (6 + 4 each)');
  await page.check('.pfc [data-k="hot"]');
  check((await row(4)).includes('6.8 kg'), 'party-food-calculator: hot day ice 4.5 x 1.5 = 6.8 kg');
  await page.fill('.pfc [data-k="ad"]', '0');
  check((await page.textContent('.pfc .pfc-say')).includes('at least one guest') && !(await page.textContent('.pfc')).includes('NaN'), 'party-food-calculator: zero guests gives a message, no NaN');
  await page.fill('.pfc [data-k="ad"]', '-3');
  check((await page.textContent('.pfc .pfc-say')).includes('0 or more'), 'party-food-calculator: negative guests gives a message');
};
