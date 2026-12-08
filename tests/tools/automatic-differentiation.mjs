// #T2099 Automatic differentiation
export const path = '/science/automatic-differentiation/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/automatic-differentiation/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.ad-ex', String(i)); await page.waitForTimeout(500); };
  const ROW = { fwd: 1, rev: 2, sym: 3, ff: 4, fc: 5 };
  const g = async (m, i) => parseFloat((await page.locator('.ad-tbl tr').nth(ROW[m]).locator('td').nth(i + 1).innerText()).replace(/,/g, ''));
  // 1. x*y + sin(x) at (2, 3): df/dx = 3 + cos 2, df/dy = 2, all four methods agree
  check((await page.inputValue('.ad-f')) === 'x*y + sin(x)', 'automatic-differentiation: first example loaded');
  const dx = 3 + Math.cos(2); check(Math.abs((await g('fwd', 0)) - dx) < 1e-6 && Math.abs((await g("rev", 0)) - dx) < 1e-6 && Math.abs((await g("sym", 0)) - dx) < 1e-6, `automatic-differentiation: df/dx forward ${await g('fwd', 0)} reverse ${await g('rev', 0)} symbolic ${await g('sym', 0)}`);
  check(Math.abs((await g('rev', 1)) - 2) < 1e-8, 'automatic-differentiation: df/dy = 2');
  check((await txt('.ad-sym')).includes('y + cos(x)'), `automatic-differentiation: symbolic text (${await txt('.ad-sym')})`);
  // 2. reverse mode starts with output adjoint 1 and ends with the gradient
  await page.click('.ad-mode[data-m="rev"]'); await page.click('.ad-end'); const last = await txt('.ad-cap'); check(last.includes('has adjoint'), `automatic-differentiation: reverse caption (${last.slice(0, 100)})`);
  await page.fill('.ad-step', '0').catch(() => {}); await page.evaluate(() => { const s = document.querySelector('.ad-step'); s.value = '0'; s.dispatchEvent(new Event('input', { bubbles: true })); }); check((await txt('.ad-cap')).startsWith('Start'), 'automatic-differentiation: reverse step 0');
  await page.click('.ad-next'); check((await txt('.ad-cap')).startsWith('Step 1'), 'automatic-differentiation: stepping works');
  // 3. Rosenbrock gradient
  await ex(3); check(Math.abs((await g('rev', 0)) + 215.6) < 1e-6 && Math.abs((await g('rev', 1)) + 88) < 1e-6, `automatic-differentiation: Rosenbrock gradient (${await g('rev', 0)}, ${await g('rev', 1)})`);
  // 4. x^x
  await ex(4); check(Math.abs((await g('rev', 0)) - 4 * (Math.log(2) + 1)) < 1e-6, 'automatic-differentiation: x^x derivative');
  // 5. broken h = 1e-15: forward difference is red and wrong
  await ex(9); check((await page.locator('.ad-tbl td.bad').count()) >= 1 && (await txt('.ad-hsay')).includes('1.0e-15'), `automatic-differentiation: h = 1e-15 flagged (${(await txt('.ad-hsay')).slice(0, 100)})`);
  // 6. abs at 0, sqrt at 0, sqrt(x^2) at 0
  await ex(10); check((await txt('.ad-notes')).includes('corner'), 'automatic-differentiation: abs at 0 warns'); await ex(11); check((await txt('.ad-notes')).includes('infinite') && (await txt('.ad-tbl')).includes('infinite'), 'automatic-differentiation: sqrt at 0 is infinite');
  await ex(12); check((await txt('.ad-tbl')).includes('undefined'), `automatic-differentiation: sqrt(x^2) at 0 undefined (${(await txt('.ad-tbl')).slice(0, 160)})`);
  // 7. branch program
  await ex(13); check((await txt('.ad-notes')).includes('else: -x') && (await g('rev', 0)) === -1, `automatic-differentiation: branch at 0 gives -1 (${await txt('.ad-notes')})`);
  await page.fill('.ad-vals input', '1.5'); await page.waitForTimeout(250); check(Math.abs((await g('rev', 0)) - 3) < 1e-9, 'automatic-differentiation: branch at 1.5 gives 3');
  // 8. Newton loop
  await ex(6); check(Math.abs((await g('rev', 0)) - 1 / (2 * Math.SQRT2)) < 1e-6, `automatic-differentiation: Newton derivative ${await g('rev', 0)}`);
  // 9. network: 9 inputs, train
  await ex(7); check((await page.locator('.ad-vals input').count()) === 9 && !(await page.locator('.ad-netcard').isHidden()), 'automatic-differentiation: network has 9 weights and a training card');
  check((await page.locator('.ad-tbl tr').nth(2).locator('td').count()) === 10, 'automatic-differentiation: 9 gradient columns'); await page.click('.ad-train'); await page.waitForTimeout(500); const L = await page.evaluate(() => window.__ad.loss); check(L.length === 101 && L[100] < 1e-6 && L[0] > 0.15, `automatic-differentiation: training loss ${L[0]} -> ${L[100]}`);
  // 10. symbolic swell
  await ex(8); const s = await txt('.ad-sym'); const m = s.match(/\((\d+) nodes, against (\d+) in f and (\d+) operations/); check(m && +m[1] > 3 * +m[2], `automatic-differentiation: expression swell (${m && m[0]})`);
  // 11. friendly errors
  await ex(1); await page.fill('.ad-f', 'sin(x'); await page.waitForTimeout(250); check((await txt('.ad-err')).length > 3 && !(await page.textContent('.ad')).includes('NaN'), `automatic-differentiation: bracket error (${await txt('.ad-err')})`);
  await page.fill('.ad-f', '3+4'); await page.waitForTimeout(250); check((await txt('.ad-err')).includes('at least one variable'), 'automatic-differentiation: no variable message');
  await page.fill('.ad-f', 'kepE(x, 0.5)'); await page.waitForTimeout(250); check((await txt('.ad-err')).includes('no rule'), 'automatic-differentiation: unsupported function message');
  await page.fill('.ad-f', 'sin(x)*x^2'); await page.waitForTimeout(250); await page.fill('.ad-vals input', ''); await page.waitForTimeout(250); check((await txt('.ad-err')).includes('number'), 'automatic-differentiation: blank value message');
  // 12. charts drawn, downloads
  await ex(1); const px = await page.evaluate(() => ['.ad-cv', '.ad-cv-e', '.ad-cv-c'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; })); check(px.every((n) => n > 300), `automatic-differentiation: graph and charts drawn (${px})`);
  const dl = page.waitForEvent('download'); await page.click('.ad-png'); check((await dl).suggestedFilename() === 'automatic-differentiation.png', 'automatic-differentiation: PNG downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.ad-csv'); check((await dl2).suggestedFilename() === 'automatic-differentiation-graph.csv', 'automatic-differentiation: CSV downloads');
};
