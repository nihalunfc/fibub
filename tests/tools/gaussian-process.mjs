// #T1381 Gaussian process
export const path = '/science/gaussian-process/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/gaussian-process/`);
  const done = async () => { await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.gpx .gp-status')?.textContent || ''), null, { timeout: 90000 }); await page.waitForTimeout(200); };
  const t = (c) => page.textContent('.gpx ' + c);
  await done();
  check(/ln L = −?[\d.]+/.test(await t('.gp-big')) && (await page.$$('.gpx .gp-ht tbody tr')).length === 2, `gp: default example shows ln L and two hyperparameters (${await t('.gp-big')})`);
  check(await page.isVisible('.gpx .gp-f1') && await page.isVisible('.gpx .gp-f2') && await page.isVisible('.gpx .gp-f3'), 'gp: fit, prior and residual figures shown');
  await page.selectOption('.gpx .gp-pre', 'stellar'); await page.waitForTimeout(300); await done();
  const per = parseFloat(await page.inputValue('.gpx .gp-ht tbody tr:nth-child(4) input'));
  check(Math.abs(per - 12.5) < 0.5, `gp: quasi-periodic fit finds the 12.5 day period (${per})`);
  await page.selectOption('.gpx .gp-pre', 'sine'); await page.waitForTimeout(300); await done();
  await page.click('.gpx .gp-fit'); await page.fill('.gpx .gp-ht tbody tr:nth-child(1) input', '1'); await page.fill('.gpx .gp-ht tbody tr:nth-child(2) input', '1'); await page.waitForTimeout(1500); await done();
  const ll = parseFloat((await t('.gp-big')).replace('ln L = ', '').replace('−', '-'));
  check(Number.isFinite(ll), `gp: typed hyperparameters are used without fitting (${await t('.gp-big')})`);
  await page.click('.gpx .gp-fit'); await page.waitForTimeout(1500); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gpx .gp-csv')]); const f = OUT + 'gp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('x,mean,sd,sample1') && r.length === 201, 'gp: CSV of predictions'); }
  await page.fill('.gpx .gp-k', 'rbf + foo'); await page.waitForTimeout(1500);
  check((await t('.gp-err')).includes('not a kernel name'), 'gp: bad kernel gives a plain message');
  await page.fill('.gpx .gp-k', 'm32 + white'); await page.waitForTimeout(500); await done();
  check((await page.$$('.gpx .gp-ht tbody tr')).length === 3, 'gp: changing the kernel rebuilds the hyperparameter table');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gpx .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'gaussian-process.pdf', 'gp: PDF report'); }
};
