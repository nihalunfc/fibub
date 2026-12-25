// #T1810 Circle maps
export const path = '/science/circle-maps/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/circle-maps/`); await page.waitForTimeout(2000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const waitDone = async () => { for (let i = 0; i < 150; i++) { if ((await txt('.cm-prog')).startsWith('Done')) return; await page.waitForTimeout(200); } };
  const val = async () => (await txt('.cm-read')) + ' ' + (await txt('.cm-read2'));
  const colours = () => page.evaluate(() => { const c = document.querySelector('.cm-tg'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add((d[i] >> 5) | ((d[i + 1] >> 5) << 3) | ((d[i + 2] >> 5) << 6)); return s.size; });
  // default: K = 0, golden-mean Omega: not locked, rotation number = Omega
  check((await val()).includes('Not locked') || (await val()).includes('quasi-periodic'), `circle-maps: K = 0 irrational Omega is quasi-periodic (${(await val()).slice(0, 100)})`);
  check((await txt('.cm-read')).includes('0.38197'), `circle-maps: rotation number equals Omega 0.38197 (${await txt('.cm-read')})`);
  // lock at 1/2
  await page.selectOption('.cm-ex', '2'); await page.waitForTimeout(500);
  check((await txt('.cm-read')).includes('rotation number = 1/2'), `circle-maps: Omega 0.48, K 0.9 locks at 1/2 (${await txt('.cm-read')})`);
  // two coupled clocks: 0 locked
  await page.selectOption('.cm-ex', '3'); await page.waitForTimeout(500);
  check((await txt('.cm-read')).includes('rotation number = 0 '), `circle-maps: coupled clocks lock at 0 (${await txt('.cm-read')})`);
  // heart: 2/3
  await page.selectOption('.cm-ex', '4'); await page.waitForTimeout(500);
  check((await txt('.cm-read')).includes('rotation number = 2/3'), `circle-maps: paced heart locks at 2/3 (${await txt('.cm-read')})`);
  // typed values
  await page.fill('.cm-om', '0.5'); await page.fill('.cm-k', '0'); await page.waitForTimeout(400);
  check((await txt('.cm-read')).includes('rotation number = 1/2'), `circle-maps: typing Omega 0.5, K 0 gives 1/2 (${await txt('.cm-read')})`);
  check((await txt('.cm-read2')).includes('λ = 0') , `circle-maps: Lyapunov exponent is 0 without coupling (${(await txt('.cm-read2')).slice(0, 60)})`);
  // broken: K = 1.5 two answers
  await page.selectOption('.cm-ex', '8'); await page.waitForTimeout(800);
  { const t = await txt('.cm-read2'); check(t.includes('not invertible') && t.includes('different, so it is not defined') && t.includes('0.333') && t.includes('0.25'), `circle-maps: K = 1.5 shows two rotation numbers (${t.slice(-160)})`); }
  await page.selectOption('.cm-ex', '10'); await page.waitForTimeout(800);
  check((await txt('.cm-read')).includes('Chaotic'), `circle-maps: K = 4 is chaotic (${(await txt('.cm-read')).slice(0, 80)})`);
  // errors
  await page.fill('.cm-k', '-2'); await page.waitForTimeout(300);
  check(await page.locator('.cm-err').isVisible() && !(await txt('.cm')).includes('NaN'), 'circle-maps: negative K gives a message');
  await page.fill('.cm-k', 'abc'); await page.waitForTimeout(300);
  check(await page.locator('.cm-err').isVisible(), 'circle-maps: text in K gives a message');
  await page.fill('.cm-k', '0.5'); await page.fill('.cm-ns', '99999'); await page.waitForTimeout(300);
  check(await page.locator('.cm-err').isVisible(), 'circle-maps: too many steps gives a message');
  await page.fill('.cm-ns', '40'); await page.waitForTimeout(300);
  // tongues picture
  await waitDone();
  check((await txt('.cm-prog')).startsWith('Done'), `circle-maps: tongue picture finishes (${await txt('.cm-prog')})`);
  { const c = await colours(); check(c > 8, `circle-maps: tongue picture has several colours (${c})`); }
  // tap the 1/2 tongue at Omega 0.5, K 0.5: canvas margins TM l 36 r 8 t 8 b 40, K up to 2
  await page.locator('.cm-tg').scrollIntoViewIfNeeded();
  { const b = await page.locator('.cm-tg').boundingBox(); const pw = b.width - 44, ph = b.height - 48;
    await page.mouse.click(b.x + 36 + 0.5 * pw, b.y + 8 + (1 - 0.5 / 2) * ph); await page.waitForTimeout(500);
    check((await txt('.cm-tread')).includes('locked at 1/2'), `circle-maps: tapping the 1/2 tongue reads locked at 1/2 (${await txt('.cm-tread')})`);
    check(Math.abs(Number(await page.inputValue('.cm-k')) - 0.5) < 0.05, 'circle-maps: tapping moves the K box'); }
  await page.selectOption('.cm-view', 'rho'); await page.waitForTimeout(400);
  { const c = await colours(); check(c > 8, `circle-maps: rotation-number view painted (${c})`); }
  await page.selectOption('.cm-view', 'lam'); await page.waitForTimeout(400);
  { const c = await colours(); check(c > 6, `circle-maps: Lyapunov view painted (${c})`); }
  await page.selectOption('.cm-kmax', '1'); await waitDone();
  check((await txt('.cm-prog')).startsWith('Done'), 'circle-maps: K up to 1 redraws');
  // staircase
  check((await txt('.cm-sread')).includes('% of the'), `circle-maps: staircase reports the locked share (${(await txt('.cm-sread')).slice(0, 80)})`);
  await page.fill('.cm-sk', '0.4'); await page.dispatchEvent('.cm-sk', 'input'); await page.waitForTimeout(500);
  check((await txt('.cm-skv')) === '0.40', 'circle-maps: staircase K slider reads 0.40');
  // widths
  for (let i = 0; i < 50 && !(await txt('.cm-wread')).startsWith('Slope'); i++) await page.waitForTimeout(300);
  check((await txt('.cm-wread')).includes('0: slope 1.0') , `circle-maps: width plot slopes (${(await txt('.cm-wread')).slice(0, 220)})`);
  // downloads
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.cm-png')]);
  check(d1.suggestedFilename().endsWith('.png'), 'circle-maps: tongue PNG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.cm-scsv')]);
  check(d2.suggestedFilename().endsWith('.csv'), 'circle-maps: staircase CSV downloads');
  await page.click('.cm-play'); await page.waitForTimeout(1500);
  await page.locator('.cm-tg').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'circle-maps-375.png' });
  await page.locator('.cm-cob').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'circle-maps-top-375.png' });
};
