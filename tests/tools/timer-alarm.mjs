// #T1464 Timer and alarm
export const path = '/everyday/timer-alarm/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/timer-alarm/`); await page.waitForTimeout(300);
  const big = async () => (await page.textContent('.ta .ta-big')).trim();
  check((await big()) === '5:00', 'timer-alarm: default timer shows 5:00');
  await page.fill('.ta .ta-quick', '1:30');
  check((await big()) === '1:30', 'timer-alarm: quick entry 1:30 shows 1:30');
  await page.click('.ta .ta-presets button[data-s="600"]');
  check((await big()) === '10:00', 'timer-alarm: 10 min preset shows 10:00');
  await page.fill('.ta .ta-quick', '0:05'); await page.click('.ta .ta-go'); await page.waitForTimeout(1300);
  const t = await big(); check(t === '0:04' || t === '0:03', 'timer-alarm: counts down after Start (' + t + ')');
  check((await page.title()).includes('left'), 'timer-alarm: title bar shows time left');
  await page.click('.ta [data-mode="stopwatch"]'); await page.click('.ta .ta-go'); await page.waitForTimeout(400); await page.click('.ta .ta-lap');
  check((await page.locator('.ta .ta-lapbody tr').count()) === 1, 'timer-alarm: Lap adds a row');
  await page.click('.ta [data-mode="alarm"]');
  check((await page.isVisible('.ta .ta-at')) && !(await page.isVisible('.ta .ta-h')), 'timer-alarm: alarm pane shows the clock box');
};
