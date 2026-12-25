// #T1544 Quit smoking savings
export const path = '/money/quit-smoking-savings/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/quit-smoking-savings/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.qs ${s}`)).trim();
  const ago = (d) => page.evaluate((d) => { const x = new Date(Date.now() - d * 86400000); const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; }, d);
  await page.fill('.qs [data-k="date"]', await ago(100));
  await page.fill('.qs [data-k="perday"]', '20'); await page.fill('.qs [data-k="price"]', '14.50');
  // 100 days x 20 x 0.725 = 1,450
  check(/^£1,4[5-9]|^£1,5/.test(await t('.qs-big')) && /^2,0\d\d cigarettes not smoked in 100 days/.test(await t('.qs-say')), 'quit-smoking-savings: 100 days, 20/day, 14.50 a pack -> about 1,450 and 2,000 cigarettes (part of today counts)');
  const rows = await page.locator('.qs .qs-proj tbody tr').allTextContents();
  check(rows[0].includes('£5,292.50') && rows[1].includes('£26,462.50') && rows[2].includes('£52,925.00'), 'quit-smoking-savings: 1, 5, 10 year projections 5,292.50 / 26,462.50 / 52,925.00');
  check((await t('.qs-work')).includes('£0.72') || (await t('.qs-work')).includes('£0.73'), 'quit-smoking-savings: shows price per cigarette');
  await page.fill('.qs [data-k="perday"]', '0');
  check((await t('.qs-say')).includes('more than 0') && !(await page.textContent('.qs')).includes('NaN'), 'quit-smoking-savings: 0 a day gives a message');
  await page.fill('.qs [data-k="perday"]', '10'); await page.fill('.qs [data-k="date"]', '2999-01-01');
  check((await t('.qs-say')).includes('future'), 'quit-smoking-savings: future date gives a message');
  await page.fill('.qs [data-k="date"]', await ago(0));
  check((await t('.qs-say')).includes('in 0 days'), 'quit-smoking-savings: quit today shows 0 days');
};
