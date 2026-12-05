// #T1234 Business days calculator
import { HOLIDAYS as BDH, holidaySet as bdSet, countBetween as bdCount, parseIso as bdIso } from '../../src/lib/everyday/business-days-calculator.ts';
export const path = '/everyday/business-days-calculator/';
export default async ({ page, check, BASE }) => {
  check(BDH.us.some((h) => h.date === '2027-12-31') && bdCount(bdIso('2027-12-20'), bdIso('2027-12-31'), { weekend: [6, 0], holidays: bdSet('us', new Set()) }).days === 8, 'business-days-calculator: US federal 2027 includes Fri 31 Dec (New Year 2028 observed); 20-31 Dec 2027 -> 8 working days');
  await page.goto(`${BASE}/everyday/business-days-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bdc .${s}`)).trim();
  check((await t('bdc-big')) === '23 working days', 'business-days-calculator: December 2026, Sat-Sun weekend -> 23 working days');
  await page.selectOption('.bdc [data-k="reg"]', 'ca-fed');
  check((await t('bdc-big')) === '22 working days' && (await t('bdc-sub')).includes('1 holidays'), 'business-days-calculator: Canada federal takes off Christmas Day (Boxing Day is a Saturday) -> 22');
  await page.selectOption('.bdc [data-k="reg"]', 'none'); await page.selectOption('.bdc [data-k="we"]', 'fri-sat');
  check((await t('bdc-sub')).includes('8 weekend days') && (await t('bdc-big')) === '23 working days', 'business-days-calculator: Fri-Sat weekend has 8 weekend days in Dec 2026');
  await page.fill('.bdc [data-k="cu"]', '2026-12-02 Shutdown\n2026-12-03');
  check((await t('bdc-big')) === '21 working days', 'business-days-calculator: two custom days off -> 21');
  await page.fill('.bdc [data-k="cu"]', ''); await page.selectOption('.bdc [data-k="we"]', 'sat-sun'); await page.selectOption('.bdc [data-k="reg"]', 'ca-fed');
  await page.click('.bdc [data-mode="add"]'); await page.fill('.bdc [data-k="a"]', '2026-12-21');
  check((await t('bdc-big')) === 'Wednesday 2027-01-06', 'business-days-calculator: add 10 working days to 21 Dec 2026 in Canada -> 6 Jan 2027');
  await page.fill('.bdc [data-k="n"]', '-3'); await page.selectOption('.bdc [data-k="reg"]', 'none');
  check((await t('bdc-big')) === 'Wednesday 2026-12-16', 'business-days-calculator: back 3 working days -> 16 Dec 2026');
  await page.fill('.bdc [data-k="n"]', 'abc');
  check((await t('bdc-say')).includes('whole number') && !(await page.textContent('.bdc')).includes('NaN'), 'business-days-calculator: bad number gives a message, no NaN');
};
