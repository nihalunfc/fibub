// #T1882 Prais-Winsten
export const path = '/science/prais-winsten/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/prais-winsten/`); await page.waitForSelector('.pwr .pwr-out:not([hidden]) .pwr-coef tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.pwr ' + c);
  check((await t('.pwr-big')).includes('Level change') && (await t('.pwr-say')).includes('rho ='), 'prais-winsten: example shows level change and rho');
  check((await t('.pwr-coef')).includes('Slope change') && (await t('.pwr-nw')).includes('Newey-West'), 'prais-winsten: coefficient table and the Newey-West second opinion');
  check(await page.$eval('.pwr .pwr-fig', (c) => c.width > 0), 'prais-winsten: plot drawn');
  const a = await t('.pwr-coef');
  await page.selectOption('.pwr .pwr-est', 'co'); await page.waitForTimeout(500);
  check((await t('.pwr-coef')) !== a && (await t('.pwr-coefhelp')).includes('degrees of freedom'), 'prais-winsten: Cochrane-Orcutt changes the numbers');
  await page.selectOption('.pwr .pwr-plot', 'acf'); await page.waitForTimeout(300); check(await page.$eval('.pwr .pwr-fig', (c) => c.width > 0), 'prais-winsten: autocorrelation plot drawn');
  await page.selectOption('.pwr .pwr-mode', 'reg'); await page.waitForTimeout(400);
  check((await t('.pwr-err')).includes('covariate'), 'prais-winsten: regression mode with no covariate gives a friendly message');
  await page.fill('.pwr .pwr-data', 'month,y\n1,2\n2,3\n3,4\n'); await page.waitForTimeout(900);
  check((await t('.pwr-err')).length > 5 && !/NaN/.test(await page.textContent('.pwr')), 'prais-winsten: tiny data gives a friendly message, no NaN');
  await page.selectOption('.pwr .pwr-ex', ''); await page.selectOption('.pwr .pwr-ex', 'panel'); await page.waitForSelector('.pwr .pwr-ptab tbody tr', { timeout: 20000 });
  check((await t('.pwr-coef')).includes('Panel-corrected SE') && (await page.$$('.pwr .pwr-ptab tbody tr')).length === 5, 'prais-winsten: panel example gives panel-corrected SEs and a rho row for each of 5 sites');
  const c1 = await t('.pwr-ptab'); await page.selectOption('.pwr .pwr-prho', 'panel'); await page.waitForTimeout(400);
  check((await t('.pwr-ptab')) !== c1 && !/NaN/.test(await page.textContent('.pwr')), 'prais-winsten: per-panel rho changes the rho table, no NaN');
  await page.selectOption('.pwr .pwr-ex', ''); await page.selectOption('.pwr .pwr-ex', 'ex'); await page.waitForSelector('.pwr .pwr-out:not([hidden]) .pwr-coef tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pwr .pwr-csv')]); const f = OUT + 'pwr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Durbin-Watson'), 'prais-winsten: CSV download'); }
};
