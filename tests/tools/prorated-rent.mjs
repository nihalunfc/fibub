// #T1620 Prorated rent
export const path = '/money/prorated-rent/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/prorated-rent/`); await page.waitForTimeout(300);
  const amt = async (m) => (await page.textContent(`.pr tr[data-m="${m}"] td:last-child`)).trim();
  // $1,500, 18 to 31 Dec 2026 = 14 days: 1500/31*14 = 677.42; 1500/30*14 = 700; 18000/365*14 = 690.41
  check((await amt('actual')) === '$677.42' && (await amt('thirty')) === '$700.00' && (await amt('yearly')) === '$690.41', 'prorated-rent: 14 days of December -> 677.42 / 700.00 / 690.41');
  check((await page.textContent('.pr .pr-say')).includes('14 days of a 31-day month'), 'prorated-rent: says 14 days of a 31-day month');
  check((await page.textContent('.pr .pr-range')).includes('$22.58'), 'prorated-rent: spread between methods 22.58');
  // Whole month of 28 days (Feb 2027) gives the full rent on the actual-days method; yearly gives a little less
  await page.fill('.pr .pr-from', '2027-02-01'); await page.fill('.pr .pr-to', '2027-02-28');
  check((await amt('actual')) === '$1,500.00' && (await amt('thirty')) === '$1,400.00' && (await amt('yearly')) === '$1,380.82', 'prorated-rent: full February -> 1,500.00 / 1,400.00 / 1,380.82');
  // Edge cases
  await page.fill('.pr .pr-to', '2027-03-05');
  check((await page.textContent('.pr .pr-say')).includes('same calendar month') && (await page.locator('.pr tr[data-m]').count()) === 0, 'prorated-rent: two months gives a message');
  await page.fill('.pr .pr-rent', '-5'); await page.fill('.pr .pr-to', '2027-02-28');
  check((await page.textContent('.pr .pr-say')).includes('more than 0') && !(await page.textContent('.pr')).includes('NaN'), 'prorated-rent: negative rent gives a message, no NaN');
};
