// #T1993 Roof snow load
export const path = '/everyday/roof-snow-load/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/roof-snow-load/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rsl .${s}`)).trim();
  check((await t('rsl-out')) === 'About 15.4 lb per sq ft of roof', 'roof-snow-load: 10 in packed + 12 in fresh -> 15.4 lb per sq ft');
  check((await t('rsl-conv')).includes('0.74 kPa') && (await t('rsl-conv')).includes('75 kg per m'), 'roof-snow-load: 0.74 kPa, 75 kg per m2');
  check((await t('rsl-tot')).includes('18,500 lb'), 'roof-snow-load: 40 x 30 ft roof -> 18,500 lb');
  await page.fill('.rsl [data-k="design"]', '30');
  check((await t('rsl-cmp')).includes('about 51% of the design load') && (await t('rsl-cmp')).includes('Compare with the design load from your building plans or an engineer'), 'roof-snow-load: 51% of a 30 psf design load, engineer wording');
  check((await t('rsl-eq')).includes('72 in of fresh') && (await t('rsl-eq')).includes('6.3 in of ice'), 'roof-snow-load: 30 psf equals 72 in fresh or 6.3 in ice');
  await page.fill('.rsl [data-k="design"]', '15');
  check((await t('rsl-cmp')).includes('103%') && (await t('rsl-cmp')).includes('structural engineer'), 'roof-snow-load: at 103% asks for an engineer');
  check(!/\bis safe\b|\bare safe\b|\bsafe to\b/i.test(await page.textContent('.rsl .rsl-res')), 'roof-snow-load: result never says the roof is safe');
  await page.selectOption('.rsl [data-k="units"]', 'm');
  check((await t('rsl-out')).startsWith('About 0.74 kPa (75 kg per m'), 'roof-snow-load: metric switch keeps the same answer');
  await page.selectOption('.rsl [data-k="units"]', 'us');
  const de = page.locator('.rsl .de'); await de.nth(0).fill('0'); await de.nth(1).fill('0');
  check((await t('rsl-say')).includes('at least one layer') && !(await page.textContent('.rsl')).includes('NaN'), 'roof-snow-load: no depth gives a message, no NaN');
  await de.nth(0).fill('-4');
  check((await t('rsl-say')).includes('0 or more'), 'roof-snow-load: negative depth gives a message');
};
