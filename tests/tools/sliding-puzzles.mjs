// #T2094 Sliding puzzles
export const path = '/science/sliding-puzzles/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sliding-puzzles/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.sp ${s}`)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (label) => { await page.selectOption('.sp .sp-ex', { label }); await page.waitForTimeout(700); };
  const fact = (name) => page.evaluate((n) => { for (const d of document.querySelectorAll('.sp .sp-facts div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, name);
  const tiles = () => page.$$eval('.sp .sp-tile', (t) => t.map((x) => x.textContent.trim()).join(' '));
  // default: short scramble, solvable, 9 tiles
  check((await txt('.sp-verdict')).startsWith('Yes') && (await page.locator('.sp .sp-tile').count()) === 9, 'sliding-puzzles: default board is solvable with 9 squares');
  check((await fact('Reachable boards')).startsWith('181,440 of 362,880'), 'sliding-puzzles: 181,440 of 362,880 boards reachable');
  // tap a tile next to the blank (blank at index 4: tile at index 1 is "5"?)
  const before = await tiles(); await page.locator('.sp .sp-board').scrollIntoViewIfNeeded(); await page.click('.sp .sp-tile.movable'); const after = await tiles();
  check(before !== after && (await txt('.sp-status')).startsWith('1 move'), 'sliding-puzzles: tapping a tile next to the blank slides it');
  // solve with IDA* and replay
  await page.click('.sp .sp-solve'); await page.waitForTimeout(1500); check((await txt('.sp-res')).includes('solved in 11 moves'), `sliding-puzzles: solved in 11 moves (${(await txt('.sp-res')).slice(0, 80)})`);
  await page.click('.sp .sp-rnext'); check((await txt('.sp-rpos')).startsWith('Move 1 of 11'), 'sliding-puzzles: replay steps forward');
  await page.fill('.sp .sp-rslider', '11'); await page.dispatchEvent('.sp .sp-rslider', 'input'); check((await tiles()) === '1 2 3 4 5 6 7 8 ' && (await txt('.sp-status')).startsWith('Solved'), 'sliding-puzzles: replay ends at the solved board');
  // hardest 8-puzzle: compare
  await ex('8-puzzle: the hardest (31 moves)'); await page.waitForSelector('.sp .sp-cmptab:not([hidden])', { timeout: 20000 });
  const rows = await page.$$eval('.sp .sp-cmptab tbody tr', (rs) => rs.map((r) => [...r.children].map((c) => c.textContent.trim())));
  check(rows.length === 6 && rows.every((r) => r[1] === '31'), `sliding-puzzles: all six methods find 31 moves (${rows.map((r) => r[1]).join(',')})`);
  const num = (s) => Number(s.replace(/[^0-9]/g, '').slice(0, 12)); const exp = rows.map((r) => num(r[2]));
  check(exp[0] > exp[1] && exp[1] > exp[2] && exp[2] > exp[3], `sliding-puzzles: better estimates look at fewer boards (${exp.join(' > ')})`);
  // broken: 14-15
  await ex("Broken: Sam Loyd's 14-15 puzzle (impossible)"); check((await txt('.sp-verdict')).startsWith('No') && (await txt('.sp-rule')).includes('1 + 1 = 2'), 'sliding-puzzles: 14-15 is impossible and the proof numbers are shown');
  await page.click('.sp .sp-solve'); await page.waitForTimeout(500); check((await txt('.sp-res')).includes('cannot be solved'), 'sliding-puzzles: solving 14-15 says it is impossible');
  // swap flips
  await ex('15-puzzle: easy (6 moves)'); await page.click('.sp .sp-swap'); check((await txt('.sp-verdict')).startsWith('No'), 'sliding-puzzles: swapping two tiles makes it impossible');
  // shuffle always solvable
  await page.fill('.sp .sp-m', '2'); await page.dispatchEvent('.sp .sp-m', 'change'); await page.fill('.sp .sp-n', '4'); await page.dispatchEvent('.sp .sp-n', 'change'); await page.click('.sp .sp-shuffle');
  check((await txt('.sp-verdict')).startsWith('Yes') && (await page.locator('.sp .sp-tile').count()) === 8, 'sliding-puzzles: shuffle on 2 by 4 is solvable');
  // typed arrangement and errors
  await page.fill('.sp .sp-txt', '1 2 3 4 5 6 7 7'); await page.dispatchEvent('.sp .sp-txt', 'input'); check(await page.locator('.sp .sp-err').isVisible(), 'sliding-puzzles: a repeated number gives a message');
  await page.fill('.sp .sp-m', '9'); await page.dispatchEvent('.sp .sp-m', 'change'); check((await txt('.sp-err')).includes('2 to 5') && !(await page.textContent('.sp')).includes('NaN'), 'sliding-puzzles: size out of range gives a message');
  // distance chart
  await page.locator('.sp .sp-dist').scrollIntoViewIfNeeded(); await page.click('.sp .sp-dist'); await page.waitForTimeout(1200); check((await txt('.sp-distmsg')).includes('181,440 boards') && (await txt('.sp-distmsg')).includes('31 moves'), 'sliding-puzzles: the distance chart counts 181,440 boards, farthest 31');
};
