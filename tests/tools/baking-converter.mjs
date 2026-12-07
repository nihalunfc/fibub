// #T1121 Baking converter
export const path = '/everyday/baking-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baking-converter/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bk .${s}`)).trim();
  const b = await t('bk-butter');
  check(b.includes('8 tablespoons') && b.includes('0.5 cups') && b.includes('113 grams'), 'baking-converter: 1 stick = 8 tbsp, 0.5 cup, 113 g');
  check((await t('bk-egg')).includes('99.8 g') && (await t('bk-egg')).includes('2.3 medium'), 'baking-converter: 2 large eggs = 99.8 g = 2.3 medium');
  check((await t('bk-yeast')).includes('Fresh (compressed) yeast: 30 g') && (await t('bk-yeast')).includes('Instant (fast-action) yeast: 7.5 g'), 'baking-converter: 10 g active dry = 30 g fresh = 7.5 g instant');
  check((await t('bk-swap')).includes('1/2 tsp baking soda + 1 tsp cream of tartar'), 'baking-converter: 2 tsp powder = 1/2 tsp soda + 1 tsp cream of tartar');
  await page.selectOption('.bk [data-k="sw"]', 's'); await page.fill('.bk [data-k="sa"]', '1');
  check((await t('bk-swap')).includes('3 tsp baking powder'), 'baking-converter: 1 tsp soda ~ 3 tsp powder');
  await page.fill('.bk [data-k="bamt"]', '0');
  check((await t('bk-butter')).includes('more than 0') && !(await page.textContent('.bk')).includes('NaN'), 'baking-converter: zero butter gives a message, no NaN');
};
