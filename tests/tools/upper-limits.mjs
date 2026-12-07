// #T1359 Upper limits
export const path = '/science/upper-limits/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/upper-limits/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.ulm ' + c);
  check((await t('.ul-big')).includes('3.00 events') || (await t('.ul-big')).includes('2.996'), `upper-limits: n=0 b=0 CLs 95 % limit is 3.00 (${(await t('.ul-big')).slice(0, 70)})`);
  { const tab = await t('.ul-tab'); check(/3\.0[89]/.test(tab), 'upper-limits: table has the Feldman-Cousins 3.09 limit at 95 %'); }
  await page.selectOption('.ulm .ul-pre', 'excess'); await page.waitForTimeout(1500);
  check((await t('.ul-sig')).includes('Observed Z') && /Z[^0-9]*3\.[0-9]/.test(await t('.ul-sig')), 'upper-limits: excess example shows about 3 sigma');
  check(await page.isVisible('.ulm .ul-fig1') && await page.isVisible('.ulm .ul-fig2'), 'upper-limits: belt and CLs figures');
  await page.selectOption('.ulm .ul-method', 'clstoys'); await page.waitForTimeout(2500);
  check((await t('.ul-big')).startsWith('CLs, toys'), 'upper-limits: toy method gives a limit');
  await page.fill('.ulm .ul-n', '-3'); await page.waitForTimeout(700);
  check((await t('.ul-err')).includes('whole number'), 'upper-limits: bad n gives a plain message');
  await page.fill('.ulm .ul-n', '4'); await page.waitForTimeout(600);
  await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.ulm .ul-sstat')?.textContent || ''), null, { timeout: 60000 });
  check((await page.$$('.ulm .ul-stab tbody tr')).length === 10 && await page.isVisible('.ulm .ul-fig3'), 'upper-limits: scan table and Brazil plot');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ulm .ul-scsv')]); const f = OUT + 'scan.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('x,expected'), 'upper-limits: scan CSV download'); }
};
