// #T1886 Rietveld refinement
export const path = '/science/rietveld-refinement/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/rietveld-refinement/`); await page.waitForTimeout(6000);
  const t = (c) => page.textContent('.rv ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  await page.waitForFunction(() => document.querySelector('.rv .rv-prog')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  check((await t('.rv-verdict')).includes('Rwp 5.') && /goodness of fit (0\.99|1\.0)/.test(await t('.rv-verdict')), 'rv: the example refines to Rwp about 5.4 % and GoF about 1');
  check((await t('.rv-pt')).includes('silicon') && (await t('.rv-pt')).includes('39.9'), 'rv: phase table lists silicon at about 40 wt %');
  check((await page.locator('.rv .rv-par tbody tr').count()) >= 12, 'rv: parameter table is shown');
  await page.selectOption('.rv .rv-meth', 'lebail'); await wait(1500);
  check((await t('.rv-pt')).includes('n/a (Le Bail)'), 'rv: Le Bail mode has no weight fractions');
  await page.click('.rv .rv-seq'); await page.waitForFunction(() => document.querySelector('.rv .rv-prog')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  check(/Rwp [0-9.]+ %/.test(await t('.rv-verdict')), 'rv: Le Bail refinement finishes with statistics');
  await page.fill('.rv .rv-in', 'hello'); await wait(1200);
  check((await t('.rv-err')).includes('could not find enough rows'), 'rv: text gives a friendly message');
  await page.click('.rv .rv-ex'); await page.waitForFunction(() => document.querySelector('.rv .rv-prog')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  await page.fill('.rv .rv-ph:nth-child(1) .cl[data-k=a]', '-5'); await wait(1500);
  check((await t('.rv-err2')).length > 5, 'rv: an impossible cell is explained');
  await page.click('.rv .rv-ex'); await page.waitForFunction(() => document.querySelector('.rv .rv-prog')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  await page.click('.rv .rv-pkex'); await wait(1500);
  check((await t('.rv-pkverdict')).includes('a = 4.7659') && (await t('.rv-pkverdict')).includes('15 of 15 peaks'), 'rv: peak-table mode refines the example corundum list to a = 4.7659(3) with 15 of 15 peaks');
  check((await page.locator('.rv .rv-pktab tbody tr').count()) === 15, 'rv: peak-table mode lists every reflection');
  await page.fill('.rv .rv-pk', '10\n11'); await page.click('.rv .rv-pkgo'); await wait();
  check((await t('.rv-pkerr')).length > 5, 'rv: a peak list that is too short or matches nothing is explained');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rv .rv-pcsv')]); const f = OUT + 'rv.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 2000 && r[0].includes('two_theta_deg'), 'rv: pattern and fit CSV downloads'); }
};
