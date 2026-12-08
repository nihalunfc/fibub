// #T1283 Special functions
export const path = '/science/special-functions/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/special-functions/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default J_0: first zero 2.4048256 and J0(1.5) = 0.5118276717
  check((await txt('.sf-pts')).includes('2.4048256'), `special-functions: J0 first zero 2.4048256 (${(await txt('.sf-pts')).slice(0, 80)})`);
  await page.fill('.sf-at', '1');
  check((await txt('.sf-vals')).includes('0.765197686558'), 'special-functions: J0(1) = 0.765197686558 to 12 digits');
  // order slider: nu = 0.5 -> J(2) = sqrt(2/(pi*2)) sin 2 = 0.5130161366
  await page.fill('.sf-pv', '0.5'); await page.dispatchEvent('.sf-pv', 'input'); await page.fill('.sf-at', '2');
  check((await txt('.sf-vals')).includes('0.513016136'), `special-functions: J_0.5(2) = 0.5130161366 (${(await txt('.sf-vals')).slice(0, 90)})`);
  // gamma: poles and Gamma(0.5)
  await page.selectOption('.sf-fn', 'gamma'); await page.waitForTimeout(400); await page.fill('.sf-at', '0.5');
  check((await txt('.sf-vals')).includes('1.77245385091') && (await txt('.sf-pts')).includes('Poles'), 'special-functions: Gamma(0.5) = 1.77245385091 and poles listed');
  // edge: pole value and bad range
  await page.fill('.sf-at', '-2');
  check((await txt('.sf-vals')).includes('not defined') && !(await txt('.sf')).includes('NaN'), 'special-functions: Gamma(-2) says not defined, no NaN');
  await page.fill('.sf-a', '5'); await page.fill('.sf-b', '1');
  check(await page.locator('.sf-err').isVisible(), 'special-functions: reversed range gives a message');
  await page.fill('.sf-a', '-5'); await page.fill('.sf-b', '5');
  // zeta critical line: first zero 14.1347
  await page.selectOption('.sf-fn', 'zetacrit'); await page.waitForTimeout(800);
  check((await txt('.sf-pts')).includes('14.1347251'), `special-functions: Z(t) first zero 14.1347251 (${(await txt('.sf-pts')).slice(0, 120)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sf-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'special-functions: CSV downloads');
  // incomplete gamma, Jacobi, 2F1 and complex colour maps
  const val = async () => (await txt('.sf-vals')).replace(/−/g, '-');
  await page.selectOption('.sf-fn', 'gammainc'); await page.waitForTimeout(400);
  await page.fill('.sf-pv', '1'); await page.dispatchEvent('.sf-pv', 'input'); await page.fill('.sf-at', '1'); await page.waitForTimeout(300);
  check((await val()).includes('0.632120558'), `special-functions: P(1, 1) = 1 - 1/e (${(await val()).slice(0, 80)})`);
  await page.selectOption('.sf-fn', 'jacobi'); await page.waitForTimeout(400); await page.fill('.sf-at', '0.5'); await page.waitForTimeout(300);
  check((await val()).includes('0.47421562'), `special-functions: sn(0.5 | 0.3) = 0.474216 (${(await val()).slice(0, 120)})`);
  await page.selectOption('.sf-fn', 'hyp2f1'); await page.waitForTimeout(400); await page.fill('.sf-at', '0.5'); await page.waitForTimeout(300);
  check((await val()).includes('1.38629436'), `special-functions: 2F1(1,1;2;0.5) = 1.386294 (${(await val()).slice(0, 80)})`);
  await page.fill('.sf-at', '2'); await page.waitForTimeout(300);
  check((await val()).includes('not defined') && !(await txt('.sf')).includes('NaN'), 'special-functions: 2F1 at x = 2 (branch cut) says not defined');
  await page.selectOption('.sf-fn', 'cgamma'); await page.waitForTimeout(900); await page.fill('.sf-at', 'i'); await page.waitForTimeout(300);
  check((await val()).includes('-0.154949') && (await val()).includes('0.498015'), `special-functions: Gamma(i) = -0.1549 - 0.4980i (${(await val()).slice(0, 100)})`);
  { const px = await page.evaluate(() => { const c = document.querySelector('.sf-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 400) s.add(d[i] >> 4 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4) << 8); return s.size; });
    check(px > 40, `special-functions: complex Gamma colour map is painted (${px} colours)`); }
  await page.selectOption('.sf-fn', 'cbessel'); await page.waitForTimeout(900); await page.fill('.sf-at', 'i'); await page.waitForTimeout(300);
  check((await val()).includes('1.26606587'), `special-functions: J0(i) = 1.266066 (${(await val()).slice(0, 100)})`);
  await page.selectOption('.sf-fn', 'chyp'); await page.waitForTimeout(900); await page.fill('.sf-at', '-1+i'); await page.waitForTimeout(300);
  check((await val()).includes('0.634183') && (await val()).includes('0.170535'), `special-functions: 2F1(1,1;2;-1+i) (${(await val()).slice(0, 100)})`);
  { await page.locator('.sf-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.sf-cv').boundingBox(); await page.mouse.click(b.x + b.width / 2 + 5, b.y + b.height / 2 + 5); await page.waitForTimeout(200);
    check((await txt('.sf-trace')).startsWith('f('), 'special-functions: tapping the colour map reads f(z)'); }
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'special-functions: colour map fits 375 px');
  await page.locator('.sf-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'special-functions-cx-375.png' });
};
