// #T1627 Optimal transport
export const path = '/science/optimal-transport/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/optimal-transport/`); await page.waitForTimeout(1000);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const pick = async (label) => { await page.selectOption('.ot-ex', { label }); await page.waitForTimeout(500); };
  check((await txt('.ot-pills')).includes('Hungarian') && (await txt('.ot-facts')).includes('Exact W1'), 'optimal-transport: default shows the Hungarian method and exact W1');
  await pick('Slide a row sideways (W1 = the shift)');
  const f = await txt('.ot-facts');
  check(/Exact W1\s*0\.4(?![0-9])/.test(f) && /Exact W2\s*0\.4(?![0-9])/.test(f), `optimal-transport: shifted row has W1 = W2 = 0.4 (${f.slice(0, 80)})`);
  check(/0\.4214/.test(f), 'optimal-transport: Sinkhorn at eps 0.05 costs 0.4214 for W1');
  // switching the plan changes nothing about the exact numbers and does not break
  await page.click('[data-plan=sink]'); await page.waitForTimeout(300);
  check(/Exact W1\s*0\.4(?![0-9])/.test(await txt('.ot-facts')) && !(await txt('.ot')).includes('NaN'), 'optimal-transport: drawing the Sinkhorn plan keeps the exact values');
  // unequal counts use the flow
  await pick('Unequal numbers of points (mass must split)');
  check((await txt('.ot-pills')).includes('min-cost flow'), 'optimal-transport: unequal counts switch to min-cost flow');
  await pick('One heavy point (unequal masses)');
  check((await txt('.ot-pills')).includes('min-cost flow') && (await txt('.ot-heavyv')) === '6x', 'optimal-transport: heavy point switches to min-cost flow');
  // broken: underflow, then rescued by log-domain
  await pick('Broken: epsilon too small, plain Sinkhorn underflows');
  check((await txt('.ot-pills')).includes('underflowed') && !(await txt('.ot')).includes('NaN'), 'optimal-transport: tiny epsilon says underflow, no NaN on screen');
  await page.check('.ot-log'); await page.waitForTimeout(500);
  check(!(await txt('.ot-pills')).includes('underflowed') && (await txt('.ot-pills')).includes('converged'), 'optimal-transport: log-domain rescues it');
  await pick('Broken: small epsilon, log-domain, still slow');
  check((await txt('.ot-pills')).includes('not converged'), 'optimal-transport: small epsilon reports not converged');
  // histograms
  await pick('Histograms: one bump slides right');
  check(/W1 0\.4499/.test(await txt('.ot-facts')), `optimal-transport: 1D bumps W1 = 0.4499 by quantiles (${(await txt('.ot-facts')).slice(-90)})`);
  await pick('Broken: histograms with different totals');
  check((await txt('.ot-pills')).includes('rescaled'), 'optimal-transport: different totals are flagged and rescaled');
  // drawing: tap to add a point, empty cloud edge case
  await pick('Two clouds swap corners (exact vs Sinkhorn)');
  await page.click('.ot-clearB'); await page.waitForTimeout(300);
  check((await txt('.ot-pills')).includes('Add at least one point') && !(await txt('.ot')).includes('NaN'), 'optimal-transport: empty cloud gives a friendly message');
  await page.click('[data-tap=B]'); const bb = await page.locator('.ot-cv-main').boundingBox(); await page.mouse.click(bb.x + bb.width * 0.7, bb.y + bb.height * 0.3); await page.waitForTimeout(300);
  check((await txt('.ot-legend')).includes('B (squares): 1 points') && (await txt('.ot-pills')).includes('min-cost flow'), 'optimal-transport: tapping adds a point to B');
  // displacement canvas painted and the slider/play work
  await page.fill('.ot-t', '50').catch(() => {}); await page.locator('.ot-t').evaluate((e) => { e.value = '30'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(200);
  check((await txt('.ot-tv')) === '0.30', 'optimal-transport: time slider moves');
  const painted = await page.evaluate(() => { const c = document.querySelector('.ot-cv-d'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0] || d[i + 1] !== d[1]) n++; return n; });
  check(painted > 30, `optimal-transport: displacement picture is painted (${painted} px)`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ot-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'optimal-transport: CSV downloads');
  // pasted cost matrix (item 167): the published 4 x 4 problem, then typed input, bad input and unequal totals
  await pick('A published cost matrix (4 x 4 transport problem, least cost 1880)');
  check(await page.isVisible('.ot-cm') && !(await page.isVisible('.ot-cv-main')), 'optimal-transport: cost matrix mode shows the paste box and hides the pictures');
  check(/Least total cost\s*1880(?![0-9])/.test(await txt('.ot-facts')), `optimal-transport: pasted published matrix has least total cost 1880 (${(await txt('.ot-facts')).slice(0, 60)})`);
  check((await page.locator('.ot-cm-out tbody tr').count()) === 5 && /to 4/.test(await txt('.ot-cm-out')) && (await txt('.ot-cm-out')).includes('90'), 'optimal-transport: the plan is shown as a table (4 rows plus the received row)');
  await page.fill('.ot-cm-c', '1 2\n3 1'); await page.fill('.ot-cm-s', ''); await page.fill('.ot-cm-d', ''); await page.waitForTimeout(300);
  check(/Least total cost\s*1(?![0-9.])/.test(await txt('.ot-facts')) && (await txt('.ot-pills')).includes('Hungarian'), 'optimal-transport: a typed 2 x 2 matrix with no supplies is solved with equal amounts (cost 1)');
  await page.fill('.ot-cm-c', '1 2\n3'); await page.waitForTimeout(300);
  check((await txt('.ot-pills')).includes('not rectangular') && !(await txt('.ot')).includes('NaN'), 'optimal-transport: a ragged matrix gets a plain message');
  await page.fill('.ot-cm-c', '2 3 1\n5 4 8'); await page.fill('.ot-cm-s', '30 20'); await page.fill('.ot-cm-d', '10 10 10'); await page.waitForTimeout(300);
  check((await txt('.ot-cm-notes')).includes('scaled') && /Amount moved\s*50/.test(await txt('.ot-facts')), 'optimal-transport: unequal totals are scaled and the note says so');
  await page.fill('.ot-cm-c', '1 -2\n3 4'); await page.waitForTimeout(300);
  check((await txt('.ot-pills')).includes('negative'), 'optimal-transport: a negative cost is refused');
  await page.fill('.ot-cm-c', '2 3 1\n5 4 8'); await page.fill('.ot-cm-s', '30 20'); await page.fill('.ot-cm-d', '10 10 30'); await page.waitForTimeout(300);
  check(/Least total cost\s*120(?![0-9])/.test(await txt('.ot-facts')), 'optimal-transport: hand-solved 2 x 3 problem costs 120');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'optimal-transport: cost matrix mode fits 375 px');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.click('[data-mode="2d"]'); await page.waitForTimeout(300);
  check(await page.isVisible('.ot-cv-main') && !(await page.isVisible('.ot-cm')), 'optimal-transport: back to points hides the paste box');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'optimal-transport: fits 375 px');
  await page.screenshot({ path: (OUT ?? '/tmp/e2/') + 'optimal-transport-375.png', fullPage: true });
};
