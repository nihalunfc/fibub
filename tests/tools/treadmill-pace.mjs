// #T2147 Treadmill pace
export const path = '/everyday/treadmill-pace/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/treadmill-pace/`); await page.waitForTimeout(300);
  const big = async () => (await page.textContent('.tp .tp-big')).trim();
  const out = async () => await page.textContent('.tp .tp-out');
  check((await big()) === '10:00 per mile · 6:13 per km', 'treadmill-pace: 6 mph = 10:00/mi, 6:13/km');
  check((await out()).includes('5 km takes 31:04'), 'treadmill-pace: 5 km in 31:04');
  await page.fill('.tp [data-k="g"]', '5');
  check((await out()).includes('flat running at 8:10 per mile') && (await out()).includes('451 for 30 minutes'), 'treadmill-pace: 5% incline = 8:10 flat, 451 kcal in 30 min');
  check((await page.textContent('.tp .tp-pout')).includes('6.67 mph'), 'treadmill-pace: 9:00 per mile = 6.67 mph');
  await page.selectOption('.tp [data-k="u"]', 'kmh'); await page.fill('.tp [data-k="s"]', '10');
  check((await big()).includes('9:39 per mile') && (await big()).includes('6:00 per km'), 'treadmill-pace: 10 km/h = 6:00/km');
  await page.fill('.tp [data-k="s"]', '0');
  check((await big()).includes('above 0') && !(await page.textContent('.tp')).includes('NaN'), 'treadmill-pace: speed 0 gives a message, no NaN');
};
