// #T1114 Electricity bill India
export const path = '/money/electricity-bill-calculator-india/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Alvarado-Arias and Moya-Almeida (2026), Energies 19: 5554 (blog: guayaquil-air-conditioner-seasonal-block-discount-15-to-94-dollars-a-year-recomputed).
  {
    const { bill } = await import('../../src/lib/india/elecbill.ts');
    const sl = (b2, b3) => [{ upTo: 500, rate: 0.105, fixed: 0 }, { upTo: 700, rate: b2, fixed: 0 }, { upTo: Infinity, rate: b3, fixed: 0 }];
    const t = (b2, b3, duty) => ({ teleUpTo: Infinity, extraFixed: 1.414, dutyPct: duty, slabs: sl(b2, b3) });
    const D = (q) => 6 * (bill(q, t(0.1285, 0.145, 5)).total - bill(q, t(0.105, 0.1109, 5)).total);
    const near = (a, b, tol) => Math.abs(a - b) <= tol;
    check(bill(600, t(0.1285, 0.145, 5)).total === 70.03 && bill(600, t(0.105, 0.1109, 5)).total === 67.56, 'electricity-bill-calculator-india: Guayaquil 600 kWh = 52.50 + 12.85 energy, 1.414 fixed, 5 % on energy');
    check(near(D(600), 6 * 100 * 0.0235 * 1.05, 0.03) && near(D(1000), 6 * (200 * 0.0235 + 300 * 0.0341) * 1.05, 0.03) && Math.round(D(700)) === 30 && Math.round(D(850)) === 62, 'electricity-bill-calculator-india: paper discount values 15, 30, 62 and 94 USD a year rebuilt with the 5 % contribution');
  }
  if (!page) return;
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
