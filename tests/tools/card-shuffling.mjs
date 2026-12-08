// #T2056 Card shuffling
export const path = '/science/card-shuffling/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/card-shuffling/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(s + ' div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  const ex = async (i) => { await page.selectOption('.cs-ex', String(i)); await page.waitForTimeout(900); };
  const painted = (sel) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[i + 2]) > 60) k++; return k; }, sel);
  // 1. 52 cards riffle curve
  check((await fact('.cs-facts', 'Distance after 1')).startsWith('1, 1, 1'), 'card-shuffling: distances for 1, 2, 3 riffles are 1');
  check((await fact('.cs-facts', 'First shuffle count with distance at most 1/2')) === '7', 'card-shuffling: 52 cards: 7 riffles bring the distance under 1/2');
  check((await fact('.cs-facts', 'First shuffle count with distance at most 0.1')) === '9', 'card-shuffling: 52 cards: 9 riffles for 0.1');
  check((await painted('.cs-c1')) > 300, 'card-shuffling: the distance chart is painted');
  await page.locator('.cs-riff').scrollIntoViewIfNeeded(); await page.click('.cs-riff'); const r1 = await txt('.cs-deckmsg'); check(/After 1 riffle: [12] rising sequence/.test(r1), `card-shuffling: one riffle leaves 1 or 2 rising sequences (${r1.slice(0, 50)})`);
  await page.click('.cs-riff2'); check((await txt('.cs-deckmsg')).includes('After 3 riffles'), 'card-shuffling: riffle twice more');
  await page.click('.cs-reset'); check((await txt('.cs-deckmsg')).includes('starting order'), 'card-shuffling: new ordered deck');
  await page.fill('.cs-n', '1'); await page.dispatchEvent('.cs-n', 'change'); check(await page.locator('.cs-err').isVisible(), 'card-shuffling: 1 card gives a message');
  await page.fill('.cs-n', '10'); await page.dispatchEvent('.cs-n', 'change'); check(!(await page.locator('.cs-err').isVisible()) && parseInt(await fact('.cs-facts', 'First shuffle count with distance at most 1/2')) < 7, 'card-shuffling: 10 cards mix sooner');
  // 2. faro
  await ex(4); check((await fact('.cs-ffacts', 'Out-shuffles')) === '8' && (await fact('.cs-ffacts', 'In-shuffles')) === '52', 'card-shuffling: 52 cards: 8 out, 52 in');
  check((await painted('.cs-c3')) > 300, 'card-shuffling: perfect-shuffle picture painted');
  await ex(6); check((await fact('.cs-ffacts', 'Out-shuffles')) === '3' && (await fact('.cs-ffacts', 'In-shuffles')) === '6', 'card-shuffling: 8 cards: 3 out, 6 in');
  await page.fill('.cs-fn', '5000'); await page.dispatchEvent('.cs-fn', 'change'); check(await page.locator('.cs-ferr').isVisible(), 'card-shuffling: 5000 cards gives a message');
  await page.fill('.cs-fn', '2'); await page.dispatchEvent('.cs-fn', 'change'); check((await fact('.cs-ffacts', 'Out-shuffles')) === '1', 'card-shuffling: 2 cards: out-shuffle changes nothing');
  // 3. slow
  await ex(7); const thr = parseInt(await fact('.cs-sfacts', 'First shuffle')); check(thr > 20 && thr < 400, `card-shuffling: top to random coarse score settles in tens of moves (${thr})`);
  check(Math.abs(parseFloat(await fact('.cs-sfacts', 'Expected time')) - 235.98) < 0.1, 'card-shuffling: expected top-to-random time 235.98');
  check((await painted('.cs-c4')) > 300, 'card-shuffling: slow chart painted');
  await ex(8); check(parseInt(await fact('.cs-sfacts', 'First shuffle')) > 20, 'card-shuffling: random swaps take many steps');
  await page.selectOption('.cs-sm', 'riffle'); await page.waitForTimeout(600); check(parseInt(await fact('.cs-sfacts', 'First shuffle')) <= 3, 'card-shuffling: a riffle looks mixed within 3 shuffles');
  await page.fill('.cs-ss', '99999'); await page.dispatchEvent('.cs-ss', 'change'); check(await page.locator('.cs-serr').isVisible(), 'card-shuffling: too many shuffles gives a message');
  // 4. guessing
  await ex(10); const g1 = parseFloat(await fact('.cs-gfacts', 'Run-following')), gr = parseFloat(await fact('.cs-gfacts', 'Picking any unseen'));
  check(g1 > 15 && Math.abs(gr - 4.5) < 1.2, `card-shuffling: one riffle gives ${g1} correct; random ${gr}`);
  await page.fill('.cs-gk', '12'); await page.dispatchEvent('.cs-gk', 'change'); await page.waitForTimeout(500); const g12 = parseFloat(await fact('.cs-gfacts', 'Run-following')); check(g12 < 7, `card-shuffling: 12 riffles gives about 4.5 (${g12})`);
  // 5. bug
  await ex(12); check((await txt('.cs-bcounts')).includes('4') && (await txt('.cs-bmsg')).includes('27 does not divide by 6'), 'card-shuffling: naive 3 cards: 27 does not divide by 6');
  const counts = await page.$$eval('.cs-bcounts td:nth-child(2)', (t) => t.map((x) => x.textContent).sort().join()); check(counts === '4,4,4,5,5,5', `card-shuffling: counts ${counts}`);
  check((await painted('.cs-c7')) > 300, 'card-shuffling: bias heatmap painted');
  await page.locator('.cs-bsim').scrollIntoViewIfNeeded(); await page.click('.cs-bsim'); check((await txt('.cs-bsimmsg')).includes('100,000 shuffles of 3 cards'), 'card-shuffling: simulation message');
  await ex(14); check((await fact('.cs-bfacts', 'Most over-likely')).includes('exactly fair') && !(await page.locator('.cs-btab').isVisible()), 'card-shuffling: Fisher-Yates is fair');
  await ex(13); check((await fact('.cs-bfacts', 'Most over-likely')).includes('more likely'), 'card-shuffling: naive 52 is biased');
  await page.fill('.cs-bn', '2'); await page.dispatchEvent('.cs-bn', 'change'); check(await page.locator('.cs-berr').isVisible(), 'card-shuffling: 2 cards gives a message');
  await page.fill('.cs-bn', '4'); await page.dispatchEvent('.cs-bn', 'change');
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.cs-c7').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'card-shuffling-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cs-png7')]); check(dl.suggestedFilename().endsWith('.png'), 'card-shuffling: PNG downloads');
  await ex(0); const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.cs-csv1')]); check(d2.suggestedFilename().endsWith('.csv'), 'card-shuffling: CSV downloads');
  check(!(await txt('.cs')).includes('NaN'), 'card-shuffling: no NaN on the page');
};
