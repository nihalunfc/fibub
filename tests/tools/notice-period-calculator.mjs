// #T1233 Notice period calculator
export const path = '/everyday/notice-period-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/notice-period-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.npc .${s}`)).trim();
  check((await t('npc-big')) === 'Last working day: Monday 2027-01-04' && (await t('npc-sub')).includes('28 calendar days'), 'notice-period-calculator: 4 weeks from Mon 7 Dec 2026 -> Mon 4 Jan 2027, 28 days');
  await page.fill('.npc [data-k="s"]', '52000');
  check((await t('npc-pay')).includes('20 of 20 working days x 200.00 a day = 4,000.00'), 'notice-period-calculator: buy-out 52,000 a year -> 200 a day x 20 = 4,000');
  await page.selectOption('.npc [data-k="reg"]', 'ca-fed');
  check((await t('npc-pay')).includes('18 of 18 working days') && (await t('npc-pay')).includes('3,600.00'), 'notice-period-calculator: Canada holidays remove 2 days -> 3,600');
  await page.fill('.npc [data-k="bo"]', '5');
  check((await t('npc-pay')).includes('5 of 18 working days') && (await t('npc-pay')).includes('1,000.00'), 'notice-period-calculator: buy out only 5 days -> 1,000');
  await page.fill('.npc [data-k="s"]', ''); await page.selectOption('.npc [data-k="c"]', 'working'); await page.selectOption('.npc [data-k="u"]', 'days'); await page.fill('.npc [data-k="n"]', '20');
  check((await t('npc-big')) === 'Last working day: Wednesday 2027-01-06', 'notice-period-calculator: 20 working days with Canada holidays -> 6 Jan 2027');
  await page.selectOption('.npc [data-k="reg"]', 'none'); await page.selectOption('.npc [data-k="c"]', 'calendar'); await page.fill('.npc [data-k="d"]', '2026-11-27'); await page.selectOption('.npc [data-k="u"]', 'months'); await page.fill('.npc [data-k="n"]', '1');
  check((await t('npc-big')) === 'Last working day: Friday 2026-12-25' && (await t('npc-sub')).includes('not a working day'), 'notice-period-calculator: 1 month from 27 Nov ends Sunday 27 Dec, last working day Friday 25 Dec');
  await page.fill('.npc [data-k="n"]', '0');
  check((await t('npc-say')).includes('above 0') && !(await page.textContent('.npc')).includes('NaN'), 'notice-period-calculator: zero notice gives a message, no NaN');
};
