// #T2142 shift-differential-calculator
export const path = '/money/shift-differential-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/shift-differential-calculator/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  // 24 x 20 + 12 x 22.5 + 8 x 22 = 926; 44 hours; OT 4 x 0.5 x 21.0454 = 42.09; total 968.09
  check(a.includes('$968.09') && a.includes('$22.00') && a.includes('$46.00') && a.includes('$42.09'), 'shift-differential-calculator: week pays $968.09, effective $22.00, differentials $46.00, overtime premium $42.09');
  await page.uncheck('.mc [data-k="otdiff"]'); await page.waitForTimeout(100);
  check((await all()).includes('$40.00') && (await all()).includes('$966.00'), 'shift-differential-calculator: overtime on base rate only gives $40.00 premium, $966.00 total');
  await set('otafter', '0');
  check((await all()).includes('$926.00') && !(await all()).includes('NaN'), 'shift-differential-calculator: no overtime gives $926.00');
  await set('holiday', '8'); await set('otafter', '0');
  check((await all()).includes('$1,246.00'), 'shift-differential-calculator: 8 holiday hours at +100% ($40 an hour) bring the week to $1,246.00');
  await set('day', '200');
  check((await all()).includes('168 hours'), 'shift-differential-calculator: over 168 hours gives a message');
  await set('rate', '');
  check((await all()).includes('Type your base hourly rate') && !(await all()).includes('NaN'), 'shift-differential-calculator: blank rate gives a message');
};
