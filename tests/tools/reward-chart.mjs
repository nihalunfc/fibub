// #T1552 Reward chart
export const path = '/everyday/reward-chart/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/reward-chart/`); await page.waitForTimeout(400);
  const say = async () => (await page.textContent('.rc .rc-say')).trim();
  check((await say()).startsWith('0 of 15 stars (0%). 15 more to go for: Trip to the park'), 'reward-chart: starts at 0 of 15');
  check((await page.locator('.rc .rc-cell').count()) === 21, 'reward-chart: 3 tasks x 7 days = 21 boxes');
  for (let j = 0; j < 4; j++) await page.click(`.rc .rc-cell[data-i="0"][data-j="${j}"]`);
  check((await say()).startsWith('4 of 15 stars (27%). 11 more'), 'reward-chart: 4 taps -> 4 of 15, 27%');
  await page.click('.rc .rc-cell[data-i="0"][data-j="0"]');
  check((await say()).startsWith('3 of 15 stars (20%)'), 'reward-chart: tapping again takes the star off');
  await page.fill('.rc .rc-goal', '3');
  check((await say()).includes('goal reached') && (await say()).includes('Trip to the park'), 'reward-chart: goal 3 with 3 stars -> reached');
  await page.fill('.rc .rc-goal', '40');
  check((await say()).includes('only has 21 boxes'), 'reward-chart: goal above the box count is flagged');
  await page.fill('.rc .rc-goal', '0');
  check((await say()).includes('from 1 to 500') && !(await say()).includes('NaN'), 'reward-chart: goal 0 gives a message');
  await page.selectOption('.rc .rc-len', '14');
  check((await page.locator('.rc .rc-cell').count()) === 42, 'reward-chart: 14 days -> 42 boxes');
  await page.click('.rc .rc-new');
  check((await say()).startsWith('0 star'), 'reward-chart: new chart clears stars');
  check((await page.evaluate(() => localStorage.getItem('fibub-reward-chart-v1'))) === null, 'reward-chart: nothing stored by default');
  await page.check('.rc .rc-remember'); await page.click('.rc .rc-cell[data-i="1"][data-j="1"]');
  check((await page.evaluate(() => localStorage.getItem('fibub-reward-chart-v1'))) !== null, 'reward-chart: ticking remember stores');
  await page.click('.rc .rc-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-reward-chart-v1'))) === null, 'reward-chart: Clear removes it');
};
