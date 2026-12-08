// #T1360 Fisher forecast
export const path = '/science/fisher-forecast/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/fisher-forecast/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.fff ' + c);
  const big = await t('.ff-big');
  check(big.includes('a = 1 ± 0.282') && big.includes('b = 2 ± 0.0477'), `fisher-forecast: straight-line errors (${big})`);
  check(await page.isVisible('.fff .ff-fig1') && (await t('.ff-mat')).includes('Covariance'), 'fisher-forecast: triangle plot and matrices');
  await page.selectOption('.fff .ff-pre', 'decay'); await page.waitForTimeout(900);
  check((await t('.ff-big')).startsWith('A = 5 ± ') && (await t('.ff-big')).includes('tau = 3 ± '), `fisher-forecast: decay preset (${await t('.ff-big')})`);
  await page.selectOption('.fff .ff-pre', 'sn'); await page.waitForTimeout(1200);
  check((await t('.ff-big')).includes('Om = 0.3') && (await t('.ff-tab')).includes('Marginalised'), 'fisher-forecast: supernova preset with three parameters');
  await page.selectOption('.fff .ff-pre', 'snx'); await page.waitForTimeout(2000);
  check((await t('.ff-big')).includes('Om = 0.3') && (await t('.ff-big')).includes('w = −1') && !(await t('.ff-err')).length, `fisher-forecast: exact-integral supernova preset gives errors (${(await t('.ff-big')).slice(0, 90)})`);
  await page.selectOption('.fff .ff-pre', 'drift'); await page.waitForTimeout(1500);
  check((await t('.ff-big')).includes('h = 0.7') && (await t('.ff-big')).includes('w = −1') && !(await t('.ff-err')).length, `fisher-forecast: redshift-drift preset with a where helper (${(await t('.ff-big')).slice(0, 90)})`);
  await page.fill('.fff .ff-f', 'integral(x, 1)'); await page.waitForTimeout(900);
  check((await t('.ff-err')).includes('integral'), 'fisher-forecast: a malformed integral gives a plain message');
  await page.selectOption('.fff .ff-pre', 'line'); await page.waitForTimeout(800);
  await page.fill('.fff .ff-f', 'a + b*x + c*x'); await page.waitForTimeout(900);
  check((await t('.ff-err')).includes('cannot be inverted'), 'fisher-forecast: degenerate parameters give a plain message');
  await page.fill('.fff .ff-f', 'a + b*x'); await page.waitForTimeout(900);
  await page.fill('.fff .ff-b', 'x\tsigma\n20\t1\n22\t1\n24\t1\n26\t1\n28\t1\n30\t1'); await page.waitForTimeout(900);
  check(Number((/b = 2 ± ([\d.]+)/.exec(await t('.ff-big')) || [])[1]) < 0.045, `fisher-forecast: adding experiment B tightens b (${await t('.ff-big')})`);
  await page.click('.fff .ff-mc'); await page.waitForFunction(() => /Done|failed/.test(document.querySelector('.fff .ff-mcs')?.textContent || ''), null, { timeout: 60000 });
  check((await t('.ff-mcs')).includes('close to Gaussian'), `fisher-forecast: MCMC check agrees for a linear model (${await t('.ff-mcs')})`);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fff .ff-csv')]); const f = OUT + 'fisher.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('parameter,fiducial'), 'fisher-forecast: CSV download'); }
};
