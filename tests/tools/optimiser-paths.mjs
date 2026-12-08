// #T1632 Optimiser paths
export const path = '/science/optimiser-paths/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/optimiser-paths/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // Rosenbrock default: Newton reaches (1, 1) in 6 steps; momentum and Adam end close to the minimum
  const r = await page.evaluate(() => { const R = window.__op.runs; return { n: R.newton.steps, nx: R.newton.x.at(-1), ny: R.newton.y.at(-1), nst: R.newton.status, g: R.gd.f.at(-1), m: R.momentum.f.at(-1) }; });
  check(r.n === 6 && Math.abs(r.nx - 1) < 1e-6 && Math.abs(r.ny - 1) < 1e-6 && r.nst === 'converged', `optimiser-paths: Newton on Rosenbrock reaches (1,1) in 6 steps (${r.n})`);
  check(r.m < 1e-9 && r.g > 1e-3, `optimiser-paths: momentum beats plain GD after 3000 steps (${r.m}, ${r.g})`);
  check((await txt('.op-res')).includes('Reached a minimum in 6 steps'), 'optimiser-paths: results list says Newton reached a minimum in 6 steps');
  // broken: step size past 2/L diverges
  await page.selectOption('.op-ex', { label: 'Broken: step size past 2/L diverges' }); await page.waitForTimeout(400);
  check((await txt('.op-res')).includes('Diverged'), 'optimiser-paths: step 0.0415 on the kappa 50 bowl diverges');
  // fixing the step size makes it converge
  await page.fill('.op-v1', '0.03'); await page.dispatchEvent('.op-v1', 'input'); await page.waitForTimeout(300);
  check(!(await txt('.op-res')).includes('Diverged'), 'optimiser-paths: step 0.03 (below 2/L = 0.04) does not diverge');
  // broken: Newton on the saddle
  await page.selectOption('.op-ex', { label: 'Broken: Newton lands on a saddle' }); await page.waitForTimeout(400);
  check((await txt('.op-res')).includes('saddle point'), 'optimiser-paths: Newton stops at a saddle point');
  // typed formula, and a bad one gives a message, never NaN
  await page.fill('.op-f', '(x-1)^2 + 3*(y+2)^2'); await page.dispatchEvent('.op-f', 'input'); await page.waitForTimeout(300);
  const g = await page.evaluate(() => { const R = window.__op.runs.newton; return [R.x.at(-1), R.y.at(-1)]; });
  check(Math.abs(g[0] - 1) < 1e-5 && Math.abs(g[1] + 2) < 1e-5, `optimiser-paths: typed bowl, Newton finds (1, -2) (${g})`);
  await page.fill('.op-f', 'x +* y'); await page.dispatchEvent('.op-f', 'input'); await page.waitForTimeout(200);
  check(await page.locator('.op-err').isVisible() && !(await txt('.op')).includes('NaN'), 'optimiser-paths: bad formula gives a message, no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.op-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'optimiser-paths: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'optimiser-paths: fits 375 px');
};
