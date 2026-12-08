// #T1884 Confirmatory factor analysis
export const path = '/science/cfa-model/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/cfa-model/`); await page.waitForSelector('.cf .cf-out:not([hidden]) .cf-fit tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.cf ' + c);
  check((await t('.cf-big')).includes('χ²(24) = 44.2') && (await t('.cf-big')).includes('CFI 0.981'), 'cfa-model: default three-factor model gives chi-square 44.2 on 24 df and CFI 0.981 (as lavaan)');
  check((await t('.cf-mi')).includes('visual =~ x9') && (await t('.cf-mi')).includes('21.1'), 'cfa-model: modification index 21.1 suggests visual =~ x9');
  await page.click('.cf .cf-ex[data-ex="cross"]'); await page.waitForTimeout(700);
  check((await t('.cf-big')).includes('χ²(23) = 24.7'), 'cfa-model: adding the cross-loading drops chi-square to 24.7 on 23 df');
  await page.click('.cf .cf-ex[data-ex="one"]'); await page.waitForTimeout(700);
  check((await t('.cf-say')).includes('poor') && (await t('.cf-big')).includes('271'), 'cfa-model: one-factor model is called a poor fit');
  await page.fill('.cf .cf-model', 'f =~ x1'); await page.waitForTimeout(900);
  check((await t('.cf-err')).includes('only one indicator'), 'cfa-model: one-indicator factor gives a friendly message');
  check(!/NaN/.test(await page.textContent('.cf')), 'cfa-model: no NaN on screen');
  await page.click('.cf .cf-ex[data-ex="three"]'); await page.selectOption('.cf .cf-scale', 'std'); await page.waitForTimeout(800);
  check((await t('.cf-big')).includes('χ²(24) = 44.2') && !(await t('.cf-load')).includes('(fixed)'), 'cfa-model: standardised scaling gives the same fit and no fixed loadings');
  await page.selectOption('.cf .cf-est', 'sb'); await page.waitForTimeout(900);
  check((await t('.cf-big')).includes('Satorra-Bentler scaled χ²(24) = 42.4') && (await t('.cf-fit')).includes('1.04'), 'cfa-model: Satorra-Bentler gives scaled chi-square 42.4 and scaling factor 1.042 (as lavaan MLM)');
  await page.selectOption('.cf .cf-est', 'yb'); await page.waitForTimeout(900);
  check((await t('.cf-big')).includes('Yuan-Bentler scaled χ²(24) = 43.5') && (await t('.cf-fit')).includes('1.02'), 'cfa-model: Yuan-Bentler gives scaled chi-square 43.5 and scaling factor 1.016 (as lavaan MLR)');
  await page.click('.cf .cf-exord'); await page.waitForTimeout(2500);
  check((await t('.cf-big')).includes('WLSMV adjusted χ²(24) = 43,') && (await t('.cf-fit')).includes('Scaling factor') && !/NaN/.test(await page.textContent('.cf')) && (await t('.cf-mihelp')).includes('ordinal'), 'cfa-model: ordinal items with WLSMV give adjusted chi-square 43 on 24 df (as lavaan), no NaN');
  await page.selectOption('.cf .cf-est', 'ml'); await page.click('.cf .cf-in[data-in="cov"]'); await page.selectOption('.cf .cf-est', 'sb'); await page.waitForTimeout(900);
  check((await t('.cf-err')).includes('raw data'), 'cfa-model: robust estimator on a covariance matrix gives a friendly message');
  await page.selectOption('.cf .cf-est', 'ml'); await page.click('.cf .cf-in[data-in="data"]'); await page.click('.cf .cf-ex[data-ex="three"]'); await page.waitForTimeout(900);
  check(await page.$eval('.cf .cf-fig', (c) => c.width > 0), 'cfa-model: diagram drawn');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cf .cf-csv')]); const f = OUT + 'cfa.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('visual → x1'), 'cfa-model: CSV download'); }
};
