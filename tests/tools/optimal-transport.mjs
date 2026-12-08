// #T1503 Optimal transport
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
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'optimal-transport: fits 375 px');
  await page.screenshot({ path: (OUT ?? '/tmp/e2/') + 'optimal-transport-375.png', fullPage: true });
};
