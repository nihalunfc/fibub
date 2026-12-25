// #T1192 Salary sacrifice
export const path = '/money/salary-sacrifice-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/salary-sacrifice-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ss ${s}`)).trim();
  check((await t('.ss-saved')) === '£1,400' && (await t('.ss-fall')) === '£3,600', 'salary-sacrifice-calculator: 5,000 from 50,000 saves £1,400, take-home falls £3,600');
  check((await t('.ss-emp')) === '£750' && (await t('.ss-eff')) === '£0.72', 'salary-sacrifice-calculator: employer NI £750, cost 72p per £1');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.ss [data-k="share"]', '50');
  check((await t('.ss-say')).includes('passes on £375') && (await t('.ss-say')).includes('£5,375 goes in'), 'salary-sacrifice-calculator: half the employer NI saving passed on is shown (£375)');
  await page.fill('.ss [data-k="share"]', '0');
  await page.selectOption('.ss [data-k="unit"]', 'month'); await page.fill('.ss [data-k="amt"]', '250');
  check((await t('.ss-fall')) === '£2,160', 'salary-sacrifice-calculator: 250 a month = 3,000 a year -> take-home falls £2,160');
  await page.selectOption('.ss [data-k="unit"]', 'year');
  await page.fill('.ss [data-k="salary"]', '25000'); await page.fill('.ss [data-k="amt"]', '10000');
  check((await t('.ss-warn')).includes('below the 21 and over minimum wage'), 'salary-sacrifice-calculator: minimum wage warning');
  await page.fill('.ss [data-k="amt"]', '0');
  check((await t('.ss-say')).includes('Type an amount') && !(await page.textContent('.ss')).includes('NaN'), 'salary-sacrifice-calculator: zero amount gives a message');
  await page.fill('.ss [data-k="salary"]', '-1');
  check((await t('.ss-say')).includes('more than') && !(await page.textContent('.ss')).includes('NaN'), 'salary-sacrifice-calculator: negative salary gives a message');
};
