// #T2061 Bias and variance
export const path = '/science/bias-variance/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/bias-variance/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const val = async (s) => parseFloat((await txt(s)).replace(/,/g, ''));
  const ex = async (i, ms = 2500) => { await page.selectOption('.bv-ex', String(i)); await page.waitForTimeout(ms); };
  const ink = async (s) => page.evaluate((q) => { const c = document.querySelector(q), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120 || d[i + 2] > 150 && d[i] < 60) k++; return k; }, s);
  // default: sine, degree 3, n 20, sigma .3: bias^2 small, noise 0.09, identity holds
  const b = await val('.bv-fb'), v = await val('.bv-fv'), nz = await val('.bv-fn'), t = await val('.bv-ft'), m = await val('.bv-fm');
  check(Math.abs(nz - 0.09) < 1e-9 && Math.abs(b + v + nz - t) < 0.002, `bias-variance: test error = bias² + variance + noise (${b} + ${v} + ${nz} = ${t})`);
  check(Math.abs(m / t - 1) < 0.25, `bias-variance: measured error on fresh points agrees (${m} vs ${t})`);
  check(b < 0.02 && v < 0.05 && t < 0.2, `bias-variance: degree 3 is near the sweet spot (test ${t})`);
  check((await ink('.bv-c1')) > 300 && (await ink('.bv-c3')) > 100, 'bias-variance: pictures are painted');
  // underfit and overfit
  await ex(1); check((await val('.bv-fb')) > 5 * (await val('.bv-fv')) && (await txt('.bv-msg')).includes('Bias dominates'), 'bias-variance: a line underfits (bias dominates)');
  await ex(2); check((await val('.bv-fv')) > 20 * (await val('.bv-fb')) && (await txt('.bv-msg')).includes('Variance dominates') && (await val('.bv-ftr')) < 0.09, `bias-variance: degree 12 overfits (variance ${await txt('.bv-fv')}, training ${await txt('.bv-ftr')})`);
  // ridge repairs it
  const vHigh = await val('.bv-fv'); await ex(6); check((await val('.bv-fv')) < vHigh / 20, `bias-variance: ridge cuts the variance (${vHigh} to ${await txt('.bv-fv')})`);
  // cubic truth: no bias
  await ex(5); check((await val('.bv-fb')) < 2e-4, `bias-variance: cubic truth, cubic fit, bias² ${await txt('.bv-fb')}`);
  // knn and spline run
  await ex(3); check((await txt('.bv-clabel')).includes('Neighbours') && (await val('.bv-fv')) > 0.05, `bias-variance: k = 1 has large variance (${await txt('.bv-fv')})`);
  await ex(4); check((await txt('.bv-clabel')).includes('knots') && (await val('.bv-ft')) < 0.25, `bias-variance: spline on the double wave (${await txt('.bv-ft')})`);
  // tap reading
  await page.locator('.bv-c1').scrollIntoViewIfNeeded(); const bb = await page.locator('.bv-c1').boundingBox(); await page.mouse.click(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); check((await txt('.bv-read')).startsWith('x = '), `bias-variance: tapping reads values (${(await txt('.bv-read')).slice(0, 50)})`);
  // lasso zeros
  await ex(7); check(/\b([0-9]) of 12 coefficients are not zero/.test(await txt('.bv-rout')) && (await txt('.bv-rout')).startsWith('Lasso'), `bias-variance: lasso zeros some coefficients (${(await txt('.bv-rout')).slice(0, 60)})`);
  // cross-validation
  await ex(8); check(/Cross-validation picks degree \d/.test(await txt('.bv-cvout')), `bias-variance: CV picks a degree (${(await txt('.bv-cvout')).slice(-170, -80)})`);
  // learning curve text
  await ex(9); check((await txt('.bv-lout')).includes('which means bias'), `bias-variance: degree 1 learning curve shows bias (${(await txt('.bv-lout')).slice(-120)})`);
  // double descent
  await ex(10, 600); await page.waitForFunction(() => /peaks at/.test(document.querySelector('.bv-ddout').textContent), null, { timeout: 60000 }); const dd = await txt('.bv-ddout'); const pk = +dd.match(/peaks at (\d+) features/)[1]; check(pk >= 17 && pk <= 24, `bias-variance: double-descent peak near p = n (peak at ${pk})`);
  // broken: interpolation
  await ex(11); check((await val('.bv-ftr')) < 1e-9 && (await val('.bv-ft')) > 1 && (await txt('.bv-msg')).includes('passes through all 15'), `bias-variance: degree n-1 interpolates and fails (train ${await txt('.bv-ftr')}, test ${await txt('.bv-ft')})`);
  // broken: test-set selection
  await ex(12, 600); await page.waitForFunction(() => /reported error/.test(document.querySelector('.bv-selout').textContent), null, { timeout: 60000 }); const so = await txt('.bv-selout'); const nums = so.match(/error of ([\d.]+)\. Used on new data, the chosen models really score ([\d.]+)/); check(nums && +nums[2] > 1.3 * +nums[1], `bias-variance: selection on the test set is optimistic (${nums?.slice(1, 3)})`);
  // custom formula, bad formula
  await page.selectOption('.bv-truth', 'custom'); await page.fill('.bv-formula', 'x +'); await page.dispatchEvent('.bv-formula', 'change'); check(!(await page.locator('.bv-err').isHidden()) && !(await txt('.bv')).includes('NaN'), 'bias-variance: a bad formula gives a message, no NaN');
  await page.fill('.bv-formula', '0.5*x*x'); await page.dispatchEvent('.bv-formula', 'change'); await page.waitForTimeout(800); check((await page.locator('.bv-err').isHidden()) && (await val('.bv-fb')) < 0.01, 'bias-variance: a typed formula works');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bv-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'bias-variance: CSV downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.bv-png')]); check(d2.suggestedFilename().endsWith('.png'), 'bias-variance: PNG downloads');
};
