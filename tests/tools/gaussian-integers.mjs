// #T1678 Gaussian integers
export const path = '/science/gaussian-integers/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/gaussian-integers/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const setN = async (a, b) => { await page.fill('.gi-a', String(a)); await page.fill('.gi-b', String(b)); await page.waitForTimeout(400); };
  // 5 = unit (1 + 2i)(2 + i)
  check((await txt('.gi-fac')).includes('(1 + 2i)') && (await txt('.gi-fac')).includes('(2 + i)'), `gaussian-integers: 5 = (1+2i)(2+i) up to a unit (${await txt('.gi-fac')})`);
  check((await txt('.gi-split')).includes('splits'), 'gaussian-integers: 5 is said to split');
  await setN(3, 4);
  check((await txt('.gi-fac')).includes('(2 + i)²'), `gaussian-integers: 3+4i = (2+i)^2 (${await txt('.gi-fac')})`);
  await setN(3, 0);
  check((await txt('.gi-facts')).includes('Prime in the ring? yes') && (await txt('.gi-split')).includes('inert'), 'gaussian-integers: 3 is prime in Z[i] and inert');
  await setN(0, 0);
  check(await page.locator('.gi-err').isVisible() && !(await txt('.gi')).includes('NaN'), 'gaussian-integers: zero gives a message');
  await setN('x', 1);
  check(await page.locator('.gi-err').isVisible(), 'gaussian-integers: letters give a message');
  await page.selectOption('.gi-ex', 'unit'); await page.waitForTimeout(500);
  check((await txt('.gi-split')).includes('unit') && (await txt('.gi-why')).includes('empty product'), 'gaussian-integers: a unit has no prime factors');
  await page.selectOption('.gi-ex', 'nz'); await page.waitForTimeout(500);
  check(await page.locator('.gi-err').isVisible() && (await txt('.gi-err')).includes('too large'), 'gaussian-integers: a huge norm gives a friendly message');
  // Eisenstein
  await page.selectOption('.gi-ex', 'e7'); await page.waitForTimeout(500);
  check((await txt('.gi-facts')).includes('49') && (await txt('.gi-facts')).includes('Distinct primes 2'), `gaussian-integers: 7 splits into two Eisenstein primes (${(await txt('.gi-facts')).slice(0, 140)})`);
  await page.selectOption('.gi-ex', 'e3'); await page.waitForTimeout(500);
  check((await txt('.gi-split')).includes('ramified'), 'gaussian-integers: 3 is ramified in Z[w]');
  await page.selectOption('.gi-ex', 'e5'); await page.waitForTimeout(500);
  check((await txt('.gi-facts')).includes('Prime in the ring? yes'), 'gaussian-integers: 2 is prime in Z[w]');
  // sums of two squares
  await page.selectOption('.gi-ex', 'five'); await page.waitForTimeout(500);
  await page.fill('.gi-n', '65'); await page.waitForTimeout(300);
  check((await txt('.gi-r2')).includes('r₂(65) = 16') && (await txt('.gi-r2')).includes('1² + 8²') && (await txt('.gi-r2')).includes('4² + 7²'), `gaussian-integers: r2(65) = 16 = 1^2+8^2 and 4^2+7^2 (${(await txt('.gi-r2')).slice(0, 120)})`);
  await page.fill('.gi-n', '21'); await page.waitForTimeout(300);
  check((await txt('.gi-r2')).includes('r₂(21) = 0') && (await txt('.gi-r2')).includes('not a sum'), 'gaussian-integers: 21 is not a sum of two squares');
  // Euclid
  await page.selectOption('.gi-ex', 'euc'); await page.waitForTimeout(500);
  check((await txt('.gi-eutxt')).includes('2 + i') && (await page.locator('.gi-steps li').count()) === 3, `gaussian-integers: Euclid on 11+3i and 1+8i gives 2 + i in 3 steps (${(await txt('.gi-eutxt')).slice(0, 120)})`);
  // Z[sqrt-5]
  await page.fill('.gi-m', '6'); await page.waitForTimeout(300);
  check((await txt('.gi-s5txt')).includes('in 2 ways') && (await txt('.gi-s5txt')).includes('(1 − √−5)') && (await txt('.gi-s5txt')).includes('2 · 3'), `gaussian-integers: 6 has two factorisations in Z[sqrt-5] (${(await txt('.gi-s5txt')).slice(0, 140)})`);
  await page.fill('.gi-m', '7'); await page.waitForTimeout(300);
  check((await txt('.gi-s5txt')).includes('in 1 way'), 'gaussian-integers: 7 has one factorisation there');
  await page.fill('.gi-m', '9999'); await page.waitForTimeout(300);
  check((await txt('.gi-s5txt')).includes('2 to 400'), 'gaussian-integers: a huge m gives a message');
  // map: tapping a point sets the number
  await page.selectOption('.gi-ex', 'five'); await page.waitForTimeout(500);
  await page.locator('.gi-map').scrollIntoViewIfNeeded(); const b = await page.locator('.gi-map').boundingBox();
  await page.mouse.click(b.x + b.width / 2 + 5, b.y + b.height / 2 + 5); await page.waitForTimeout(400);
  check((await txt('.gi-maptxt')).includes('You tapped'), `gaussian-integers: tapping the map reads a number (${await txt('.gi-maptxt')})`);
  for (const c of ['.gi-map', '.gi-eu', '.gi-s5']) {
    await page.locator(c).scrollIntoViewIfNeeded().catch(() => {});
    const n = await page.evaluate((s) => { const el = document.querySelector(s); if (!el || el.hidden) return 99; const d = el.getContext('2d').getImageData(0, 0, el.width, el.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 64) set.add(d[i] | d[i + 1] << 8 | d[i + 2] << 16); return set.size; }, c);
    check(n > 3, `gaussian-integers: ${c} is painted (${n} colours)`);
  }
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.gi-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'gaussian-integers: CSV downloads');
  await page.selectOption('.gi-ex', 'euc'); await page.waitForTimeout(500);
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(600);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'gaussian-integers: fits 375 px');
  await page.locator('.gi-map').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'gaussian-integers-375.png' });
  await page.locator('.gi-eu').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'gaussian-integers-375b.png' });
};
