// #T1265 Gift budget planner
export const path = '/money/gift-budget-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/gift-budget-planner/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gbp .gbp-${s}`)).trim();
  check((await t('main')) === 'Spent 67 of 150' && (await t('sub')).includes('Left of overall budget: 83') && (await t('sub')).includes('Planned for people: 115'), 'gift-budget-planner: defaults spent 67 of 150, 83 left, 115 planned');
  check((await t('flag')).includes('Nobody is over'), 'gift-budget-planner: nobody over at first');
  await page.locator('.gbp-card').nth(1).locator('[data-f="spent"]').fill('55');
  check((await t('flag')).includes('Dad by 15') && (await t('main')) === 'Spent 122 of 150', 'gift-budget-planner: Dad 55 vs 40 flagged over by 15; spent 122');
  await page.click('.gbp-add'); check((await page.locator('.gbp-card').count()) === 4, 'gift-budget-planner: add person gives 4 cards');
  await page.fill('.gbp [data-k="total"]', '100');
  check((await t('sub')).includes('(over budget)'), 'gift-budget-planner: total 100 < spent 122 shows over budget');
  const dl = page.waitForEvent('download'); await page.click('.gbp-csv'); const d = await dl;
  const fs = await import('node:fs'); const txt = fs.readFileSync(await d.path(), 'utf8');
  check(txt.includes('"Dad",40,55,-15') && txt.includes('Overall budget'), 'gift-budget-planner: CSV has Dad row with left -15');
  await page.check('.gbp [data-k="keep"]');
  check((await page.evaluate(() => localStorage.getItem('fibub-gift-budget-v1'))) !== null, 'gift-budget-planner: ticking keep saves');
  page.once('dialog', (x) => x.accept()); await page.click('.gbp-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-gift-budget-v1'))) === null && (await page.locator('.gbp-card').count()) === 0 && !(await page.textContent('.gbp')).includes('NaN'), 'gift-budget-planner: clear removes list and saved copy');
};
