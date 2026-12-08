// #T1760 Primer design
export const path = '/science/primer-design/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/primer-design/`); await page.waitForSelector('.pdz .pd-out:not([hidden]) .pd-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.pdz ' + c);
  check(/10 primer pairs/.test(await t('.pd-big')) && /bases 560 to 640/.test(await t('.pd-big')), 'primer-design: default example gives 10 pairs for the target');
  const row = (await t('.pd-tab tbody tr')); check(/bp/.test(row) && /\d\d\.\d \/ \d\d\.\d/.test(row), 'primer-design: first row shows sequences, Tm and product size');
  check(await page.$eval('.pdz .pd-fig', (c) => c.width > 0), 'primer-design: map drawn');
  await page.click('.pdz .pd-mode[data-m="qpcr"]'); await page.waitForFunction(() => /70 to 150/.test(document.querySelector('.pdz .pd-modehelp')?.textContent || '') && /\b(7\d|1[0-4]\d|150) bp product/.test(document.querySelector('.pdz .pd-big')?.textContent || ''), null, { timeout: 20000 });
  check(true, 'primer-design: qPCR mode gives a short amplicon (70 to 150 bp)');
  await page.click('.pdz .pd-mode[data-m="pcr"]');
  await page.fill('.pdz .pd-te', '9999'); await page.waitForTimeout(900);
  check(/between 1 and 1200/.test(await t('.pd-err')), 'primer-design: a target outside the template gives a friendly message');
  await page.fill('.pdz .pd-te', '640'); await page.waitForSelector('.pdz .pd-out:not([hidden])');
  await page.fill('.pdz .pd-s[data-k="mg"]', '4'); await page.waitForTimeout(1200);
  const row2 = await t('.pd-tab tbody tr'); check(row2 !== row, 'primer-design: changing Mg2+ changes the ranked table (Tm moves)');
  await page.click('.pdz .pd-tab tbody tr:nth-child(3)'); check(/Pair 3/.test(await t('.pd-sel')), 'primer-design: clicking a row shows that pair');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pdz .pd-csv')]); const f = OUT + 'pd.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('forward_5to3'), 'primer-design: CSV download'); }
};
