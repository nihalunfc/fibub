// #T1765 Ordinal regression
export const path = '/science/ordinal-regression/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/ordinal-regression/`); await page.waitForSelector('.or .or-out:not([hidden]) .or-fit tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.or ' + c);
  check((await t('.or-big')).includes('Likelihood-ratio'), 'ordinal-regression: default result shows the likelihood-ratio test');
  const co = await t('.or-cogroup'); check(co.includes('income') && co.includes('0.0303') && co.includes('1.655'), 'ordinal-regression: income 0.0303 and plan[Premium] 1.655 (as MASS::polr)');
  check((await t('.or-th')).includes('Fair | Good') && (await t('.or-th')).includes('2.60'), 'ordinal-regression: thresholds table has Fair | Good = 2.60');
  check((await t('.or-fit')).includes('-305.6') || (await t('.or-fit')).includes('−305.6'), 'ordinal-regression: log-likelihood -305.6');
  check((await t('.or-br')).includes('All predictors') && (await t('.or-br')).includes('5.09'), 'ordinal-regression: Brant test overall chi-square 5.09');
  check(await page.$eval('.or .or-fig', (c) => c.width > 0), 'ordinal-regression: probability plot drawn');
  await page.click('.or .or-mode[data-mode="mn"]'); await page.waitForFunction(() => /Bus compared/.test(document.querySelector('.or .or-cogroup')?.textContent || ''), null, { timeout: 20000 });
  check((await t('.or-fit')).includes('245'), 'ordinal-regression: multinomial log-likelihood -244.98');
  await page.fill('.or .or-order', 'Poor, Fair'); await page.waitForTimeout(900);
  check((await t('.or-err')).length > 5, 'ordinal-regression: too few categories gives a friendly message');
  check(!/NaN/.test(await page.textContent('.or')), 'ordinal-regression: no NaN on screen');
  await page.selectOption('.or .or-ex', ''); await page.selectOption('.or .or-ex', 'ex'); await page.waitForSelector('.or .or-out:not([hidden]) .or-fit tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.or .or-csv')]); const f = OUT + 'or.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Log-likelihood'), 'ordinal-regression: CSV download'); }
};
