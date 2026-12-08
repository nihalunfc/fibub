// #T1628 Integer partitions
export const path = '/science/integer-partitions/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/integer-partitions/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  check((await txt('.ip-lamtext')).includes('5 + 3 + 1 + 1 = 10') && (await txt('.ip-facts')).includes('2 x 2'), 'integer-partitions: default 5+3+1+1 has a 2 x 2 Durfee square');
  check((await txt('.ip-facts')).includes('4 + 2 + 2 + 1 + 1'), 'integer-partitions: its conjugate is 4+2+2+1+1');
  check((await txt('.ip-pos')).includes('of 42'), 'integer-partitions: n = 10 lists 42 partitions');
  await page.click('.ip-flip'); await page.waitForTimeout(1300);
  check((await txt('.ip-trace')).includes('Conjugate: 4 + 2 + 2 + 1 + 1'), 'integer-partitions: flip animation ends at the conjugate');
  // typed partition sets n
  await page.fill('.ip-typed', '6 3 3 1'); await page.waitForTimeout(200);
  check((await page.inputValue('.ip-n')) === '13' && (await txt('.ip-lamtext')).includes('6 + 3 + 3 + 1 = 13'), 'integer-partitions: typing 6 3 3 1 sets n = 13');
  // Glaisher
  await page.selectOption('.ip-ex', { label: 'Glaisher: 3+3+3+1+1 becomes 6+3+2' }); await page.waitForTimeout(300);
  await page.click('.ip-gplay'); await page.waitForTimeout(2600);
  check((await txt('.ip-gstep')).includes('6 + 3 + 2'), `integer-partitions: Glaisher ends at 6 + 3 + 2 (${await txt('.ip-gstep')})`);
  check((await txt('.ip-gcount')).includes('Equal'), 'integer-partitions: odd and distinct counts equal');
  // count tab
  await page.selectOption('.ip-ex', { label: 'p(100) = 190569292, by the pentagonal recurrence' }); await page.waitForTimeout(400);
  check((await txt('.ip-big')).replace(/\s| /g, '').includes('p(100)=190569292'), 'integer-partitions: p(100) = 190569292');
  await page.fill('.ip-n', '1000'); await page.waitForTimeout(400);
  check((await txt('.ip-big')).replace(/\s| /g, '').includes('24061467864032622473692149727991'), 'integer-partitions: p(1000) is exact');
  await page.fill('.ip-n', '10'); await page.waitForTimeout(300);
  check((await txt('.ip-cfacts')).includes('14.5'), 'integer-partitions: asymptotic is 14.5% off at n = 10');
  check((await txt('.ip-rec')).includes('= 30 + 22 - 7 - 3'), 'integer-partitions: recurrence written out for n = 10');
  // restricted
  await page.selectOption('.ip-ex', { label: 'Different parts and odd parts are equally many' }); await page.waitForTimeout(300);
  check((await txt('.ip-big2')).includes(': 296'), 'integer-partitions: 296 partitions of 30 into different parts');
  // congruences: holds and fails
  await page.selectOption('.ip-ex', { label: 'Ramanujan: p(5k+4) is always a multiple of 5' }); await page.waitForTimeout(300);
  check((await txt('.ip-cverdict')).startsWith('Holds'), 'integer-partitions: 5k+4 mod 5 holds');
  await page.selectOption('.ip-ex', { label: 'Broken: p(5k+3) is not always a multiple of 5' }); await page.waitForTimeout(300);
  check((await txt('.ip-cverdict')).startsWith('Fails') && (await txt('.ip-cnote')).includes('p(3) = 3'), 'integer-partitions: 5k+3 mod 5 fails at p(3) = 3');
  // edge cases
  await page.selectOption('.ip-ex', { label: 'Broken: n = 0, the empty partition' }); await page.waitForTimeout(300);
  check((await txt('.ip-lamtext')).includes('empty') && !(await txt('.ip')).includes('NaN'), 'integer-partitions: n = 0 shows the empty partition, no NaN');
  await page.click('.ip-tabs [data-tab=count]'); await page.fill('.ip-n', '-3'); await page.waitForTimeout(200);
  check(await page.locator('.ip-err').isVisible(), 'integer-partitions: negative n gives a message');
  await page.fill('.ip-n', '9000'); check((await txt('.ip-err')).includes('5000'), 'integer-partitions: n above 5000 gives a message');
  await page.fill('.ip-n', '50');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ip-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'integer-partitions: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'integer-partitions: fits 375 px');
  await page.screenshot({ path: (OUT ?? '/tmp/e2/') + 'integer-partitions-375.png' });
};
