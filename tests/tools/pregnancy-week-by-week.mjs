// #T1116 Pregnancy week by week
export const path = '/everyday/pregnancy-week-by-week/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pregnancy-week-by-week/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.pwk ${s}`)).trim();
  const set = async (k, v) => page.fill(`.pwk [data-k="${k}"]`, v);
  check((await t('.pwk-say')).includes('Choose a date'), 'pregnancy-week-by-week: blank shows a prompt');
  await set('date', '2026-01-01'); await set('today', '2026-02-12');
  // 42 days = 6 weeks 0 days, due 2026-10-08 (1 Jan + 280 days)
  check((await t('.pwk-big')) === '6 weeks 0 days pregnant' && (await t('.pwk-sum')).includes('8 Oct 2026') && (await t('.pwk-sum')).includes('first trimester'), 'pregnancy-week-by-week: LMP 1 Jan, on 12 Feb = 6w0d, due 8 Oct');
  await set('today', '2026-07-01');
  check((await t('.pwk-big')) === '25 weeks 6 days pregnant' && (await t('.pwk-sum')).includes('second trimester'), 'pregnancy-week-by-week: 1 Jul = 25w6d, second trimester');
  await page.selectOption('.pwk [data-k="from"]', 'due'); await set('date', '2026-10-08'); await set('today', '2026-10-08');
  check((await t('.pwk-big')) === '40 weeks 0 days pregnant' && (await t('.pwk-sum')).includes('third trimester'), 'pregnancy-week-by-week: due date entered, on the day = 40w0d');
  await page.selectOption('.pwk [data-k="from"]', 'conception'); await set('date', '2026-01-15'); await set('today', '2026-01-15');
  check((await t('.pwk-big')) === '2 weeks 0 days pregnant', 'pregnancy-week-by-week: conception day = 14 days = 2w0d');
  check((await page.locator('.pwk .pwk-tbl tbody tr').count()) === 8, 'pregnancy-week-by-week: 8 key-date rows');
  await set('today', '2025-01-01');
  check((await t('.pwk-say')).includes('not started') && !(await page.textContent('.pwk')).includes('NaN'), 'pregnancy-week-by-week: day before the start gives a message');
};
