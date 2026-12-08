// #T1958 Coupon collector
export const path = '/science/coupon-collector/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/coupon-collector/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.cc-ex', id); await page.waitForTimeout(1600); };
  // default: 100 stickers, packs of 5 different ones: exact mean 102.0514 packs, median 98, 99% sure by 180
  let f = await txt('.cc-facts');
  check(f.includes('Average packs102.05') && f.includes('Median98') && f.includes('99% sure by180'), `coupon-collector: album 100 / packs of 5 mean 102.05, median 98, 99% by 180 (${f.slice(0, 160)})`);
  // budget 150 packs: exact P(done) = 95.5%
  check((await txt('.cc-bud')).includes('95.5%'), `coupon-collector: 150 packs finishes 95.5% of albums (${(await txt('.cc-bud')).slice(0, 120)})`);
  // the die: n H_n = 14.7
  await pick('die'); f = await txt('.cc-facts');
  check(f.includes('Average packs14.7') && f.includes('Draws needed (exact)14.7'), `coupon-collector: die needs 14.7 rolls (${f.slice(0, 120)})`);
  // double dixie: 24.1339 rolls for two who swap
  await pick('dixie'); f = await txt('.cc-facts');
  check(f.includes('24.1339'), `coupon-collector: each die face twice 24.1339 (${f.slice(0, 200)})`);
  // swap table: 2 friends 24.134 in total, 12.067 each, saving 17.9%
  await page.waitForTimeout(800); const sw = await txt('.cc-sw tbody');
  check(sw.includes('24.134') && sw.includes('12.067'), `coupon-collector: swap table shows 24.134 and 12.067 (${sw.slice(0, 160)})`);
  // broken: rare item
  await pick('rare'); f = await txt('.cc-facts');
  check(f.includes('Draws needed (exact)103.52') && (await txt('.cc-why')).includes('Broken'), `coupon-collector: rare item mean 103.52 and flagged broken (${f.slice(0, 160)})`);
  // broken: the mean misleads: exact 518.74, 99% by ~ 900
  await pick('tail'); f = await txt('.cc-facts');
  check(f.includes('Average packs518.74') && (await txt('.cc-bud')).includes('57.6%'), `coupon-collector: the mean 518.74 finishes only 57.6% (${(await txt('.cc-bud')).slice(0, 100)})`);
  check(/Done|finished only 57/.test(await txt('.cc-verdict')), 'coupon-collector: verdict says stopping at the average is not enough');
  // tap a bar
  await page.locator('.cc-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.cc-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.4, b.y + b.height * 0.5); await page.waitForTimeout(200);
  check(/finished here .*exact/.test(await txt('.cc-read')), `coupon-collector: tapping a bar reads it (${await txt('.cc-read')})`);
  // painted canvases
  const painted = await page.evaluate(() => ['.cc-cv', '.cc-run', '.cc-stage'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 160) set.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return set.size; }));
  check(painted.every((n) => n >= 3), `coupon-collector: three charts are painted (${painted})`);
  // typed weights error and edge cases
  await page.fill('.cc-n', '0'); await page.waitForTimeout(700);
  check(await page.locator('.cc-err').isVisible() && !(await txt('.cc')).includes('NaN'), 'coupon-collector: 0 items gives a message, no NaN');
  await pick('one'); f = await txt('.cc-facts'); check(f.includes('Average packs1') && !(await txt('.cc')).includes('NaN'), `coupon-collector: a set of one item needs 1 pack (${f.slice(0, 80)})`);
  await page.selectOption('.cc-rar', 'typed'); await page.fill('.cc-wt', '1 0 1'); await page.waitForTimeout(700);
  check((await txt('.cc-err')).includes('above 0'), `coupon-collector: a zero weight is refused (${await txt('.cc-err')})`);
  await pick('album'); await page.fill('.cc-k', '500'); await page.waitForTimeout(700);
  check(await page.locator('.cc-err').isVisible(), 'coupon-collector: pack size 500 gives a message');
  await pick('cards');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cc-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'coupon-collector: CSV downloads');
  const [dp] = await Promise.all([page.waitForEvent('download'), page.click('.cc-png')]); check(dp.suggestedFilename().endsWith('.png'), 'coupon-collector: PNG downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'coupon-collector: fits 375 px');
  await page.locator('.cc-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/j3/') + 'coupon-collector-375.png' });
};
