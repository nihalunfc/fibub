// #T1925 Breast milk storage
export const path = '/everyday/breast-milk-storage/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/breast-milk-storage/`); await page.waitForTimeout(300);
  const fresh = async () => (await page.locator('.bms .bms-fresh li').allTextContents()).map((s) => s.trim());
  await page.fill('.bms [data-k="pump"]', '2026-12-08T08:00');
  let L = await fresh();
  check(L.length === 5 && L[0].includes('by Tue, Dec 8, 2026, 12:00 PM'), 'breast-milk-storage: pumped 8:00 am, room temperature until 12:00 pm');
  check(L[1].includes('by Wed, Dec 9, 2026, 8:00 AM') && L[2].includes('by Sat, Dec 12, 2026, 8:00 AM'), 'breast-milk-storage: cooler 24 h, fridge 4 days');
  check(L[3].includes('Wed, Jun 9, 2027, 8:00 AM') && L[4].includes('Wed, Dec 8, 2027, 8:00 AM'), 'breast-milk-storage: freezer 183 days (Jun 9), 12 months (Dec 8)');
  await page.fill('.bms [data-k="thaw"]', '2026-12-08T23:30');
  const T = (await page.locator('.bms .bms-thawed li').allTextContents()).map((s) => s.trim());
  check(T[0].includes('by Wed, Dec 9, 2026, 11:30 PM') && T[1].includes('by Wed, Dec 9, 2026, 1:30 AM'), 'breast-milk-storage: thawed in fridge 24 h, room 2 h across midnight');
  await page.fill('.bms [data-k="pump"]', '');
  check((await page.locator('.bms .bms-fresh li').count()) === 0 && !(await page.textContent('.bms')).includes('NaN'), 'breast-milk-storage: blank pump time gives no list, no NaN');
};
