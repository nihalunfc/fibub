// #T1635 Random polynomials
export const path = '/science/random-polynomials/';
export default async ({ page, check, BASE, OUT }) => {
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${BASE}/science/random-polynomials/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const f = await txt('.rp-facts');
  check(f.includes('Expected (Kac)') && f.includes('3.129'), `random-polynomials: Kac n = 50 expected real roots 3.129 (${f.slice(0, 160)})`);
  const painted = async () => page.evaluate(() => { const c = document.querySelector('.rp-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[2] !== undefined && d[i + 2] > d[i] + 40) n++; return n; });
  check((await painted()) > 200, 'random-polynomials: roots are painted');
  // Littlewood
  await page.selectOption('.rp-ex', { label: 'Littlewood: every coefficient ±1 (n = 24)' }); await page.waitForTimeout(2500);
  const lw = await txt('.rp-facts'); check(lw.includes('Polynomials') && lw.includes('0.5') || lw.includes('0.4') || lw.includes('0.6'), `random-polynomials: Littlewood radius range shown (${lw.slice(0, 200)})`);
  // elliptic sqrt n
  await page.selectOption('.rp-ex', { label: 'Elliptic: even on the sphere' }); await page.waitForTimeout(2000);
  check((await txt('.rp-facts')).includes('5.477'), 'random-polynomials: elliptic expected sqrt(30) = 5.477');
  // Wilkinson broken
  await page.selectOption('.rp-ex', { label: 'BROKEN: Wilkinson, one coefficient nudged by 2⁻²³' }); await page.waitForTimeout(800);
  const w = await txt('.rp-facts'); check(w.includes('Complex roots after the change') && /10/.test(w), `random-polynomials: Wilkinson turns ten roots complex (${w.slice(0, 200)})`);
  // repeated root
  await page.selectOption('.rp-ex', { label: 'BROKEN: a repeated root (x − 1)⁸ moved by 0.0001' }); await page.waitForTimeout(600);
  const mv = Number(((await txt('.rp-facts')).match(/Largest root move([0-9.]+)/) || [])[1]); check(mv > 0.30 && mv < 0.34, `random-polynomials: repeated root moves about 0.32 (0.0001^(1/8) = 0.316, got ${mv})`);
  // typed rule and errors
  await page.selectOption('.rp-kind', 'rule'); await page.fill('.rp-rule', 'g*q'); await page.waitForTimeout(500);
  check(await page.locator('.rp-err').isVisible(), 'random-polynomials: unknown letter in the rule gives a message');
  await page.fill('.rp-rule', '0'); await page.waitForTimeout(500); check(await page.locator('.rp-err').isVisible(), 'random-polynomials: all-zero rule gives a message');
  await page.fill('.rp-rule', 's*k'); await page.fill('.rp-n', '400'); await page.waitForTimeout(500); check(await page.locator('.rp-err').isVisible() && !(await txt('.rp')).includes('NaN'), 'random-polynomials: degree 400 gives a message');
  await page.selectOption('.rp-kind', 'own'); await page.fill('.rp-own', '0 1 2'); await page.waitForTimeout(400); check(await page.locator('.rp-err').isVisible(), 'random-polynomials: leading zero gives a message');
  await page.fill('.rp-own', '1 0 -2'); await page.fill('.rp-delta', '0'); await page.waitForTimeout(400);
  check(!(await page.locator('.rp-err').isVisible()) && (await txt('.rp-facts')).includes('Roots found'), 'random-polynomials: x^2 - 2 solved');
  // zoom by tap
  await page.selectOption('.rp-ex', { index: 0 }); await page.waitForTimeout(1500);
  await page.locator('.rp-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.rp-cv').boundingBox(); await page.mouse.click(b.x + b.width * 0.75, b.y + b.height / 2); await page.waitForTimeout(300);
  check((await txt('.rp-trace')).length > 0, 'random-polynomials: tapping reads a root or zooms');
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.rp-csv')]); check(d1.suggestedFilename().endsWith('.csv'), 'random-polynomials: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.click('.rp-reset'); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'random-polynomials: fits 375 px');
  await page.locator('.rp-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/e1/') + 'random-polynomials-375.png' });
  check(errs.length === 0, 'random-polynomials: no page errors ' + errs.join('|'));
};
