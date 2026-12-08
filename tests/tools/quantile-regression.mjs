// #T1766 Quantile regression
export const path = '/science/quantile-regression/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/quantile-regression/`); await page.waitForSelector('.qr .qr-out:not([hidden]) .qr-coef tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.qr ' + c);
  const co = await t('.qr-coef'); check(co.includes('0.2889') && co.includes('1.822') && co.includes('2.089'), 'quantile-regression: median coefficients 0.2889 (age), 1.822 (educ), 2.089 (sex) as the LP solution');
  check((await t('.qr-fit')).includes('0.2847'), 'quantile-regression: pseudo-R1 0.2847 at the median (as statsmodels)');
  await page.waitForFunction(() => /differ|No clear/.test(document.querySelector('.qr .qr-eqsay')?.textContent || ''), null, { timeout: 30000 });
  check((await t('.qr-eq')).includes('All slopes together') && (await t('.qr-eqsay')).includes('differ'), 'quantile-regression: Wald test says the slopes differ across quantiles');
  await page.waitForFunction(() => document.querySelector('.qr .qr-fig2')?.width > 0, null, { timeout: 60000 }); check(await page.$eval('.qr .qr-fig1', (c) => c.width > 0), 'quantile-regression: scatter with quantile lines drawn');
  await page.fill('.qr .qr-taus', '0.5'); await page.waitForTimeout(1500);
  check((await t('.qr-eqsay')).includes('at least two'), 'quantile-regression: one quantile says the equality test needs two');
  await page.fill('.qr .qr-taus', '0.2, 1.5'); await page.waitForTimeout(900);
  check((await t('.qr-err')).includes('between 0 and 1'), 'quantile-regression: bad quantile gives a friendly message');
  await page.fill('.qr .qr-taus', '0.25, 0.75'); await page.selectOption('.qr .qr-se', 'bootstrap'); await page.selectOption('.qr .qr-reps', '200');
  await page.waitForFunction(() => /bootstrap \(200 resamples\)/.test(document.querySelector('.qr .qr-cohelp')?.textContent || ''), null, { timeout: 120000 });
  check(true, 'quantile-regression: bootstrap standard errors finish');
  check(!/NaN/.test(await page.textContent('.qr')), 'quantile-regression: no NaN on screen');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qr .qr-csv')]); const f = OUT + 'qr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Pseudo-R1'), 'quantile-regression: CSV download'); }
};
