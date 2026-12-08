// #T1605 Curvature curves
export const path = '/science/intrinsic-curves/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/intrinsic-curves/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // default example: circle, kappa = 1 over 2 pi closes, turning number 1, length 6.2832
  const facts = await txt('.ic-facts'), verdict = await txt('.ic-verdict');
  check(verdict.includes('It closes') && verdict.includes('Turning number 1'), `intrinsic-curves: circle closes with turning number 1 (${verdict.slice(0, 90)})`);
  check(facts.includes('6.2832') && facts.includes('Total turning6.2832 rad'), `intrinsic-curves: circle length and turning 6.2832 (${facts.slice(0, 120)})`);
  // clothoid: theta(6) = 36/2 = 18 rad
  await page.selectOption('.ic-ex', '1'); await page.waitForTimeout(400);
  check((await txt('.ic-facts')).includes('Total turning18 rad'), `intrinsic-curves: clothoid turns 18 rad by s = 6 (${(await txt('.ic-facts')).slice(0, 120)})`);
  // wavy loop closes, inflections 6
  await page.selectOption('.ic-ex', '5'); await page.waitForTimeout(400);
  check((await txt('.ic-verdict')).includes('It closes') && (await txt('.ic-facts')).includes('Inflections6'), 'intrinsic-curves: wavy loop closes and has 6 inflections');
  // turning number 2 crosses itself
  await page.selectOption('.ic-ex', '6'); await page.waitForTimeout(400);
  check((await txt('.ic-verdict')).includes('Turning number 2') && !(await txt('.ic-facts')).includes('Self-crossings0'), 'intrinsic-curves: turning number 2 curve crosses itself');
  // broken: 1.1 does not close
  await page.selectOption('.ic-ex', '8'); await page.waitForTimeout(400);
  check((await txt('.ic-verdict')).includes('does not close') && (await txt('.ic-verdict')).includes('not a whole number'), `intrinsic-curves: kappa 1.1 never closes (${(await txt('.ic-verdict')).slice(0, 100)})`);
  // broken: pole stops the trace with a message, no NaN
  await page.selectOption('.ic-ex', '9'); await page.waitForTimeout(400);
  check(await page.locator('.ic-note').isVisible() && (await txt('.ic-note')).includes('Stopped at s = 1.9') && !(await txt('.ic')).includes('NaN'), `intrinsic-curves: pole at s = 2 stops the curve (${await txt('.ic-note')})`);
  // bad formula and bad range give messages
  await page.fill('.ic-k', '1/foo(s'); await page.waitForTimeout(200);
  check(await page.locator('.ic-err').isVisible(), 'intrinsic-curves: unreadable formula shows a message');
  await page.fill('.ic-k', 'q'); await page.waitForTimeout(200);
  check((await txt('.ic-err')).includes('"q" is not known'), 'intrinsic-curves: unknown name is named');
  await page.fill('.ic-k', 'a'); await page.fill('.ic-s0', '5'); await page.fill('.ic-s1', '1'); await page.waitForTimeout(200);
  check((await txt('.ic-err')).includes('larger'), 'intrinsic-curves: reversed range gives a message');
  // typed circle of radius 1/a with s to = 2 pi / a closes
  await page.selectOption('.ic-ex', '0'); await page.fill('.ic-a', '1.1'); await page.fill('.ic-s1', '2*pi/1.1'); await page.waitForTimeout(300);
  check((await txt('.ic-verdict')).includes('It closes'), 'intrinsic-curves: kappa 1.1 closes when s to = 2 pi / 1.1');
  // reading a point by tapping the curve
  await page.selectOption('.ic-ex', '1'); await page.waitForTimeout(300);
  await page.locator('.ic-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.ic-cv').boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
  check((await txt('.ic-read')).startsWith('s = ') && (await txt('.ic-read')).includes('κ = '), `intrinsic-curves: tapping reads the curve (${(await txt('.ic-read')).slice(0, 80)})`);
  // draw mode: a circle drawn with the mouse ends as a closed loop with turning number 1 or -1
  await page.click('.ic-mode [data-m=draw]'); await page.waitForTimeout(200); await page.locator('.ic-cv').scrollIntoViewIfNeeded();
  { const c = await page.locator('.ic-cv').boundingBox(); const cx = c.x + c.width / 2, cy = c.y + c.height / 2, r = Math.min(c.width, c.height) * 0.3;
    await page.mouse.move(cx + r, cy); await page.mouse.down();
    for (let i = 1; i <= 60; i++) { const t = (2 * Math.PI * i) / 60; await page.mouse.move(cx + r * Math.cos(t), cy + r * Math.sin(t)); }
    await page.mouse.up(); await page.waitForTimeout(300); }
  check(/Closed loop drawn\. Turning number -?1\b/.test(await txt('.ic-verdict')), `intrinsic-curves: drawn circle closes, turning number +-1 (${(await txt('.ic-verdict')).slice(0, 110)})`);
  // download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ic-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'intrinsic-curves: CSV downloads');
  await page.locator('.ic-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'intrinsic-curves-375.png' });
};
