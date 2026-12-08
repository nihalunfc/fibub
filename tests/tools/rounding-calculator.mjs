// #T1872 Rounding calculator
export const path = '/everyday/rounding-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rounding-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.rnd .rnd-big')).trim();
  check((await big()) === '2.675 → 2.68', 'rounding: 2.675 to 2 dp half-up = 2.68 (exact, not the float 2.67)');
  await page.selectOption('.rnd [data-k="method"]', 'half-even');
  await page.fill('.rnd [data-k="x"]', '2.665');
  check((await big()) === '2.665 → 2.66' && (await page.textContent('.rnd .rnd-note')).includes('half way'), 'rounding: 2.665 half-even = 2.66, tie noted');
  await page.selectOption('.rnd [data-k="method"]', 'half-up');
  await page.fill('.rnd [data-k="x"]', '1250');
  await page.selectOption('.rnd [data-k="to"]', 'p:2');
  check((await big()) === '1250 → 1300', 'rounding: 1250 to nearest 100 = 1300');
  await page.selectOption('.rnd [data-k="to"]', 'sf'); await page.fill('.rnd [data-k="n"]', '2'); await page.fill('.rnd [data-k="x"]', '0.0045678');
  check((await big()) === '0.0045678 → 0.0046', 'rounding: 0.0045678 to 2 s.f. = 0.0046');
  await page.fill('.rnd [data-k="x"]', '9.96');
  check((await big()).endsWith('→ 10'), 'rounding: 9.96 to 2 s.f. = 10 (carry)');
  await page.selectOption('.rnd [data-k="to"]', 'dp'); await page.fill('.rnd [data-k="n"]', '0'); await page.fill('.rnd [data-k="x"]', '-2.5');
  check((await big()).endsWith('→ -3') && (await page.locator('.rnd .rnd-tbl tr').count()) === 7, 'rounding: -2.5 half-up = -3, seven rules in the table');
  await page.fill('.rnd [data-k="x"]', 'abc');
  check((await page.textContent('.rnd .rnd-err')).includes('not a plain number') && !(await page.textContent('.rnd')).includes('NaN'), 'rounding: junk gives a message');
};
