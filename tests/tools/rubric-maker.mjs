// #T1250 Rubric maker
export const path = '/everyday/rubric-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rubric-maker/`); await page.waitForTimeout(500);
  const tot = async () => (await page.textContent('.rb .rb-total')).trim();
  check((await tot()).includes('Maximum 12 points'), 'rubric: 3 criteria x 4 points = max 12 before scoring');
  await page.click('.rb-m[data-m="score"]');
  const cell = (c, l) => page.locator(`.rb-cell[data-c="${c}"][data-l="${l}"]`);
  await cell(0, 1).click(); await cell(1, 0).click(); await cell(2, 2).click();
  check((await tot()) === '9 out of 12 = 75%', 'rubric: 3 + 4 + 2 = 9 of 12 = 75%');
  await cell(2, 2).click();
  check((await tot()) === '7 out of 12 = 58.3%', 'rubric: tapping again clears the row -> 7 of 12 = 58.3%');
  await page.click('.rb-m[data-m="build"]');
  await page.locator('[data-l="0"][data-f="pts"]').fill('5');
  await page.click('.rb-m[data-m="score"]');
  check((await tot()).includes('out of 15') , 'rubric: top level 5 points -> max 15');
  await page.click('.rb-m[data-m="build"]');
  await page.click('.rb-addl');
  check((await page.locator('.rb-tbl thead th').count()) === 6, 'rubric: Add level gives a 5th level column');
  await page.click('.rb-addc');
  check((await page.locator('.rb-tbl tbody tr').count()) === 4, 'rubric: Add criterion gives a 4th row');
  check(!(await page.textContent('.rb')).includes('NaN'), 'rubric: no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rb-csv')]);
  const body = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
  check(body.includes('Criterion') && body.includes('Percent'), 'rubric: CSV has criteria and percent');
};
