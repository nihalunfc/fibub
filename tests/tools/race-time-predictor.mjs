// #T1201 Race predictor
import { riegel, cameron, fmtTime } from '../../src/lib/everyday/racepredict.ts';
export const path = '/everyday/race-time-predictor/';
export default async ({ page, check, BASE }) => {
  // No browser: Valencia Marathon article (Oficial-Casado et al. 2026, doi:10.3389/fphys.2025.1718298), Model 1 = 2.28 x half - 701.85 s (+329.59 s men).
  const HM = 21097.5, MAR = 42195, model1 = (h, male) => 2.28 * h - 701.85 + (male ? 329.59 : 0);
  check(fmtTime(riegel(6300, HM, MAR)) === '3:38:55' && fmtTime(cameron(6300, HM, MAR)) === '3:43:08', 'race-time-predictor: (no browser) 1:45:00 half -> marathon 3:38:55 Riegel, 3:43:08 Cameron');
  check(riegel(1, HM, MAR).toFixed(4) === '2.0849' && cameron(1, HM, MAR).toFixed(4) === '2.1250', 'race-time-predictor: (no browser) half-to-marathon factors 2.0849 (Riegel 1.06) and 2.1250 (Cameron)');
  check(fmtTime(model1(6300, 0)) === '3:47:42' && Math.abs(riegel(6300, HM, MAR, 1.117) - model1(6300, 0)) < 30, 'race-time-predictor: (no browser) exponent 1.117 lands within 30 s of Valencia Model 1 for a 1:45 woman (3:47:42)');
  check(fmtTime(riegel(6300, HM, MAR, 1.12)) === '3:48:13' && fmtTime(riegel(6300, HM, MAR, 1.15)) === '3:53:01', 'race-time-predictor: (no browser) 1:45 half at exponent 1.12 -> 3:48:13, at 1.15 -> 3:53:01');
  await page.goto(`${BASE}/everyday/race-time-predictor/`); await page.waitForTimeout(400);
  const row = async (name) => (await page.locator('.rp tbody tr', { hasText: new RegExp('^' + name) }).first().textContent());
  // 10 km in 50:00: Riegel half 1:50:19, Cameron half 1:50:14, marathon 3:50:01 / 3:54:16
  let r = await row('Half marathon');
  check(r.includes('1:50:19') && r.includes('1:50:14'), 'race-time-predictor: 50:00 10k -> half 1:50:19 Riegel, 1:50:14 Cameron');
  r = await row('Marathon'); check(r.includes('3:50:01') && r.includes('3:54:16'), 'race-time-predictor: marathon 3:50:01 / 3:54:16');
  r = await row('5 km'); check(r.includes('23:59') && r.includes('4:48'), 'race-time-predictor: 5 km 23:59 at 4:48 per km');
  await page.fill('.rp [data-k="k"]', '1.08');
  r = await row('Marathon'); check(r.includes('3:56:44'), 'race-time-predictor: exponent 1.08 makes the marathon 3:56:44');
  await page.fill('.rp [data-k="k"]', '1.06');
  await page.fill('.rp [data-k="time"]', '0');
  check((await page.textContent('.rp-say')).includes('more than 0') && !(await page.textContent('.rp')).includes('NaN'), 'race-time-predictor: zero time gives a message, no NaN');
  await page.fill('.rp [data-k="time"]', '1:40:00'); await page.selectOption('.rp [data-k="race"]', 'half');
  r = await row('10 km'); check(r.includes('45:19'), 'race-time-predictor: 1:40:00 half -> 10 km 45:19');
  await page.selectOption('.rp [data-k="race"]', 'custom'); await page.fill('.rp [data-k="cd"]', '-3');
  check((await page.textContent('.rp-say')).includes('more than 0'), 'race-time-predictor: negative distance gives a message');
};
