// #T1892 Isotope dilution
export const path = '/science/isotope-dilution/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/isotope-dilution/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.idm ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  check((await t('.id-big')).includes('3.1803'), 'isotope-dilution: the single IDMS example gives 3.1803 umol/g');
  check((await t('.id-tab')).includes('Measured blend ratio') && (await page.locator('.idm .id-tab tbody tr').count()) === 9, 'isotope-dilution: the budget lists 9 inputs');
  check((await t('.id-optsay')).includes('Best blend R = 0.4'), 'isotope-dilution: the best blend ratio is 0.43 (geometric mean)');
  await page.fill('.idm input[data-k=Rb]', '20'); await wait(); check((await t('.id-err')).includes('must lie between'), 'isotope-dilution: a blend ratio outside the two materials is explained');
  await page.fill('.idm input[data-k=Rb]', '1.05'); await wait();
  await page.selectOption('.idm .id-mode', 'double'); await wait(); check((await t('.id-big')).includes('10.57'), 'isotope-dilution: double IDMS example gives 10.577');
  await page.selectOption('.idm .id-form', 'ratio'); await wait(); check((await page.locator('.idm .id-inputs input[data-k=Rx]').count()) === 2 && !(await t('.id-big')).includes('NaN'), 'isotope-dilution: ratio entry works');
  await page.selectOption('.idm .id-mode', 'is'); await wait(); check((await t('.id-isbig')).includes('c(analyte)'), 'isotope-dilution: internal-standard result shows');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.idm .id-iscsv')]); const f = OUT + 'is.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').trim().split('\n').length === 6, 'isotope-dilution: calibration CSV has 5 standards'); }
  await page.fill('.idm .id-cal', '1,1,1'); await wait(); check((await t('.id-err2')).length >= 0 && !(await t('.id-isbig')).includes('NaN'), 'isotope-dilution: too few standards gives no NaN');
};
