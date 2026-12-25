// #T1626 Orthogonal polynomials
export const path = '/science/orthogonal-polynomials/';
export default async ({ page, check, BASE, OUT }) => {
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${BASE}/science/orthogonal-polynomials/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default Legendre P5: polynomial (63x^5 - 70x^3 + 15x)/8 and interlacing
  const f = await txt('.op-facts');
  check(f.includes('7.875x^5') && f.includes('Yes'), `orthogonal-polynomials: P5 coefficients and interlacing (${f.slice(0, 160)})`);
  const painted = async () => page.evaluate(() => { const c = document.querySelector('.op-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return s.size; });
  check((await painted()) > 6, 'orthogonal-polynomials: graph is painted');
  // quadrature: 3-point Gauss-Legendre of exp(x)
  await page.selectOption('.op-ex', { label: 'Gauss–Legendre, 3 points, integrate eˣ' }); await page.waitForTimeout(500);
  const q = await txt('.op-facts'); check(q.includes('2.35033692868') && q.includes('degree 5'), `orthogonal-polynomials: 3-point rule gives 2.35033692868 and exact to degree 5 (${q.slice(0, 120)})`);
  // Hermite
  await page.selectOption('.op-ex', { label: 'Gauss–Hermite: a Gaussian average' }); await page.waitForTimeout(500);
  check((await txt('.op-facts')).includes('1.38038'), 'orthogonal-polynomials: Gauss-Hermite gives 1.38038 (sqrt(pi) e^-1/4)');
  // Gram-Schmidt broken
  await page.selectOption('.op-ex', { label: 'BROKEN: Gram–Schmidt on 1, x, x², … loses orthogonality' }); await page.waitForTimeout(800);
  check((await txt('.op-why')).startsWith('Broken') && (await txt('.op-facts')).includes('Gram–Schmidt'), 'orthogonal-polynomials: monomial Gram-Schmidt flagged as broken');
  // |x| rule is slow
  await page.selectOption('.op-ex', { label: 'BROKEN: Gauss rule on |x| (a kink)' }); await page.waitForTimeout(600);
  check((await txt('.op-why')).includes('not smooth'), 'orthogonal-polynomials: kink says error shrinks slowly');
  // Runge
  await page.selectOption('.op-ex', { label: 'BROKEN: equally spaced nodes, n = 20' }); await page.waitForTimeout(600);
  check((await txt('.op-facts')).includes('5.98e+1') || (await txt('.op-facts')).includes('5.9'), `orthogonal-polynomials: Runge error about 59.8 (${(await txt('.op-facts')).slice(0, 100)})`);
  // edge: bad inputs
  await page.click('[data-tab=quad]'); await page.fill('.op-f', 'log(x'); await page.waitForTimeout(300);
  check(await page.locator('.op-err').isVisible(), 'orthogonal-polynomials: broken formula gives a message');
  await page.fill('.op-f', 'foo(x)'); await page.waitForTimeout(300); check(await page.locator('.op-err').isVisible(), 'orthogonal-polynomials: unknown function gives a message');
  await page.fill('.op-f', 'exp(x)'); await page.fill('.op-n', '0'); await page.waitForTimeout(300);
  check(await page.locator('.op-err').isVisible() && !(await txt('.op')).includes('NaN'), 'orthogonal-polynomials: n = 0 points gives a message');
  await page.click('[data-tab=gs]'); await page.fill('.op-n', '5'); await page.fill('.op-w', '-1'); await page.waitForTimeout(300);
  check(await page.locator('.op-err').isVisible(), 'orthogonal-polynomials: negative weight gives a message');
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.op-png')]); check(d1.suggestedFilename().endsWith('.png'), 'orthogonal-polynomials: PNG downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.selectOption('.op-ex', { index: 0 }); await page.waitForTimeout(600);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'orthogonal-polynomials: fits 375 px');
  await page.locator('.op-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/e1/') + 'orthogonal-polynomials-375.png' });
  check(errs.length === 0, 'orthogonal-polynomials: no page errors ' + errs.join('|'));
};
