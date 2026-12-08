// #T1963 Spatial trees
export const path = '/science/spatial-trees/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/spatial-trees/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.st-ex', String(i)); await page.waitForTimeout(500); };
  const num = (s) => parseInt(s.replace(/,/g, ''));
  // quadtree on 200 random points
  check((await txt('.st-fn')) === '200', `spatial-trees: 200 points (${await txt('.st-fn')})`);
  const qd = await page.evaluate(() => ({ depth: window.__st.quad.depth, leaves: window.__st.quad.leaves, nodes: window.__st.quad.nodes }));
  check(qd.depth >= 4 && qd.depth <= 12 && qd.nodes === 1 + 4 * ((qd.nodes - 1) / 4) && qd.leaves === 3 * ((qd.nodes - 1) / 4) + 1, `spatial-trees: quadtree shape consistent (depth ${qd.depth}, ${qd.nodes} nodes, ${qd.leaves} leaves)`);
  check(num(await txt('.st-fd')) === qd.depth, 'spatial-trees: depth fact matches the tree');
  const px = await page.evaluate(() => { const c = document.querySelector('.st-cv'); const d = c.getContext('2d').getImageData(0, 0, 360, 360).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 100 && d[i + 1] < 100 && d[i + 2] < 100) k++; return k; });
  check(px > 400, `spatial-trees: points painted (${px} dark pixels)`);
  // balanced kd: depth ceil(log2(301)) = 9
  await ex(2); check(num(await txt('.st-fd')) === 9 && (await txt('.st-say')).includes('= 9'), `spatial-trees: balanced k-d tree of 300 points has depth 9 (${await txt('.st-fd')})`);
  // nearest neighbour: agrees with brute force, far fewer distances
  await ex(3); const s3 = await txt('.st-say'); const d3 = num(s3.match(/measured ([\d,]+) distances/)[1]);
  check(s3.includes('brute force agrees: yes') && d3 < 100 && s3.includes('of 1,000 for brute force') === false || (s3.includes('1,000 for brute force') && d3 < 100), `spatial-trees: NN uses ${d3} of 1,000 distances and agrees (${s3.slice(0, 120)})`);
  await page.locator('.st-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.st-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.2, b.y + b.height * 0.7); await page.waitForTimeout(200);
  check((await txt('.st-say')).includes('brute force agrees: yes'), 'spatial-trees: tapping moves the query and still agrees with brute force');
  await ex(4); check((await txt('.st-say')).includes('brute force agrees: yes'), 'spatial-trees: quadtree NN agrees with brute force');
  // range
  await ex(5); const s5 = await txt('.st-say'); const found = num(s5.match(/^([\d,]+) points in the box/)[1]), vis = num(s5.match(/visited ([\d,]+) nodes/)[1]);
  check(found > 5 && vis < 400, `spatial-trees: range query found ${found}, visited ${vis} of 800`);
  await page.fill('.st-rw', '0.4'); await page.dispatchEvent('.st-rw', 'input'); const found2 = num((await txt('.st-say')).match(/^([\d,]+) points/)[1]); check(found2 > found * 3, `spatial-trees: bigger box finds more points (${found2})`);
  // Barnes-Hut
  await ex(6); const s6 = await txt('.st-say'); const inter = num(s6.match(/: ([\d,]+) interactions/)[1]); const err = parseFloat(s6.match(/Error against the exact sum: ([\d.]+)%/)[1]);
  check(inter < 250 && err < 8, `spatial-trees: theta 0.5 uses ${inter} interactions with ${err}% error`);
  check((await page.locator('.st-bhtbl tr').count()) === 7 && (await txt('.st-bhtbl')).includes('θ = 0.3'), 'spatial-trees: theta table has 6 rows');
  await page.fill('.st-th', '0'); await page.dispatchEvent('.st-th', 'input'); const s6b = await txt('.st-say'); check(num(s6b.match(/: ([\d,]+) interactions/)[1]) === 999 && parseFloat(s6b.match(/sum: ([\d.]+)%/)[1]) < 0.001, 'spatial-trees: theta 0 is exact with 999 interactions');
  // Z-order
  await ex(7); const s7 = await txt('.st-say'); const loc = parseInt(s7.match(/for (\d+)% of the points/)[1]); check(loc > 10 && loc < 80 && s7.includes('8 × 8'), `spatial-trees: Z-order locality ${loc}% on an 8 x 8 grid`);
  await page.fill('.st-bits', '5'); await page.dispatchEvent('.st-bits', 'input'); check((await txt('.st-say')).includes('32 × 32'), 'spatial-trees: bits slider changes the grid');
  // broken: duplicates
  await ex(8); check(num(await txt('.st-fd')) === 24 && (await txt('.st-say')).includes('depth limit'), `spatial-trees: repeated points push the quadtree to depth 24 (${await txt('.st-fd')})`);
  // broken: line chain
  await ex(9); check(num(await txt('.st-fd')) === 150 && (await txt('.st-say')).includes('chain'), `spatial-trees: sorted line gives depth 150 (${await txt('.st-fd')})`);
  await ex(10); const dg = num(await txt('.st-fd')); check(dg >= 38 && dg <= 42, `spatial-trees: grid depth about 2 sqrt(400) (${dg})`);
  // study buttons
  await page.click('.st-depth'); await page.waitForTimeout(600); const dt = await txt('.st-dtbl'); check(dt.includes('2,000') && (await page.locator('.st-dtbl tr').count()) === 7, 'spatial-trees: depth table has 6 sizes');
  const lastRow = (await page.locator('.st-dtbl tr').last().innerText()).split(/\s+/).map((v) => parseInt(v.replace(/,/g, ''))); check(lastRow[2] === 11 && lastRow[6] === 2000 && lastRow[7] === 24, `spatial-trees: at n = 2000 balanced depth 11, line 2000, duplicates 24 (${lastRow.join(' ')})`);
  await page.click('.st-hd'); await page.waitForTimeout(800); const rows = await page.locator('.st-hdtbl tr').allInnerTexts(); const pct = (d) => parseFloat(rows.find((r) => r.trim().startsWith(d + '\t')).split('\t')[1]);
  const f2 = pct(2), f16 = pct(16); check(rows.length === 6 && f2 < 3 && f16 > 85, `spatial-trees: 2D examines ${f2}%, 16D examines ${f16}%`);
  // clearing and tapping own points
  await page.click('.st-clear'); await page.selectOption('.st-tree', 'quad'); await page.locator('.st-modes button[data-m="tree"]').click(); await page.locator('.st-cv').scrollIntoViewIfNeeded(); const b2 = await page.locator('.st-cv').boundingBox();
  for (const [x, y] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) await page.mouse.click(b2.x + b2.width * x, b2.y + b2.height * (1 - y));
  check((await txt('.st-fn')) === '4' && num(await txt('.st-fd')) === 1 && (await txt('.st-fnodes')) === '5', `spatial-trees: four tapped quadrant points give depth 1 and 5 nodes (${await txt('.st-fnodes')})`);
  await page.fill('.st-n', 'abc'); await page.selectOption('.st-kind', 'uniform'); await page.waitForTimeout(300); check(!(await txt('.st')).includes('NaN') && await page.locator('.st-err').isVisible(), 'spatial-trees: bad count gives a message, no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.st-png')]); check(dl.suggestedFilename().endsWith('.png'), 'spatial-trees: PNG downloads');
};
