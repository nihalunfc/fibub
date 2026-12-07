// #T1317 FEM solver
export const path = '/science/fem-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/fem-solver/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.fem ' + c);
  await page.waitForFunction(() => document.querySelector('.fem .fem-status')?.textContent?.startsWith('Solved'), null, { timeout: 60000 });
  check((await t('.fem-facts')).includes('Largest') && (await t('.fem-facts')).includes('0.99'), 'fem: default example (sin sin) solves, maximum close to 1');
  check((await t('.fem-mfacts')).includes('Triangles') && await page.isVisible('.fem .fem-map'), 'fem: mesh statistics and colour map show');
  await page.selectOption('.fem .fem-ex', 'dsq'); await page.waitForFunction(() => document.querySelector('.fem .fem-modes')?.textContent?.includes('19.73'), null, { timeout: 60000 });
  check((await t('.fem-modes')).includes('19.739') && (await t('.fem-modes')).includes('49.34'), 'fem: square drum eigenvalues pi^2 (m^2+n^2)');
  await page.selectOption('.fem .fem-ex', 'kir'); await page.waitForFunction(() => document.querySelector('.fem .fem-facts')?.textContent?.includes('von Mises'), null, { timeout: 60000 });
  check((await t('.fem-facts')).includes('Largest displacement'), 'fem: elasticity example gives stresses and displacement');
  await page.click('.fem .fem-map', { position: { x: 100, y: 100 } }); await page.waitForTimeout(300);
  check((await t('.fem-facts')).includes('interpolated'), 'fem: clicking the map reads a value at a point');
  await page.selectOption('.fem .fem-ex', 'manu'); await page.waitForTimeout(300);
  await page.fill('.fem .fem-f', 'sin(x'); await page.waitForTimeout(1500);
  check((await t('.fem-err')).includes('formula'), 'fem: a typo in the source formula gives a friendly message');
  await page.fill('.fem .fem-f', '1'); await page.click('.fem details summary'); await page.fill('.fem .fem-text', '0 0\n2 0\n1 2\n1 -1'); await page.waitForTimeout(1500);
  check((await t('.fem-gerr')).includes('crosses itself') || (await t('.fem-err')).includes('crosses'), 'fem: a self-crossing outline is refused with a message');
  await page.fill('.fem .fem-text', '0 0\n2 0\n2 1\n0 1'); await page.waitForFunction(() => document.querySelector('.fem .fem-status')?.textContent?.startsWith('Solved'), null, { timeout: 60000 }); await page.waitForTimeout(500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fem .fem-csv')]); const f = OUT + 'fem.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'x,y,u' && r.length > 100, 'fem: CSV of nodal values'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fem .fem-vtk')]); const f = OUT + 'fem.vtk'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('# vtk DataFile'), 'fem: VTK download'); }
  await page.click('.fem .fem-conv'); await page.waitForFunction(() => !document.querySelector('.fem .fem-convc')?.hidden, null, { timeout: 90000 });
  check((await t('.fem-convtxt')).includes('Measured slopes'), 'fem: convergence study runs');
};
