// #T1497 Expense tracker
export const path = '/money/expense-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/expense-tracker/`); await page.waitForTimeout(300);
  const add = async (amount, cat, note) => { await page.fill('.et [data-k="amount"]', amount); await page.selectOption('.et [data-k="cat"]', cat); await page.fill('.et [data-k="note"]', note || ''); await page.click('.et .et-add'); };
  await add('12.50', 'Food', 'lunch'); await add('0.10', 'Food', 'sweet'); await add('0.20', 'Food', 'sweet2'); await add('40', 'Transport', 'bus pass');
  check((await page.textContent('.et .et-total')).includes('52.80'), 'expenses: month total 52.80');
  check((await page.innerText('.et .et-cats')).includes('12.80'), 'expenses: Food total 12.80');
  await page.fill('.et .et-bud label:nth-child(1) input', '10');
  check((await page.innerText('.et .et-warn')).includes('over budget by 2.80'), 'expenses: Food over budget by 2.80');
  await page.fill('.et [data-k="q"]', 'bus');
  check((await page.locator('.et .et-tbl tbody tr').count()) === 1, 'expenses: search "bus" finds one row');
  await page.fill('.et [data-k="amount"]', 'abc'); await page.click('.et .et-add');
  check((await page.textContent('.et .et-err')).includes('amount'), 'expenses: bad amount gives a message');
  check(!(await page.isChecked('.et [data-k="keep"]')) && (await page.evaluate(() => localStorage.getItem('fibub-expenses-v1'))) === null, 'expenses: keep is off and nothing is stored');
  await page.check('.et [data-k="keep"]');
  check((await page.evaluate(() => localStorage.getItem('fibub-expenses-v1'))) !== null, 'expenses: ticking keep stores a copy');
  page.once('dialog', (d) => d.accept()); await page.click('.et .et-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-expenses-v1'))) === null, 'expenses: Clear all removes the stored copy');
};
