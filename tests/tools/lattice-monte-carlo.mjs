// #T1378 Lattice Monte Carlo
export const path = '/science/lattice-monte-carlo/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/lattice-monte-carlo/`);
  const t = (c) => page.textContent('.lmc ' + c);
  await page.waitForFunction(() => document.querySelector('.lmc .lm-status')?.textContent.startsWith('Done'), null, { timeout: 120000 });
  check((await t('.lm-big')).startsWith('Ising model, square lattice, Wolff updates: 51 points'), 'lmc: default 2D Ising run finishes with 51 points');
  const cross = await t('.lm-cross'); const m = cross.match(/T = (\d\.\d+)/);
  check(m && Math.abs(Number(m[1]) - 2.269) < 0.1 && cross.includes('2.2692'), 'lmc: Binder crossing near Onsager T_c 2.2692 (' + (m && m[1]) + ')');
  check((await t('.lm-table')).includes('±') && await page.isVisible('.lmc .lm-f5') && await page.isVisible('.lmc .lm-snap'), 'lmc: table with errors, Binder plot and snapshot show');
  await page.fill('.lmc .lm-sizes', 'abc'); await page.click('.lmc .lm-run'); await page.waitForTimeout(300);
  check((await t('.lm-err')).includes('whole numbers') && await page.isVisible('.lmc .lm-err'), 'lmc: bad sizes give a friendly message');
  await page.selectOption('.lmc .lm-pre', 'ising-field'); await page.fill('.lmc .lm-sizes', '8'); await page.selectOption('.lmc .lm-algo', 'wolff'); await page.click('.lmc .lm-run'); await page.waitForTimeout(300);
  check((await t('.lm-err')).includes('field'), 'lmc: a field with Wolff gives a message');
  await page.selectOption('.lmc .lm-algo', 'metropolis'); await page.fill('.lmc .lm-nT', '3'); await page.fill('.lmc .lm-ms', '200'); await page.click('.lmc .lm-run');
  await page.waitForFunction(() => document.querySelector('.lmc .lm-status')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lmc .lm-csv')]); const f = OUT + 'lmc.csv'; await d.saveAs(f);
  const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0].startsWith('L,T,e,e_err') && rows.length === 4, 'lmc: CSV has a header and 3 rows');
};
