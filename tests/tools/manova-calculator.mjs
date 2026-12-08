// #T1764 MANOVA
export const path = '/science/manova-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/manova-calculator/`); await page.waitForSelector('.mv .mv-out:not([hidden]) .mv-tests tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.mv ' + c);
  check((await t('.mv-big')).includes('Wilks'), 'manova-calculator: default result shows Wilks lambda for the first factor');
  const tests = await t('.mv-tests'); check(tests.includes('0.4977') && tests.includes('0.5217'), 'manova-calculator: two-way table has Wilks 0.4977 and Pillai 0.5217 for method (as R)');
  check((await t('.mv-tests')).includes('method × school'), 'manova-calculator: interaction row present');
  await page.selectOption('.mv .mv-b', ''); await page.waitForTimeout(500);
  check(!(await t('.mv-tests')).includes('school') && (await t('.mv-tests')).includes('0.5327'), 'manova-calculator: one-way (no factor B) gives Wilks 0.5327 as R');
  check(await page.$eval('.mv .mv-fig', (c) => c.width > 0), 'manova-calculator: discriminant plot drawn');
  await page.fill('.mv .mv-data', 'g,a,b\nx,1,2\nx,2,1\nx,3,5\nx,4,3'); await page.waitForTimeout(900);
  check((await t('.mv-err')).length > 5 || (await t('.mv-big')).length > 0, 'manova-calculator: tiny data gives a message, not NaN');
  check(!/NaN/.test(await page.textContent('.mv')), 'manova-calculator: no NaN on screen');
  await page.selectOption('.mv .mv-ex', 'ex'); await page.waitForSelector('.mv .mv-out:not([hidden]) .mv-tests tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mv .mv-csv')]); const f = OUT + 'mv.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Pillai'), 'manova-calculator: CSV download'); }
};
