// #T1173 Cost per use
export const path = '/money/cost-per-use-calculator/';
export default async ({ page, check, BASE }) => {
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
