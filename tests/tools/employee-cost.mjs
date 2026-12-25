// #T1410 employee-cost

export const path = '/money/employee-cost/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/employee-cost/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.ec ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.ec [data-k="${k}"]`, v);
  check((await txt('.ec-main')).includes('Real cost 64,875.00 a year, 33.79 per hour worked'), 'employee-cost: US example 64,875 and 33.79 an hour');
  await page.selectOption('.ec [data-k="preset"]', 'uk');
  check((await txt('.ec-rows')).includes('8,250.00'), 'employee-cost: UK employer NI is 8,250');
  check((await txt('.ec-edit')) !== '' && (await txt('.ec-note')).toLowerCase().includes('check the official source'), 'employee-cost: preset shows source note');
  await page.click('.ec .ec-add');
  check((await page.locator('.ec .ec-edit tr').count()) === 4, 'employee-cost: add a line');
  await fill('leave', '0');
  check((await txt('.ec-rows')).includes('2,080'), 'employee-cost: no leave gives 2,080 hours');
};
