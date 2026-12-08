// #T1568 Rent increase calculator
export const path = '/money/rent-increase-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rent-increase-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => ((await page.textContent(`.ri .${c}`)) || '').trim();
  const set = async (k, v) => { await page.fill(`.ri [data-k="${k}"]`, v); };
  await set('last', '2025-11-10'); await set('notice', '2026-12-10'); await set('due', '1'); await set('rent', '1500');
  // Ontario 2.1%: 1500 x 1.021 = 1531.50; notice 2026-12-10 + 90 days = 2027-03-10 -> next 1st = 2027-04-01
  check((await t('ri-new')) === 'New rent: $1,531.50 a month' && (await t('ri-inc')).includes('$31.50 more a month') && (await t('ri-inc')).includes('$378.00 more over a year'), 'rent-increase-calculator: Ontario 2.1% on 1500 = 1,531.50');
  check((await t('ri-when')).includes('April 1, 2027') && (await t('ri-why')).includes('notice period decides'), 'rent-increase-calculator: Ontario 90 days -> 1 April 2027');
  await page.selectOption('.ri [data-k="place"]', 'bc');
  check((await page.inputValue('.ri [data-k="pct"]')) === '2.3' && (await t('ri-new')) === 'New rent: $1,534.50 a month', 'rent-increase-calculator: BC 2.3% on 1500 = 1,534.50');
  // BC: 2026-12-10 + 3 months = 2027-03-10, +1 day = 03-11 -> next due 2027-04-01
  check((await t('ri-when')).includes('April 1, 2027'), 'rent-increase-calculator: BC 3 full months -> 1 April 2027');
  // Recent increase: 12-month rule wins
  await set('last', '2026-10-01');
  check((await t('ri-when')).includes('October 1, 2027') && (await t('ri-why')).includes('12-month wait decides'), 'rent-increase-calculator: increase 2026-10-01 -> earliest 1 Oct 2027 (12-month rule)');
  // Over the limit warns
  await set('pct', '5');
  check(await page.isVisible('.ri .ri-over') && (await t('ri-over')).includes('more than the 2.3% limit'), 'rent-increase-calculator: 5% over the BC maximum warns');
  // Other: own percent and notice in days
  await page.selectOption('.ri [data-k="place"]', 'other'); await set('pct', '3'); await set('namt', '60'); await set('last', '2025-01-01'); await set('notice', '2026-12-10'); await set('due', '15');
  // 1500 x 1.03 = 1545.00; 2026-12-10 + 60 d = 2027-02-08 -> next 15th = 2027-02-15
  check((await t('ri-new')) === 'New rent: $1,545.00 a month' && (await t('ri-when')).includes('February 15, 2027'), 'rent-increase-calculator: other 3%, 60 days, due on the 15th');
  // Edge cases
  await set('rent', '0');
  check((await t('ri-new')).includes('more than 0') && !(await page.textContent('.ri')).includes('NaN'), 'rent-increase-calculator: rent 0 gives a message');
  await set('rent', '1500'); await set('pct', '-2');
  check((await t('ri-new')).includes('0 or more'), 'rent-increase-calculator: negative percent gives a message');
  await set('pct', '3'); await set('due', '31'); await set('notice', '2027-01-20'); await set('namt', '10');
  // 2027-01-30, due 31 -> 2027-01-31
  check((await t('ri-when')).includes('January 31, 2027'), 'rent-increase-calculator: due day 31 works');
};
