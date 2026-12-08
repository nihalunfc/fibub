// #T1901 Travelling salesman
export const path = '/science/travelling-salesman/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/travelling-salesman/`); await page.waitForTimeout(2000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = (i) => page.selectOption('.ts-ex', String(i)).then(() => page.waitForTimeout(500));
  const fact = async (name) => { const f = await page.evaluate((nm) => { for (const d of document.querySelectorAll('.ts-facts div')) if (d.querySelector('dt').textContent === nm) return d.querySelector('dd').childNodes[0].textContent; return null; }, name); return f === null ? NaN : parseFloat(f); };
  // example 0: finished 2-opt + Or-opt on 40 cities: tour valid and above the bound
  const L0 = await fact('Tour length'), B0 = await fact('Lower bound');
  check(L0 > 0 && B0 > 0 && L0 >= B0 - 1e-6 && L0 / B0 < 1.2, `travelling-salesman: 40 cities tour ${L0} vs bound ${B0}`);
  check((await txt('.ts-msg')).includes('no move left'), 'travelling-salesman: local search says it stopped at a local optimum');
  check((await page.locator('.ts-tbl tr').count()) >= 3, 'travelling-salesman: results table lists methods');
  // circle: 2-opt unties a random order, best tour is the polygon
  await ex(3); const Lc = await fact('Tour length'); const want = 2 * 24 * 0.44 * Math.sin(Math.PI / 24);
  check(Math.abs(Lc - want) < 0.001, `travelling-salesman: circle of 24 gives the polygon ${want.toFixed(3)} (${Lc})`);
  // exact 12 cities
  await ex(5); check((await txt('.ts-msg')).includes('Exact answer') && (await txt('.ts-facts')).includes('the best possible'), 'travelling-salesman: Held-Karp answer shown for 12 cities');
  const rows = await page.locator('.ts-tbl tr').allTextContents(); check(rows.some((r) => r.startsWith('Exact')) && rows.some((r) => r.includes('Greedy')), `travelling-salesman: exact and heuristics listed`);
  // the trap
  await ex(8); const nn = (await page.locator('.ts-tbl tr', { hasText: 'Nearest neighbour' }).first().textContent()), ex1 = await page.locator('.ts-tbl tr', { hasText: 'Exact' }).first().textContent();
  const num = (s) => parseFloat(s.match(/(\d+\.\d+)/)[1]); check(num(nn) / num(ex1) > 1.6, `travelling-salesman: nearest neighbour trap is >60% worse (${num(nn)} vs ${num(ex1)})`);
  // explosion: 13 cities exact ok, 20 refused
  await ex(9); check((await txt('.ts-msg')).includes('239,500,800'), 'travelling-salesman: 13 cities quotes 239,500,800 round trips');
  await page.fill('.ts-n', '20'); await page.dispatchEvent('.ts-n', 'change'); await page.click('.ts-exact'); check((await txt('.ts-msg')).includes('stops at 13'), 'travelling-salesman: 20 cities: exact refused with a reason');
  // line: tree is half the tour
  await ex(10); const Ll = await fact('Tour length'), Ml = await fact('Spanning tree'); check(Math.abs(Ll / Ml - 2) < 0.02, `travelling-salesman: on a line the tour is twice the tree (${Ll}/${Ml})`);
  // tapping adds a city; clear; edge cases
  await page.click('.ts-clear'); check((await fact('Cities')) === 0 && !(await txt('.ts')).includes('NaN'), 'travelling-salesman: clear gives 0 cities, no NaN');
  await page.locator('.ts-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.ts-cv').boundingBox();
  for (const [fx, fy] of [[0.2, 0.2], [0.8, 0.3], [0.5, 0.8]]) await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy);
  check((await fact('Cities')) === 3, 'travelling-salesman: tapping the map adds cities');
  await page.click('.ts-do-build'); check((await fact('Tour length')) > 0, 'travelling-salesman: 3-city tour built');
  await page.click('.ts-clear'); await page.click('.ts-do-build'); check((await txt('.ts-msg')).includes('at least 3'), 'travelling-salesman: build with no cities says why');
  await page.fill('.ts-n', '9999'); await page.dispatchEvent('.ts-n', 'change'); check(await page.locator('.ts-err').isVisible() && (await page.inputValue('.ts-n')) === '300', 'travelling-salesman: 9999 cities is limited to 300 with a message');
  // 300 cities, annealing finishes and does not lengthen
  await page.selectOption('.ts-imp', 'anneal'); await page.selectOption('.ts-eff', '1'); await page.fill('.ts-n', '30'); await page.dispatchEvent('.ts-n', 'change'); await page.click('.ts-do-build'); const La = await fact('Tour length');
  await page.click('.ts-fin'); await page.waitForTimeout(500); const Lb = await fact('Tour length'); check(Lb <= La + 1e-9 && !(await page.locator('.ts-ann').isHidden()), `travelling-salesman: annealing ${La} -> ${Lb} and the plot shows`);
  await page.click('.ts-test'); check((await txt('.ts-testout')).includes('nearest neighbour averaged'), 'travelling-salesman: nearest-neighbour test runs');
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.ts-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'travelling-salesman-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ts-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'travelling-salesman: CSV downloads');
};
