// #T1202 Swim pace
import { css, parseTime } from '../../src/lib/everyday/swim.ts';
export const path = '/everyday/swim-pace-calculator/';
export default async ({ page, check, BASE }) => {
  // No browser: time-of-day CSS article (Tuna et al. 2026, doi:10.3390/life16091432), 50 m and 400 m means at 09:00 and 17:00.
  const am = css(265.98, 26.20, 400, 50), pm = css(264.37, 26.14, 400, 50);
  check(am.toFixed(4) === '1.4597' && pm.toFixed(4) === '1.4692' && ((pm / am - 1) * 100).toFixed(2) === '0.65', 'swim-pace-calculator: (no browser) 50/400 CSS 1.4597 -> 1.4692 m/s (+0.65%), paper 1.46 -> 1.47');
  check(Math.abs(css(parseTime('4:25.98'), parseTime('2:08.96')) - am) < 2e-4 && Math.abs(css(parseTime('4:24.37'), parseTime('2:08.24')) - pm) < 2e-4, 'swim-pace-calculator: (no browser) equivalent 200 m times give the same CSS in the on-page box');
  check(css(264.37, 26.20, 400, 50) > am && css(265.98, 26.14, 400, 50) < am, 'swim-pace-calculator: (no browser) a faster 400 raises CSS, a faster 50 lowers it');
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
