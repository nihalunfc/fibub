// #T1395 Chebyshev solver
export const path = '/science/chebyshev-solver/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/chebyshev-solver/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.chs ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.cs-big')).includes('polynomial of degree 56') && (await t('.cs-facts')).includes('Roots16'), 'cheb: default J0 on [0,50] has 16 roots');
  check((await t('.cs-table')).includes('2.404825557695') && (await t('.cs-table')).includes('49.48260989739') && await page.isVisible('.chs .cs-f1') && await page.isVisible('.chs .cs-f2'), 'cheb: roots table and both plots show');
  await page.selectOption('.chs .cs-pre', 'runge'); await wait();
  check((await t('.cs-facts')).includes('0.5493603067780') && (await t('.cs-facts')).includes('exact 0.549360306778'), 'cheb: Runge function integral equals (2/5) atan 5');
  await page.fill('.chs .cs-f', 'ln(x)'); await page.fill('.chs .cs-a', '-1'); await wait();
  check((await t('.cs-err')).includes('not a finite number'), 'cheb: ln(x) on [-1,1] gives a friendly message');
  await page.fill('.chs .cs-f', 'sin('); await wait(); check((await t('.cs-err')).length > 5 && !(await t('.cs-err')).includes('NaN'), 'cheb: broken formula message');
  await page.selectOption('.chs .cs-pre', 'airy'); await wait();
  check((await t('.cs-big')).startsWith('Linear second-order problem') && (await t('.cs-facts')).includes('Residual'), 'cheb: Airy BVP is solved');
  await page.selectOption('.chs .cs-pre', 'sho'); await wait();
  check((await t('.cs-facts')).includes('Error vs exact') && (await t('.cs-facts')).includes('0.70710678118'), 'cheb: u\'\'=-u gives sin(pi/4) = 0.7071067811865 at the midpoint');
  await page.fill('.chs .cs-eq', "u'' = 0"); await page.selectOption('.chs .cs-lt', 'neumann'); await page.selectOption('.chs .cs-rt', 'neumann'); await wait();
  check((await t('.cs-err')).includes('no unique solution'), 'cheb: two Neumann ends give the singular-problem message');
  await page.selectOption('.chs .cs-pre', 'bratu'); await wait();
  check((await t('.cs-facts')).includes('Newton steps') && (await t('.cs-facts')).includes('0.1405392144'), 'cheb: nonlinear Bratu problem by Newton');
  await page.selectOption('.chs .cs-pre', 'sho-eig'); await wait(); await page.waitForTimeout(800);
  check((await t('.cs-table')).includes('0.5') && (await t('.cs-table')).includes('7.5') && (await t('.cs-facts')).includes('Largest error vs exact'), 'cheb: harmonic oscillator eigenvalues n + 1/2');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.chs .cs-csv')]); const f = OUT + 'cheb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('n,lambda') && r.length > 400, 'cheb: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.chs .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'chebyshev-solver.pdf', 'cheb: PDF report'); }
};
