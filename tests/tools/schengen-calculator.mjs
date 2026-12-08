// #T1840 Schengen calculator
export const path = '/everyday/schengen-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/schengen-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.sch .${s}`)).trim();
  check((await t('sch-used')) === '0 of 90 days used' && (await t('sch-stay')).includes('may stay 90 days'), 'schengen-calculator: no trips -> 0 used, 90 allowed');
  await page.click('.sch .sch-ex'); await page.waitForTimeout(150);
  check((await t('sch-used')) === '65 of 90 days used', 'schengen-calculator: 45 + 20 days = 65 used on 8 Dec 2026');
  check((await t('sch-stay')).includes('may stay 25 days') && (await t('sch-stay')).includes('1 Jan 2027'), 'schengen-calculator: 25 days left, latest exit 1 Jan 2027');
  check((await t('sch-earliest')).includes('3 Feb 2027'), 'schengen-calculator: earliest entry for 30 days is 3 Feb 2027');
  await page.fill('.sch [data-k="want"]', '20');
  check((await t('sch-earliest')).includes('(your planned date works)'), 'schengen-calculator: a 20-day stay fits today');
  // Edge: exit before entry gives a message, no NaN
  await page.click('.sch .sch-add');
  await page.fill('.sch .sch-trip:last-child [data-e]', '2026-12-20'); await page.fill('.sch .sch-trip:last-child [data-x]', '2026-12-10');
  check((await t('sch-say')).includes('cannot leave before') && !(await page.textContent('.sch')).includes('NaN'), 'schengen-calculator: exit before entry gives a message');
  // Overstay warning: a 100-day trip
  await page.click('.sch .sch-clear'); await page.click('.sch .sch-add');
  await page.fill('.sch .sch-trip [data-e]', '2026-06-01'); await page.fill('.sch .sch-trip [data-x]', '2026-09-08');
  check((await page.textContent('.sch .sch-warn')).includes('Trip 1 goes over 90 days on 30 Aug 2026'), 'schengen-calculator: 100-day trip flagged on day 91 (30 Aug)');
};
