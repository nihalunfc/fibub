// #T2090 Search trees
export const path = '/science/search-trees/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/search-trees/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.srt-ex', String(i)); await page.waitForTimeout(400); };
  const num = (s) => parseInt(s.replace(/,/g, ''));
  const levels = async () => num(await txt('.srt-fl'));
  // 1. fifteen keys middle-first: full tree of 4 levels, average search 3.27
  check((await txt('.srt-fn')) === '15' && (await levels()) === 4 && (await txt('.srt-fa')).startsWith('3.27'), `search-trees: lucky order gives 4 levels, avg 3.27 (${await txt('.srt-fl')} / ${await txt('.srt-fa')})`);
  check((await txt('.srt-fc')) === 'ok', 'search-trees: rules check ok');
  const px = await page.evaluate(() => { const c = document.querySelector('.srt-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120) k++; return k; });
  check(px > 400, `search-trees: tree painted (${px} dark pixels)`);
  // 2. sorted keys into the plain tree make a path
  await ex(1); check((await levels()) === 12 && (await txt('.srt-say')).length > 0, `search-trees: sorted keys give a path of 12 levels (${await levels()})`);
  const cmp = await txt('.srt-cmp'); check(cmp.includes('Plain BST126.50') && cmp.includes('AVL43.08'), `search-trees: comparison table (${cmp.slice(0, 160)})`);
  // 3. AVL with sorted keys: 4 levels and rotations in the log
  await ex(2); check((await levels()) === 4 && (await txt('.srt-log')).includes('rotation'), `search-trees: AVL sorted keys stay at 4 levels (${await levels()})`);
  await ex(3); check((await txt('.srt-log')).includes('double rotation'), 'search-trees: AVL double rotation logged');
  // 4. red-black
  await ex(4); check((await levels()) === 6 && (await txt('.srt-fc')) === 'ok', `search-trees: red-black 1..15 has 6 levels and passes (${await levels()})`);
  await ex(5); check((await txt('.srt-fc')) === 'ok' && (await txt('.srt-log')).includes('recolour'), 'search-trees: delete with fix-up passes the checker');
  await ex(6); check((await txt('.srt-fc')) === 'BROKEN' && (await txt('.srt-say')).includes('black height differs'), `search-trees: delete without fix-up is flagged (${await txt('.srt-say')})`);
  await page.uncheck('.srt-nofix'); check((await txt('.srt-fc')) === 'ok', 'search-trees: switching the fix-up on repairs the replay');
  // 5. splay and treap
  await ex(7); check((await levels()) <= 12 && (await levels()) >= 6, `search-trees: treap of 31 sorted keys is bushy (${await levels()} levels)`);
  await ex(8); check((await txt('.srt-log')).includes('zig-zig') && (await txt('.srt-fn')) === '8', 'search-trees: splay find logs zig-zig');
  await ex(9); check((await levels()) === 12, `search-trees: splay after sorted inserts is a path (${await levels()})`);
  // 6. B-tree
  await ex(10); check((await levels()) === 3 && (await txt('.srt-fn')) === '20' && (await txt('.srt-log')).includes('split'), `search-trees: B-tree order 4 with 20 keys has 3 levels (${await levels()})`);
  await ex(11); check((await txt('.srt-fn')) === '14' && (await txt('.srt-fc')) === 'ok' && (await txt('.srt-log')).includes('merge'), 'search-trees: B-tree delete merges and stays valid');
  // 7. typed keys, delete, find, bad input
  await page.click('.srt-clear'); await page.selectOption('.srt-kind', 'avl'); await page.fill('.srt-keys', '30, 10, 20'); await page.click('.srt-ins');
  check((await txt('.srt-fn')) === '3' && (await levels()) === 2, `search-trees: 30,10,20 into AVL gives 2 levels (${await levels()})`);
  await page.fill('.srt-keys', '20'); await page.click('.srt-del'); check((await txt('.srt-fn')) === '2', 'search-trees: delete removes a key');
  await page.fill('.srt-keys', '999'); await page.click('.srt-find'); check((await txt('.srt-log')).includes('not in the tree'), 'search-trees: find of a missing key says so');
  await page.fill('.srt-keys', 'abc'); await page.click('.srt-ins'); check(await page.locator('.srt-err').isVisible() && !(await txt('.srt')).includes('NaN'), 'search-trees: bad keys give a message, no NaN');
  await page.fill('.srt-keys', '-4'); await page.click('.srt-ins'); check(await page.locator('.srt-err').isVisible(), 'search-trees: negative key refused');
  // 8. add random / sorted buttons, tap a node
  await page.click('.srt-clear'); await page.fill('.srt-keys', '5'); await page.click('.srt-rand'); check(num(await txt('.srt-fn')) >= 8, 'search-trees: add 10 random');
  await page.click('.srt-clear'); await page.selectOption('.srt-kind', 'bst'); await page.click('.srt-sorted'); await page.click('.srt-sorted'); check((await levels()) === 20, `search-trees: 20 sorted keys into a plain tree = 20 levels (${await levels()})`);
  // 9. height study
  await page.click('.srt-study'); await page.waitForTimeout(800); const rows = await page.locator('.srt-dtbl tr').count(); const last = (await page.locator('.srt-dtbl tr').last().innerText()).split(/\s+/).map((v) => parseInt(v.replace(/,/g, '')));
  check(rows === 9 && last[0] === 2000 && last[1] === 11 && last[3] === 2000 && last[7] <= 17, `search-trees: height table n=2000: ${last.join(' ')}`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.srt-png')]); check(dl.suggestedFilename().endsWith('.png'), 'search-trees: PNG downloads');
};
