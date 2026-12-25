// #T2013 Golf club length
export const path = '/everyday/golf-club-length/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/golf-club-length/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gl .${s}`)).trim();
  // Man 70 in, wrist-to-floor 34 in -> -1/4 in; driver 45.5 -> 45.25
  check((await t('gl-big')).startsWith('Cut 0.25 in') && (await t('gl-tbl')).includes('45.25 in'), 'golf-club-length: man 70 in, 34 in wrist-to-floor = cut 1/4 in, driver 45.25');
  await page.fill('.gl [data-k="h"]', '66');
  check((await t('gl-big')) === 'Standard length', 'golf-club-length: man 66 in, 34 in = standard');
  await page.fill('.gl [data-k="w"]', '38');
  check((await t('gl-big')).startsWith('Add 1.5 in') && (await t('gl-tbl')).includes('46 in') === false && (await t('gl-tbl')).includes('47 in'), 'golf-club-length: man 66 in, 38 in = add 1.5, driver 47');
  await page.selectOption('.gl [data-k="p"]', 'women'); await page.fill('.gl [data-k="h"]', '64'); await page.fill('.gl [data-k="w"]', '31');
  check((await t('gl-big')).startsWith('Add 0.25 in') && (await t('gl-tbl')).includes('44.25 in'), 'golf-club-length: woman 64 in, 31 in = add 1/4, driver 44.25');
  await page.selectOption('.gl [data-k="wu"]', 'cm'); await page.fill('.gl [data-k="w"]', '78.7');
  check((await t('gl-big')).startsWith('Add 0.25 in'), 'golf-club-length: 78.7 cm = 31 in');
  await page.selectOption('.gl [data-k="p"]', 'junior'); await page.fill('.gl [data-k="h"]', '48');
  check((await t('gl-big')).includes('25.25 in 7-iron'), 'golf-club-length: junior 48 in -> 25.25 in 7-iron');
  await page.fill('.gl [data-k="h"]', '-4');
  check((await t('gl-big')).includes('between 30 and 90') && !(await page.textContent('.gl')).includes('NaN'), 'golf-club-length: negative height gives a message');
};
