// #T1429 Study timetable
export const path = '/everyday/study-timetable/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/study-timetable/`); await page.waitForTimeout(300);
  await page.fill('.st .st-start', '2026-12-07'); await page.fill('.st .st-exam', '2026-12-14'); await page.fill('.st .st-rev', '1'); await page.waitForTimeout(100);
  check((await page.textContent('.st .st-sum')).includes('7 days to the exam: 5 study, 1 revision, 1 rest'), 'study-timetable: 7 days split 5, 1, 1');
  check((await page.textContent('.st .st-body tr:first-child')).includes('Maths 3 h'), 'study-timetable: Monday starts with Maths');
  check((await page.textContent('.st .st-w')).trim() === '', 'study-timetable: 15 hours fit in 15');
  await page.fill('.st .st-hpd', '2'); await page.waitForTimeout(100);
  check((await page.textContent('.st .st-w')).includes('more hours'), 'study-timetable: fewer hours per day shows a shortfall');
  await page.click('.st .st-add'); await page.waitForTimeout(100);
  check((await page.locator('.st .st-topic').count()) === 4, 'study-timetable: add a topic');
};
