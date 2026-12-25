// #T2242 Capsule wardrobe planner
export const path = '/everyday/capsule-wardrobe-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/capsule-wardrobe-planner/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.cw .${s}`)).trim();
  // 5 tops x 3 bottoms x 2 shoes x (2 layers + none) = 90
  check((await t('cw-big')) === '90 outfits' && (await t('cw-mean')).includes('(30 without a layer)'), 'capsule: 5x3x2x3 = 90 outfits, 30 without layers');
  await page.fill('.cw [data-k="dresses"]', '1');
  check((await t('cw-big')) === '96 outfits' && (await t('cw-work')).includes('(5 tops × 3 bottoms + 1 dresses)'), 'capsule: one dress adds (15+1) x 2 x 3 = 96');
  await page.fill('.cw [data-k="shoes"]', '0');
  check((await t('cw-big')) === '0 outfits' && (await t('cw-mean')).includes('shoes'), 'capsule: no shoes gives 0 and a message');
  await page.fill('.cw [data-k="shoes"]', '-2');
  check((await t('cw-big')).includes('whole numbers') && !(await page.textContent('.cw')).includes('NaN'), 'capsule: negative gives a message');
  await page.fill('.cw [data-k="shoes"]', '2');
  check((await t('cw-sum')).includes('18 pieces') && (await t('cw-sum')).includes('348 outfits'), 'capsule: spring list = 18 pieces, 348 outfits');
  await page.click('.cw .cw-use');
  check((await page.inputValue('.cw [data-k="tops"]')) === '7' && (await t('cw-big')) === '348 outfits', 'capsule: use list numbers fills the counter');
  await page.selectOption('.cw [data-k="season"]', 'winter');
  check((await t('cw-sum')).includes('19 pieces') && (await t('cw-sum')).includes('396 outfits') && (await t('cw-title')).includes('Winter'), 'capsule: winter list = 19 pieces, 396 outfits');
  await page.click('.cw .cw-list li >> nth=0 >> input[type=checkbox]');
  check((await t('cw-sum')).includes('You have 1 of'), 'capsule: ticking counts');
  check((await page.evaluate(() => localStorage.getItem('fibub-capsule-v1'))) === null, 'capsule: nothing stored until the box is ticked');
  await page.check('.cw [data-k="keep"]');
  await page.reload(); await page.waitForTimeout(400);
  check((await page.inputValue('.cw [data-k="season"]')) === 'winter' && (await t('cw-sum')).includes('You have 1 of'), 'capsule: kept list is back after reload');
  await page.click('.cw .cw-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-capsule-v1'))) === null && !(await page.isChecked('.cw [data-k="keep"]')), 'capsule: Clear removes it');
};
