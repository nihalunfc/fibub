// #T1246 Exam countdown
import { toIcs } from '../../src/lib/exam-countdown.ts';
export const path = '/everyday/exam-countdown/';
export default async ({ page, check, BASE }) => {
  // Browser-free: calendar text escapes ; and , (RFC 5545), so a topic like "Optics; lenses, mirrors" stays one summary
  const ics = toIcs([], [{ date: '2027-02-15', exam: 'Physics', topic: 'Optics; lenses, mirrors' }], 17, 1);
  check(ics.includes('SUMMARY:Physics: Optics\\; lenses\\, mirrors\r\n'), 'exam: .ics escapes semicolons and commas in session names');
  await page.goto(`${BASE}/everyday/exam-countdown/`); await page.waitForTimeout(500);
  const set = async () => {
    await page.fill('.ex [data-k="today"]', '2026-12-07');
    const rows = page.locator('.ex-row');
    await rows.nth(0).locator('[data-r="d"]').fill('2026-12-14'); await rows.nth(1).locator('[data-r="d"]').fill('2026-12-16');
    await page.fill('.ex [data-k="per"]', '1');
  };
  await set();
  const left = await page.textContent('.ex-left');
  check(left.includes('7 days') && left.includes('9 days'), 'exam: Dec 7 to Dec 14 = 7 days, to Dec 16 = 9 days');
  check((await page.textContent('.ex-sum')).includes('7 sessions over 7 study days') && (await page.textContent('.ex-sum')).includes('Every topic fits'), 'exam: 7 topics, 1 a day, Sunday off -> 7 sessions on 7 days');
  const tb = await page.textContent('.ex-tbl tbody');
  check(!tb.includes('13 Dec') && tb.includes('Maths: Algebra'), 'exam: Sunday 13 Dec is a rest day with no session');
  await page.uncheck('.ex [data-rest="0"]'); await page.check('.ex [data-rest="6"]'); await page.check('.ex [data-rest="1"]'); await page.check('.ex [data-rest="2"]');
  check((await page.textContent('.ex-sum')).includes('do not fit') || (await page.textContent('.ex-sum')).includes('Every topic fits'), 'exam: more rest days gives a clear fit message');
  await page.fill('.ex [data-k="per"]', '0');
  check((await page.textContent('.ex-sum')).includes('1 to 12'), 'exam: 0 sessions gives a message');
  await page.fill('.ex [data-k="per"]', '2');
  await page.locator('.ex-row').nth(0).locator('[data-r="d"]').fill('2026-12-01');
  check((await page.textContent('.ex-left')).includes('Done') && !(await page.textContent('.ex')).includes('NaN'), 'exam: past exam shows Done, no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ex-ics')]);
  const body = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
  check(body.includes('BEGIN:VCALENDAR') && body.includes('SUMMARY:Exam: Science') && body.includes('DTSTART;VALUE=DATE:20261216'), 'exam: .ics holds the Science exam');
  await page.check('.ex-keep'); await page.reload(); await page.waitForTimeout(400);
  check((await page.locator('.ex-row').count()) === 2 && await page.isChecked('.ex-keep'), 'exam: opt-in remembers exams after reload');
  await page.click('.ex-clear');
  check(!(await page.isChecked('.ex-keep')) && (await page.evaluate(() => localStorage.getItem('fibub-exam-countdown-v1'))) === null, 'exam: Clear removes saved data');
};
