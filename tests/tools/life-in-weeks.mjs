// #T2232 Life in weeks
export const path = '/everyday/life-in-weeks/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/life-in-weeks/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.lw .${s}`)).trim();
  await page.fill('.lw [data-k="today"]', '2026-12-08');
  // born 1990-06-15: age 36 on 2026-12-08, 176 days after the birthday = week 26 of row 36; 36 x 52 + 26 = 1,898 lived of 80 x 52 = 4,160
  check((await t('lw-big')) === '1,898 weeks lived, 2,262 to go', 'life-in-weeks: 1,898 lived, 2,262 to go');
  const sub = await t('lw-sub');
  check(sub.includes('45.6%') && sub.includes('You are 36, 13,325 days old') && sub.includes('in 189 days (27 weeks)'), 'life-in-weeks: 45.6%, age 36, 13,325 days, birthday in 189 days');
  check(await page.evaluate(() => { const c = document.querySelector('.lw-canvas'); return c.width > 0 && c.height > c.width; }), 'life-in-weeks: grid drawn, taller than wide for 80 rows');
  await page.fill('.lw .lw-md', '2015-09-01'); await page.fill('.lw .lw-mt', 'First job');
  check((await t('lw-mlist')) === 'First job: 2015-09-01, age 25, week 12 (lived)', 'life-in-weeks: milestone 2015-09-01 = age 25, week 12');
  await page.fill('.lw [data-k="years"]', '90');
  check((await t('lw-big')) === '1,898 weeks lived, 2,782 to go', 'life-in-weeks: to 90 = 4,680 weeks, 2,782 to go');
  await page.fill('.lw [data-k="birth"]', '2027-01-01');
  check((await t('lw-msg')).includes('after today') && !(await page.textContent('.lw')).includes('NaN'), 'life-in-weeks: birth after today gives a message, no NaN');
};
