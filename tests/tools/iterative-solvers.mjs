// #T1950 Iterative solvers
export const path = '/science/iterative-solvers/';
export default async ({ page, check, OUT, BASE, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/iterative-solvers/`); await page.waitForTimeout(4500);
  const t = (c) => page.textContent('.is ' + c), wait = () => page.waitForTimeout(1800);
  const tab = async () => (await t('.is-tab')).replace(/\s+/g, ' ');
  check((await t('.is-big')).startsWith('Fastest: CG + ILU(0), 20 iterations'), 'solvers: default 20x20 Poisson, ILU-preconditioned CG fastest with 20 iterations');
  { const s = await tab(); check(s.includes('Jacobi1416') && s.includes('Gauss-Seidel710') && s.includes('CG38') , 'solvers: Jacobi 1416, Gauss-Seidel 710, CG 38 iterations'); }
  check((await t('.is-facts')).includes('178.1') && await page.isVisible('.is .is-fig'), 'solvers: condition number 178.1 and the plot are shown');
  await page.fill('.is .is-m', '6'); await wait();
  { const s = await tab(); check(s.includes('Jacobi168') && s.includes('Gauss-Seidel85'), 'solvers: 6x6 grid gives Jacobi 168 and Gauss-Seidel 85'); }
  await page.selectOption('.is .is-mat', 'convdiff'); await page.check('.is [data-m=gmres]'); await page.check('.is [data-m=bicgstab]'); await page.uncheck('.is [data-m=jacobi]'); await wait();
  { const s = await tab(); check(s.includes('GMRES(30)') && s.includes('BiCGSTAB'), 'solvers: non-symmetric matrix solved by GMRES and BiCGSTAB'); }
  await page.selectOption('.is .is-mat', 'text'); await page.fill('.is .is-text', '4 1\n1 3'); await page.selectOption('.is .is-rhs', 'ones'); await wait();
  check(((await t('.is-big')) || '').startsWith('Fastest'), 'solvers: pasted 2x2 matrix solves');
  await page.fill('.is .is-text', '4 1 0\n1 3'); await wait();
  check((await t('.is-err')).includes('square'), 'solvers: non-square matrix gives a friendly message');
  await page.fill('.is .is-text', '0 1\n1 0'); await wait();
  check((await t('.is-err')).includes('zero on the diagonal') || (await t('.is-err')).includes('diagonal'), 'solvers: zero diagonal message');
  await page.selectOption('.is .is-mat', 'poisson2d'); await page.fill('.is .is-m', '12'); await page.check('.is [data-m=jacobi]'); await wait();
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.is .is-csv')]); const f = OUT + 'is.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('iteration,'), 'solvers: residual history CSV downloads');
  await page.click('.is .is-scale'); await page.waitForTimeout(9000);
  check((await page.isVisible('.is .is-sfig')) && (await t('.is-stab')).includes('slope'), 'solvers: scaling study draws the iterations-vs-kappa plot');
};
