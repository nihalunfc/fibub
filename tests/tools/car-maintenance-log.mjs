// #T1266 Car maintenance log
export const path = '/vehicles/car-maintenance-log/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/vehicles/car-maintenance-log/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cml .cml-${s}`)).trim();
  check((await t('cost')) === '1.38 per 100 km' && (await t('total')).includes('180 in total') && (await t('total')).includes('13,000 km'), 'car-maintenance-log: 180 over 13,000 km = 1.38 per 100 km');
  const row = async (i) => (await page.locator('.cml-rem tbody tr').nth(i).innerText()).replace(/\s+/g, ' ');
  check((await row(0)).includes('60,000 km or 2026-01-10') && (await row(0)).includes('Overdue'), 'car-maintenance-log: oil at 50,000 km / 10 Jan 2025 -> next 60,000 km or 2026-01-10, overdue');
  check((await row(3)).includes('No record yet'), 'car-maintenance-log: air filter has no record');
  await page.fill('.cml [data-k="odo"]', '40000');
  check((await row(2)).includes('2026-03-15'), 'car-maintenance-log: brake fluid 15 Mar 2024 + 24 months = 2026-03-15');
  await page.fill('.cml [data-k="d"]', '2026-12-01'); await page.fill('.cml [data-k="o"]', '60000'); await page.fill('.cml [data-k="item"]', 'Air filter'); await page.fill('.cml [data-k="c"]', '30');
  await page.click('.cml-add');
  check((await page.locator('.cml-log tbody tr').count()) === 4 && (await row(3)).includes('80,000 km'), 'car-maintenance-log: added air filter at 60,000 -> next 80,000 km');
  await page.fill('.cml [data-k="d"]', '2025-08-31'); await page.fill('.cml [data-k="o"]', '56000'); await page.fill('.cml [data-k="item"]', 'Tyre rotation'); await page.click('.cml-add');
  check((await row(1)).includes('2026-02-28'), 'car-maintenance-log: tyre rotation 31 Aug 2025 + 6 months = 2026-02-28 (month end, not 3 March)');
  await page.locator('.cml-log tbody tr', { hasText: '2025-08-31' }).locator('button').dispatchEvent('click');
  await page.fill('.cml [data-k="o"]', 'abc'); await page.click('.cml-add');
  check((await t('msg')).includes('odometer') && (await page.locator('.cml-log tbody tr').count()) === 4, 'car-maintenance-log: bad odometer gives a message');
  const dl = page.waitForEvent('download'); await page.click('.cml-csv'); const d = await dl;
  const fs = await import('node:fs'); const txt = fs.readFileSync(await d.path(), 'utf8');
  check(txt.startsWith('"date","odometer"') && txt.includes('"Air filter",30'), 'car-maintenance-log: CSV export has the new line');
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(OUT + 'cml.csv', 'date,odometer,item,cost,garage\n2026-01-01,1000,Wipers,12.5,"Bob, Ltd"\n');
  await page.setInputFiles('.cml [data-k="file"]', OUT + 'cml.csv'); await page.waitForFunction(() => document.querySelector('.cml .cml-msg')?.textContent?.includes('Imported'), null, { timeout: 5000 }).catch(() => {});
  check((await page.locator('.cml-log tbody tr').count()) === 1 && (await page.textContent('.cml-log')).includes('Bob, Ltd'), 'car-maintenance-log: CSV import with a quoted comma');
  check((await page.evaluate(() => localStorage.getItem('fibub-car-maintenance-v1'))) === null && !(await page.textContent('.cml')).includes('NaN'), 'car-maintenance-log: nothing stored unless ticked');
};
