// #T1749 Three-body problem
export const path = '/science/three-body/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/three-body/`); await page.waitForTimeout(1000);
  const t = (c) => page.textContent('.tb ' + c), wait = () => page.waitForTimeout(700);
  const lt = await t('.tb-ltab');
  check(lt.includes('0.836915') && lt.includes('1.15568') && lt.includes('−1.00506') && lt.includes('3.18834') && lt.includes('2.988') && await page.isVisible('.tb .tb-f1'), 'tb: Earth-Moon Lagrange points and Jacobi constants');
  await page.click('.tb [data-cs="3"]'); await wait(); check((await t('.tb-zn')).includes('only two forbidden pockets'), 'tb: C just above C4 leaves only the L4 and L5 pockets');
  await page.click('.tb [data-cs="0"]'); await wait(); check((await t('.tb-zn')).includes('closed off'), 'tb: C at L1 closes the necks');
  await page.selectOption('.tb .tb-sys', 'pluto-charon'); await wait(); check((await t('.tb-ltab')).includes('Unstable (mass ratio above'), 'tb: Pluto-Charon L4 is unstable');
  await page.selectOption('.tb .tb-sys', 'earth-moon'); await wait();
  await page.click('.tb [data-t=po]'); await page.click('.tb .tb-build');
  await page.waitForFunction(() => document.querySelector('.tb .tb-pst')?.textContent?.includes('orbits') && !document.querySelector('.tb .tb-stop') ?.checkVisibility?.() , null, { timeout: 90000 });
  check((await t('.tb-pbig')).startsWith('Period') && (await t('.tb-ftab')).includes('1') && await page.isVisible('.tb .tb-g1'), 'tb: Lyapunov family builds and plots');
  await page.selectOption('.tb .tb-fam', 'halo-n'); await page.click('.tb .tb-build');
  await page.waitForFunction(() => /orbits|family|halo/i.test(document.querySelector('.tb .tb-pst')?.textContent || '') && !document.querySelector('.tb .tb-stop')?.checkVisibility?.(), null, { timeout: 90000 });
  check((await t('.tb-pfacts')).includes('above and below the plane') && (await t('.tb-pn')).includes('branches off'), 'tb: halo family shows 3-D orbits and the bifurcation');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tb .tb-pcsv')]); const f = OUT + 'tb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 't,x,y,z,vx,vy,vz' && r.length > 300, 'tb: orbit CSV'); }
  await page.click('.tb [data-t=hill]'); await wait(); check((await t('.tb-hbig')).includes('58') || (await t('.tb-hbig')).includes('61,5') || (await t('.tb-hbig')).includes('6152'), 'tb: Hill sphere of the Moon about 61,500 km');
  await page.fill('.tb .tb-he', '2'); await wait(); check((await t('.tb-err')).includes('Eccentricity'), 'tb: friendly message for a bad eccentricity');
  await page.fill('.tb .tb-he', '0'); await page.click('.tb [data-t=koz]'); await page.waitForTimeout(2000);
  check((await t('.tb-kfacts')).includes('39.2315') && (await t('.tb-kbig')).includes('0.838'), 'tb: Kozai-Lidov peak eccentricity 0.838 for 65 degrees');
  await page.click('.tb .tb-nb'); await page.waitForFunction(() => document.querySelector('.tb .tb-nbst')?.textContent?.startsWith('Done'), null, { timeout: 120000 });
  check((await t('.tb-nbst')).includes('Highest eccentricity 0.5') || (await t('.tb-nbst')).includes('Highest eccentricity 0.6') || (await t('.tb-nbst')).includes('Highest eccentricity 0.7') || (await t('.tb-nbst')).includes('Highest eccentricity 0.8'), 'tb: direct integration finishes');
  await page.fill('.tb .tb-inc', '30'); await page.waitForTimeout(2500); check((await t('.tb-kbig')).includes('No large Kozai-Lidov cycle'), 'tb: below the critical angle there is no cycle');
};
