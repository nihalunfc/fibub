// #T2024 Quarter mile
export const path = '/vehicles/quarter-mile-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/quarter-mile-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.qm .${s}`)).trim();
  const set = async (k, v) => { await page.fill(`.qm [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  check((await t('qm-big')).startsWith('About 12.95 s at 105 mph'), `quarter-mile-calculator: Hale 3300 lb 300 hp (${await t('qm-big')})`);
  check((await t('qm-rows')).includes('5.6 s'), 'quarter-mile-calculator: rough 0-60 5.6 s');
  await page.selectOption('.qm [data-k="m"]', 'fox');
  check((await t('qm-big')).startsWith('About 13.94 s at 103 mph'), `quarter-mile-calculator: Fox 13.94 s (${await t('qm-big')})`);
  await set('w', '3900'); await set('p', '500');
  check((await t('qm-big')).startsWith('About 12.43 s'), 'quarter-mile-calculator: Fox 3900 lb 500 hp = 12.43 s');
  await page.selectOption('.qm [data-k="m"]', 'hale'); await set('w', '3300'); await page.selectOption('.qm [data-k="mode"]', 'hp'); await set('et', '13');
  check((await t('qm-big')).startsWith('About 297 hp'), `quarter-mile-calculator: 13.0 s at 3300 lb needs about 297 hp (${await t('qm-big')})`);
  await set('et', '2');
  check(!/NaN/.test(await page.textContent('.qm')) && (await t('qm-warn')).includes('between 5 and 40'), 'quarter-mile-calculator: 2 s gives a message');
};
