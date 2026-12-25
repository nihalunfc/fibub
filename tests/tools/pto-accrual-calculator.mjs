// #T1922 PTO calculator
export const path = '/money/pto-accrual-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/pto-accrual-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.pac .${c}`)).trim();
  // 4 h every two weeks from 8 Dec 2026 to 30 Jun 2027 = 14 periods, 20 + 56 = 76 h = 9.5 days
  check((await t('pac-hrs')) === '76' && (await t('pac-days')) === '9.5' && (await t('pac-work')).includes('20 now + 14 x 4'), 'pto-accrual-calculator: 20 h + 14 periods x 4 h = 76 h = 9.5 days');
  await page.selectOption('.pac [data-k="freq"]', 'monthly');
  // monthly: 204 days / 30.44 = 6 periods x 4 = 24 -> 44 h
  check((await t('pac-hrs')) === '44', 'pto-accrual-calculator: monthly = 6 periods, 44 h');
  await page.selectOption('.pac [data-k="freq"]', 'biweekly');
  await page.evaluate(() => document.querySelectorAll('.pac details').forEach((d) => (d.open = true)));
  await page.fill('.pac [data-k="cap"]', '50');
  check((await t('pac-hrs')) === '50' && (await page.textContent('.pac .pac-list')).includes('Lost to the cap'), 'pto-accrual-calculator: cap of 50 holds the balance and shows lost hours');
  await page.fill('.pac [data-k="cap"]', ''); await page.fill('.pac [data-k="bal"]', '100'); await page.fill('.pac [data-k="carry"]', '40');
  // Jan 5 2027 crosses the new year: 104 -> carry 40 then +4 per period; periods after Dec 22: 13 x 4 = 52 -> 92
  check((await t('pac-hrs')) === '92', 'pto-accrual-calculator: carry-over limit of 40 at new year gives 92 h');
  await page.fill('.pac [data-k="carry"]', ''); await page.fill('.pac [data-k="bal"]', '20'); await page.fill('.pac [data-k="taken"]', '16');
  check((await t('pac-hrs')) === '60' && (await t('pac-days')) === '7.5', 'pto-accrual-calculator: taking 16 h leaves 60 h = 7.5 days');
  await page.selectOption('.pac [data-k="mode"]', 'worked'); await page.fill('.pac [data-k="taken"]', '0');
  // 1 h per 30 worked, 40 h/wk, biweekly: 40*52/26 = 80 h worked a period -> 2.6667 h; 14 periods = 37.33; +20 = 57.3
  check((await t('pac-hrs')) === '57.3', 'pto-accrual-calculator: 1 h per 30 worked = 2.667 h a period, 57.3 h');
  await page.fill('.pac [data-k="end"]', '2026-01-01');
  check((await t('pac-say')).includes('on or after') && !(await page.textContent('.pac')).includes('NaN'), 'pto-accrual-calculator: end before start gives a message');
};
