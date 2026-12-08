// #T2027 Dog crate size
export const path = '/everyday/dog-crate-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dog-crate-size/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.dcs .${s}`)).trim();
  check((await t('dcs-big')) === 'Get a 42 inch crate' && (await t('dcs-need')).includes('at least 33 in long and 26 in high'), 'dog-crate-size: 30 x 23 in + 3 -> needs 33 x 26 -> 42 in crate');
  await page.fill('.dcs [data-k="wt"]', '65');
  check((await t('dcs-wt')).includes('36 in crate') && (await t('dcs-wt')).includes('tall for its weight'), 'dog-crate-size: 65 lb weight chart says 36 in');
  await page.evaluate(() => document.querySelectorAll('.dcs details').forEach((d) => (d.open = true)));
  await page.fill('.dcs [data-k="pl"]', '14');
  check((await t('dcs-div')).includes('usable length is 17 in') && (await t('dcs-div')).includes('25 in'), 'dog-crate-size: puppy 14 in -> divider at 17 in');
  await page.fill('.dcs [data-k="add"]', '2');
  check((await t('dcs-need')).includes('at least 32 in long'), 'dog-crate-size: extra room 2 -> 32 in');
  await page.selectOption('.dcs [data-k="unit"]', 'cm');
  check((await page.inputValue('.dcs [data-k="len"]')) === '76.2' && (await t('dcs-big')) === 'Get a 36 inch crate', 'dog-crate-size: switching to cm converts 30 in to 76.2 cm');
  await page.fill('.dcs [data-k="len"]', '0');
  check((await t('dcs-say')).includes('more than 0') && !(await page.textContent('.dcs')).includes('NaN'), 'dog-crate-size: zero length gives a message, no NaN');
};
