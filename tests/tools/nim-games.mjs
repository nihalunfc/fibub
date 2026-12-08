// #T1807 Nim games
export const path = '/science/nim-games/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/nim-games/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.nm ${s}`)) || '').trim();
  const ex = async (label) => { await page.selectOption('.nm .nm-ex', { label }); await page.waitForTimeout(700); };
  // default 3 4 5: nim-sum 2, winning move: take 2 from heap 1
  check((await txt('.nm-binnote')).startsWith('Nim-sum 2') && (await txt('.nm-hinttext')).includes('take 2 from heap 1'), `nim-games: 3 4 5 has nim-sum 2 and the winning move is take 2 from heap 1 (${await txt('.nm-hinttext')})`);
  check((await page.locator('.nm .nm-st.hint').count()) === 1 && (await txt('.nm-bin')).includes('010'), 'nim-games: one stone is highlighted and the binary table shows 010');
  // play the winning move: take 2 from heap 1 (tap the 2nd stone of heap 1); computer then answers
  await page.click('.nm .nm-st[data-h="0"][data-j="1"]'); await page.waitForTimeout(1200);
  const heaps = await page.evaluate(() => window.__nm.heaps.slice());
  check(heaps.length === 3 && ((heaps[0] ^ heaps[1] ^ heaps[2]) !== 0) && (await txt('.nm-log')).includes('You took 2 from heap 1') && (await txt('.nm-log')).includes('The computer took'), `nim-games: I took 2, the computer replied (${heaps})`);
  // finish the game: always play the hinted move and see the winner
  for (let i = 0; i < 40; i++) { if (/ wins?!/.test(await txt('.nm-status'))) break; const h = page.locator('.nm .nm-st.hint'); if (await h.count()) await h.first().click(); else await page.locator('.nm .nm-st:not([disabled])').first().click(); await page.waitForTimeout(600); }
  check((await txt('.nm-status')).includes('You win'), `nim-games: following the hint wins the game (${await txt('.nm-status')})`);
  // bad input
  await page.fill('.nm .nm-heaps', '3 x 5'); await page.waitForTimeout(700);
  check((await txt('.nm-err')).includes('whole numbers') && !(await page.textContent('.nm')).includes('NaN'), 'nim-games: bad heap text gives a message');
  await page.fill('.nm .nm-heaps', '3 4 99'); await page.waitForTimeout(700); check((await txt('.nm-err')).includes('up to 30'), 'nim-games: a heap of 99 is refused with a reason');
  // misere all ones
  await ex('Broken: misère with all heaps of 1 (the nim-sum rule is wrong)');
  check((await txt('.nm-hinttext')).includes('lost for the player to move') && (await txt('.nm-hinttext')).includes('odd number'), `nim-games: misère 1 1 1 is lost (${await txt('.nm-hinttext')})`);
  await ex('Broken: misère 1, 1, 5 (the nim-sum move loses)');
  check((await txt('.nm-hinttext')).includes('take 4 from heap 3') && (await txt('.nm-hinttext')).includes('plain nim-sum rule would say take 5'), `nim-games: misère 1 1 5 says take 4 not 5 (${await txt('.nm-hinttext')})`);
  // subtraction: {1,2,3} multiples of 4, {1,3,4} period 7
  await ex('Subtraction game, take 1, 2 or 3 (period 4)');
  check((await txt('.nm-facts')).includes('0, 4, 8, 12, 16, 20') && (await txt('.nm-verdict')).includes('period 4'), 'nim-games: take 1-3 loses at multiples of 4, period 4');
  await ex('Subtraction game, take 1, 3 or 4 (period 7)');
  check((await txt('.nm-verdict')).includes('period 7') && (await txt('.nm-facts')).includes('0, 2, 7, 9, 14'), 'nim-games: take 1,3,4 has period 7 and P-positions 0, 2, 7, 9, 14');
  await page.fill('.nm .nm-set', '0 5'); await page.waitForTimeout(600); check((await txt('.nm-err')).includes('whole numbers from 1'), 'nim-games: a subtraction set containing 0 is refused');
  // Kayles
  await ex('Kayles: Grundy values with period 12 (after a long start)');
  check((await txt('.nm-verdict')).includes('period 12') && (await txt('.nm-verdict')).includes('start of 71'), `nim-games: Kayles period 12 after 71 (${(await txt('.nm-verdict')).slice(-120)})`);
  const cells = await page.$$eval('.nm .nm-cell', (c) => c.slice(0, 12).map((x) => x.firstChild.textContent));
  check(cells.join() === '0,1,2,3,1,4,3,2,1,4,2,6', `nim-games: Kayles starts 0,1,2,3,1,4,3,2,1,4,2,6 (${cells})`);
  await ex('Broken: a short Kayles table shows no pattern');
  check((await txt('.nm-verdict')).includes('No repeating pattern'), 'nim-games: a 60-position Kayles table reports no period');
  await ex("Dawson's Kayles: period 34"); check((await txt('.nm-verdict')).includes('period 34'), "nim-games: Dawson's Kayles period 34");
  // sums
  await ex('Sum of games: Nim 5 + Kayles 7 + Dawson 6');
  check((await txt('.nm-facts')).includes('Grundy value of the sum4') && (await txt('.nm-sumtab')).includes('Whole sum'), 'nim-games: 5 xor 2 xor 3 = 4, first player wins');
  await page.fill('.nm .nm-sumtext', 'chess 4'); await page.waitForTimeout(600); check((await txt('.nm-err')).includes('Could not read'), 'nim-games: unreadable game gives a message');
  await page.fill('.nm .nm-sumtext', 'nim 5\nnim 5'); await page.waitForTimeout(600); check((await txt('.nm-verdict')).includes('loses'), 'nim-games: nim 5 + nim 5 is a P-position');
  // Wythoff
  await ex("Wythoff's game: cold squares on golden-ratio lines");
  check((await txt('.nm-sumtab')).includes('1.6180') || (await txt('.nm-sumtab')).includes('1.6'), 'nim-games: Wythoff table shows b/a near phi');
  await page.locator('.nm .nm-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.nm .nm-cv').boundingBox();
  const cell = (bb.width - 30 * bb.width / (await page.evaluate(() => document.querySelector('.nm-cv').width / Math.min(2, devicePixelRatio)))) / 21;
  // tap square (3,5), which is cold: x = 3, y = 5
  const sz = await page.evaluate(() => document.querySelector('.nm-cv').width / Math.min(2, devicePixelRatio)), k = bb.width / sz, c = Math.floor((sz - 30) / 21) * k; void cell;
  await page.mouse.click(bb.x + 26 * k + 3.5 * c, bb.y + bb.height - 26 * k - 5.5 * c); await page.waitForTimeout(300);
  check((await txt('.nm-read')).includes('(3, 5) is cold'), `nim-games: tapping (3,5) says cold (${await txt('.nm-read')})`);
  await page.mouse.click(bb.x + 26 * k + 4.5 * c, bb.y + bb.height - 26 * k - 4.5 * c); await page.waitForTimeout(300);
  check((await txt('.nm-read')).includes('(4, 4) is hot'), `nim-games: tapping (4,4) says hot (${await txt('.nm-read')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.nm .nm-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'nim-games: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'nim-games: Wythoff board fits 375 px');
  await ex('Nim with heaps 1, 3, 5, 7 (the classic four rows)'.replace('Nim with heaps 1, 3, 5, 7', 'Nim with 1, 3, 5, 7'));
  await page.screenshot({ path: (OUT ?? '/tmp/h3/') + 'nim-games-375.png' });
};
