// #T1305 MCMC fitter
export const path = '/science/mcmc-fitter/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/mcmc-fitter/`);
  const done = async () => { await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.mcf .mc-status')?.textContent || ''), null, { timeout: 60000 }); await page.waitForTimeout(150); };
  const t = (c) => page.textContent('.mcf ' + c);
  let big = '';
  const val = (name) => { const m = new RegExp('(?:^|[ ,])' + name + ' = (−?[\\d.]+)').exec(big); return m ? parseFloat(m[1].replace('−', '-')) : NaN; };
  await done();
  big = await t('.mc-big');
  check(/m = −?[\d.]+ \(\+/.test(big) && big.includes('b = ') && big.includes('ln f = '), 'mcmc: default example shows m, b and ln f with limits');
  check(Math.abs(val('m') + 1.2) < 0.25 && Math.abs(val('b') - 3.5) < 0.8, `mcmc: line example recovers the true slope -1.2 and intercept 3.5 (${big.slice(0, 40)})`);
  check((await page.$$('.mcf .mc-tab tbody tr')).length === 3 && await page.isVisible('.mcf .mc-fig1') && await page.isVisible('.mcf .mc-fig2') && await page.isVisible('.mcf .mc-fig3'), 'mcmc: table rows and three figures');
  check((await t('.mc-facts')).includes('Acceptance fraction') && (await t('.mc-facts')).includes('Autocorrelation time'), 'mcmc: acceptance and autocorrelation shown');
  await page.selectOption('.mcf .mc-pre', 'decay'); await page.waitForTimeout(300); await done();
  big = await t('.mc-big');
  check(Math.abs(val('A') - 10) < 1.5 && Math.abs(val('tau') - 3) < 0.6, `mcmc: decay preset gives A near 10 and tau near 3 (${big.slice(0, 50)})`);
  await page.selectOption('.mcf .mc-pre', 'gauss'); await page.waitForTimeout(300); await done();
  big = await t('.mc-big');
  check(Math.abs(val('mu') - 2.5) < 0.5 && Math.abs(val('s') - 1.3) < 0.4, `mcmc: distribution fit finds the mean 2.5 and width 1.3 (${big.slice(0, 50)})`);
  await page.selectOption('.mcf .mc-pre', 'line'); await page.waitForTimeout(300); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mcf .mc-csv')]); const f = OUT + 'mcmc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'step,walker,m,b,ln f,ln_posterior' && r.length > 1000, 'mcmc: CSV of the chain'); }
  // Keplerian radial-velocity preset
  await page.selectOption('.mcf .mc-pre', 'rv'); await page.waitForTimeout(400); await done();
  big = await t('.mc-big');
  check(Math.abs(val('P') - 4.23) < 0.03 && Math.abs(val('K') - 56) < 4 && Math.abs(val('e') - 0.2) < 0.1, `mcmc: radial-velocity preset recovers P 4.23 d, K 56 m/s and e 0.2 (${big.slice(0, 80)})`);
  check((await page.$$('.mcf .mc-tab tbody tr')).length === 7, 'mcmc: radial-velocity table has g, K, tp, P, e, w and the jitter');
  // covariance matrix preset, then a bad matrix
  await page.selectOption('.mcf .mc-pre', 'linecov'); await page.waitForTimeout(400); await done();
  check((await t('.mc-covmsg')).includes('covariance matrix') && /m = /.test(await t('.mc-big')), `mcmc: covariance preset uses the matrix (${(await t('.mc-covmsg')).slice(0, 60)})`);
  { const rows = (await page.inputValue('.mcf .mc-cov')).split('\n'); rows[0] = rows[0].split('\t').map((v, i) => (i === 1 ? '5' : v)).join('\t'); await page.fill('.mcf .mc-cov', rows.join('\n')); await page.waitForTimeout(1500); }
  check(/symmetric|positive definite/.test(await t('.mc-err')), 'mcmc: a broken covariance matrix gives a plain message');
  await page.fill('.mcf .mc-cov', '1 0\n0 1'); await page.waitForTimeout(1500);
  check((await t('.mc-err')).includes('24 by 24'), 'mcmc: a covariance matrix of the wrong size gives a plain message');
  await page.selectOption('.mcf .mc-pre', 'line'); await page.waitForTimeout(400); await done();
  await page.fill('.mcf .mc-f', 'exp(x'); await page.waitForTimeout(1200);
  check((await t('.mc-err')).startsWith('Formula:'), 'mcmc: bad formula gives a plain message');
  await page.fill('.mcf .mc-f', 'm*x + b'); await page.waitForTimeout(300); await done();
  await page.fill('.mcf .mc-w', '5'); await page.waitForTimeout(1200);
  check((await t('.mc-err')).includes('even number of walkers'), 'mcmc: too few walkers message');
  await page.fill('.mcf .mc-w', '32'); await page.fill('.mcf .mc-n', '300'); await page.fill('.mcf .mc-b', '400'); await page.waitForTimeout(1200);
  check((await t('.mc-err')).includes('Burn-in'), 'mcmc: burn-in too large message');
  await page.fill('.mcf .mc-b', '100'); await page.waitForTimeout(300); await done();
  check((await t('.mc-warn')).includes('shorter than about 50 autocorrelation times'), 'mcmc: short chain warns');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mcf .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'mcmc-fit.pdf', 'mcmc: PDF report'); }
};
