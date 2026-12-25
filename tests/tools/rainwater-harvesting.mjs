// #T1434 Rainwater harvesting
export const path = '/everyday/rainwater-harvesting/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rainwater-harvesting/`); await page.waitForTimeout(300);
  const s = async () => (await page.textContent('.rw [data-o="summary"]')).trim();
  check((await s()).includes('Suggested tank') && (await s()).includes('Roof collects'), 'rainwater-harvesting: shows yield and a suggested tank');
  check((await page.textContent('.rw [data-o="rows"] tr:nth-child(1)')).includes('Jan'), 'rainwater-harvesting: monthly rows listed');
  await page.fill('.rw [aria-label="Jan rain"]', '100'); await page.fill('.rw [aria-label="Jan rain events"]', '10');
  const jan = await page.textContent('.rw [data-o="rows"] tr:nth-child(1)');
  check(jan.includes('9,500') && jan.includes('950') && jan.includes('8,550'), 'rainwater-harvesting: 100 mm on 100 m2 at 0.95 = 9,500 L, first flush 950 L, 8,550 L collected');
  await page.selectOption('.rw [data-k="roof"]', 'tile');
  check((await page.inputValue('.rw [data-k="c"]')) === '0.75', 'rainwater-harvesting: tile roof sets coefficient 0.75');
  const before = await s();
  await page.fill('.rw [data-k="area"]', '200');
  check((await s()) !== before, 'rainwater-harvesting: a bigger roof changes the result');
};
