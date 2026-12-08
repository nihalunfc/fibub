// #T1278 PDE explorer
export const path = '/science/pde-explorer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/pde-explorer/`); await page.waitForTimeout(1200);
  const txt = async (s) => (await page.textContent(`.pe ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.pe .pe-ex', { label }); await page.waitForTimeout(1800); };
  // Heat, default: r = D dt/dx^2 = 0.8 x 0.5 = 0.4 and stable
  check((await txt('.pe-facts')).includes('0.4') && (await txt('.pe-status')).includes('Stable'), 'pde-explorer: heat default has CFL r = 0.4 and is stable');
  // The heat pulse spreads: its largest value falls below the start value of 1
  const mx = await page.evaluate(() => { const s = window.__pe.sim; return Math.max(...s.a); });
  check(mx < 0.99 && mx > 0.1, 'pde-explorer: heat hot spot has spread out (max ' + mx.toFixed(3) + ')');
  // Broken: too big a step blows up
  await ex('Broken: heat with too big a time step'); await page.waitForTimeout(1500);
  check((await txt('.pe-status')).includes('Blew up') || (await txt('.pe-status')).includes('Above'), 'pde-explorer: heat with CFL 0.7 above the limit is flagged');
  check((await txt('.pe-why')).includes('checkerboard'), 'pde-explorer: broken heat explains the checkerboard');
  // KdV conserves mass
  await ex('KdV: two solitons pass through each other'); await page.waitForTimeout(1500);
  const drift = await page.evaluate(() => { const s = window.__pe.sim; return Math.abs(s.mass() - s.m0) / Math.abs(s.m0); });
  check(drift < 1e-9 && (await page.evaluate(() => window.__pe.sim.t)) > 0.5, 'pde-explorer: KdV total mass conserved to 1e-9 while running');
  // Schrodinger keeps total probability 1
  await ex('Schrödinger: a wave packet hits a barrier');
  const nrm = await page.evaluate(() => window.__pe.sim.mass());
  check(Math.abs(nrm - 1) < 1e-6, 'pde-explorer: Crank-Nicolson keeps probability 1 (' + nrm + ')');
  // Backward heat: noise takes over
  await ex('Broken: heat run backwards (ill-posed)'); await page.waitForTimeout(3000);
  check((await txt('.pe-status')).includes('Ill-posed'), 'pde-explorer: backward heat flagged ill-posed');
  // 2D Laplace with SOR converges; omega 2.2 diverges
  await ex('Laplace: the same with SOR, much faster'); await page.waitForTimeout(2500);
  const res = await page.evaluate(() => window.__pe.sim.residual);
  check(res < 1e-3, 'pde-explorer: SOR residual small after a few seconds (' + res + ')');
  await ex('Broken: SOR with ω above 2'); await page.waitForTimeout(2500);
  check((await txt('.pe-status')).includes('Blew up'), 'pde-explorer: SOR with omega 2.2 diverges and says so');
  // A bad formula gives a friendly message, no NaN
  await page.selectOption('.pe .pe-ex', { label: 'Heat: a hot spot spreads out (1D)' }); await page.waitForTimeout(500);
  await page.fill('.pe .pe-u0', 'q+1'); await page.waitForTimeout(600);
  check((await txt('.pe-err')).includes('"q"') && !(await page.textContent('.pe')).includes('NaN'), 'pde-explorer: unknown letter gives a friendly message, no NaN');
  // ?eq= prefill
  await page.goto(`${BASE}/science/pde-explorer/?eq=exp(-30*(x-0.3)%5E2)`); await page.waitForTimeout(1200);
  check((await page.inputValue('.pe .pe-u0')) === 'exp(-30*(x-0.3)^2)', 'pde-explorer: ?eq= fills the start shape');
};
