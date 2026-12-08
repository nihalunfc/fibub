// #T1558 Golf handicap
export const path = '/everyday/golf-handicap/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/golf-handicap/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.gh .${s}`)).trim();
  check((await t('gh-index')) === 'Handicap Index: 9.8', 'golf-handicap: 8 example rounds -> index 9.8 (lowest 2 of 8: 8.8, 10.8)');
  const d = await page.$$eval('.gh .gh-d', (e) => e.map((x) => x.textContent));
  check(d.join(',') === '12.5,17.0,10.8,13.9,8.8,13.4,11.8,16.5', 'golf-handicap: differentials 113/slope x (score - rating - PCC)');
  check((await t('gh-course')) === 'Course handicap: 11', 'golf-handicap: 9.8 x 130/113 + 0.1 = 11.37 -> 11');
  await page.fill('.gh [data-k="callow"]', '90');
  check((await t('gh-course')).includes('playing 10'), 'golf-handicap: 90% allowance gives playing handicap 10');
  await page.fill('.gh [data-k="callow"]', '100');
  // Table 5.2a edge: 3 scores = lowest 1 minus 2.0 (differentials 12.5, 17.0, 10.8 -> 10.8 - 2.0 = 8.8)
  for (let i = 7; i >= 3; i--) await page.locator('.gh .gh-row').nth(i).locator('button').click();
  check((await t('gh-index')) === 'Handicap Index: 8.8', 'golf-handicap: 3 scores, lowest 10.8 minus 2.0 = 8.8');
  await page.locator('.gh .gh-row').nth(2).locator('button').click();
  check((await t('gh-index')).includes('need 3'), 'golf-handicap: 2 scores asks for 3');
  await page.click('.gh .gh-reset');
  await page.fill('.gh [data-k="csl"]', '0');
  check((await t('gh-cwork')).includes('slope') && !(await page.textContent('.gh')).includes('NaN'), 'golf-handicap: slope 0 gives a message, no NaN');
};
