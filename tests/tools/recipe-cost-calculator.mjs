// #T2243 Recipe cost calculator
export const path = '/everyday/recipe-cost-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/recipe-cost-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.rc .${s}`)).trim();
  // Cookies: ingredients 5.04 + 1.20 = 6.24 batch, / 24 = 0.26, x 2.5 = 0.65
  check((await t('rc-big')) === '$0.26 per serving · sell at $0.65', 'recipe-cost: cookies 0.26 per piece, sell at 0.65');
  check((await t('rc-mean')).includes('$6.24') && (await t('rc-mean')).includes('$15.60') && (await t('rc-mean')).includes('40%'), 'recipe-cost: batch 6.24, takings 15.60, food cost 40%');
  const rows = await page.locator('.rc .rc-tbl tbody tr').allTextContents();
  check(rows[0].includes('$0.42') && rows[4].includes('$2.06'), 'recipe-cost: flour 0.42, chips 2.06');
  await page.fill('.rc [data-k="markup"]', '100'); await page.selectOption('.rc [data-k="round"]', '0.5');
  check((await t('rc-big')).endsWith('sell at $1.00'), 'recipe-cost: 0.26 x 2 = 0.52 rounds up to 1.00 at 0.50 steps');
  await page.selectOption('.rc .rc-row >> nth=0 >> [data-r="usedUnit"]', 'cup');
  check((await t('rc-row .rc-err')).includes('same kind of unit') && (await t('rc-work')).includes('1 ingredient is left out'), 'recipe-cost: kg vs cup flags a unit mismatch');
  await page.fill('.rc [data-k="servings"]', '0');
  check((await t('rc-big')).includes('more than 0') && !(await page.textContent('.rc')).includes('NaN'), 'recipe-cost: 0 servings gives a message');
  await page.fill('.rc [data-k="servings"]', '24');
  check((await page.evaluate(() => localStorage.getItem('fibub-recipe-cost-v1'))) === null, 'recipe-cost: nothing stored until the box is ticked');
  await page.check('.rc [data-k="keep"]');
  check((await page.evaluate(() => localStorage.getItem('fibub-recipe-cost-v1'))) !== null, 'recipe-cost: ticking keeps it');
  await page.click('.rc .rc-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-recipe-cost-v1'))) === null && (await t('rc-big')).endsWith('sell at $0.65'), 'recipe-cost: Clear removes it and restores the example');
};
