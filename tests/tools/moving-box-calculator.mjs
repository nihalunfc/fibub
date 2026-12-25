// #T1224 Moving box calculator
export const path = '/everyday/moving-box-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/moving-box-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.mv .${c}`)).trim();
  check((await t('mv-total')) === 'About 67 boxes' && (await t('mv-sizes')).replace(/\s+/g, ' ').includes('Small: 17Medium: 33Large: 15Wardrobe: 2'), 'moving-box-calculator: default home = 67 boxes (17/33/15/2)');
  check((await t('mv-supplies')).includes('5 rolls') && (await t('mv-supplies')).includes('34 lb'), 'moving-box-calculator: 5 rolls of tape, 34 lb paper');
  check((await t('mv-truck')).includes('15 ft truck') && (await t('mv-truck')).includes('704'), 'moving-box-calculator: about 704 cu ft -> 15 ft truck');
  await page.selectOption('.mv [data-k="fill"]', 'heavy');
  check((await t('mv-total')) === 'About 95 boxes', 'moving-box-calculator: heavy home = 95 boxes');
  await page.fill('.mv [data-room="bed"]', '5'); await page.fill('.mv [data-room="garage"]', '1');
  check((await t('mv-truck')).includes('26 ft') || (await t('mv-truck')).includes('20 ft'), 'moving-box-calculator: bigger home needs a bigger truck');
  await page.fill('.mv [data-room="bed"]', '0'); for (const r of ['living', 'kitchen', 'bath', 'dining', 'other', 'garage']) await page.fill(`.mv [data-room="${r}"]`, '0');
  check((await t('mv-total')).includes('Add at least one room') && !(await page.textContent('.mv')).includes('NaN'), 'moving-box-calculator: no rooms gives a message');
  await page.fill('.mv [data-room="bed"]', '1'); await page.fill('.mv [data-k="date"]', '2027-03-15');
  check((await page.textContent('.mv .mv-list')).includes('8 weeks before · Mon 18 Jan'), 'moving-box-calculator: 8 weeks before 15 Mar 2027 is 18 Jan');
  await page.click('.mv [data-item="a1"]');
  check((await t('mv-prog')) === '1 of 22 jobs ticked' && (await page.evaluate(() => localStorage.getItem('fibub-moving-box-v1'))) === null, 'moving-box-calculator: tick counted, nothing stored without opt-in');
};
