// #T1361 Gravitational lensing
export const path = '/science/gravitational-lensing/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/gravitational-lensing/`); await page.waitForTimeout(2000);
  const t = (c) => page.textContent('.gl ' + c);
  check((await t('.gl-dist')).includes('1259.1 Mpc') || (await t('.gl-dist')).includes('1259'), `gravlens: lens distance 1259 Mpc (${(await t('.gl-dist')).slice(0, 60)})`);
  check(/^[45] image/.test(await t('.gl-big')) || (await t('.gl-big')).startsWith('4 image') || (await t('.gl-big')).startsWith('5 image'), `gravlens: quad example finds 4 or 5 images (${(await t('.gl-big')).slice(0, 50)})`);
  await page.selectOption('.gl .gl-pre', 'double'); await page.waitForTimeout(2500);
  { const big = await t('.gl-big'), tab = await t('.gl-it'); check(big.startsWith('2 images') && tab.includes('1.5') && tab.includes('−0.9'), `gravlens: SIS double has images at 1.5 and -0.9 (${big.slice(0, 40)})`); check(tab.includes('saddle') && tab.includes('minimum') && tab.includes('59.9'), 'gravlens: parities and the 59.9 day delay shown'); }
  await page.fill('.gl .gl-zs', '0.3'); await page.waitForTimeout(700);
  check((await t('.gl-derr')).includes('farther'), 'gravlens: source nearer than lens gives a plain message');
  await page.fill('.gl .gl-zs', '2'); await page.waitForTimeout(700);
  await page.waitForFunction(() => document.querySelector('.gl .gl-mres')?.textContent?.includes('tE'), null, { timeout: 20000 });
  check((await t('.gl-mres')).includes('χ² / dof'), 'gravlens: microlensing fit result');
  await page.click('.gl .gl-shoot'); await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.gl .gl-ss2')?.textContent || ''), null, { timeout: 90000 });
  check(await page.isVisible('.gl .gl-c4') && await page.isVisible('.gl .gl-tfig'), 'gravlens: magnification map and light curve through it');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gl .gl-tcsv')]); const f = OUT + 'track.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('distance_thetaE'), 'gravlens: track CSV download'); }
};
