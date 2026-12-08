// #T2236 Daily delivery bill
export const path = '/money/daily-delivery-bill/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/daily-delivery-bill/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ddb .${s}`)).trim();
  await page.fill('.ddb [data-k="month"]', '2026-12'); await page.dispatchEvent('.ddb [data-k="month"]', 'change');
  // example items, December 2026: milk 31 x 2 x 27 = 1,674; newspaper Mon-Sat 27 x 8 = 216; help 3,000 -> 4,890
  check((await t('ddb-big')) === 'December 2026: 4,890.00', 'delivery-bill: example month 4,890');
  const day = (d) => page.click(`.ddb .ddb-cal [data-d="${d}"]`);
  for (const d of [5, 6, 7]) await day(d); // skip milk 3 days
  await day(25); await day(25); // 25th: skipped, then one extra (3 packets)
  check((await t('ddb-table')).includes('57, 6 skipped, 1 extra') && (await t('ddb-table')).includes('1,539.00'), 'delivery-bill: milk 57 packets x 27 = 1,539');
  await page.selectOption('.ddb [data-k="for"]', '2');
  for (const d of [10, 11, 12, 13]) await day(d); // 4 days off, 2 paid
  check((await t('ddb-big')) === 'December 2026: 4,561.45' && (await t('ddb-table')).includes('2,806.45'), 'delivery-bill: help 2 unpaid days x 3000/31 -> 2,806.45, total 4,561.45');
  await page.selectOption('.ddb [data-k="for"]', '1');
  await day(6); // Sunday: no newspaper normally, tap adds one
  check((await t('ddb-table')).includes('28, 1 extra') && (await t('ddb-table')).includes('224.00'), 'delivery-bill: Sunday paper adds 8');
  await page.fill('.ddb .ddb-row[data-i="0"] [data-f="rate"]', '');
  check((await t('ddb-msg')).includes('type a price') && !(await page.textContent('.ddb')).includes('NaN'), 'delivery-bill: blank price gives a message, no NaN');
  check((await page.evaluate(() => localStorage.getItem('fibub-delivery-bill-v1'))) === null, 'delivery-bill: nothing saved unless ticked');
};
