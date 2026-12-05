// #T1114 Electricity bill India
export const path = '/money/electricity-bill-calculator-india/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/electricity-bill-calculator-india/`); await page.waitForTimeout(500);
  const big = async () => (await page.textContent('.ebc .ebc-big')).trim();
  check((await big()) === 'Bill: ₹2,447.50 for 300 units', 'electricity-bill-calculator-india: Kerala 300 units = 2025 + 220 fixed + 202.50 duty');
  await page.fill('.ebc [data-k="units"]', '120');
  check((await big()) === 'Bill: ₹640.70 for 120 units' && (await page.locator('.ebc .ebc-tbl tbody tr').count()) === 6, 'electricity-bill-calculator-india: Kerala 120 units telescopic = 487 + 105 + 48.70');
  await page.selectOption('.ebc [data-k="preset"]', 'odisha'); await page.fill('.ebc [data-k="units"]', '250');
  check((await big()) === 'Bill: ₹1,135.00 for 250 units', 'electricity-bill-calculator-india: Odisha 250 units = 145 + 705 + 285');
  await page.selectOption('.ebc [data-k="preset"]', 'custom'); await page.fill('.ebc [data-k="units"]', '350');
  // 100x4 + 200x6 + 50x8 = 2000; duty 5% = 100; fixed 100 -> 2200
  check((await big()) === 'Bill: ₹2,200.00 for 350 units', 'electricity-bill-calculator-india: custom slabs 350 units = 2,200');
  await page.fill('.ebc .ebc-slabs tbody tr:nth-child(1) input >> nth=1', '5');
  check((await big()) === 'Bill: ₹2,305.00 for 350 units', 'electricity-bill-calculator-india: editing a slab rate changes the bill');
  await page.fill('.ebc [data-k="units"]', '0');
  check((await big()) === 'Bill: ₹100.00 for 0 units', 'electricity-bill-calculator-india: 0 units pays the fixed charge');
  await page.fill('.ebc [data-k="units"]', '-2');
  check(!(await page.textContent('.ebc')).includes('NaN') && (await page.textContent('.ebc .ebc-say')).includes('0 or more'), 'electricity-bill-calculator-india: negative units gives a message');
};
