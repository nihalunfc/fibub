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
  await page.selectOption('.ulm .ul-pre', 'zero'); await page.waitForTimeout(1500);
  await page.fill('.ulm .ul-bsys', '9'); await page.waitForTimeout(400);
  check((await t('.ul-bout')).includes('3.265 × 10⁻⁹'), 'upper-limits: limit of 2.996 events x SES 1e-9 x 1.09 gives B < 3.265e-9');
  await page.selectOption('.ulm .ul-bmode', 'xsec'); await page.fill('.ulm .ul-eff', '0.8'); await page.fill('.ulm .ul-lum', '139'); await page.waitForTimeout(900);
  check((await t('.ul-bout')).includes('σ < 0.02936'), 'upper-limits: cross-section limit from efficiency and luminosity');
  await page.selectOption('.ulm .ul-bmode', 'parent'); await page.fill('.ulm .ul-eff', '2'); await page.waitForTimeout(600);
  check((await t('.ul-berr')).includes('fraction from 0 to 1'), 'upper-limits: efficiency above 1 gives a plain message');
};
