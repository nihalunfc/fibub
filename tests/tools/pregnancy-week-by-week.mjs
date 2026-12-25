// #T1116 Pregnancy week by week
import { pregnancy } from '../../src/lib/everyday/pregnancy.ts';
export const path = '/everyday/pregnancy-week-by-week/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Mahendru et al. (2016) ovulation days 11, 16 and 39 (blog: pregnancy-dating-lmp-ovulation-crl-bland-altman-table-closes-sign-convention)
  const pl = pregnancy('lmp', '2026-01-01', '2026-06-01'), p16 = pregnancy('conception', '2026-01-17', '2026-06-01');
  check(pl.dueDate === '2026-10-08' && pl.weeks === 21 && pl.days === 4 && p16.dueDate === '2026-10-10' && p16.weeks === 21 && p16.days === 2, 'pregnancy-week-by-week: (no browser) LMP 1 Jan -> due 8 Oct, 21w4d on 1 Jun; ovulation day 16 (17 Jan) -> due 10 Oct, 21w2d');
  check(pregnancy('conception', '2026-01-12', '2026-06-01').dueDate === '2026-10-05' && pregnancy('conception', '2026-02-09', '2026-06-01').dueDate === '2026-11-02' && pregnancy('lmp', '2026-01-01', '2026-06-01', 30).dueDate === '2026-10-10', 'pregnancy-week-by-week: (no browser) ovulation day 11 -> 5 Oct, day 39 -> 2 Nov; 30-day cycle -> 10 Oct');
  if (!page) return;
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
