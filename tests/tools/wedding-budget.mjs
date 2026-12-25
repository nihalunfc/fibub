// #T1456 Wedding budget
export const path = '/money/wedding-budget/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/wedding-budget/`); await page.waitForTimeout(300);
  const sum = async () => page.innerText('.wb .wb-sum');
  check((await page.innerText('.wb .wb-pg')).includes('200'), 'wedding-budget: 20000 / 100 guests = 200 per guest');
  check((await page.innerText('.wb .wb-body tr:first-child .wb-est')).includes('4,000'), 'wedding-budget: venue estimate 4,000');
  await page.fill('.wb .wb-body tr:first-child [data-f="actual"]', '4500');
  check((await sum()).includes('20,500') && (await page.innerText('.wb .wb-warn')).includes('over'), 'wedding-budget: over-budget warning');
  await page.fill('.wb .wb-total', '40000');
  check((await page.innerText('.wb .wb-body tr:first-child .wb-est')).includes('8,000'), 'wedding-budget: total changes the estimate');
  const n = await page.locator('.wb .wb-body tr').count();
  await page.click('.wb .wb-add');
  check((await page.locator('.wb .wb-body tr').count()) === n + 1, 'wedding-budget: add a row');
};
