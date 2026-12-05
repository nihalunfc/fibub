// #T1169 Sinking funds
export const path = '/money/sinking-funds-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/sinking-funds-planner/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sf .${s}`)).trim();
  check((await page.locator('.sf .sf-item').count()) === 3 && (await t('sf-list')).includes('Fully funded.'), 'sinking-funds-planner: 3 examples, one fully funded');
  check(!(await page.isChecked('.sf .sf-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-sinking-v1'))) === null, 'sinking-funds-planner: remember box off, nothing stored');
  await page.click('.sf .sf-empty');
  check((await t('sf-big')) === 'No goals yet', 'sinking-funds-planner: empty list message');
  // dates: same day of month (max 28) 3 months ahead and 3 months back, so months left = 3 and total = 6
  const d = await page.evaluate(() => { const n = new Date(), day = Math.min(n.getDate(), 28); const f = (k) => { const x = new Date(n.getFullYear(), n.getMonth() + k, day); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }; return { due: f(3), start: f(-3), past: f(-2) }; });
  await page.fill('.sf [data-k="name"]', 'Car insurance'); await page.fill('.sf [data-k="target"]', '1200'); await page.fill('.sf [data-k="saved"]', '300'); await page.fill('.sf [data-k="due"]', d.due);
  await page.click('.sf .sf-add');
  check((await t('sf-big')) === '300.00 a month for all goals' && (await t('sf-list')).includes('for 3 months'), 'sinking-funds-planner: (1200-300)/3 = 300 a month');
  await page.fill('.sf [data-k="name"]', 'Gifts'); await page.fill('.sf [data-k="target"]', '600'); await page.fill('.sf [data-k="saved"]', '0'); await page.fill('.sf [data-k="due"]', d.due);
  await page.click('.sf .sf-add');
  check((await t('sf-big')) === '500.00 a month for all goals', 'sinking-funds-planner: total 300 + 200 = 500 a month');
  // behind: start 3 months back, 1200 due in 3 months, 300 saved -> original 200 a month, catching up adds 100
  await page.fill('.sf [data-k="name"]', 'Late start'); await page.fill('.sf [data-k="target"]', '1200'); await page.fill('.sf [data-k="saved"]', '300'); await page.fill('.sf [data-k="due"]', d.due); await page.fill('.sf [data-k="start"]', d.start);
  await page.click('.sf .sf-add');
  const li = await t('sf-list');
  check(li.includes('original plan was 200.00 a month') && li.includes('adds 100.00 a month') && li.includes('behind'), 'sinking-funds-planner: behind, original 200, catch-up +100');
  // past due
  await page.fill('.sf [data-k="name"]', 'Old bill'); await page.fill('.sf [data-k="target"]', '90'); await page.fill('.sf [data-k="due"]', d.past); await page.click('.sf .sf-add');
  check((await t('sf-list')).includes('due date has passed: 90.00 still needed now') && (await t('sf-say')).includes('past the due date'), 'sinking-funds-planner: past due shows the amount needed now');
  await page.check('.sf .sf-remember');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-sinking-v1') || '[]').length)) === 4, 'sinking-funds-planner: ticking remember stores 4 goals');
  await page.click('.sf .sf-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-sinking-v1'))) === null, 'sinking-funds-planner: Clear removes them');
  await page.fill('.sf [data-k="name"]', 'Bad'); await page.fill('.sf [data-k="target"]', '0'); await page.click('.sf .sf-add');
  check((await t('sf-msg')).includes('more than 0') && !(await page.textContent('.sf')).includes('NaN'), 'sinking-funds-planner: amount 0 gives a message, no NaN');
};
