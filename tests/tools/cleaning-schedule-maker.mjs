// #T1225 Cleaning schedule maker
export const path = '/everyday/cleaning-schedule-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cleaning-schedule-maker/`); await page.waitForTimeout(400);
  const load = async () => (await page.locator('.cs .cs-load tbody tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' '));
  let l = await load();
  check(l.join('|') === 'Asha 29 390|Ben 29 400|Chloe 25 390', 'cleaning-schedule-maker: 83 jobs, minutes 390 / 400 / 390');
  check((await page.textContent('.cs .cs-fair')).includes('10 minutes more'), 'cleaning-schedule-maker: fairness gap 10 minutes');
  const rows = await page.locator('.cs .cs-chart tbody tr').count();
  check(rows === 7 && (await page.textContent('.cs .cs-chart')).includes('Wash dishes'), 'cleaning-schedule-maker: 7 day rows, daily job on the chart');
  await page.click('.cs .cs-weeks button:has-text("Week 2")');
  check((await page.textContent('.cs .cs-sum')).includes('week 2 of 4'), 'cleaning-schedule-maker: week 2 button');
  await page.fill('.cs [data-k="people"]', 'Solo');
  l = await load();
  check(l.length === 1 && l[0] === 'Solo 83 1180', 'cleaning-schedule-maker: one person does all 83 jobs, 1180 minutes');
  await page.fill('.cs [data-k="people"]', 'A, B, C, D');
  l = await load(); const mins = l.map((x) => +x.split(' ').pop());
  check(Math.max(...mins) - Math.min(...mins) <= 40 && mins.reduce((a, b) => a + b) === 1180, 'cleaning-schedule-maker: four people share 1180 minutes within 40 of each other');
  await page.fill('.cs [data-k="people"]', '');
  check((await page.textContent('.cs .cs-sum')).includes('at least one name') && !(await page.textContent('.cs')).includes('NaN'), 'cleaning-schedule-maker: no names gives a message');
  await page.fill('.cs [data-k="people"]', 'A, B'); await page.fill('.cs [data-k="tasks"]', '');
  check((await page.textContent('.cs .cs-sum')).includes('at least one job'), 'cleaning-schedule-maker: no jobs gives a message');
  check(await page.evaluate(() => localStorage.getItem('fibub-cleaning-schedule-v1') === null), 'cleaning-schedule-maker: nothing stored without opt-in');
};
