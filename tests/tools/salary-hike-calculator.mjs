// #T1162 Salary hike calculator
export const path = '/money/salary-hike-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/salary-hike-calculator/`); await page.waitForTimeout(400);
  await page.selectOption('.shc [data-k="cur"]', 'USD');
  await page.fill('.shc [data-k="old"]', '60000'); await page.fill('.shc [data-k="pct"]', '8');
  const t = async (c) => (await page.textContent(`.shc ${c}`)).replace(/\s/g, ' ').trim();
  check((await t('.shc-ny')).includes('64,800') && (await t('.shc-nm')).includes('5,400') && (await t('.shc-gm')).includes('400'), 'salary-hike-calculator: 60,000 + 8% = 64,800, 5,400 a month, +400');
  check((await t('.shc-real')).startsWith('2.86'), 'salary-hike-calculator: real raise 1.08/1.05-1 = 2.86%');
  check((await t('.shc-l3')).includes('25 %') && (await t('.shc-l3')).includes('15.74 %'), 'salary-hike-calculator: target 75,000 needs 25%, 15.74% still short');
  await page.fill('.shc [data-k="new"]', '66000');
  check((await page.inputValue('.shc [data-k="pct"]')) === '10', 'salary-hike-calculator: new salary 66,000 -> 10%');
  await page.fill('.shc [data-k="pct"]', '2');
  check((await t('.shc-l1')).includes('less than before'), 'salary-hike-calculator: 2% raise under 5% inflation says it does not keep up');
  await page.fill('.shc [data-k="old"]', '-5');
  check((await t('.shc-msg')).includes('more than 0') && !(await page.textContent('.shc')).includes('NaN'), 'salary-hike-calculator: negative salary gives a message, no NaN');
};
