// #T1349 Kymograph maker
export const path = '/science/kymograph-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/kymograph-maker/`); await page.waitForTimeout(500);
  await page.click('.ky .ky-ex'); await page.waitForTimeout(600);
  check((await page.textContent('.ky .ky-info')).includes('80 frames of 140 × 60'), 'kymograph-maker: example has 80 frames of 140 x 60');
  await page.locator('.ky .ky-cv').scrollIntoViewIfNeeded(); const fb = await page.locator('.ky .ky-cv').boundingBox();
  await page.mouse.move(fb.x + fb.width * 0.05, fb.y + fb.height * 0.5); await page.mouse.down(); await page.mouse.move(fb.x + fb.width * 0.95, fb.y + fb.height * 0.5, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(500);
  const info = await page.textContent('.ky .ky-kinfo');
  const cols = Number(/(\d+) columns/.exec(info)[1]), len = Number(/line length ([\d.]+)/.exec(info)[1]);
  // The drawn length depends on the test viewport (about 126 px across the example); one sample per pixel plus the end point.
  check(len > 110 && len < 135 && cols - len >= 0.99 && cols - len <= 2.01 && info.includes('× 80 rows'), 'kymograph-maker: a line of ' + len + ' px over 80 frames gives one column per pixel plus the end x 80 rows (' + info.slice(0, 60) + ')');
  await page.locator('.ky .ky-kv').scrollIntoViewIfNeeded(); const kb = await page.locator('.ky .ky-kv').boundingBox(), X = (c) => kb.x + (c / cols) * kb.width, Y = (t) => kb.y + (t / 80) * kb.height;
  await page.mouse.move(X(3.5), Y(0.5)); await page.mouse.down(); await page.mouse.move(X(122), Y(79.5), { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const v = parseFloat(/: (-?[\d.]+) µm/.exec(await page.textContent('.ky .ky-last'))[1]);
  check(Math.abs(v - 0.375) < 0.02, 'kymograph-maker: dragging along the right-moving streak gives about 0.375 um/s (got ' + v + ')');
  await page.mouse.move(X(120), Y(0.5)); await page.mouse.down(); await page.mouse.move(X(120 - 79), Y(79.5), { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const v2 = parseFloat(/: (-?[\d.]+) µm/.exec(await page.textContent('.ky .ky-last'))[1]);
  check(Math.abs(v2 + 0.25) < 0.02, 'kymograph-maker: the left-moving streak gives about -0.25 um/s (got ' + v2 + ')');
  await page.fill('.ky .ky-dt', '1'); await page.waitForTimeout(200);
  check(Math.abs(parseFloat(/: (-?[\d.]+) µm/.exec(await page.textContent('.ky .ky-last'))[1]) + 0.5) < 0.04, 'kymograph-maker: halving the time per frame doubles the speed');
  await page.fill('.ky .ky-dt', '0'); check(!(await page.textContent('.ky')).includes('NaN'), 'kymograph-maker: time per frame 0 gives no NaN');
  const dl = page.waitForEvent('download'); await page.click('.ky .ky-csv'); check((await dl).suggestedFilename().endsWith('-speeds.csv'), 'kymograph-maker: speeds CSV downloads');
};
