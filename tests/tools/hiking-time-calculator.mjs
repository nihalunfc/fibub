// #T1420 Hiking Time
export const path = '/everyday/hiking-time-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hiking-time-calculator/`); await page.waitForTimeout(300);
  check(/Walking time 4 h 00 min/.test(await page.textContent('.hk .hk-main')), 'hiking-time-calculator: 10 km + 600 m and 5 km flat is 4 h');
  check(/13:00/.test(await page.textContent('.hk .hk-start')), 'hiking-time-calculator: latest start 13:00 for sunset 18:30');
  await page.selectOption('.hk [data-k=fit]', 'avg'); await page.waitForTimeout(100);
  check(/Walking time 5 h 00 min/.test(await page.textContent('.hk .hk-main')), 'hiking-time-calculator: fitness factor changes the time');
  await page.fill('.hk [data-k=start]', '09:00'); await page.waitForTimeout(100);
  check(/finish about 14:30/.test(await page.textContent('.hk .hk-fin')), 'hiking-time-calculator: finish from a start time');
  await page.click('.hk .hk-add'); await page.waitForTimeout(100);
  check((await page.$$('.hk .hk-legs tbody tr')).length === 3, 'hiking-time-calculator: add a leg');
};
