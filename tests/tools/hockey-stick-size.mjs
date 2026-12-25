// #T1923 Hockey stick size
export const path = '/everyday/hockey-stick-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hockey-stick-size/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.hs ${s}`)).trim();
  check((await t('.hs-big')) === 'Stick about 62 in, flex 85' && (await t('.hs-sub')).includes('Fine range 60 to 64 in') && (await t('.hs-sub')).includes('Class: Senior'), 'hockey-stick-size: 5\'10, 165 lb in shoes -> 62 in, flex 85, senior');
  await page.selectOption('.hs [data-k="wear"]', 'skates');
  check((await t('.hs-big')) === 'Stick about 61 in, flex 85', 'hockey-stick-size: measured in skates -> 61 in');
  await page.selectOption('.hs [data-k="wear"]', 'shoes'); await page.selectOption('.hs [data-k="fit"]', 'short');
  check((await t('.hs-big')).startsWith('Stick about 60 in'), 'hockey-stick-size: shorter fit -> 60 in');
  await page.selectOption('.hs [data-k="fit"]', 'long');
  check((await t('.hs-big')).startsWith('Stick about 64 in'), 'hockey-stick-size: longer fit -> 64 in');
  await page.selectOption('.hs [data-k="fit"]', 'standard'); await page.selectOption('.hs [data-k="unit"]', 'metric');
  await page.fill('.hs [data-k="height"]', '150'); await page.fill('.hs [data-k="weight"]', '40');
  check((await t('.hs-big')) === 'Stick about 52 in, flex 45' && (await t('.hs-sub')).includes('Class: Junior') && (await page.locator('.hs-rows tr.on td').first().textContent()) === 'Junior', 'hockey-stick-size: 150 cm, 40 kg -> 52 in, flex 45, Junior row highlighted');
  await page.fill('.hs [data-k="weight"]', '');
  check((await t('.hs-big')) === 'Stick about 52 in', 'hockey-stick-size: no weight gives length only');
  await page.fill('.hs [data-k="height"]', '20');
  check((await t('.hs-say')).includes('outside') && !(await page.textContent('.hs')).includes('NaN'), 'hockey-stick-size: 20 cm gives a message, no NaN');
};
