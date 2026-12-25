// #T1747 Radiation processes
export const path = '/science/radiation-processes/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/radiation-processes/`); await page.waitForTimeout(2000);
  const t = (c) => page.textContent('.rpk ' + c), wait = () => page.waitForTimeout(1000);
  check((await t('.rp-big')).startsWith('Total peaks at') && (await t('.rp-tab')).includes('Synchrotron self-Compton') && await page.isVisible('.rpk .rp-f1'), 'radiation-processes: blob example shows a synchrotron and a self-Compton component');
  check((await t('.rp-facts')).includes('9.95 × 10⁻⁵ erg/cm³'), 'radiation-processes: magnetic energy density B²/8π for 0.05 G');
  await page.selectOption('.rpk .rp-pre', 'snrp'); await wait();
  check((await t('.rp-tab')).includes('Pion decay') && !(await t('.rp-tab')).includes('Synchrotron'), 'radiation-processes: proton example gives pion decay only');
  await page.selectOption('.rpk .rp-pre', 'snre'); await wait();
  check((await t('.rp-tab')).includes('Inverse Compton: CMB'), 'radiation-processes: electron example adds Compton on the CMB');
  await page.fill('.rpk .rp-el-W', '2e48'); await wait();
  check((await t('.rp-tab')).includes('Synchrotron'), 'radiation-processes: changing W keeps a result');
  await page.fill('.rpk .rp-el-lo', '1e-6'); await wait();
  check((await t('.rp-err')).includes('electron rest energy'), 'radiation-processes: friendly message for electrons below the rest energy');
  await page.fill('.rpk .rp-el-lo', '1'); await page.click('.rpk .rp-el-on'); await page.click('.rpk .rp-pr-on'); await wait();
  check((await t('.rp-err')).includes('Pion') || (await t('.rp-err')).includes('Nothing') || (await t('.rp-err')).includes('Tick'), 'radiation-processes: message when no particles match the processes');
  await page.selectOption('.rpk .rp-pre', 'blazar'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rpk .rp-csv')]); const f = OUT + 'rp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0].startsWith('energy_eV,Synchrotron'), 'radiation-processes: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rpk .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'radiation-processes.pdf', 'radiation-processes: PDF report'); }
};
