// #T1173 Cost per use
export const path = '/money/cost-per-use-calculator/';
// The working line from Tool.astro (read()), copied unchanged so it can be checked without a browser.
const cpu = (p, u, w, y, r = 0, up = 0) => { const uses = u * w * y, total = p + up * y - r; return { total, uses, per: total / uses, perYear: total / y, perMonth: total / y / 12 }; };
export default async ({ page, check, BASE }) => {
  // the maths on its own: Potter and Beal-Stahl (2024), menstrual products Table 1 (blog: menstrual-products-cost-table-cups-28-a-year-is-one-cup-not-a-yearly-cost)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const pads = cpu(2420, 12, 1, 38), cup = cpu(228, 12, 1, 38), cupYear = cpu(0, 12, 1, 38, 0, 28);
  check(pads.uses === 456 && near(pads.per, 5.307, 0.0005) && near(pads.perYear, 63.68, 0.005) && near(cup.per, 0.5, 1e-9) && near(cup.perYear, 6, 1e-9), 'cost-per-use-calculator: pads 2,420 over 456 periods -> 5.307 a period, 63.68 a year; cup 228 -> 0.500 a period, 6.00 a year');
  check(near(cupYear.total, 1064, 1e-9) && near(cupYear.per, 2.333, 0.0005) && near(cpu(28.5, 12, 1, 4.75).per, 0.5, 1e-9), 'cost-per-use-calculator: the cup row read as 28 a year would be 1,064 over 38 years; one 28.50 cup kept 4.75 years is 0.500 a period');
  if (!page) return;
  await page.goto(`${BASE}/money/cost-per-use-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cu .${s}`)).trim();
  check((await t('cu-big')) === 'Cheap boots: 0.577 a use, Quality boots: 0.442 a use', 'cost-per-use-calculator: 0.577 vs 0.442 a use');
  check((await t('cu-cmp')).startsWith('Quality boots is cheaper per use, by 0.135 a use (23% less)') && (await t('cu-cmp')).includes('170.00 more in total'), 'cost-per-use-calculator: quality 0.135 cheaper, 170 more in total');
  const tb = await t('cu-t');
  check(tb.includes('230.00') && tb.includes('520') && tb.includes('46.00'), 'cost-per-use-calculator: total 230, 520 uses, 46 a year');
  await page.fill('.cu [data-k="bu"]', '1');
  check((await t('cu-big')).includes('Quality boots: 0.885 a use') && (await t('cu-cmp')).startsWith('Cheap boots is cheaper per use'), 'cost-per-use-calculator: once a week the cheap boots win');
  await page.selectOption('.cu [data-k="bw"]', '12');
  check((await t('cu-big')).includes('Quality boots: 3.833 a use') || (await t('cu-big')).includes('3.83'), 'cost-per-use-calculator: monthly use switch');
  await page.fill('.cu [data-k="bp"]', '');
  check(!(await t('cu-big')).includes('Quality') && (await t('cu-big')) === 'Cheap boots: 0.577 a use', 'cost-per-use-calculator: B empty shows A only');
  await page.fill('.cu [data-k="au"]', '0');
  check((await t('cu-say')).includes('more than 0') && !(await page.textContent('.cu')).includes('NaN'), 'cost-per-use-calculator: zero uses gives a message, no NaN');
  await page.fill('.cu [data-k="au"]', '2'); await page.fill('.cu [data-k="ar"]', '100');
  check((await t('cu-say')).includes('resale value cannot be more than the price'), 'cost-per-use-calculator: resale above price gives a message');
};
