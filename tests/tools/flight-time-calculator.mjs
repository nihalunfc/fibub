// #T1269 Flight time calculator
export const path = '/everyday/flight-time-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/flight-time-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ftc .ftc-${s}`)).trim();
  check((await t('main')).includes('7 h 26 min') && (await t('dist')).includes('5,541 km'), 'flight-time-calculator: LHR-JFK 5,541 km, 7 h 26 min');
  check((await t('arr')).includes('12:26') && (await t('arr')).includes('America/New York'), 'flight-time-calculator: 10:00 London 1 Jun + 7 h 26 min -> 12:26 New York (BST and EDT), same rounding as the flight time');
  check((await t('co2')).includes('648 kg'), 'flight-time-calculator: long-haul economy 5,541 km x 0.117 = 648 kg');
  await page.selectOption('.ftc [data-k="cab"]', 'Business');
  check((await t('co2')).includes('1,878 kg'), 'flight-time-calculator: business 0.339 -> 1,878 kg');
  await page.uncheck('.ftc [data-k="rf"]');
  check((await t('co2')).includes('1,105 kg'), 'flight-time-calculator: without uplift 1,878 / 1.7 = 1,105 kg');
  await page.fill('.ftc [data-k="a"]', 'DEL'); await page.fill('.ftc [data-k="b"]', 'DXB'); await page.fill('.ftc [data-k="dt"]', '2026-01-10T06:00');
  check((await t('main')).includes('3 h 14 min') && (await t('arr')).includes('07:44'), 'flight-time-calculator: Delhi 06:00 (UTC+5:30) + 3 h 14 min -> Dubai 07:44 (UTC+4)');
  await page.fill('.ftc [data-k="a"]', 'YYZ'); await page.fill('.ftc [data-k="b"]', 'KBP');
  check((await t('main')).includes('10 h 00 min') && !(await t('main')).includes('60 min'), 'flight-time-calculator: 9.99 h rounds to 10 h 00 min, never "9 h 60 min"');
  await page.fill('.ftc [data-k="a"]', 'DEL');
  await page.fill('.ftc [data-k="b"]', 'DEL');
  check((await t('main')).includes('two different'), 'flight-time-calculator: same airport gives a message');
  await page.fill('.ftc [data-k="b"]', 'ZZZ');
  check((await t('main')).includes('arrival airport') && !(await page.textContent('.ftc')).includes('NaN'), 'flight-time-calculator: unknown code gives a message');
};
