// #T1991 Heating oil tank
export const path = '/everyday/heating-oil-tank/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/heating-oil-tank/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ho .${s}`)).trim();
  check((await t('ho-left')).startsWith('About 138 gallons left (50% full)'), 'heating-oil-tank: 275 gal oval, gauge 1/2 -> 137.5 gal, 50% full');
  check((await t('ho-days')).includes('lasts about 46 days') && (await t('ho-order')).includes('in about 29 days'), 'heating-oil-tank: 3 gal a day -> 46 days, order in 29');
  await page.selectOption('.ho [data-k="gauge"]', '0.25');
  check((await t('ho-left')).startsWith('About 58 gallons left (21% full)'), 'heating-oil-tank: gauge 1/4 on an oval is only 58 gal (21%)');
  check((await t('ho-order')).includes('in about 3 days'), 'heating-oil-tank: 58 gal with a 50 gal order line -> order in about 3 days');
  await page.selectOption('.ho [data-k="tank"]', 'oval330');
  check((await t('ho-left')).startsWith('About 70 gallons left'), 'heating-oil-tank: 330 gal oval at 1/4 -> 70 gal');
  await page.selectOption('.ho [data-k="mode"]', 'stick'); await page.fill('.ho [data-k="depth"]', '33');
  check((await t('ho-left')).startsWith('About 275 gallons left') === false && (await t('ho-left')).includes('% full'), 'heating-oil-tank: dipstick mode works');
  await page.fill('.ho [data-k="depth"]', '60');
  check((await t('ho-say')).includes('deeper than the tank') && !(await page.textContent('.ho')).includes('NaN'), 'heating-oil-tank: depth beyond the tank gives a message, no NaN');
  await page.selectOption('.ho [data-k="tank"]', 'hcyl'); await page.fill('.ho [data-k="depth"]', '13.5');
  check((await t('ho-left')).startsWith('About 74 gallons left (50% full)'), 'heating-oil-tank: 27 x 60 in horizontal round tank at half depth -> 74 gal');
  await page.fill('.ho [data-k="use"]', '0');
  check((await t('ho-days')).includes('Type how much oil'), 'heating-oil-tank: zero use gives a message');
};
