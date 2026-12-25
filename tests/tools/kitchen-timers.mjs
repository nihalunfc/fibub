// #T1120 Kitchen timers
export const path = '/everyday/kitchen-timers/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/kitchen-timers/`); await page.waitForTimeout(300);
  const d = async (i) => (await page.locator('.kt .kt-digits').nth(i).textContent()).trim();
  check((await page.locator('.kt .kt-card').count()) === 0, 'kitchen-timers: starts with no timers');
  await page.click('.kt-presets button >> nth=1');
  check((await d(0)).startsWith('09:5') || (await d(0)) === '10:00', 'kitchen-timers: hard-boiled egg preset starts at 10:00');
  await page.fill('.kt [data-k="name"]', 'Toast'); await page.fill('.kt [data-k="m"]', '3');
  await page.click('.kt .kt-start');
  check((await page.locator('.kt .kt-card').count()) === 2 && (await page.textContent('.kt .kt-card:nth-child(2) .kt-name')) === 'Toast', 'kitchen-timers: two named timers run at once');
  await page.click('.kt .kt-card:nth-child(2) [data-a="pp"]');
  check((await page.textContent('.kt .kt-card:nth-child(2) .kt-st')) === 'Paused', 'kitchen-timers: pause works');
  await page.click('.kt .kt-card:nth-child(2) [data-a="plus"]');
  check(['04:00', '03:59'].includes(await d(1)), 'kitchen-timers: +1 min on a paused 3:00 -> 4:00');
  await page.click('.kt .kt-card:nth-child(2) [data-a="rm"]');
  await page.fill('.kt [data-k="m"]', '0'); await page.fill('.kt [data-k="s"]', '2'); await page.click('.kt .kt-start');
  check((await page.textContent('.kt .kt-card:nth-child(2) .kt-name')) === 'Timer 3', 'kitchen-timers: the third timer started, unnamed, is called Timer 3');
  await page.waitForTimeout(2800);
  check((await page.textContent('.kt .kt-card:nth-child(2) .kt-st')) === 'Time is up' && (await d(1)) === '00:00', 'kitchen-timers: 2 s timer ends -> Time is up, 00:00');
  await page.fill('.kt [data-k="s"]', '0'); await page.click('.kt .kt-start');
  check((await page.textContent('.kt .kt-err')).includes('more than 0'), 'kitchen-timers: zero time gives a message');
};
