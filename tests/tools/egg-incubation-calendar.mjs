// #T2191 Egg incubation calendar
import { schedule, parseYmd, niceDate, addDays, parseDays, checkInputs } from '../../src/lib/everyday/egg-incubation-calendar.ts';
export const path = '/everyday/egg-incubation-calendar/';
export default async ({ page, check, BASE }) => {
  const s = schedule(parseYmd('2026-12-08'), 21, 18, [7, 14]);
  check(niceDate(s[s.length - 1].date) === 'Tue 29 Dec 2026' && s.map((x) => x.day).join() === '0,1,7,14,18,21', 'egg-incubation-calendar: lib: chicken set 8 Dec -> hatch 29 Dec, steps 0,1,7,14,18,21');
  check(niceDate(addDays(parseYmd('2028-02-20'), 21)) === 'Sun 12 Mar 2028' && parseYmd('2026-02-30') === null, 'egg-incubation-calendar: lib: leap year and bad dates');
  check(parseDays('7, 14') .join() === '7,14' && parseDays('7,x') === null && checkInputs(21, 21) !== '', 'egg-incubation-calendar: lib: day lists and limits');
  await page.goto(`${BASE}/everyday/egg-incubation-calendar/`); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => { d.open = true; }));
  const t = async (s) => (await page.textContent(`.eic ${s}`)).trim();
  await page.fill('.eic [data-k="set"]', '2026-12-08');
  check((await t('.eic-big')) === 'Hatch day: Tue 29 Dec 2026', 'egg-incubation-calendar: chicken set 8 Dec -> hatch Tue 29 Dec 2026');
  check((await page.locator('.eic-list li').count()) === 6 && (await t('.eic-list li.lockdown')).includes('Sat 26 Dec 2026'), 'egg-incubation-calendar: 6 steps, lockdown Sat 26 Dec');
  await page.selectOption('.eic [data-k="sp"]', 'quail');
  check((await t('.eic-big')) === 'Hatch day: Fri 25 Dec 2026' && (await page.inputValue('.eic [data-k="lock"]')) === '14', 'egg-incubation-calendar: quail 17 days -> 25 Dec, lockdown day 14');
  await page.selectOption('.eic [data-k="sp"]', 'duck');
  check((await t('.eic-big')) === 'Hatch day: Tue 5 Jan 2027', 'egg-incubation-calendar: duck 28 days crosses the new year -> 5 Jan 2027');
  await page.fill('.eic [data-k="lock"]', '40');
  check((await t('.eic-say')).includes('before the hatch day') && !(await page.textContent('.eic')).includes('NaN'), 'egg-incubation-calendar: bad lockdown day gives a message');
};
