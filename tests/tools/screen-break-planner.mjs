// #T1209 Screen break planner
export const path = '/everyday/screen-break-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/screen-break-planner/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sb .${s}`)).trim();
  check((await t('sb-sum')) === '9 breaks of 5 min, the first at 09:45', 'screen-break-planner: 09:00-17:00, 45+5 -> 9 breaks, first 09:45');
  check((await page.locator('.sb .sb-sched li').count()) === 9 && (await page.locator('.sb .sb-sched li').last().textContent()).startsWith('16:25 to 16:30'), 'screen-break-planner: last break 16:25');
  check((await t('sb-stand')).includes('12.5 min in every cycle') && (await t('sb-stand')).includes('15 min an hour'), 'screen-break-planner: 120 min over 9.6 cycles = 12.5 min per cycle, 15 an hour');
  await page.fill('.sb [data-k="gap"]', '30'); await page.fill('.sb [data-k="brk"]', '10');
  check((await t('sb-sum')).startsWith('12 breaks of 10 min'), 'screen-break-planner: 30+10 over 480 min -> 12 breaks');
  await page.click('.sb .sb-test');
  check(await page.isVisible('.sb .sb-alert'), 'screen-break-planner: test alert shows a banner');
  await page.click('.sb .sb-start');
  check((await t('sb-clock')).startsWith('Work: 29:') || (await t('sb-clock')).startsWith('Work: 30:'), 'screen-break-planner: timer counts down from 30 min');
  await page.click('.sb .sb-stop');
  await page.fill('.sb [data-k="end"]', '08:00');
  check((await t('sb-say')).includes('after it starts') && !(await page.textContent('.sb')).includes('NaN'), 'screen-break-planner: end before start gives a message');
};
