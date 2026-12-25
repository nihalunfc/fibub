// #T1944 Quantum Monte Carlo
export const path = '/science/quantum-monte-carlo/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/quantum-monte-carlo/`);
  const t = (c) => page.textContent('.qmc ' + c), done = () => page.waitForFunction(() => /^Done/.test(document.querySelector('.qmc .qm-status')?.textContent ?? ''), null, { timeout: 180000 });
  await done();
  { const m = (await t('.qm-big')).match(/VMC energy (-[\d.]+) ± ([\d.]+) hartree; exact -2.903724/); check(m && Number(m[1]) > -2.9037 && Number(m[1]) < -2.87, 'qmc: default helium VMC energy between -2.90 and -2.87 (' + (m && m[1]) + ')'); }
  check((await t('.qm-facts')).includes('Hartree-Fock') && await page.isVisible('.qmc .qm-f1') && await page.isVisible('.qmc .qm-f2'), 'qmc: facts with Hartree-Fock reference and two figures');
  await page.selectOption('.qmc .qm-pre', 'h'); await page.waitForTimeout(300); await done();
  { const m = (await t('.qm-big')).match(/VMC energy (-[\d.]+) ± ([\d.]+)/); check(m && Math.abs(Number(m[1]) + 0.48) < 4 * Number(m[2]) + 0.002, 'qmc: hydrogen a = 0.8 gives -0.48 (' + (m && m[1]) + ')'); }
  await page.selectOption('.qmc .qm-task', 'opt'); await page.click('.qmc .qm-run'); await done();
  { const m = (await t('.qm-big')).match(/a = ([\d.]+)/); check(m && Math.abs(Number(m[1]) - 1) < 0.05, 'qmc: optimiser finds hydrogen exponent 1 (' + (m && m[1]) + ')'); }
  await page.selectOption('.qmc .qm-pre', 'hooke'); await page.selectOption('.qmc .qm-task', 'dmc'); await page.fill('.qmc .qm-tau', '0.04, 0.02'); await page.fill('.qmc .qm-wk', '200'); await page.fill('.qmc .qm-dn', '1000'); await page.fill('.qmc .qm-steps', '20000'); await page.click('.qmc .qm-run'); await done();
  { const m = (await t('.qm-big')).match(/τ → 0: (-?[\d.]+) ± ([\d.]+)/); check(m && Math.abs(Number(m[1]) - 2) < 5 * Number(m[2]) + 0.01, "qmc: Hooke's atom DMC gives 2 (" + (m && m[1]) + ')'); }
  await page.fill('.qmc .qm-tau', '5'); await page.click('.qmc .qm-run'); await page.waitForTimeout(300);
  check((await t('.qm-err')).includes('between 0.001 and 0.2'), 'qmc: bad time step gives a friendly message');
  await page.selectOption('.qmc .qm-task', 'vmc'); await page.fill('.qmc .qm-a', '-1'); await page.click('.qmc .qm-run'); await page.waitForSelector('.qmc .qm-err:not([hidden])', { timeout: 20000 });
  check((await t('.qm-err')).includes('above 0'), 'qmc: negative parameter gives a friendly message');
  await page.selectOption('.qmc .qm-pre', 'h'); await page.waitForTimeout(300); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qmc .qm-csv')]); const f = OUT + 'qmc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('variance'), 'qmc: CSV download'); }
};
