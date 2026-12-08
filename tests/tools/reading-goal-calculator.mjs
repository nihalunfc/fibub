// #T2201 Reading goal
export const path = '/everyday/reading-goal-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/reading-goal-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.rgc .${c}`)).trim();
  await page.fill('.rgc [data-k="date"]', '2027-07-01'); await page.fill('.rgc [data-k="db"]', '10');
  // 24 x 300 = 7,200 pages / 365 = 19.7; at 40 pages/h = 29.6 min; day 182 -> expected 3,590; read 3,000 -> 590 behind
  check((await t('rgc-day')) === '19.7 pages a day', 'reading-goal-calculator: 24 books x 300 pages = 19.7 pages a day');
  check((await t('rgc-time')).includes('30 minutes'), 'reading-goal-calculator: about 30 minutes at 40 pages an hour');
  check((await t('rgc-status')).includes('behind: 590 pages'), 'reading-goal-calculator: 10 books by 1 July is 590 pages behind');
  check((await t('rgc-need')).includes('22.8 pages a day for the next 184 days'), 'reading-goal-calculator: catch-up 22.8 pages a day, 184 days');
  await page.fill('.rgc [data-k="db"]', '24');
  check((await t('rgc-status')).includes('Goal reached'), 'reading-goal-calculator: 24 books read -> goal reached');
  await page.fill('.rgc [data-k="date"]', '2028-02-29'); await page.fill('.rgc [data-k="db"]', '0');
  check((await t('rgc-day')) === '19.7 pages a day' && (await t('rgc-need')).includes('307 days'), 'reading-goal-calculator: leap year 2028 has 366 days (307 left on 29 Feb)');
  await page.fill('.rgc [data-k="goal"]', '0');
  check((await t('rgc-day')).includes('more than 0') && !(await page.textContent('.rgc')).includes('NaN'), 'reading-goal-calculator: goal 0 gives a message, no NaN');
};
