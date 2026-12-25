// #T1655 Tokamak equilibrium
export const path = '/science/tokamak-equilibrium/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/tokamak-equilibrium/`); await page.waitForSelector('.tk .tk-facts div', { timeout: 20000 });
  const t = (c) => page.textContent('.tk ' + c), wait = async () => { await page.waitForTimeout(1000); await page.waitForFunction(() => document.querySelector('.tk .tk-status')?.textContent !== 'Solving…', null, { timeout: 30000 }); };
  const big = await t('.tk-big');
  check(/q95 = 2\.7\d, β_N = 1\.9\d/.test(big), 'tokamak: ITER-like q95 and beta_N ' + big);
  check(/Poloidal beta βp0\.6[45]/.test(await t('.tk-facts')), 'tokamak: poloidal beta target is reached');
  check(await page.isVisible('.tk .tk-f1') && await page.isVisible('.tk .tk-f2'), 'tokamak: figures are shown');
  await page.selectOption('.tk .tk-pre', 'circular'); await wait();
  check((await t('.tk-big')).startsWith('q95 = 1.4'), 'tokamak: circular preset changes the result: ' + await t('.tk-big'));
  await page.fill('.tk .tk-a', '3.5'); await page.waitForTimeout(700);
  check((await t('.tk-err')).includes('Minor radius'), 'tokamak: friendly message when a is too large');
  await page.fill('.tk .tk-a', '0.6'); await page.fill('.tk .tk-bp', '15'); await wait();
  check((await t('.tk-note')).includes('largest poloidal beta'), 'tokamak: asking for too much beta explains the limit');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tk .tk-csv')]); const f = OUT + 'tk.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 41 && r[0].startsWith('psi_n,q,p_Pa'), 'tokamak: CSV download'); }
};
