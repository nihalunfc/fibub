// #T1831 SAT solver
export const path = '/science/sat-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/sat-solver/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.sat ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  await wait();
  check((await t('.sat-big')) === 'SATISFIABLE' && (await t('.sat-meaning')).includes('all are true'), 'sat: default example is satisfiable and its model is checked');
  await page.click('.sat [data-ex=unsat]'); await wait();
  check((await t('.sat-big')) === 'UNSATISFIABLE' && (await t('.sat-core-list')).includes('minimal core'), 'sat: unsatisfiable example gives a core');
  await page.fill('.sat .sat-text', 'p cnf 2 1\n1 5 0'); await wait(1000);
  check((await t('.sat-err')).includes('bigger than the 2 variables'), 'sat: bad DIMACS gives a friendly message');
  await page.selectOption('.sat .sat-kind', 'sudoku'); await wait(1200);
  check((await t('.sat-viz')).replace(/\s/g, '').includes('534678912'), 'sat: sudoku solved');
  await page.fill('.sat .sat-sud', '123'); await wait(1000); check((await t('.sat-err')).includes('16 (4 × 4) or 81'), 'sat: bad sudoku message');
  await page.selectOption('.sat .sat-kind', 'queens'); await wait(1200);
  check((await t('.sat-big')) === 'SATISFIABLE' && (await page.locator('.sat .sat-board i.q').count()) === 8, 'sat: 8 queens placed');
  await page.click('.sat .sat-count'); await page.waitForFunction(() => document.querySelector('.sat .sat-prog').textContent.startsWith('Exactly'), null, { timeout: 15000 });
  check((await t('.sat-prog')).startsWith('Exactly 92'), 'sat: 8 queens has 92 solutions');
  await page.selectOption('.sat .sat-kind', 'colour'); await wait(1200);
  check((await t('.sat-big')) === 'SATISFIABLE' && await page.isVisible('.sat .sat-graph'), 'sat: Petersen graph 3-coloured and drawn');
  await page.fill('.sat .sat-k', '2'); await wait(1500); check((await t('.sat-big')) === 'UNSATISFIABLE', 'sat: Petersen graph needs more than 2 colours');
  await page.selectOption('.sat .sat-kind', 'php'); await wait(1500); check((await t('.sat-big')) === 'UNSATISFIABLE' && (await t('.sat-facts')).includes('Learned clauses'), 'sat: pigeonhole 7 into 6 is unsatisfiable');
  await page.selectOption('.sat .sat-method', 'dpll'); await wait(2000); check((await t('.sat-big')) === 'UNSATISFIABLE' && !(await t('.sat-facts')).includes('Learned clauses'), 'sat: DPLL mode');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sat .sat-cnf')]); const f = OUT + 'sat.cnf'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('p cnf 42 '), 'sat: CNF download (42 variables)'); }
};
