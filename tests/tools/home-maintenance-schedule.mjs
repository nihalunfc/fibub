// #T1619 Home maintenance schedule
export const path = '/everyday/home-maintenance-schedule/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/home-maintenance-schedule/`); await page.waitForTimeout(300);
  const rowsN = () => page.locator('.hm .hm-rows tr').count();
  check((await rowsN()) === 11, 'home-maintenance-schedule: 11 default tasks listed');
  check((await page.textContent('.hm .hm-say')).includes('11 tasks: 11 overdue or due today'), 'home-maintenance-schedule: blank last-done = due today');
  // Smoke alarm test, last done 2020-01-10, every 1 month -> next 2020-02-10, long overdue
  await page.fill('.hm .hm-item:first-child [data-f="last"]', '2020-01-10');
  check((await page.locator('.hm .hm-rows tr[data-due="2020-02-10"].k-overdue').count()) === 1, 'home-maintenance-schedule: last done 2020-01-10 + 1 month = 2020-02-10, overdue');
  // 31 Jan + 1 month ends on the last day of February
  await page.fill('.hm .hm-item:first-child [data-f="last"]', '2027-01-31');
  check((await page.locator('.hm .hm-rows tr[data-due="2027-02-28"].k-later').count()) === 1, 'home-maintenance-schedule: 31 Jan + 1 month = 28 Feb');
  // Remove, add, edge cases
  await page.click('.hm .hm-item:first-child .hm-del');
  check((await rowsN()) === 10, 'home-maintenance-schedule: Remove drops a task');
  await page.fill('.hm .hm-item:first-child [data-f="months"]', '0');
  check((await rowsN()) === 9 && (await page.textContent('.hm .hm-say')).includes('left out'), 'home-maintenance-schedule: 0 months leaves the task out with a message');
  // .ics download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.hm .hm-ics')]);
  const body = await (await import('node:fs')).promises.readFile(await dl.path(), 'utf8');
  check(body.includes('BEGIN:VCALENDAR') && body.includes('RRULE:FREQ=MONTHLY;INTERVAL=') && body.includes('TRIGGER:-P3D') && !body.includes('NaN'), 'home-maintenance-schedule: .ics has events with RRULE and alarm');
  // Remembering is opt-in
  check(!(await page.isChecked('.hm .hm-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-home-maint-v1'))) === null, 'home-maintenance-schedule: nothing stored until ticked');
};
