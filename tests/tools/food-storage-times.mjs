// #T1229 Food storage times
import { addMonths } from '../../src/lib/everyday/food-storage-times.ts';
export const path = '/everyday/food-storage-times/';
export default async ({ page, check, BASE }) => {
  check(addMonths('2026-12-31', 2) === '2027-02-28' && addMonths('2024-01-31', 1) === '2024-02-29' && addMonths('2026-12-05', 2) === '2027-02-05', 'food-storage-times: 31 Dec + 2 months is 28 Feb, not 3 March (no browser)');
  await page.goto(`${BASE}/everyday/food-storage-times/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.fs .fs-tbl tbody tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
  check((await rows()).length === 34, 'food-storage-times: 34 foods listed');
  await page.fill('.fs [data-k="q"]', 'ground');
  let r = await rows();
  check(r.length === 2 && r[0].startsWith('Ground beef, pork or lamb, raw 1 to 2 days 3 to 4 months'), 'food-storage-times: search "ground" finds mince rows: 1 to 2 days, 3 to 4 months');
  await page.fill('.fs [data-k="q"]', 'zzzz');
  check((await page.textContent('.fs .fs-count')).includes('No food matches'), 'food-storage-times: no match gives a friendly message');
  await page.fill('.fs [data-k="q"]', '');
  await page.click('.fs .fs-cats button:has-text("Fish and shellfish")');
  check((await rows()).length === 3, 'food-storage-times: fish group has 3 foods');
  await page.selectOption('.fs [data-k="food"]', 'cooked-meat'); await page.fill('.fs [data-k="date"]', '2026-12-05');
  check((await page.textContent('.fs .fs-use')).trim() === 'Use by Tue, 8 Dec 2026' && (await page.textContent('.fs .fs-say')).includes('Wed, 9 Dec 2026'), 'food-storage-times: cooked meat 5 Dec -> use by Tue 8 Dec, latest 9 Dec');
  await page.selectOption('.fs [data-k="food"]', 'soup'); await page.selectOption('.fs [data-k="where"]', 'fz');
  check((await page.textContent('.fs .fs-use')).includes('Fri, 5 Feb 2027') && (await page.textContent('.fs .fs-say')).includes('Fri, 5 Mar 2027'), 'food-storage-times: soup frozen 5 Dec -> 5 Feb (2 months), 5 Mar (3 months)');
  await page.selectOption('.fs [data-k="food"]', 'icecream'); await page.selectOption('.fs [data-k="where"]', 'fr');
  check((await page.textContent('.fs .fs-use')).includes('not kept in the fridge'), 'food-storage-times: ice cream in fridge gives a message');
  await page.fill('.fs [data-k="date"]', '');
  check((await page.textContent('.fs .fs-use')).includes('Pick the date') && !(await page.textContent('.fs')).includes('NaN'), 'food-storage-times: blank date gives a message, no NaN');
};
