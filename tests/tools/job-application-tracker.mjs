// #T2376 job-application-tracker
export const path = '/documents/job-application-tracker/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.jat .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.jat ${s}`)).trim(), all = () => page.textContent('.jat .ft-report');
  check((await t('.ft-big')) === '1 thing to do now' && (await all()).includes('quiet for 14 days'), 'tracker: quiet application flagged');
  check((await t('.ft-mean')).includes('3 sent') && (await t('.ft-mean')).includes('2 replied (67%)') && (await t('.ft-mean')).includes('1 led to an interview (33%)'), 'tracker: rates');
  await page.fill('.jat [data-k="wait"]', '30'); check((await t('.ft-big')) === 'Nothing due today', 'tracker: wait 30 days');
  await page.fill('.jat [data-r="company"] >> nth=0', '=1+1<img src=x>'); check((await all()).includes('=1+1<img src=x>'), 'tracker: typed code is shown as text');
  const [c] = await Promise.all([page.waitForEvent('download'), page.click('.jat .ft-csv')]); await c.saveAs(`${OUT}jobs.csv`); check(readFileSync(`${OUT}jobs.csv`, 'utf8').includes("'=1+1"), 'tracker: CSV cannot run a formula');
  await page.click('.jat [data-add="apps"]'); check((await page.locator('.jat .ft-row').count()) === 4, 'tracker: add a row');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-job-tracker-v1'));
  check((await kept()) === null, 'tracker: nothing kept until the box is ticked');
  await page.check('.jat .ft-keep'); check((await kept()) !== null, 'tracker: kept when ticked');
  await page.click('.jat .ft-clear'); check((await kept()) === null, 'tracker: Clear removes it');
  check(!(await page.textContent('.jat .ft-out')).includes('NaN'), 'job-application-tracker: no NaN');
};
