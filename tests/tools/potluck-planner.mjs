// #T2203 Potluck planner
export const path = '/everyday/potluck-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/potluck-planner/`); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => { d.open = true; }));
  const t = async (s) => (await page.textContent(`.pp .${s}`)).trim();
  // 20 guests, 8 per dish: mains 20 -> 3 dishes, sides 30 -> 4, desserts 20 -> 3, drinks 30 -> 4 = 14
  check((await t('pp-big')) === 'Ask for about 14 dishes for 20 guests; 14 still to fill.', 'potluck: 20 guests -> 14 dishes');
  const row = page.locator('.pp .pp-row').first();
  await row.locator('[data-r="who"]').fill('Asha'); await row.locator('[data-r="dish"]').fill('Lasagne');
  await row.locator('[data-t="Vegetarian"]').check();
  check((await t('pp-big')).includes('13 still to fill') && (await page.textContent('.pp .pp-tbl tbody tr')).includes('1 dishes, 8 servings'), 'potluck: one main signed up -> 13 to fill');
  check((await t('pp-diet')).includes('Vegetarian 1'), 'potluck: vegetarian tag counted');
  await page.fill('.pp [data-k="guests"]', '8');
  check((await t('pp-big')).startsWith('Ask for about 6 dishes'), 'potluck: 8 guests -> 1 main, 2 sides, 1 dessert, 2 drinks = 6');
  await page.fill('.pp [data-k="guests"]', '0');
  check((await t('pp-big')).includes('whole number') && !(await page.textContent('.pp')).includes('NaN'), 'potluck: 0 guests gives a message');
  await page.fill('.pp [data-k="guests"]', '8');
  check((await page.evaluate(() => localStorage.getItem('fibub-potluck-v1'))) === null, 'potluck: nothing stored until the box is ticked');
  await page.check('.pp [data-k="keep"]');
  check((await page.evaluate(() => localStorage.getItem('fibub-potluck-v1'))) !== null, 'potluck: ticking the box keeps the sheet');
  await page.click('.pp .pp-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-potluck-v1'))) === null, 'potluck: Clear removes it');
};
