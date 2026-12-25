// #T1774 Species distribution
export const path = '/science/species-distribution/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/species-distribution/`);
  const done = (re) => page.waitForFunction((s) => new RegExp(s).test(document.querySelector('.sd-big')?.textContent || ''), re, { timeout: 90000 });
  await done('AUC'); const t = (c) => page.textContent('.sd ' + c);
  check((await t('.sd-big')).includes('MaxEnt-style model: AUC 0.89, TSS 0.64') && (await t('.sd-big')).includes('cross-validated AUC 0.88'), 'species-distribution: the example gives MaxEnt-style AUC 0.89, TSS 0.64 and a cross-validated AUC (' + (await t('.sd-big')) + ')');
  check((await t('.sd-imp')).includes('temp') && (await t('.sd-imp')).replace(/\s/g, '').includes('82%'), 'species-distribution: temperature carries 82 % of the importance');
  await page.selectOption('.sd .sd-kind', 'logistic'); await done('Logistic regression: AUC 0.89');
  check((await t('.sd-coef')).includes('−2.97') && (await t('.sd-coef')).includes('0.611'), 'species-distribution: logistic temp coefficient -2.97, SE 0.611 as statsmodels');
  await page.selectOption('.sd .sd-plot', 'surf'); await page.waitForTimeout(300);
  check(await page.$eval('.sd .sd-fig', (c) => c.width > 0 && c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3] > 0), 'species-distribution: the suitability surface is drawn');
  await page.selectOption('.sd .sd-plot', 'map'); await page.waitForTimeout(200);
  check((await page.$$('.sd .sd-plot option')).length === 4, 'species-distribution: four plots (response, surface, map, ROC) because the data have lat and lon');
  // untick a variable
  await page.click('.sd .sd-vars input[data-v=elev]'); await done('Logistic regression'); await page.waitForTimeout(800);
  check(!(await t('.sd-coef')).includes('elev'), 'species-distribution: an unticked variable leaves the model');
  // edge cases
  await page.fill('.sd .sd-pres', 'lat,lon\n1,2\n3,4'); await page.waitForTimeout(1200);
  check((await t('.sd-err')).includes('No environmental columns'), 'species-distribution: a table with no variables gives a friendly message');
  await page.fill('.sd .sd-pres', 'temp,precip\n18,1000\n19,1100\n18,1200'); await page.waitForTimeout(1500);
  check(/Both tables|at least 5/.test(await t('.sd-err')), 'species-distribution: too few points or mismatched columns gives a friendly message (' + (await t('.sd-err')) + ')');
  await page.click('.sd .sd-ex'); await done('AUC');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sd .sd-csv')]); const f = OUT + 'sd.csv'; await d.saveAs(f); const s = readFileSync(f, 'utf8'); check(s.startsWith('group,lat,lon,temp') && s.split('\n').length > 400, 'species-distribution: scores CSV has every point'); }
};
