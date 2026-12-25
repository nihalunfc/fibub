// #T1803 Optimal stopping
export const path = '/science/optimal-stopping/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/optimal-stopping/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // default: n = 100, skip 37: 37.10%
  check((await txt('.os-out')).includes('37.10%') && (await txt('.os-out')).includes('Best r = 37'), 'optimal-stopping: n = 100, r = 37 gives 37.10% and best r = 37 (' + (await txt('.os-out')).slice(0, 80) + ')');
  await page.fill('.os-n', '10'); await page.click('.os-best'); await page.waitForTimeout(300);
  check((await txt('.os-out')).includes('39.87%') && (await page.inputValue('.os-r')) === '3', 'optimal-stopping: n = 10 best r = 3, 39.87%');
  await page.fill('.os-n', '2'); await page.fill('.os-r', '1'); await page.waitForTimeout(300);
  check((await txt('.os-out')).includes('50.00%') && (await txt('.os-out')).includes('tiny n'), 'optimal-stopping: n = 2 gives 50% and says the rule is no use');
  await page.fill('.os-n', 'abc'); await page.waitForTimeout(200);
  check(await page.locator('.os-err').isVisible() && !(await txt('.os')).includes('NaN'), 'optimal-stopping: a bad n gives a message, no NaN');
  await page.fill('.os-n', '100'); await page.fill('.os-r', '37');
  await page.locator('.os-sim').scrollIntoViewIfNeeded(); await page.click('.os-sim'); await page.waitForTimeout(600);
  const m = /Simulated 20 000 games: the best was hired ([\d.]+)%/.exec(await txt('.os-out'));
  check(m && Math.abs(Number(m[1]) - 37.1) < 1.2, 'optimal-stopping: simulation near 37.1% (' + (m && m[1]) + ')');
  // canvas painted
  const px = await page.evaluate(() => { const c = document.querySelector('.os-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 200) s.add(d[i] | d[i + 1] << 8 | d[i + 2] << 16); return s.size; });
  check(px > 4, 'optimal-stopping: chart is painted (' + px + ' colours)');
  // known values
  await page.click('.os-modes [data-m=full]'); await page.fill('.os-n', '2'); await page.waitForTimeout(400);
  check((await txt('.os-out')).includes('75.00%'), 'optimal-stopping: known values, n = 2 gives 75%');
  await page.fill('.os-n', '20'); await page.waitForTimeout(300);
  check((await txt('.os-out')).includes('59.42%'), 'optimal-stopping: known values, n = 20 gives 59.42%');
  // rank
  await page.click('.os-modes [data-m=rank]'); await page.fill('.os-n', '3'); await page.waitForTimeout(300);
  check((await txt('.os-out')).includes('1.6667'), 'optimal-stopping: best rank n = 3 is 5/3');
  // house with cost
  await page.click('.os-modes [data-m=house]'); await page.fill('.os-lo', '0'); await page.fill('.os-hi', '1'); await page.fill('.os-c', '0.02'); await page.waitForTimeout(300);
  check((await txt('.os-out')).includes('accept the first offer above 0.8') || (await txt('.os-out')).includes('above 0.8;'), 'optimal-stopping: cost 0.02 gives reservation 0.8 (' + (await txt('.os-out')).slice(0, 220) + ')');
  await page.fill('.os-hi', '0'); await page.waitForTimeout(200);
  check(await page.locator('.os-err2').isVisible(), 'optimal-stopping: highest below lowest gives a message');
  // odds
  await page.selectOption('.os-ex', { label: 'Odds algorithm: classic with 30 candidates' }); await page.waitForTimeout(400);
  check((await txt('.os-out')).includes('Start watching at candidate 12'), 'optimal-stopping: odds algorithm n = 30 starts at 12 (' + (await txt('.os-out')).slice(0, 90) + ')');
  // play
  await page.click('.os-modes [data-m=play]'); await page.waitForTimeout(300);
  check((await page.locator('.os-tile').count()) === 1, 'optimal-stopping: game starts with one candidate shown');
  await page.click('.os-next'); await page.click('.os-hire'); await page.waitForTimeout(200);
  check((await txt('.os-status')).includes('hired candidate') || (await txt('.os-status')).includes('You win'), 'optimal-stopping: hiring ends the game and reveals the best');
  await page.check('.os-recall'); await page.click('.os-new');
  for (let i = 0; i < 11; i++) await page.click('.os-next'); await page.click('.os-hire');
  check((await txt('.os-status')).includes('You win'), 'optimal-stopping: with going back allowed you always win');
  await page.click('.os-modes [data-m=sec]'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.os-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'optimal-stopping: CSV downloads');
  await page.locator('.os-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'optimal-stopping-375.png' });
};
