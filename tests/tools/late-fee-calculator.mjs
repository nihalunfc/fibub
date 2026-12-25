// #T2021 Late fee calculator
export const path = '/money/late-fee-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/late-fee-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.lfc .${s}`)).trim();
  const k = (n, v) => page.fill(`.lfc [data-k="${n}"]`, v);
  check((await t('lfc-big')) === 'Interest 11.64, total to add 81.64', 'late-fee-calculator: 1,000, 50 days, 8% + 0.5% base, + 70 fixed sum -> 81.64');
  check((await t('lfc-notes')).includes('50 days late at 8.5% a year') && (await t('lfc-notes')).includes('1,081.64'), 'late-fee-calculator: 8.5% a year, 50 days, 1,081.64 owed');
  await k('amount', '9999');
  check((await t('lfc-notes')).includes('UK fixed sum of 70.00'), 'late-fee-calculator: fixed sum 70 below 10,000');
  await k('amount', '10000');
  check((await t('lfc-notes')).includes('UK fixed sum of 100.00'), 'late-fee-calculator: fixed sum 100 at 10,000');
  await k('amount', '500');
  check((await t('lfc-notes')).includes('UK fixed sum of 40.00'), 'late-fee-calculator: fixed sum 40 under 1,000');
  await page.selectOption('.lfc [data-k="method"]', 'monthly'); await k('amount', '1000'); await k('flat', '25');
  check((await t('lfc-big')) === 'Interest 24.66, total to add 49.66', 'late-fee-calculator: 1.5% a month (18% a year), 50 days + 25 fee -> 49.66');
  await page.selectOption('.lfc [data-k="method"]', 'daily'); await k('rate', '0.1'); await k('flat', '0');
  check((await t('lfc-big')) === 'Interest 50.00, total to add 50.00', 'late-fee-calculator: 0.1% a day for 50 days -> 50.00');
  await k('asof', '2026-10-01');
  check((await t('lfc-say')).includes('Not late yet') && !(await page.textContent('.lfc')).includes('NaN'), 'late-fee-calculator: before the due date says not late');
  await k('amount', '0');
  check((await t('lfc-say')).includes('invoice amount'), 'late-fee-calculator: zero amount gives a message');
};
