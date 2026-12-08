// #T1302 Quantum dynamics
export const path = '/science/quantum-dynamics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/quantum-dynamics/`, { timeout: 180000 }); await page.waitForSelector('.qdc .qd-out:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.qdc ' + c), run = async () => { await page.waitForTimeout(500); await page.waitForSelector('.qdc .qd-stop[hidden]', { state: 'attached', timeout: 60000 }); await page.waitForTimeout(300); };
  check((await t('.qd-big')).includes('One qubit') && (await t('.qd-facts')).includes('⟨σz⟩ at the end'), 'quantum: default Rabi example shows results');
  await page.selectOption('.qdc .qd-pre', '3'); await run();
  { const f = await t('.qd-facts'); check(f.includes('−0.9') || f.includes('-0.9'), 'quantum: T1 decay ends near sigma_z = -1 (' + f.slice(0, 80) + ')'); }
  await page.selectOption('.qdc .qd-pre', '5'); await run();
  check(await page.isVisible('.qdc .qd-wig') && (await t('.qd-big')).includes('Atom in a cavity'), 'quantum: vacuum Rabi example shows the Wigner map');
  await page.selectOption('.qdc .qd-pre', '10'); await run();
  check((await t('.qd-nowfacts')).includes('Concurrence') && await page.isVisible('.qdc .qd-bloch'), 'quantum: Bell state example shows concurrence');
  await page.selectOption('.qdc .qd-pre', '9'); await run(); await page.click('.qdc .qd-ss'); await page.waitForTimeout(800);
  check((await t('.qd-ssfacts')).includes('1.9231'), 'quantum: steady state <n> = 1.9231');
  await page.selectOption('.qdc .qd-pre', '0'); await run();
  await page.fill('.qdc .qd-params input[data-id=T1]', '1'); await page.fill('.qdc .qd-params input[data-id=T2]', '5'); await page.waitForTimeout(900);
  check((await t('.qd-err')).startsWith('T2 cannot be longer'), 'quantum: T2 > 2 T1 message');
  await page.fill('.qdc .qd-params input[data-id=T1]', '0'); await page.fill('.qdc .qd-params input[data-id=T2]', '0'); await run();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qdc .qd-csv')]); const f = OUT + 'qd.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('t,'), 'quantum: CSV download'); }
};
