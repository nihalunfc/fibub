// #T1437 Calendar file viewer
export const path = '/documents/ics-calendar-tool/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/ics-calendar-tool/`); await page.waitForTimeout(300);
  const ics = 'BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:a@x\nDTSTART;TZID=America/Toronto:20261207T093000\nDTEND;TZID=America/Toronto:20261207T103000\nSUMMARY:Team sync\\, weekly\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=10\nEND:VEVENT\nBEGIN:VEVENT\nUID:b@x\nDTSTART;VALUE=DATE:20261225\nSUMMARY:Holiday\nEND:VEVENT\nEND:VCALENDAR\n';
  await page.fill('.ic .ic-zone', 'UTC');
  await page.fill('.ic .ic-in', ics);
  const t = async () => await page.textContent('.ic .ic-table tbody');
  check((await t()).includes('Team sync, weekly') && (await t()).includes('2026-12-07 14:30'), 'ics: 09:30 Toronto shows as 14:30 UTC');
  check((await t()).includes('Every week on Monday and Wednesday, 10 times'), 'ics: repeat rule in words');
  await page.fill('.ic .ic-zone', 'Asia/Kolkata');
  check((await t()).includes('2026-12-07 20:00'), 'ics: switching zone to Kolkata shows 20:00');
  check((await t()).includes('2026-12-25'), 'ics: all-day event shown by date');
  await page.fill('.ic .ic-zone', 'Nowhere/Land');
  check((await page.textContent('.ic .ic-err')).includes('not a time zone'), 'ics: bad zone gives a message');
};
