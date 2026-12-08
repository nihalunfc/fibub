// #T1684 Prime races
export const path = '/science/prime-races/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/prime-races/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // 1 million: 39,322 primes 3 mod 4, 39,175 primes 1 mod 4, first lead change 26,861
  await page.selectOption('.pr-ex', '1'); await page.waitForTimeout(1500);
  await page.selectOption('.pr-n', '1000000'); await page.waitForTimeout(1500);
  const f = await txt('.pr-facts');
  check(f.includes('39,322') && f.includes('39,175') && f.includes('first at 26,861'), `prime-races: 1 million race (${f.slice(0, 160)})`);
  check(f.includes('π(N)78,498'), 'prime-races: 78,498 primes below one million');
  await page.locator('.pr-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.pr-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.7, b.y + b.height / 2); await page.waitForTimeout(200);
  check((await txt('.pr-read')).startsWith('Up to'), `prime-races: tapping the race reads it (${(await txt('.pr-read')).slice(0, 80)})`);
  // broken: nothing happens up to 10,000
  await page.selectOption('.pr-ex', '2'); await page.waitForTimeout(800);
  check((await txt('.pr-out')).startsWith('No lead change up to 10,000'), `prime-races: 10,000 shows no lead change (${await txt('.pr-out')})`);
  // mod 8 shows four classes
  await page.selectOption('.pr-ex', '4'); await page.waitForTimeout(2500);
  check((await page.locator('.pr-leg span').count()) === 4, 'prime-races: mod 8 draws four classes');
  // twin primes at 10^6 = 8,169
  await page.selectOption('.pr-ex', '11'); await page.waitForTimeout(1500);
  check((await txt('.pr-out')).includes('8,169') && (await txt('.pr-tab')).includes('58,980') === false, `prime-races: 8,169 twin pairs below 10^6 (${await txt('.pr-out')})`);
  // Li - pi at 10^6: 130 (129.5 rounded)
  await page.click('.pr-tabs [data-t="li"]'); await page.waitForTimeout(800);
  check((await txt('.pr-tab')).includes('78,498'), `prime-races: Li table lists pi(10^6) (${(await txt('.pr-tab')).slice(0, 100)})`);
  // gaps: record 114 after 492,113 below a million
  await page.click('.pr-tabs [data-t="gaps"]'); await page.waitForTimeout(800);
  check((await txt('.pr-out')).includes('114') && (await txt('.pr-out')).includes('492,113'), `prime-races: biggest gap below a million is 114 after 492,113 (${await txt('.pr-out')})`);
  // Goldbach
  await page.selectOption('.pr-ex', '6'); await page.waitForFunction(() => !/Counting/.test(document.querySelector('.pr .pr-out')?.textContent || 'Counting'), null, { timeout: 60000 });
  check((await txt('.pr-out')).includes('4 to 200,000') || (await txt('.pr-out')).includes('Every even number'), `prime-races: Goldbach comet (${await txt('.pr-out')})`);
  await page.locator('.pr-cv').scrollIntoViewIfNeeded(); const g = await page.locator('.pr-cv').boundingBox();
  await page.mouse.click(g.x + 52 + (g.width - 64) * 0.0005 + 1, g.y + g.height / 2); await page.waitForTimeout(200);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pr-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'prime-races: CSV downloads');
  check(!(await txt('.pr')).includes('NaN'), 'prime-races: no NaN on the page');
};
