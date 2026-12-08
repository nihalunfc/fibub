// #T2233 Stain removal guide
export const path = '/everyday/stain-removal-guide/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/stain-removal-guide/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.srg .${s}`)).trim();
  check((await t('srg-big')) === 'Coffee or tea on cotton, linen, denim' && (await t('srg-steps')).includes('Flush with cool water') && (await t('srg-never')).includes('chlorine bleach with ammonia'), 'stain: default coffee on cotton shows steps and the bleach + ammonia warning');
  await page.click('.srg [data-stain="blood"]');
  check((await t('srg-steps')).includes('soak in cold water') && (await t('srg-never')).includes('Never use hot water on blood'), 'stain: blood = cold water, never hot');
  await page.selectOption('.srg .srg-fab', 'silk');
  await page.click('.srg [data-stain="wine"]');
  check((await t('srg-steps')).includes('never chlorine bleach on this fabric') && (await t('srg-fab-notes')).includes('No chlorine bleach on silk'), 'stain: wine on silk swaps in no chlorine bleach');
  await page.selectOption('.srg .srg-fab', 'dryclean');
  check(await page.isVisible('.srg .srg-flag') && (await t('srg-flag')).includes('Dry clean only') && (await t('srg-steps')).includes('dry cleaner'), 'stain: dry clean only is flagged');
  await page.selectOption('.srg .srg-fab', 'acetate');
  await page.click('.srg [data-stain="nail"]');
  check(!(await t('srg-steps')).includes('Dab nail polish remover') && (await t('srg-never')).includes('acetone'), 'stain: nail polish on acetate never uses remover');
  await page.fill('.srg .srg-q', 'haldi');
  check((await t('srg-big')).startsWith('Mustard or turmeric') && (await page.locator('.srg .srg-chip:visible').count()) === 1, 'stain: search "haldi" finds mustard or turmeric');
  await page.fill('.srg .srg-q', 'zzzz');
  check(await page.isVisible('.srg .srg-none'), 'stain: no match shows a message');
};
