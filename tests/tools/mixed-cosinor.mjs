// #T1883 Mixed cosinor
export const path = '/science/mixed-cosinor/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/mixed-cosinor/`); await page.waitForSelector('.mcs .mcs-out:not([hidden]) .mcs-pop tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.mcs ' + c);
  check((await t('.mcs-big')).includes('Population rhythm') && (await t('.mcs-pop')).includes('Hotelling'), 'mixed-cosinor: example shows the population-mean cosinor');
  await page.waitForFunction(() => document.querySelector('.mcs .mcs-fix tbody tr'), null, { timeout: 60000 });
  check((await t('.mcs-fix')).includes('MESOR') && (await t('.mcs-mix')).includes('likelihood ratio'), 'mixed-cosinor: mixed-effects table appears');
  check((await t('.mcs-gtests')).includes('Watson-Williams') && (await t('.mcs-subj')).includes('S12'), 'mixed-cosinor: group comparison and per-subject table');
  check(await page.$eval('.mcs .mcs-fig', (c) => c.width > 0), 'mixed-cosinor: curves plot drawn');
  await page.selectOption('.mcs .mcs-plot', 'region'); await page.waitForTimeout(300); check(await page.$eval('.mcs .mcs-fig', (c) => c.width > 0), 'mixed-cosinor: confidence region plot drawn');
  const before = await t('.mcs-pop');
  await page.fill('.mcs .mcs-period', '12'); await page.waitForTimeout(900);
  check((await t('.mcs-pop')) !== before, 'mixed-cosinor: changing the period changes the fit');
  await page.fill('.mcs .mcs-period', '0'); await page.waitForTimeout(900);
  check((await t('.mcs-err')).includes('period'), 'mixed-cosinor: period 0 gives a friendly message');
  await page.fill('.mcs .mcs-period', '24'); await page.fill('.mcs .mcs-data', 'subject,hour,y\na,1,2\na,2,3\nb,1,3\nb,2,4\n'); await page.waitForTimeout(900);
  check((await t('.mcs-err')).length > 5 && !/NaN/.test(await page.textContent('.mcs')), 'mixed-cosinor: too little data gives a friendly message, no NaN');
  await page.selectOption('.mcs .mcs-ex', ''); await page.selectOption('.mcs .mcs-ex', 'sum'); await page.waitForSelector('.mcs .mcs-sout:not([hidden]) .mcs-stab tbody tr', { timeout: 20000 });
  check((await t('.mcs-sbig')).includes('amplitude') && (await t('.mcs-swarn')).includes('depend on the reported SEMs') && (await page.$$('.mcs .mcs-spts tbody tr')).length === 8, 'mixed-cosinor: summary example fits 8 time points and warns that the interval depends on the SEMs');
  const sb = await t('.mcs-stab'); await page.selectOption('.mcs .mcs-sb', 'exact'); await page.waitForTimeout(500);
  check((await t('.mcs-stab')) !== sb && !/NaN/.test(await page.textContent('.mcs')) && await page.$eval('.mcs .mcs-sfig', (c) => c.width > 0), 'mixed-cosinor: exact-SEM basis changes the limits, plot drawn, no NaN');
  await page.selectOption('.mcs .mcs-ex', ''); await page.selectOption('.mcs .mcs-ex', 'ex'); await page.waitForSelector('.mcs .mcs-out:not([hidden]) .mcs-pop tbody tr'); await page.waitForFunction(() => document.querySelector('.mcs .mcs-fix tbody tr'), null, { timeout: 60000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mcs .mcs-csv')]); const f = OUT + 'mcs.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('MESOR'), 'mixed-cosinor: CSV download'); }
};
