// #T1202 Swim pace
export const path = '/everyday/swim-pace-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/swim-pace-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.sw .${c}`)).trim();
  check((await t('sw-pace')).startsWith('2:00 per 100 m'), 'swim-pace-calculator: 1500 m in 30:00 = 2:00 per 100 m');
  check((await t('sw-css')).startsWith('CSS pace 1:35 per 100 m') && (await t('sw-css')).includes('1.053 m/s'), 'swim-pace-calculator: CSS from 6:00 and 2:50 = 1:35, 1.053 m/s');
  check((await t('sw-swolf')).startsWith('SWOLF 50 '), 'swim-pace-calculator: 18 strokes + 32 s = SWOLF 50');
  check((await t('sw-int')).includes('Each rep 1:35.0') && (await t('sw-int')).includes('leave every 1:50.0') && (await t('sw-int')).includes('1,000 m in 18:05'), 'swim-pace-calculator: 10 x 100 at 1:35 + 15 s rest -> send-off 1:50, set 18:05');
  await page.selectOption('.sw [data-k="u"]', 'y');
  check((await t('sw-css')).includes('about 1:44 per 100 m'), 'swim-pace-calculator: yards: CSS 1:35 per 100 yd = 1:44 per 100 m');
  await page.fill('.sw [data-k="t4"]', '2:00');
  check((await t('sw-css')).includes('400 time must be longer') && !(await page.textContent('.sw')).includes('NaN'), 'swim-pace-calculator: 400 faster than 200 gives a message');
  await page.fill('.sw [data-k="d"]', '0');
  check((await t('sw-pace')).includes('more than 0'), 'swim-pace-calculator: zero distance gives a message');
};
