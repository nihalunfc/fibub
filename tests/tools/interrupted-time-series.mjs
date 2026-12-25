// #T1702 Interrupted time series
export const path = '/science/interrupted-time-series/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/interrupted-time-series/`); await page.waitForSelector('.it .it-out:not([hidden]) .it-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.it ' + c);
  check((await t('.it-big')).includes('level change −4.59') && (await t('.it-big')).includes('slope change −0.385'), 'interrupted-time-series: default level -4.59 and slope change -0.385');
  check((await t('.it-eft')).includes('-45 %') || (await t('.it-eft')).includes('−45 %'), 'interrupted-time-series: effect at month 48 is 45 % below the counterfactual');
  check(await page.$eval('.it .it-fig', (c) => c.width > 0) && await page.$eval('.it .it-acf', (c) => c.width > 0), 'interrupted-time-series: chart and ACF drawn');
  await page.click('.it .it-ex[data-ex="control"]'); await page.waitForFunction(() => /Treated minus control/.test(document.querySelector('.it .it-big')?.textContent || ''), null, { timeout: 20000 });
  check((await t('.it-big')).includes('−4.93'), 'interrupted-time-series: comparative level change -4.93');
  await page.fill('.it .it-start', '2'); await page.waitForTimeout(1200);
  check((await t('.it-err')).includes('at least 3'), 'interrupted-time-series: change too early gives a friendly message');
  await page.fill('.it .it-start', '25'); await page.selectOption('.it .it-season', 'none'); await page.waitForTimeout(1200);
  check((await t('.it-tab')).includes('Level change'), 'interrupted-time-series: no seasonality still fits');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.it .it-csv')]); const f = OUT + 'it.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Level change'), 'interrupted-time-series: CSV download'); }
};
