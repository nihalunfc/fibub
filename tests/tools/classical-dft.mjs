// #T2016 Classical DFT
export const path = '/science/classical-dft/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/classical-dft/`);
  const t = (c) => page.textContent('.cd ' + c);
  const done = async () => { await page.waitForTimeout(450); await page.waitForFunction(() => !/Solving|Computing|Finding/.test(document.querySelector('.cd-big').textContent), null, { timeout: 90000 }); await page.waitForTimeout(150); };
  await done();
  check((await t('.cd-big')).startsWith('Peak density') && (await t('.cd-facts')).includes('3.997') && (await t('.cd-facts')).includes('Contact density'), 'classical-dft: hard spheres at 0.7 show the Carnahan-Starling pressure 3.997 and a contact density');
  await page.selectOption('.cd .cd-fun', 'rf'); await done();
  check((await t('.cd-facts')).includes('4.133'), 'classical-dft: Rosenfeld functional gives the Percus-Yevick pressure 4.133');
  await page.selectOption('.cd .cd-mode', 'rods'); await page.fill('.cd .cd-rhob', '0.5'); await done();
  check((await t('.cd-facts')).includes('Bulk pressure1 kT/d') && /Contact density(0\.99|1\.00)/.test(await t('.cd-facts')), 'classical-dft: hard rods: pressure 1 and contact density 1');
  await page.selectOption('.cd .cd-mode', 'slit'); await done();
  check((await t('.cd-facts')).includes('Force per wall area'), 'classical-dft: slit pore shows the force per area');
  await page.selectOption('.cd .cd-mode', 'lvi'); await done();
  check((await t('.cd-big')).startsWith('Surface tension') && (await t('.cd-facts')).includes('Coexisting vapour / liquid'), 'classical-dft: free interface shows a surface tension');
  await page.fill('.cd .cd-tt', '2'); await done();
  check((await t('.cd-err')).includes('above the mean-field critical temperature'), 'classical-dft: friendly message above the critical temperature');
  await page.fill('.cd .cd-tt', '1.2'); await page.selectOption('.cd .cd-mode', 'ljwall'); await done();
  check((await t('.cd-facts')).includes('Film thickness') && (await t('.cd-facts')).includes('Coexisting vapour / liquid'), 'classical-dft: attractive wall shows adsorption, film thickness and coexistence');
  await page.click('.cd .cd-iso'); await page.waitForFunction(() => /Isotherm at/.test(document.querySelector('.cd-big').textContent), null, { timeout: 90000 });
  check((await t('.cd-big')).startsWith('Isotherm at T* = 1.2') && await page.isVisible('.cd .cd-fig2'), 'classical-dft: adsorption isotherm figure');
  await page.click('.cd .cd-curve'); await page.waitForFunction(() => /critical temperature/.test(document.querySelector('.cd-big').textContent), null, { timeout: 90000 });
  check(/critical temperature T\*c ≈ 1\.[3-6]/.test(await t('.cd-big')), 'classical-dft: coexistence curve and critical temperature');
  await page.selectOption('.cd .cd-mode', 'hs'); await page.fill('.cd .cd-rhob', '1.5'); await done();
  check((await t('.cd-err')).includes('freeze'), 'classical-dft: bad density gives a friendly message');
  await page.fill('.cd .cd-rhob', '0.5'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cd .cd-csv')]); const f = OUT + 'cd.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'z_over_d,rho' && r.length > 100, 'classical-dft: CSV of the profile'); }
};
