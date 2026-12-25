// #T1379 Phonon dispersion
export const path = '/science/phonon-dispersion/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/phonon-dispersion/`);
  const t = (c) => page.textContent('.pdc ' + c);
  await page.waitForFunction(() => document.querySelector('.pdc .pd-status')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  check((await t('.pd-big')) === '1D crystal with 2 atoms per cell: 2 bands, top frequency 1.7321.', 'phonon: diatomic chain top frequency sqrt 3 = 1.7321');
  check((await t('.pd-facts')).includes('0.8165'), 'phonon: sound speed sqrt(2/3) = 0.8165');
  await page.fill('.pdc .pd-q', '0.5 0 0'); await page.waitForTimeout(200);
  check((await t('.pd-qout')).includes('1, 1.4142'), 'phonon: at the zone edge the gap runs from 1 to 1.4142 (' + (await t('.pd-qout')) + ')');
  await page.selectOption('.pdc .pd-pre', 'fcc3d'); await page.waitForFunction(() => document.querySelector('.pdc .pd-big')?.textContent.startsWith('3D crystal'), null, { timeout: 60000 });
  check((await t('.pd-big')).includes('3 bands'), 'phonon: fcc preset has 3 acoustic bands');
  await page.fill('.pdc .pd-atoms', 'A 0 0 0 0'); await page.click('.pdc .pd-run'); await page.waitForTimeout(500);
  check((await t('.pd-err')).includes('mass'), 'phonon: zero mass gives a friendly message');
  await page.selectOption('.pdc .pd-pre', 'mono1d'); await page.waitForFunction(() => document.querySelector('.pdc .pd-big')?.textContent.startsWith('1D crystal'), null, { timeout: 60000 });
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pdc .pd-csv')]); const f = OUT + 'pd.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('path_x,band1'), 'phonon: CSV downloads');
};
