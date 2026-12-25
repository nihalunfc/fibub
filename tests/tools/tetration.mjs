// #T1390 Power towers
export const path = '/science/tetration/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/tetration/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const facts = () => txt('.tt-facts');
  check((await facts()).includes('converges to 2.0000') || (await facts()).includes('converges to 2 '), `tetration: sqrt(2) tower converges to 2 (${(await facts()).slice(0, 90)})`);
  await page.fill('.tt-x', '1.5'); await page.waitForTimeout(300);
  check((await facts()).includes('without bound') && !(await txt('.tt')).includes('NaN'), 'tetration: 1.5 is past e^(1/e) and grows without bound');
  await page.fill('.tt-x', '0.05'); await page.waitForTimeout(300);
  check((await facts()).includes('alternates between 0.1373') && (await facts()).includes('0.6626'), `tetration: 0.05 splits into 0.1373 and 0.6626 (${(await facts()).slice(0, 120)})`);
  await page.fill('.tt-x', '-2'); await page.waitForTimeout(300);
  check((await facts()).includes('positive x') && !(await txt('.tt')).includes('NaN'), 'tetration: negative x gives a plain message, no NaN');
  await page.fill('.tt-x', 'abc'); await page.waitForTimeout(300);
  check(await page.locator('.tt-err').isVisible(), 'tetration: a word instead of a number gives a message');
  await page.fill('.tt-x', '0.5'); await page.waitForTimeout(300);
  check((await facts()).includes('0.641185'), 'tetration: 0.5 tower converges to 0.641185');
  await page.selectOption('.tt-ex', 'real'); await page.waitForTimeout(500);
  check((await txt('.tt-hnote')).includes('linear 1.4142') && (await txt('.tt-hnote')).includes('quadratic 1.4593'), `tetration: height 0.5 of 2 differs by rule (${(await txt('.tt-hnote')).slice(0, 80)})`);
  await page.selectOption('.tt-ex', 'fractal'); await page.waitForTimeout(800);
  const px = await page.evaluate(() => { const c = document.querySelector('.tt-c4'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 400) s.add(d[i] >> 4 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4) << 8); return s.size; });
  check(px > 12, `tetration: complex picture is painted (${px} colours)`);
  { await page.locator('.tt-c4').scrollIntoViewIfNeeded(); const b = await page.locator('.tt-c4').boundingBox(); await page.mouse.click(b.x + b.width * 0.7, b.y + b.height * 0.5); await page.waitForTimeout(200);
    check((await txt('.tt-trace4')).startsWith('c = '), `tetration: tapping the picture reads c (${(await txt('.tt-trace4')).slice(0, 80)})`); }
  await page.click('[data-v=web]'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.tt-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'tetration: CSV downloads');
  await page.locator('.tt-c2').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'tetration-375.png' });
};
