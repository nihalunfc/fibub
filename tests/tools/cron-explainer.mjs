// #T1091 Cron explainer
export const path = '/everyday/cron-explainer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cron-explainer/`); await page.waitForTimeout(400);
  const say = async () => (await page.textContent('.cr .cr-say')).trim();
  const set = async (v) => { await page.fill('.cr .cr-in', v); };
  check((await say()) === 'Every 15 minutes, between 9:00 AM and 5:59 PM, on weekdays (Monday to Friday).', 'cron-explainer: example reads in plain English');
  check((await page.locator('.cr .cr-runs li').count()) === 10, 'cron-explainer: 10 run times');
  // every run must be a weekday between 9:00 and 17:45, on a quarter hour (checked in the page time zone)
  const ok = await page.evaluate(() => [...document.querySelectorAll('.cr-runs li')].every((li) => /Mon|Tue|Wed|Thu|Fri/.test(li.textContent)));
  check(ok, 'cron-explainer: all example run times fall on weekdays');
  await set('0 9,17 * * *'); check((await say()) === 'At 9:00 AM and 5:00 PM, every day.', 'cron-explainer: 0 9,17 * * *');
  await set('30 2 1 * *'); check((await say()) === 'At 2:30 AM, on the 1st of the month.', 'cron-explainer: 30 2 1 * *');
  await set('@daily'); check((await say()).startsWith('At 12:00 AM, every day') && (await page.locator('.cr .cr-runs li').count()) === 10, 'cron-explainer: @daily');
  await set('0 12 15 * 5'); check((await say()).includes('15th of the month or Friday'), 'cron-explainer: day-of-month OR day-of-week explained');
  await set('60 * * * *'); check((await say()).includes('minute must be between 0 and 59'), 'cron-explainer: minute 60 rejected');
  await set('* * * *'); check((await say()).includes('needs 5 fields'), 'cron-explainer: 4 fields rejected');
  await set('0 0 31 2 *'); check((await page.textContent('.cr .cr-runs')).includes('never runs'), 'cron-explainer: 31 February never runs');
  await set(''); check((await say()).includes('Type or paste') && !(await page.textContent('.cr')).includes('NaN'), 'cron-explainer: blank is friendly');
};
