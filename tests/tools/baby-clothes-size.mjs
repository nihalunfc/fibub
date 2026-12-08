// #T2007 Baby clothes size
export const path = '/everyday/baby-clothes-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-clothes-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bc .${s}`)).trim();
  check((await t('bc-us')) === 'US 6-9M' && (await t('bc-more')).includes('EU: size 74'), 'baby-clothes-size: 6 months = 6-9M, EU 74');
  await page.fill('.bc [data-k="h"]', '74');
  check((await t('bc-us')) === 'US 9-12M' && (await t('bc-up')).includes('12-18M'), 'baby-clothes-size: 74 cm is above 72 so 9-12M, near top so 12-18M noted');
  await page.selectOption('.bc [data-k="hu"]', 'in'); await page.fill('.bc [data-k="h"]', '28');
  check((await t('bc-us')) === 'US 6-9M' && (await t('bc-more')).includes('age, height'), 'baby-clothes-size: 28 in = 71.1 cm fits 6-9M');
  await page.fill('.bc [data-k="age"]', '30'); await page.fill('.bc [data-k="h"]', '');
  check((await t('bc-us')) === 'US 2T', 'baby-clothes-size: 30 months = 2T');
  await page.fill('.bc [data-k="age"]', ''); await page.fill('.bc [data-k="w"]', '9.4');
  check((await t('bc-us')) === 'US 9-12M', 'baby-clothes-size: 9.4 kg = 20.7 lb is above 20 lb so 9-12M');
  await page.fill('.bc [data-k="h"]', '300');
  check((await t('bc-us')).includes('no more than 130') && !(await page.textContent('.bc')).includes('NaN'), 'baby-clothes-size: 300 cm gives a message');
  await page.fill('.bc [data-k="h"]', ''); await page.fill('.bc [data-k="w"]', '');
  check((await t('bc-us')).includes('Type an age'), 'baby-clothes-size: blank gives a message');
  check((await page.locator('.bc-tbl tbody tr').count()) === 11, 'baby-clothes-size: chart has 11 rows');
};
