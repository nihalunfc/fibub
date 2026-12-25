// #T1376 Spline curves
export const path = '/science/spline-curves/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/spline-curves/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  check((await txt('.sc-read')).includes('degree 3') && (await page.locator('.sc-svg path').count()) > 0, 'spline-curves: default cubic Bezier is drawn');
  // NURBS circle: exactly round
  await page.selectOption('.sc-ex', { label: 'NURBS: an exact circle from 9 points' }); await page.waitForTimeout(500);
  check((await txt('.sc-read')).includes('exactly a circle'), 'spline-curves: NURBS circle reported exactly round (' + (await txt('.sc-read')).slice(-120) + ')');
  // dragging a point changes the curve
  const before = await page.evaluate(() => JSON.stringify(window.__sc.pts[0]));
  await page.evaluate(() => { const svg = document.querySelector('.sc-svg'), c = svg.querySelector('circle.pt'), r = c.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; const ev = (t, dx) => new PointerEvent(t, { clientX: x + dx, clientY: y + dx, pointerId: 1, bubbles: true }); c.dispatchEvent(ev('pointerdown', 0)); svg.dispatchEvent(ev('pointermove', 20)); svg.dispatchEvent(ev('pointerup', 20)); });
  const after = await page.evaluate(() => JSON.stringify(window.__sc.pts[0]));
  check(before !== after, 'spline-curves: dragging a control point moves it');
  check(!(await txt('.sc-read')).includes('exactly a circle'), 'spline-curves: moving a point breaks the exact circle (the check is live)');
  // broken: repeated knot -> C0
  await page.selectOption('.sc-ex', { label: 'B-spline with a repeated knot: a corner appears' }); await page.waitForTimeout(500);
  check((await txt('.sc-read')).includes('C0'), 'spline-curves: knot repeated p times gives C0 (' + (await txt('.sc-read')).slice(0, 140) + ')');
  // broken: negative weight
  await page.selectOption('.sc-ex', { label: 'Broken: a negative weight sends a NURBS to infinity' }); await page.waitForTimeout(500);
  check((await txt('.sc-read')).includes('infinity'), 'spline-curves: negative weight is flagged');
  // Runge: equispaced n=21 error is large; Chebyshev small
  await page.selectOption('.sc-rex', { label: 'Broken: Runge function with 21 equally spaced points' }); await page.waitForTimeout(800);
  const e1 = parseFloat((await txt('.sc-rfacts dd')).replace(/[^0-9.e+-]/g, ''));
  check(e1 > 20 && e1 < 100, 'spline-curves: Runge 21 equally spaced points have a huge error (' + e1 + ')');
  await page.selectOption('.sc-rex', { label: 'The same, with Chebyshev points: fixed' }); await page.waitForTimeout(800);
  const e2 = parseFloat((await txt('.sc-rfacts dd')).replace(/[^0-9.e+-]/g, ''));
  check(e2 < 0.05, 'spline-curves: Chebyshev error is small (' + e2 + ')');
  // bad formula: friendly message
  await page.fill('.sc-f', 'q+1'); await page.waitForTimeout(400);
  check((await txt('.sc-ferr')).includes('"q"') && !(await txt('.sc')).includes('NaN'), 'spline-curves: unknown letter gives a friendly message');
  await page.fill('.sc-f', '1/x'); await page.waitForTimeout(400);
  check((await txt('.sc-ferr')).includes('not a number'), 'spline-curves: 1/x on [-1,1] is refused politely');
};
