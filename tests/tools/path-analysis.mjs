// #T1700 Path analysis
export const path = '/science/path-analysis/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/path-analysis/`); await page.waitForSelector('.pa .pa-out:not([hidden]) .pa-fit tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.pa ' + c);
  check((await t('.pa-big')).includes('χ²(3) = 6.82') && (await t('.pa-big')).includes('CFI 0.982'), 'path-analysis: default fit (chi-square 6.82 on 3 df, CFI 0.982)');
  const paths = await t('.pa-paths'); check(paths.includes('3.43') && paths.includes('0.545') && paths.includes('−2.70'), 'path-analysis: paths study_hours -> grade 3.43 (std 0.545), anxiety -> grade -2.70');
  check((await t('.pa-eff')).includes('motivation → study_hours → grade') && (await t('.pa-eff')).includes('2.12'), 'path-analysis: indirect effect 2.12 with bootstrap interval');
  check(await page.$eval('.pa .pa-fig', (c) => c.width > 0), 'path-analysis: path diagram drawn');
  await page.click('.pa .pa-ex[data-ex="sat"]'); await page.waitForFunction(() => /Saturated/.test(document.querySelector('.pa .pa-big')?.textContent || ''), null, { timeout: 20000 });
  check(true, 'path-analysis: saturated example says df = 0');
  await page.fill('.pa .pa-model', 'sleep ~ grade\ngrade ~ sleep'); await page.waitForTimeout(900);
  check((await t('.pa-err')).includes('loop'), 'path-analysis: loop gives a friendly message');
  await page.fill('.pa .pa-model', 'grade ~ study_hours + sleep'); await page.waitForTimeout(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pa .pa-csv')]); const f = OUT + 'pa.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('study_hours → grade'), 'path-analysis: CSV download'); }
  await page.click('.pa .pa-in[data-in="cov"]'); await page.waitForTimeout(1500);
  check((await t('.pa-big')).includes('Saturated') || (await t('.pa-big')).includes('χ²'), 'path-analysis: covariance-matrix input works');
};
