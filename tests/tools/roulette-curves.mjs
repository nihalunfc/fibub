// #T1501 Roulette curves
export const path = '/science/roulette-curves/';
export default async ({ page, check, BASE, OUT }) => {
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${BASE}/science/roulette-curves/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default: 96 / 30 teeth -> gcd 6: 16 petals, 5 laps
  const f = await txt('.rc-facts');
  check(f.includes('16') && f.includes('5') && f.includes('16/5'), `roulette-curves: 96/30 teeth gives 16 petals after 5 laps (${f.slice(0, 120)})`);
  // the curve is painted
  const painted = async () => page.evaluate(() => { const c = document.querySelector('.rc-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 && d[i + 2] > d[i]) n++; return n; });
  check((await painted()) > 300, 'roulette-curves: spirograph is drawn');
  // irrational ratio never closes
  await page.selectOption('.rc-ex', { label: 'BROKEN: ring and wheel ratio is irrational' }); await page.waitForTimeout(500);
  const f2 = await txt('.rc-facts'); check(f2.includes('Never') && (await txt('.rc-exn')).includes('never returns'), 'roulette-curves: irrational R/r says it never closes and explains why');
  // astroid facts: 4 cusps
  await page.selectOption('.rc-ex', { label: 'Astroid (R = 4r, pen on the rim)' }); await page.waitForTimeout(400);
  check((await txt('.rc-facts')).includes('Cusps') && (await txt('.rc-facts')).includes('4'), 'roulette-curves: astroid has 4 cusps');
  // cycloid arch numbers
  await page.selectOption('.rc-ex', { label: 'Cycloid (pen on the rim)' }); await page.waitForTimeout(400);
  check((await txt('.rc-facts')).includes('8') && (await txt('.rc-facts')).includes('9.4248'), 'roulette-curves: cycloid arch 8r and 3 pi r^2 = 9.4248');
  // rose petals
  await page.selectOption('.rc-ex', { label: 'Rose with 5 petals' }); await page.waitForTimeout(300);
  check((await txt('.rc-facts')).includes('Petals') && (await txt('.rc-facts')).includes('5'), 'roulette-curves: rose k = 5 has 5 petals');
  // edge: bad input gives a message, no NaN
  await page.click('[data-mode=spiro]'); await page.waitForTimeout(200);
  await page.fill('.rc-fields [data-k=r]', '200'); await page.waitForTimeout(300);
  check(await page.locator('.rc-err').isVisible() && !(await txt('.rc')).includes('NaN'), 'roulette-curves: wheel bigger than ring gives a friendly message');
  await page.fill('.rc-fields [data-k=r]', 'abc'); await page.waitForTimeout(300);
  check(await page.locator('.rc-err').isVisible(), 'roulette-curves: a non-number gives a message');
  await page.fill('.rc-fields [data-k=r]', '30'); await page.waitForTimeout(300);
  // typed curve
  await page.click('[data-mode=typed]'); await page.fill('.rc-fields [data-k=x]', 'cos(t'); await page.waitForTimeout(300);
  check(await page.locator('.rc-err').isVisible(), 'roulette-curves: broken formula gives a message');
  await page.fill('.rc-fields [data-k=x]', 'cos(t)'); await page.fill('.rc-fields [data-k=y]', 'sin(t)'); await page.waitForTimeout(300);
  check(!(await page.locator('.rc-err').isVisible()), 'roulette-curves: typed circle accepted');
  // downloads
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.rc-svg')]); check(d1.suggestedFilename().endsWith('.svg'), 'roulette-curves: SVG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.rc-png')]); check(d2.suggestedFilename().endsWith('.png'), 'roulette-curves: PNG downloads');
  // animation moves
  await page.selectOption('.rc-ex', { index: 0 }); await page.waitForTimeout(300); await page.click('.rc-play'); await page.waitForTimeout(600);
  check((await txt('.rc-play')) === 'Pause', 'roulette-curves: animate runs'); await page.click('.rc-all');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'roulette-curves: fits 375 px');
  await page.locator('.rc-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/e1/') + 'roulette-curves-375.png' });
  check(errs.length === 0, 'roulette-curves: no page errors ' + errs.join('|'));
};
