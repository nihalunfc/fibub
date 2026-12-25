// #T1956 Self-avoiding walks
export const path = '/science/self-avoiding-walks/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/self-avoiding-walks/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(s + ' div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  const tab = async (t) => { await page.click(`[data-tab=${t}]`); await page.waitForTimeout(300); };
  const valid = () => page.evaluate(() => { const w = window.__sw.walk; const s = new Set(); for (let i = 0; i < w.path.length; i += 2) { const k = w.path[i] + ',' + w.path[i + 1]; if (s.has(k)) return false; s.add(k); } return w.path.length / 2 - 1; });
  check((await valid()) === 100 && (await fact('.sw-facts', 'Steps made')) === '100', 'self-avoiding-walks: default pivot walk has 100 steps and no repeated site');
  const r2 = parseFloat(await fact('.sw-facts', 'R² divided')); check(r2 > 0.3 && r2 < 9, `self-avoiding-walks: R²/n is plausible (${r2})`);
  { const n = await page.evaluate(() => { const c = document.querySelector('.sw-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 250 || d[i + 1] < 250) k++; return k; }); check(n > 1500, `self-avoiding-walks: canvas painted (${n} px)`); }
  for (const [ex, lat] of [[1, 'triangular'], [2, 'hexagonal']]) { await page.selectOption('.sw-ex', String(ex)); await page.waitForTimeout(400); check((await valid()) === 100 && (await page.inputValue('.sw-lat')) === lat, `self-avoiding-walks: ${lat} walk of 100 steps`); }
  await page.selectOption('.sw-ex', '3'); await page.waitForTimeout(1500); check((await valid()) === 1000, 'self-avoiding-walks: 1000-step pivot walk');
  // growth
  await page.selectOption('.sw-ex', '7'); await page.waitForTimeout(1500); check((await txt('.sw-msg')).includes('Rosenbluth'), `self-avoiding-walks: growth message (${(await txt('.sw-msg')).slice(0, 80)})`);
  // simple sampling: works at 12, fails at 40
  await page.selectOption('.sw-ex', '10'); await page.waitForTimeout(800); check((await txt('.sw-msg')).includes('Found a self-avoiding walk') && (await valid()) === 12, 'self-avoiding-walks: simple sampling finds a 12-step walk');
  await page.selectOption('.sw-ex', '9'); await page.waitForTimeout(3000); check((await txt('.sw-msg')).includes('None of 300,000'), 'self-avoiding-walks: simple sampling at 40 steps fails');
  await page.fill('.sw-n', '5000'); await page.dispatchEvent('.sw-n', 'change'); check(await page.locator('.sw-err').isVisible(), 'self-avoiding-walks: 5000 steps gives a message');
  // counts
  await page.selectOption('.sw-ex', '4'); await page.waitForTimeout(1500);
  const rows = await page.$$eval('.sw-rows tr', (t) => t.map((r) => [...r.children].map((c) => c.textContent)));
  check(rows.length === 14 && rows[0][1] === '4' && rows[1][1] === '12' && rows[2][1] === '36' && rows[3][1] === '100' && rows[4][1] === '284' && rows[9][1] === '44,100', `self-avoiding-walks: square counts 4, 12, 36, 100, 284 ... 44,100 (${rows.map((r) => r[1]).slice(0, 6)})`);
  check(rows[1][4] === '2.6667', `self-avoiding-walks: mean R² at n = 2 is 2.6667 (${rows[1][4]})`);
  check((await fact('.sw-cfacts', 'Best known')).startsWith('2.63815'), 'self-avoiding-walks: square mu shown');
  await page.selectOption('.sw-ex', '5'); await page.waitForTimeout(2500);
  const h = await page.$$eval('.sw-rows tr', (t) => t.map((r) => r.children[1].textContent)); check(h[5] === '90' && h[6] === '174' && (await fact('.sw-cfacts', 'Exact')).startsWith('1.84775907'), `self-avoiding-walks: honeycomb c_6 = 90, c_7 = 174 and exact mu (${h.slice(0, 8)})`);
  await page.fill('.sw-nmax', '40'); await page.dispatchEvent('.sw-nmax', 'change'); check(await page.locator('.sw-cerr').isVisible(), 'self-avoiding-walks: counting 40 steps gives a message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sw-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'self-avoiding-walks: CSV downloads');
  // scaling
  await page.selectOption('.sw-lat', 'square'); await tab('scale'); await page.click('.sw-run');
  await page.waitForFunction(() => window.__sw.piv.length === 7, null, { timeout: 90000 });
  const sl = parseFloat(await fact('.sw-sfacts', 'Fitted slope')); check(sl > 1.35 && sl < 1.65, `self-avoiding-walks: fitted slope ${sl} close to 1.5`);
  // traps
  await tab('traps'); await page.selectOption('.sw-tN', '5000'); await page.click('.sw-trun'); await page.waitForFunction(() => window.__sw.tr && window.__sw.tr.ok.length > 5, null, { timeout: 90000 }); await page.waitForTimeout(400);
  const half = parseInt((await fact('.sw-tfacts', 'Half of them')).replace(/\D/g, '')); check(half > 40 && half < 90, `self-avoiding-walks: half the growths trapped by step ${half}`);
  const g = (await fact('.sw-tfacts', 'Growths still')); check(/\(\d+\.\d%\)/.test(g), `self-avoiding-walks: surviving growths shown (${g})`);
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.sw-t1').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'self-avoiding-walks-375.png' });
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.sw-tpng')]); check(d2.suggestedFilename().endsWith('.png'), 'self-avoiding-walks: PNG downloads');
  check(!(await txt('.sw')).includes('NaN'), 'self-avoiding-walks: no NaN on the page');
};
