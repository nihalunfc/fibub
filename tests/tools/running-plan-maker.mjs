// #T1200 Running plan
export const path = '/everyday/running-plan-maker/';
export default async ({ page, check, BASE, ctx }) => {
  await page.goto(`${BASE}/everyday/running-plan-maker/`); await page.waitForTimeout(400);
  const sum = async () => (await page.textContent('.rpm .rpm-sum')).trim();
  await page.selectOption('.rpm [data-k="goal"]', '10k'); await page.fill('.rpm [data-k="date"]', '2027-01-04'); await page.fill('.rpm [data-k="weeks"]', '10');
  check((await sum()).startsWith('10 weeks · race day Sun 14 Mar'), 'running-plan-maker: 10-week 10K from Mon 4 Jan 2027 -> race Sun 14 Mar');
  check((await page.locator('.rpm .rpm-wk').count()) === 10 && (await page.locator('.rpm .rpm-wk').nth(9).textContent()).includes('Race day: 10 km'), 'running-plan-maker: 10 weeks, last has the race');
  check((await page.locator('.rpm .rpm-wk').first().locator('li').count()) === 3, 'running-plan-maker: 3 runs a week, others rest');
  await page.selectOption('.rpm [data-k="runs"]', '5');
  check((await page.locator('.rpm .rpm-wk').first().locator('li').count()) === 5, 'running-plan-maker: 5 runs a week -> 5 sessions');
  // Race date mode: Sat 20 Mar 2027 half marathon, 12 weeks, week 1 starts Mon 28 Dec 2026
  await page.selectOption('.rpm [data-k="goal"]', 'half'); await page.selectOption('.rpm [data-k="mode"]', 'race'); await page.fill('.rpm [data-k="date"]', '2027-03-20'); await page.fill('.rpm [data-k="weeks"]', '12'); await page.fill('.rpm [data-k="cur"]', '8');
  const s = await sum();
  check(s.startsWith('12 weeks · race day Sat 20 Mar 2027'), 'running-plan-maker: race on Sat 20 Mar 2027 -> 12 weeks');
  check((await page.locator('.rpm .rpm-wk h4').first().textContent()).includes('Mon 28 Dec'), 'running-plan-maker: week 1 starts Mon 28 Dec');
  // C25K
  await page.selectOption('.rpm [data-k="goal"]', '5k'); await page.selectOption('.rpm [data-k="mode"]', 'start'); await page.fill('.rpm [data-k="date"]', '2027-01-04');
  check((await sum()).startsWith('9 weeks · race day Sun 7 Mar') && (await page.locator('.rpm .rpm-wk').first().textContent()).includes('jog 1 min'), 'running-plan-maker: first 5K = 9 weeks, week 1 jog 1 min');
  // ICS download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rpm-ics')]);
  const body = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
  check(body.startsWith('BEGIN:VCALENDAR') && (body.match(/BEGIN:VEVENT/g) || []).length === 27 && body.includes('DTSTART;VALUE=DATE:20270307'), 'running-plan-maker: .ics has 27 events and the race day');
  // Edge: huge weeks, empty date
  await page.selectOption('.rpm [data-k="goal"]', '10k'); await page.fill('.rpm [data-k="weeks"]', '99');
  check(!(await page.textContent('.rpm')).includes('NaN'), 'running-plan-maker: weeks 99 is reset, no NaN');
  await page.fill('.rpm [data-k="date"]', '');
  check((await sum()).includes('date') && !(await page.textContent('.rpm')).includes('NaN'), 'running-plan-maker: blank date gives a message');
};
