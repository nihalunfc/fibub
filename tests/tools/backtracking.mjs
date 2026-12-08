// #T2095 Backtracking
export const path = '/science/backtracking/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/backtracking/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.bt ${s}`)) || '').replace(/\s+/g, ' ').trim();
  const fact = (name) => page.evaluate((n) => { for (const d of document.querySelectorAll('.bt .bt-facts div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, name);
  const ex = async (label) => { await page.selectOption('.bt .bt-ex', { label }); await page.waitForTimeout(900); };
  const painted = (sel) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) k++; return k; }, sel);
  // default: 4 queens, all solutions
  check((await fact('Solutions found')) === '2' && (await fact('Queens placed')) === '16', 'backtracking: 4 queens has 2 solutions and 16 placements');
  check((await painted('.bt .bt-tree')) > 300 && (await painted('.bt .bt-board')) > 300, 'backtracking: tree and board are drawn');
  await page.locator('.bt .bt-board').scrollIntoViewIfNeeded(); await page.click('.bt .bt-first'); await page.click('.bt .bt-next'); await page.click('.bt .bt-next'); check((await txt('.bt-pos')).startsWith('Step 2 of'), 'backtracking: replay steps forward');
  // 8 queens all
  await ex('8 queens: all 92'); check((await fact('Solutions found')) === '92' && (await fact('Queens placed')) === '2,056' && (await fact('Different up to')) === '12', 'backtracking: 8 queens 92 solutions, 2,056 placements, 12 unique');
  check((await fact('Brute force')) === '16,777,216', 'backtracking: brute force 8^8 = 16,777,216');
  await ex('Broken: 2 queens and 3 queens have no solution'); check((await fact('Solutions found')) === '0' && (await txt('.bt-msg')).includes('No solution exists'), 'backtracking: 3 queens has no solution');
  await ex('Broken: 7 queens with no pruning'); check((await fact('Queens placed')) !== '' && (await fact('Solutions found')).startsWith('1'), 'backtracking: 7 queens without pruning still finds one');
  const unp = Number((await fact('Queens placed')).replace(/,/g, '')); await page.click('.bt .bt-qprune [data-v="1"]'); await page.waitForTimeout(700); const pr = Number((await fact('Queens placed')).replace(/,/g, '')); check(unp > 20 * pr, `backtracking: pruning cuts ${unp} placements to ${pr}`);
  await page.fill('.bt .bt-qn', '15'); await page.dispatchEvent('.bt .bt-qn', 'change'); check(await page.locator('.bt .bt-err').isVisible(), 'backtracking: 15 queens gives a message');
  await page.fill('.bt .bt-qn', '10'); await page.dispatchEvent('.bt .bt-qn', 'change'); await page.click('.bt .bt-qall [data-v="1"]'); await page.waitForTimeout(900); check((await fact('Solutions found')) === '724', 'backtracking: 10 queens has 724 solutions');
  await page.click('.bt .bt-count'); await page.waitForSelector('.bt .bt-ctab:not([hidden])', { timeout: 20000 }); await page.waitForTimeout(500); const rows = await page.$$eval('.bt .bt-ctab tbody tr', (r) => r.map((x) => x.children[1].textContent)); check(rows.length === 14 && rows[7] === '92' && rows[13] === '365,596' && (await txt('.bt-cnote')).includes('match'), 'backtracking: counts n = 1..14 match OEIS');
  // knight
  await ex("Knight's tour 8 by 8 with Warnsdorff"); check((await fact('Result')) === 'Tour found' && (await fact('Squares visited')) === '64' && (await fact('Times backed up')) === '0', 'backtracking: Warnsdorff tours 8x8 in 64 steps');
  await ex('Broken: plain backtracking on 8 by 8 never finishes'); check((await fact('Result')).startsWith('Gave up'), 'backtracking: plain backtracking gives up on 8x8');
  await ex("Broken: no knight's tour on 4 by 4"); check((await fact('Result')) === 'No tour from this square' && (await fact('Open tours')) === 'No', 'backtracking: 4x4 has no tour');
  await ex("Closed knight's tour 8 by 8"); check((await fact('Result')) === 'Tour found' && (await fact('Closed tours exist')).startsWith('Yes'), 'backtracking: closed tour on 8x8');
  await ex("Knight's tour 5 by 5 (plain)"); check((await fact('Result')) === 'Tour found' && (await fact('Closed tours exist')).startsWith('No'), 'backtracking: 5x5 open tour, no closed tours');
  await page.locator('.bt .bt-board').scrollIntoViewIfNeeded(); const box = await page.locator('.bt .bt-board').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(700); check((await fact('Result')) !== '', 'backtracking: tapping a square picks the start');
  // subset sum
  await ex('Subset sum: reach 9 from 3, 34, 4, 12, 5, 2'); check((await fact('Solutions found')) === '2' && (await txt('.bt-msg')).includes('4 + 5 = 9'), 'backtracking: two ways to make 9');
  await ex('Subset sum: 12 numbers, pruning on'); const withP = Number((await fact('Tries made')).replace(/,/g, '')); check((await fact('Tries with no pruning')) === '8,190' && withP < 8190, `backtracking: pruning makes ${withP} of 8,190 tries`);
  await page.fill('.bt .bt-sn', '3, x'); await page.dispatchEvent('.bt .bt-sn', 'change'); check(await page.locator('.bt .bt-err').isVisible(), 'backtracking: bad numbers give a message');
  // colouring
  await ex('Colouring: a triangle with a tail, 3 colours'); check((await fact('Proper colourings')) === '12', 'backtracking: 12 colourings');
  await ex('Colouring: the Petersen graph with 3 colours'); check((await fact('Proper colourings')) === '120', 'backtracking: Petersen has 120 colourings');
  await ex('Broken: K4 cannot be coloured with 3 colours'); check((await fact('Proper colourings')) === '0' && (await txt('.bt-msg')).includes('No proper colouring'), 'backtracking: K4 cannot be 3-coloured');
  await page.fill('.bt .bt-gt', 'a-a'); await page.dispatchEvent('.bt .bt-gt', 'change'); check((await txt('.bt-err')).includes('itself') && !(await page.textContent('.bt')).includes('NaN'), 'backtracking: a loop gives a friendly message');
};
