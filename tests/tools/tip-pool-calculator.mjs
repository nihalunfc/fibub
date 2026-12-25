// #T1731 Tip pool calculator
export const path = '/money/tip-pool-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/tip-pool-calculator/`); await page.waitForTimeout(400);
  await page.selectOption('.tpc [data-k="cur"]', 'USD');
  const rows = async () => (await page.$$eval('.tpc-rows tr', (t) => t.map((r) => [...r.children].map((c) => c.textContent.trim()))));
  let r = await rows();
  check(r.length === 4 && r[0][4] === '$300.00' && r[1][4] === '$200.00' && r[2][4] === '$250.00' && r[3][4] === '$250.00', 'tip-pool-calculator: 1,000 by hours -> 300/200/250/250');
  check((await page.textContent('.tpc-s-hr')).trim() === '$10.00', 'tip-pool-calculator: $10.00 an hour');
  await page.selectOption('.tpc [data-k="method"]', 'points');
  r = await rows();
  check(r[2][4] === '$375.00' && r[3][4] === '$125.00', 'tip-pool-calculator: points 1.5 and 0.5 -> 375 and 125');
  await page.selectOption('.tpc [data-k="method"]', 'percent');
  r = await rows();
  check(r[0][4] === '$300.00' && r[1][4] === '$200.00' && r[2][4] === '$300.00' && r[3][4] === '$200.00', 'tip-pool-calculator: role percents 50/30/20 -> 300/200/300/200');
  await page.selectOption('.tpc [data-k="method"]', 'hours');
  await page.fill('.tpc [data-k="aside"]', '10');
  r = await rows();
  check(r[0][4] === '$270.00' && (await page.textContent('.tpc-s-kept')).trim() === '$100.00', 'tip-pool-calculator: 10% set aside -> 100 kept, Ana 270');
  // Edge: odd cents add up exactly. 1.00 over 3 equal people.
  await page.fill('.tpc [data-k="aside"]', '0'); await page.fill('.tpc [data-k="pool"]', '1');
  await page.fill('.tpc-body tr:nth-child(1) [data-r="hours"]', '10'); await page.fill('.tpc-body tr:nth-child(2) [data-r="hours"]', '10'); await page.fill('.tpc-body tr:nth-child(3) [data-r="hours"]', '10');
  await page.click('.tpc-body tr:nth-child(4) .tpc-rm');
  r = await rows();
  check(r.map((x) => x[4]).join() === '$0.34,$0.33,$0.33', 'tip-pool-calculator: $1.00 over three equal people = 0.34, 0.33, 0.33');
  await page.fill('.tpc [data-k="pool"]', '0');
  check((await page.textContent('.tpc-say')).includes('above 0') && !(await page.textContent('.tpc')).includes('NaN'), 'tip-pool-calculator: zero pool gives a message, no NaN');
  await page.fill('.tpc [data-k="pool"]', '50');
  for (const i of [1, 2, 3]) await page.fill(`.tpc-body tr:nth-child(${i}) [data-r="hours"]`, '0');
  check((await page.textContent('.tpc-say')).includes('hours'), 'tip-pool-calculator: no hours gives a message');
};
