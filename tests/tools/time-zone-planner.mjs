// #T1448 Time zone planner
export const path = '/everyday/time-zone-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/time-zone-planner/`); await page.waitForTimeout(400);
  const txt = async (s) => (await page.innerText(`.tzp ${s}`)).replace(/\s+/g, ' ');
  await page.fill('.tzp .tzp-date', '2026-12-09'); await page.waitForTimeout(150);
  const head = await txt('.tzp-grid thead');
  check(['Kolkata', 'Toronto', 'Dubai', 'London'].every((c) => head.includes(c)), 'time zone planner: default places are listed');
  // make Toronto the first person so the day starts in Toronto: remove everyone before it (UTC and Kolkata)
  const names = await page.$$eval('.tzp .tzp-people tbody tr', (rs) => rs.map((r) => r.querySelector('input').value));
  for (let i = 0; i < names.indexOf('Toronto'); i++) await page.click('.tzp .tzp-people tbody tr:first-child .tzp-x');
  await page.fill('.tzp .tzp-date', '2026-12-09'); await page.waitForTimeout(150);
  await page.click('.tzp .tzp-grid tbody tr:nth-child(20)'); await page.waitForTimeout(150);
  const line = await txt('.tzp-line');
  check(line.includes('9:30 Toronto') && line.includes('18:30 Dubai') && line.includes('14:30 London'), 'time zone planner: 9:30 Toronto = 18:30 Dubai, 14:30 London in December');
  await page.fill('.tzp .tzp-date', '2026-07-08'); await page.waitForTimeout(150);
  await page.click('.tzp .tzp-grid tbody tr:nth-child(20)'); await page.waitForTimeout(150);
  check((await txt('.tzp-line')).includes('17:30 Dubai'), 'time zone planner: in July daylight saving moves Dubai to 17:30');
  const before = await page.$$eval('.tzp .tzp-grid thead th', (t) => t.length);
  await page.click('.tzp .tzp-people tbody tr:last-child .tzp-x');
  check((await page.$$eval('.tzp .tzp-grid thead th', (t) => t.length)) === before - 1, 'time zone planner: removing a person drops a column');
  await page.fill('.tzp .tzp-q', 'sydney'); await page.waitForTimeout(100);
  await page.click('.tzp .tzp-sug button'); await page.waitForTimeout(150);
  check((await txt('.tzp-grid thead')).includes('Sydney'), 'time zone planner: search adds Sydney');
};
