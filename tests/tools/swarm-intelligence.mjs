// #T2058 Swarm intelligence
export const path = '/science/swarm-intelligence/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/swarm-intelligence/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(s + ' div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  const ex = async (i) => { await page.selectOption('.si-ex', String(i)); await page.waitForTimeout(1000); };
  const painted = (sel) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[i + 2]) > 60) k++; return k; }, sel);
  // 1. sphere
  check((await painted('.si-c1')) > 5000, 'swarm-intelligence: the map is painted');
  check((await fact('.si-facts', 'Iteration')) === '0 of 100', 'swarm-intelligence: starts at iteration 0');
  await page.locator('.si-play').scrollIntoViewIfNeeded(); await page.click('.si-step'); check((await fact('.si-facts', 'Iteration')) === '1 of 100', 'swarm-intelligence: one step');
  await page.fill('.si-t', '100'); await page.dispatchEvent('.si-t', 'input'); const best = parseFloat(await fact('.si-facts', 'Best value found')); check(best < 1e-6, `swarm-intelligence: sphere best value ${best} after 100 iterations`);
  check((await fact('.si-facts', 'Function evaluations')) === '3,030', 'swarm-intelligence: 30 particles x 101 = 3,030 evaluations');
  check((await txt('.si-stab')).startsWith('Stable settings'), 'swarm-intelligence: default settings are stable');
  check((await painted('.si-c2')) > 300 && (await painted('.si-c3')) > 300, 'swarm-intelligence: both charts painted');
  await page.click('.si-play'); await page.waitForTimeout(500); await page.click('.si-play'); check((await txt('.si-play')) === 'Play', 'swarm-intelligence: play and pause');
  // 2. Himmelblau, Rastrigin and many swarms
  await ex(2); check(parseFloat(await fact('.si-facts', 'Best value found')) >= 0, 'swarm-intelligence: Himmelblau runs'); await page.fill('.si-t', '100'); await page.dispatchEvent('.si-t', 'input'); check(parseFloat(await fact('.si-facts', 'Best value found')) < 1e-4, 'swarm-intelligence: Himmelblau minimum found');
  await ex(5); await page.locator('.si-many').scrollIntoViewIfNeeded(); await page.click('.si-many'); await page.waitForTimeout(1500); const m1 = (await txt('.si-many-msg')).match(/(\d+) of 100/); check(m1 && +m1[1] < 50, `swarm-intelligence: 5 particles on Rastrigin: ${m1?.[1]} of 100 find the minimum`);
  await ex(4); await page.click('.si-many'); await page.waitForTimeout(2500); const m2 = (await txt('.si-many-msg')).match(/(\d+) of 100/); check(m2 && +m2[1] > 80, `swarm-intelligence: 60 particles on Rastrigin: ${m2?.[1]} of 100`);
  // 3. divergence
  await ex(6); check((await txt('.si-stab')).startsWith('Unstable'), 'swarm-intelligence: w = 1.3 is flagged unstable'); await page.fill('.si-t', '100'); await page.dispatchEvent('.si-t', 'input'); check(parseInt(await fact('.si-facts', 'Particles outside')) > 20, 'swarm-intelligence: most particles have left the box');
  // 4. typed formula
  await ex(7); check((await txt('.si-facts')).includes('not known for your formula'), 'swarm-intelligence: typed formula runs'); await page.fill('.si-f', 'x +'); await page.dispatchEvent('.si-f', 'change'); check(await page.locator('.si-err').isVisible(), 'swarm-intelligence: a broken formula gives a message');
  await page.fill('.si-f', 'x^2 + z'); await page.dispatchEvent('.si-f', 'change'); check((await txt('.si-err')).includes('only x and y'), 'swarm-intelligence: unknown variable gives a message');
  await page.fill('.si-f', '(x-1)^2 + (y+2)^2'); await page.dispatchEvent('.si-f', 'change'); await page.fill('.si-t', '100'); await page.dispatchEvent('.si-t', 'input'); check(!(await page.locator('.si-err').isVisible()) && parseFloat(await fact('.si-facts', 'Best value found')) < 1e-4, 'swarm-intelligence: typed paraboloid minimum found');
  await page.fill('.si-n', '1'); await page.dispatchEvent('.si-n', 'change'); check(await page.locator('.si-err').isVisible(), 'swarm-intelligence: 1 particle gives a message'); await page.fill('.si-n', '30'); await page.dispatchEvent('.si-n', 'change');
  // 5. double bridge
  await ex(8); check(parseFloat(await fact('.si-bfacts', 'Over 200 colonies: average')) > 85 && parseFloat(await fact('.si-bfacts', 'Colonies where')) > 90, 'swarm-intelligence: the short branch wins');
  check((await painted('.si-c4')) > 300 && (await painted('.si-c5')) > 300 && (await painted('.si-c6')) > 300, 'swarm-intelligence: bridge pictures painted');
  await ex(9); const eq = parseFloat(await fact('.si-bfacts', 'Colonies where')); check(eq > 30 && eq < 70, `swarm-intelligence: equal branches give a coin flip (${eq} %)`);
  await ex(10); check(parseFloat(await fact('.si-bfacts', 'Colonies where')) < 10 && (await txt('.si-bmsg')).includes('locked in'), 'swarm-intelligence: no evaporation locks in the long branch');
  await ex(11); check(parseFloat(await fact('.si-bfacts', 'Colonies where')) > 80, 'swarm-intelligence: evaporation lets the colony escape');
  await page.fill('.si-ba', '5'); await page.dispatchEvent('.si-ba', 'change'); check(await page.locator('.si-berr').isVisible(), 'swarm-intelligence: 5 ants gives a message'); await page.fill('.si-ba', '300'); await page.dispatchEvent('.si-ba', 'change');
  await page.click('.si-bplay'); await page.waitForTimeout(400); await page.click('.si-bplay');
  // 6. graph
  await ex(12); check((await painted('.si-c7')) > 300 && (await painted('.si-c8')) > 300, 'swarm-intelligence: graph pictures painted'); check((await fact('.si-gfacts', 'Shortest possible')).includes('over'), 'swarm-intelligence: Dijkstra length shown');
  await page.locator('.si-gmany').scrollIntoViewIfNeeded(); await page.click('.si-gmany'); await page.waitForTimeout(1500); const g1 = (await txt('.si-gmany-msg')).match(/(\d+) of 50/); check(g1 && +g1[1] > 25, `swarm-intelligence: ${g1?.[1]} of 50 colonies converge`);
  await ex(13); check((await fact('.si-gfacts', 'Colony converged')) === 'no' && (await txt('.si-gmsg')).includes('wander'), 'swarm-intelligence: ants with no information do not converge');
  await page.fill('.si-gn', '3'); await page.dispatchEvent('.si-gn', 'change'); check(await page.locator('.si-gerr').isVisible(), 'swarm-intelligence: 3 nodes gives a message'); await page.fill('.si-gn', '24'); await page.dispatchEvent('.si-gn', 'change');
  await page.setViewportSize({ width: 375, height: 800 }); await ex(12); await page.locator('.si-c7').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'swarm-intelligence-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.si-png7')]); check(dl.suggestedFilename().endsWith('.png'), 'swarm-intelligence: PNG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.si-csv7')]); check(d2.suggestedFilename().endsWith('.csv'), 'swarm-intelligence: CSV downloads');
  check(!(await txt('.si')).includes('NaN'), 'swarm-intelligence: no NaN on the page');
};
