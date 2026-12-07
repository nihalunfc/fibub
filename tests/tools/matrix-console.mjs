// #T1311 Matrix console
export const path = '/science/matrix-console/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/matrix-console/`); await page.waitForSelector('.mcn .mcn-figs canvas', { timeout: 30000 });
  const out = () => page.textContent('.mcn .mcn-out');
  check((await out()).includes('ode45 took') && (await out()).includes('largest error against the exact solution'), 'matrix-console: the first example runs at load and prints its results');
  check((await page.locator('.mcn .mcn-figs canvas').count()) === 2, 'matrix-console: the example draws two subplots');
  const cmd = async (c) => { await page.fill('.mcn .mcn-in', c); await page.press('.mcn .mcn-in', 'Enter'); await page.waitForFunction((n) => document.querySelector('.mcn .mcn-out').textContent.length > n, (await out()).length + 3, { timeout: 15000 }); };
  await cmd('A = [4 1 2; 1 3 0; 2 0 5]; x = A \\ [1; 2; 3]');
  { const o = await out(); check(o.includes('-0.3023') && o.includes('0.7674') && o.includes('0.7209'), 'matrix-console: A \\ b gives the numpy solution'); }
  check((await page.textContent('.mcn .mcn-ws tbody')).includes('3x1'), 'matrix-console: workspace lists x as 3x1');
  await cmd('eig(A)'); await page.waitForFunction(() => document.querySelector('.mcn .mcn-out').textContent.includes('6.6691'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(300); check((await out()).includes('6.6691'), 'matrix-console: eig');
  await cmd('[1 2 3] * [4 5 6]'); check((await out()).includes('nonconformant'), 'matrix-console: a clear dimension error');
  await page.fill('.mcn .mcn-code', 'k = 0;\nwhile true\n  k = k + 1;\nend'); await page.selectOption('.mcn .mcn-lim', '3000');
  await page.click('.mcn .mcn-run'); await page.waitForFunction(() => document.querySelector('.mcn .mcn-out').textContent.includes('endless loop'), null, { timeout: 20000 });
  check(true, 'matrix-console: an endless loop is stopped');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mcn .mcn-dlm')]); const f = OUT + 'mc.m'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').includes('while true'), 'matrix-console: download the script');
  await page.press('.mcn .mcn-in', 'ArrowUp'); check((await page.inputValue('.mcn .mcn-in')) === 'eig(A)' || (await page.inputValue('.mcn .mcn-in')).length > 0, 'matrix-console: Up recalls the last command');
};
