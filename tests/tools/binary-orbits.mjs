// #T1948 Binary orbits
export const path = '/science/binary-orbits/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/binary-orbits/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.bo ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  check((await t('.bo-big')).includes('P = 37.98') && (await t('.bo-big')).includes('e = 0.450'), 'binary-orbits: default example fits P and e');
  check((await t('.bo-facts')).includes('2.74') && (await t('.bo-facts')).includes('Total mass'), 'binary-orbits: total mass from the parallax');
  check(await page.isVisible('.bo .bo-sky') && await page.isVisible('.bo .bo-rho') && await page.isVisible('.bo .bo-th'), 'binary-orbits: figures show');
  await page.selectOption('.bo .bo-ex', 'b'); await wait(1800);
  check(/P = (11\.99|12\.00)/.test(await t('.bo-big')) && await page.isVisible('.bo .bo-rvf') && (await t('.bo-facts')).includes('Companion'), 'binary-orbits: radial velocities give the companion mass');
  check((await t('.bo-tab')).includes('position angle of the node where the companion recedes'), 'binary-orbits: node branch resolved');
  await page.fill('.bo .bo-ep', '2030, 2031'); await wait(300);
  check((await page.$$('.bo .bo-et tbody tr')).length === 2, 'binary-orbits: ephemeris rows');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bo .bo-csv')]); const f = OUT + 'bo.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('ephemeris'), 'binary-orbits: CSV download'); }
  await page.fill('.bo .bo-in', '2000\t1\t10\n2001\t1\t20'); await wait();
  check((await t('.bo-err')).includes('at least 4'), 'binary-orbits: too few epochs message');
  await page.fill('.bo .bo-in', '2000\t-1\t10\n2001\t1\t20\n2002\t1\t30\n2003\t1\t40'); await wait();
  check((await t('.bo-err')).includes('above 0'), 'binary-orbits: negative separation message');
  const bad = await page.evaluate(() => /NaN|undefined/.test(document.querySelector('.bo').textContent)); check(!bad, 'binary-orbits: no NaN on screen');
};
