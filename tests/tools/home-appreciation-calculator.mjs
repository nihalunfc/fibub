// #T2005 Home appreciation
export const path = '/money/home-appreciation-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/home-appreciation-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ha ${s}`)).trim();
  const set = (k, v) => page.fill(`.ha [data-k="${k}"]`, v);
  check((await t('.ha-big')) === 'About 592,098 after 10 years', 'home-appreciation-calculator: 400,000 at 4% for 10 years = 592,098');
  check((await t('.ha-rows')).includes('462,546') && (await t('.ha-rows')).includes('1.46%') && (await t('.ha-rows')).includes('17.7 years'), 'home-appreciation-calculator: today\'s money 462,546, real growth 1.46%, doubles in 17.7 years');
  await page.evaluate(() => document.querySelectorAll('.ha details').forEach((d) => (d.open = true)));
  check((await page.locator('.ha-tab tbody tr').count()) === 11, 'home-appreciation-calculator: table has years 0 to 10');
  await page.selectOption('.ha [data-k="mode"]', 'cagr');
  check((await t('.ha-big')) === 'Grew 2.66% a year' && (await t('.ha-rows')).includes('406,223') && (await t('.ha-rows')).includes('0.15%'), 'home-appreciation-calculator: 400,000 to 520,000 in 10 years = 2.66% a year, 0.15% after 2.5% inflation');
  await set('b', '300000');
  check((await t('.ha-big')).startsWith('Grew -') && (await t('.ha-rows')).includes('never'), 'home-appreciation-calculator: a fall shows negative growth and no doubling');
  await set('years', '0');
  check((await t('.ha-warn')).includes('years') && !(await t('')).includes('NaN'), 'home-appreciation-calculator: zero years gives a message');
};
