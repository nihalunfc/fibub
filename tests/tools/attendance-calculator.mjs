// #T1247 Attendance calculator
export const path = '/everyday/attendance-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/attendance-calculator/`); await page.waitForTimeout(500);
  const main = async () => (await page.textContent('.at .at-main')).trim();
  check((await main()).includes('33 of 40') && (await main()).includes('82.5%') && (await main()).includes('miss 4 more'), 'attendance: 33/40 = 82.5%, can miss 4');
  const row = (n) => page.locator('.at-row').nth(0).locator(`[data-r="${n}"]`);
  await row('a').fill('28');
  check((await main()).includes('70%') && (await main()).includes('next 8 classes'), 'attendance: 28/40 = 70%, need 8 in a row');
  await row('a').fill('30');
  check((await main()).includes('right at 75%') , 'attendance: 30/40 exactly 75% -> miss none');
  await page.fill('.at [data-k="target"]', '80');
  check((await main()).includes('next 10 classes'), 'attendance: target 80 with 30/40 needs 10 (40/50)');
  await row('a').fill('50');
  check((await page.textContent('.at .at-tbl tbody')).includes('cannot be more'), 'attendance: attended > total gives message');
  await row('a').fill('-3');
  check(!(await page.textContent('.at')).includes('NaN') && (await page.textContent('.at .at-tbl tbody')).includes('whole numbers'), 'attendance: negative gives message, no NaN');
  await page.fill('.at [data-k="target"]', '75'); await row('a').fill('33');
  await page.click('.at-add');
  const r2 = page.locator('.at-row').nth(1);
  await r2.locator('[data-r="a"]').fill('7'); await r2.locator('[data-r="t"]').fill('10');
  check((await main()).includes('All subjects: 40 of 50 classes = 80%') && (await main()).includes('miss 3 more'), 'attendance: two subjects total 40/50, miss 3 (40/53 is 75.5%)');
};
