// #T1847 Cat age calculator
export const path = '/everyday/cat-age-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cat-age-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cac .${s}`)).trim();
  check((await t('cac-human')) === 'About 36 human years' && (await t('cac-stage')) === 'Life stage: Young adult', 'cat-age-calculator: 5 years = 36, young adult');
  await page.fill('.cac [data-k="y"]', '1'); await page.fill('.cac [data-k="m"]', '0');
  check((await t('cac-human')) === 'About 15 human years' && (await t('cac-stage')).includes('Young adult'), 'cat-age-calculator: 1 year = 15');
  await page.fill('.cac [data-k="y"]', '0'); await page.fill('.cac [data-k="m"]', '6');
  check((await t('cac-human')) === 'About 10 human years' && (await t('cac-stage')).includes('Kitten'), 'cat-age-calculator: 6 months = 10, kitten');
  await page.fill('.cac [data-k="y"]', '12'); await page.fill('.cac [data-k="m"]', '0');
  check((await t('cac-human')) === 'About 64 human years' && (await t('cac-stage')).includes('Senior'), 'cat-age-calculator: 12 years = 64, senior');
  await page.selectOption('.cac [data-k="out"]', 'out');
  check((await t('cac-out-note')).includes('Outdoor cats'), 'cat-age-calculator: outdoor note');
  await page.fill('.cac [data-k="y"]', '-2');
  check((await t('cac-note')).includes('not below 0') && !(await page.textContent('.cac')).includes('NaN'), 'cat-age-calculator: negative gives a message, no NaN');
  await page.fill('.cac [data-k="y"]', '0'); await page.fill('.cac [data-k="m"]', '0');
  check((await t('cac-note')).includes('at least 1 month'), 'cat-age-calculator: zero age message');
};
