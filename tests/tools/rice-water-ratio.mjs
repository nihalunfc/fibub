// #T2008 Rice water ratio
export const path = '/everyday/rice-water-ratio/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rice-water-ratio/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rw .${s}`)).trim();
  // 4 people x 1/2 cup = 2 cups of white rice; stovetop 2:1 = 4 cups water = 960 ml; salt 1/2 tsp a cup = 1 tsp
  check((await t('rw-big')) === '2 cups rice, 4 cups water', 'rice-water-ratio: 2 cups white rice need 4 cups water in a pot');
  const list = await t('rw-list');
  check(list.includes('about 380 g') && list.includes('about 960 ml') && list.includes('about 1 teaspoon') && list.includes('15 to 18 minutes') && list.includes('about 6 cups cooked'), 'rice-water-ratio: 380 g, 960 ml, 1 tsp salt, 15 to 18 min, 6 cups cooked');
  await page.selectOption('.rw [data-k="method"]', 'pressure');
  check((await t('rw-big')) === '2 cups rice, 2 cups water', 'rice-water-ratio: pressure cooker 1 to 1');
  await page.selectOption('.rw [data-k="rice"]', 'brown'); await page.selectOption('.rw [data-k="method"]', 'stove');
  check((await t('rw-big')) === '2 cups rice, 4 1/2 cups water' && (await t('rw-list')).includes('40 to 45 minutes'), 'rice-water-ratio: brown 2.25 to 1 = 4 1/2 cups, 40 to 45 min');
  await page.fill('.rw [data-k="cups"]', '1.5');
  check((await t('rw-big')) === '1 1/2 cups rice, 3 3/8 cups water', 'rice-water-ratio: exact 1.5 cups brown = 3 3/8 cups water');
  await page.fill('.rw [data-k="cups"]', '-2');
  check((await t('rw-big')).includes('above 0') && !(await page.textContent('.rw')).includes('NaN'), 'rice-water-ratio: negative cups gives a message');
  await page.fill('.rw [data-k="cups"]', ''); await page.fill('.rw [data-k="people"]', '0');
  check((await t('rw-big')).includes('number of people'), 'rice-water-ratio: 0 people gives a message');
};
