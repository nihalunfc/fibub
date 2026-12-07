// #T1346 ANCOVA calculator
export const path = '/science/ancova-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/ancova-calculator/`); await page.waitForTimeout(1500);
  const t = async (s) => (await page.textContent(`.ac2 ${s}`)).trim();
  check((await t('.ac2-big')).startsWith('method: F(2, 17) = 10.96, p = 0.000874'), 'ancova-calculator: example F(2, 17) = 10.96, p = 0.000874');
  const adj = await page.locator('.ac2 .ac2-adj tbody tr').allTextContents();
  check(adj.length === 3 && adj[0].includes('18.093') && adj[1].includes('20.193') && adj[2].includes('17.628'), 'ancova-calculator: adjusted means 18.093, 20.193, 17.628');
  check((await t('.ac2-slope')).startsWith('The slopes look parallel') && (await t('.ac2-slopetab')).includes('0.3919'), 'ancova-calculator: slope test F(2, 15) = 0.3919, parallel');
  const pairs = await page.locator('.ac2 .ac2-pairs tbody tr').allTextContents();
  check(pairs[0].startsWith('A − B−2.1') && pairs[0].includes('0.00588'), 'ancova-calculator: Tukey A - B = -2.1, p = 0.00588');
  await page.selectOption('.ac2 .ac2-ph', 'bonferroni'); await page.waitForTimeout(600);
  const pb = await page.locator('.ac2 .ac2-pairs tbody tr').allTextContents();
  check(pb[2].includes('0.00121'), 'ancova-calculator: Bonferroni B - C p = 0.00121');
  await page.selectOption('.ac2 .ac2-ss', 'I'); await page.waitForTimeout(600);
  check((await t('.ac2-tab')).includes('234.428') === false && (await t('.ac2-tabhelp')).includes('Type I'), 'ancova-calculator: Type I changes the table');
  // Edge: untick the covariate
  await page.evaluate(() => document.querySelectorAll('.ac2 .ac2-covs input').forEach((c) => { c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }));
  await page.waitForTimeout(600);
  check((await t('.ac2-err')).includes('covariates') && !(await page.textContent('.ac2')).includes('NaN'), 'ancova-calculator: no covariate gives a friendly message');
};
