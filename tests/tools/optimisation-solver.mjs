// #T1306 Optimisation solver
export const path = '/science/optimisation-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/optimisation-solver/`); await page.waitForSelector('.osv .os-out:not([hidden])', { timeout: 60000 });
  const t = (c) => page.textContent('.osv ' + c), wait = () => page.waitForTimeout(900);
  check(/x = 1(\.0+)?\d*,\s+y = 1(\.0+)?\d*;\s+f = /.test(await t('.os-big')) || /x = (0\.9999\d*|1\.0000\d*|1),/.test(await t('.os-big')), `optimiser: Rosenbrock minimum at (1, 1) (${(await t('.os-big')).slice(0, 60)})`);
  check((await t('.os-hess')).includes('local minimum') && await page.isVisible('.osv .os-fig1') && await page.isVisible('.osv .os-fig2'), 'optimiser: Hessian check says minimum; contour and convergence plots show');
  await page.selectOption('.osv .os-pre', 'himmel'); await wait();
  check((await page.$$('.osv .os-mt tbody tr')).length === 4 && (await t('.os-mt')).includes('3.58443'), 'optimiser: Himmelblau multi-start finds all 4 minima');
  await page.selectOption('.osv .os-pre', 'con'); await wait();
  check((await t('.os-big')).includes('x = 1.8896') && (await t('.os-big')).includes('y = 0.6551') && (await t('.os-lt')).includes('0.28036') && (await t('.os-lt')).includes('1.1611'), 'optimiser: constrained example matches scipy and numpy multipliers');
  await page.selectOption('.osv .os-pre', 'lag'); await wait();
  check((await t('.os-big')).includes('x = 0.5') && (await t('.os-lt')).includes('equality') && (await t('.os-lt')).includes('equality1'), 'optimiser: Lagrange example gives lambda = 1');
  await page.selectOption('.osv .os-pre', 'box'); await wait();
  check((await t('.os-big')).includes('f = 6') && !(await page.isVisible('.osv .os-fig1')), 'optimiser: box design gives the cube with surface 6 (3 variables, no contour map)');
  await page.selectOption('.osv .os-pre', 'lsq'); await wait();
  check((await t('.os-big')).includes('a = 3.0421') && (await t('.os-big')).includes('b = 0.7148'), 'optimiser: least-squares exponential fit matches scipy');
  await page.selectOption('.osv .os-pre', 'rosen20'); await wait(); await page.waitForTimeout(800);
  check((await page.$$('.osv .os-xt tbody tr')).length === 20 && /x20 = (1[;,]|0\.99999|1\.0000)/.test(await t('.os-big')), `optimiser: sum(i,1,19,...) 20-variable Rosenbrock reaches all ones (${(await t('.os-big')).slice(-40)})`);
  await page.selectOption('.osv .os-m', 'nelder-mead'); await wait(); await page.waitForTimeout(2500);
  check((await t('.os-msg')).includes('Nelder-Mead with 20 variables'), 'optimiser: Nelder-Mead warns above 12 variables');
  await page.fill('.osv .os-obj', '(x'); await wait();
  check(((await t('.os-err')).length > 3) && !(await page.isVisible('.osv .os-out')), 'optimiser: bad formula gives a plain message');
  await page.selectOption('.osv .os-pre', 'con'); await wait(); await page.selectOption('.osv .os-m', 'bfgs'); await wait();
  check((await t('.os-err')).includes('cannot handle constraints'), 'optimiser: unsupported method explained');
  await page.selectOption('.osv .os-m', 'auglag'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.osv .os-csv')]); const f = OUT + 'opt.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('iteration,f,gradient_size,x,y') && r.length > 2, 'optimiser: CSV of iterations'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.osv .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'optimisation.pdf', 'optimiser: PDF report'); }
};
