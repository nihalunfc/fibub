// #T2018 Quantum annealing
export const path = '/science/quantum-annealing/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/quantum-annealing/`);
  const t = (c) => page.textContent('.qa ' + c);
  await page.waitForFunction(() => /Minimum energy/.test(document.querySelector('.qa-exbig').textContent), null, { timeout: 90000 });
  check((await t('.qa-exbig')).includes('smallest difference between the two sums = 0') || (await t('.qa-exbig')).includes('perfect split'), 'quantum-annealing: 8 7 6 5 4 splits perfectly (8+7 = 6+5+4)');
  await page.selectOption('.qa .qa-prob', 'maxcut'); await page.waitForFunction(() => /largest cut = 12/.test(document.querySelector('.qa-exbig').textContent), null, { timeout: 60000 });
  check((await t('.qa-exbig')).includes('Minimum energy −12') && (await t('.qa-exbig')).includes('largest cut = 12'), 'quantum-annealing: Petersen max-cut is 12');
  check((await t('.qa-exfacts')).includes('Optimal assignments10'), 'quantum-annealing: 10 optimal assignments');
  await page.click('.qa .qa-hrun'); await page.waitForFunction(() => /Success:/.test(document.querySelector('.qa-hbig').textContent), null, { timeout: 90000 });
  check(/Success: SA \d/.test(await t('.qa-hbig')) && await page.isVisible('.qa .qa-fig2'), 'quantum-annealing: simulated annealing and parallel tempering report a success rate');
  await page.selectOption('.qa .qa-graph', 'cube'); await page.waitForTimeout(500); await page.waitForFunction(() => /largest cut = 12/.test(document.querySelector('.qa-exbig').textContent) && /Optimal assignments2/.test(document.querySelector('.qa-exfacts').textContent), null, { timeout: 60000 });
  await page.click('.qa .qa-srun'); await page.waitForFunction(() => /Minimum gap/.test(document.querySelector('.qa-qbig').textContent), null, { timeout: 90000 });
  await page.fill('.qa .qa-kap', '1'); await page.fill('.qa .qa-smax', '1'); await page.click('.qa .qa-srun'); await page.waitForFunction(() => /Minimum gap/.test(document.querySelector('.qa-qbig').textContent) && /1\.19/.test(document.querySelector('.qa-qbig').textContent), null, { timeout: 90000 });
  check(/Minimum gap 1\.19\d/.test(await t('.qa-qbig')) && await page.isVisible('.qa .qa-fig4'), 'quantum-annealing: cube minimum gap 1.196 (numpy exact diagonalisation)');
  await page.click('.qa .qa-erun'); await page.waitForFunction(() => /Ground-state probability/.test(document.querySelector('.qa-qbig').textContent), null, { timeout: 120000 });
  check(await page.isVisible('.qa .qa-fig5'), 'quantum-annealing: real-time anneal figure');
  await page.selectOption('.qa .qa-prob', 'part'); await page.fill('.qa .qa-list', '4 5 6 7 8 9'); await page.waitForFunction(() => /smallest difference/.test(document.querySelector('.qa-exbig').textContent), null, { timeout: 60000 });
  check((await t('.qa-exbig')).includes('smallest difference between the two sums = 1'), 'quantum-annealing: partition of 4..9 differs by 1');
  await page.fill('.qa .qa-list', '4 x'); await page.waitForTimeout(600);
  check((await t('.qa-err')).includes('Type at least two numbers'), 'quantum-annealing: friendly message for bad numbers');
  await page.selectOption('.qa .qa-prob', 'col'); await page.selectOption('.qa .qa-graph', 'petersen'); await page.waitForTimeout(600);
  check((await t('.qa-err')).includes('keep it to 22'), 'quantum-annealing: too many variables message');
  await page.selectOption('.qa .qa-prob', 'maxcut'); await page.waitForTimeout(700);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qa .qa-csvq')]); const f = OUT + 'qa.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').trim().split('\n').length >= 3, 'quantum-annealing: QUBO CSV'); }
};
