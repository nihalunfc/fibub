// #T1602 Phyllotaxis spirals
export const path = '/science/phyllotaxis/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/phyllotaxis/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const painted = () => page.evaluate(() => { const c = document.querySelector('.ph-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 64) s.add((d[i] >> 5) | ((d[i + 1] >> 5) << 3) | ((d[i + 2] >> 5) << 6)); return s.size; });
  // golden angle at 600 seeds: spirals 34 and 55, efficiency 77.4 per cent, continued fraction [0; 2, 1, 1, 1
  let f = await txt('.ph-facts');
  check(f.includes('34 and 55') && f.includes('consecutive Fibonacci'), `phyllotaxis: golden angle gives 34 and 55 spirals (${f.slice(0, 120)})`);
  check(f.includes('77.4%'), 'phyllotaxis: packing efficiency 77.4% at 600 seeds');
  check(f.includes('[0; 2, 1, 1, 1, 1'), 'phyllotaxis: angle/360 = [0; 2, 1, 1, 1, ...]');
  check(await painted() > 8, 'phyllotaxis: the canvas is painted');
  // 90 degrees: 4 spokes, broken
  await page.selectOption('.ph-ex', 'a90'); await page.waitForTimeout(300);
  check((await txt('.ph-spoke')).includes('4 straight spokes'), `phyllotaxis: 90 degrees gives 4 spokes (${await txt('.ph-spoke')})`);
  f = await txt('.ph-facts'); check(f.includes('0.2%') || f.includes('0.1%') || f.includes('0.3%'), 'phyllotaxis: packing at 90 degrees is about 0.2%');
  // 137.5 exactly is 55/144 and needs many seeds
  await page.selectOption('.ph-ex', 'a1375'); await page.waitForTimeout(400);
  check((await txt('.ph-spoke')).includes('144 straight spokes') && (await txt('.ph-facts')).includes('55/144'), 'phyllotaxis: 137.5 degrees is 55/144, 144 spokes');
  // nudge
  await page.selectOption('.ph-ex', 'golden'); await page.waitForTimeout(200);
  await page.click('.ph-nudge [data-d="0.1"]'); await page.waitForTimeout(200);
  const v = Number(await page.inputValue('.ph-a')); check(Math.abs(v - 137.60776405) < 1e-6, `phyllotaxis: nudge +0.1 moves the angle (${v})`);
  f = await txt('.ph-facts'); check(!f.includes('77.4%'), 'phyllotaxis: a 0.1 degree nudge lowers the efficiency');
  // typed angle
  await page.fill('.ph-a', '99.5015528'); await page.waitForTimeout(200);
  f = await txt('.ph-facts'); check(/(47|76) and (76|123)/.test(f) || f.includes('Lucas'), `phyllotaxis: Lucas angle gives Lucas numbers (${f.slice(0, 90)})`);
  // blank gives a message, never NaN
  await page.fill('.ph-a', ''); await page.waitForTimeout(200);
  check(await page.locator('.ph-err').isVisible() && !(await txt('.ph')).includes('NaN'), 'phyllotaxis: a blank angle gives a message and no NaN');
  await page.fill('.ph-a', '137.5077640500378'); await page.waitForTimeout(200);
  // pinecone view and tap
  await page.click('[data-v="cone"]'); await page.waitForTimeout(300);
  check((await txt('.ph-legend')).includes('apart') && await painted() > 8, 'phyllotaxis: pinecone view is drawn');
  await page.click('[data-v="cactus"]'); await page.waitForTimeout(300);
  check((await txt('.ph-legend')).includes('ribs') && await painted() > 8, 'phyllotaxis: cactus view is drawn');
  await page.click('[data-v="plane"]'); await page.waitForTimeout(300);
  await page.locator('.ph-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.ph-cv').boundingBox();
  await page.mouse.click(b.x + b.width / 2 + b.width * 0.1, b.y + b.height / 2); await page.waitForTimeout(200);
  check((await txt('.ph-read')).startsWith('Seed '), `phyllotaxis: tapping reads a seed (${await txt('.ph-read')})`);
  const rows = await page.locator('.ph-tbl tr').count(); check(rows >= 9, `phyllotaxis: comparison table has ${rows} rows`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ph-png')]); check(dl.suggestedFilename().endsWith('.png'), 'phyllotaxis: PNG downloads');
  await page.locator('.ph-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'phyllotaxis-375.png' });
};
