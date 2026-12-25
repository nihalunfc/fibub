// #T2092 Turing machines
export const path = '/science/turing-machines/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/turing-machines/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.tm-ex', String(i)); await page.waitForFunction((n) => document.querySelector('.tm-exnote').textContent.length > 0 && document.querySelector('.tm-fs').textContent === '0' && document.querySelector('.tm-fr').textContent === 'running' && document.querySelector('.tm-ex').value === String(n), i, { timeout: 5000 }); await page.waitForTimeout(150); };
  const runFast = async (wait = 20000) => { await page.fill('.tm-limit', (await page.inputValue('.tm-limit'))); await page.click('.tm-fast'); await page.waitForFunction(() => !document.querySelector('.tm-fr').textContent.startsWith('running'), null, { timeout: wait }); await page.waitForTimeout(150); };
  const num = (s) => parseInt(s.replace(/,/g, ''));
  // 1. unary addition by single steps
  check((await txt('.tm-tapetxt')).includes('[1]') && (await txt('.tm-fs')) === '0' && (await txt('.tm-fst')) === 's', `turing-machines: loaded, head on first 1 (${await txt('.tm-tapetxt')})`);
  await page.click('.tm-step'); await page.click('.tm-step'); check((await txt('.tm-fs')) === '2' && (await txt('.tm-tapetxt')).includes('11[1]+11'), `turing-machines: two steps move the head (${await txt('.tm-tapetxt')})`);
  const px = await page.evaluate(() => { const c = document.querySelector('.tm-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120) k++; return k; });
  check(px > 300, `turing-machines: tape painted (${px} dark pixels)`);
  await runFast(); check((await txt('.tm-fr')) === 'halted' && (await txt('.tm-fs')) === '8' && (await txt('.tm-say')).includes('11111') && (await txt('.tm-fo')) === '5', `turing-machines: 3 + 2 = 11111 in 8 steps (${await txt('.tm-say')})`);
  check(await page.locator('.tm-dcv').isVisible(), 'turing-machines: space-time diagram appears after a run');
  // 2. other worked machines
  await ex(1); await runFast(); check((await txt('.tm-say')).includes('reads 1100'), `turing-machines: 1011 + 1 = 1100 (${await txt('.tm-say')})`);
  await ex(2); await runFast(); check((await txt('.tm-say')).includes('state accept'), `turing-machines: 0110 is a palindrome (${await txt('.tm-say')})`);
  await page.fill('.tm-input', '0111'); await page.click('.tm-load'); await runFast(); check((await txt('.tm-say')).includes('state reject'), 'turing-machines: 0111 is rejected');
  await ex(3); await runFast(); check((await txt('.tm-say')).includes('111_111'), `turing-machines: copy gives 111_111 (${await txt('.tm-say')})`);
  // 3. busy beavers
  await ex(4); await runFast(); check((await txt('.tm-fs')) === '6' && (await txt('.tm-fo')) === '4', `turing-machines: BB(2) 6 steps, 4 ones (${await txt('.tm-fs')}, ${await txt('.tm-fo')})`);
  await ex(5); await runFast(); check((await txt('.tm-fs')) === '21' && (await txt('.tm-fo')) === '5', 'turing-machines: BB(3) longest run is 21 steps');
  await ex(6); await runFast(); check((await txt('.tm-fo')) === '6', `turing-machines: BB(3) most ones is 6 (${await txt('.tm-fs')} steps)`);
  await ex(7); await runFast(); check((await txt('.tm-fs')) === '107' && (await txt('.tm-fo')) === '13', 'turing-machines: BB(4) 107 steps, 13 ones');
  await ex(8); await runFast(60000); check((await txt('.tm-fs')) === '47,176,870' && (await txt('.tm-fo')) === '4,098' && (await txt('.tm-fr')) === 'halted', `turing-machines: BB(5) 47,176,870 steps and 4,098 ones (${await txt('.tm-fs')}, ${await txt('.tm-fo')})`);
  await page.waitForFunction(() => !document.querySelector('.tm-dcv').hidden, null, { timeout: 30000 }); check((await txt('.tm-dsay')).includes('240 snapshots'), `turing-machines: diagram of the 5-state run (${await txt('.tm-dsay')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.tm-png')]); check(dl.suggestedFilename().endsWith('.png'), 'turing-machines: PNG downloads');
  // 4. broken machines
  await ex(9); await runFast(); check((await txt('.tm-fr')) === 'loop found' && (await txt('.tm-say')).includes('further right'), `turing-machines: run-away machine flagged (${await txt('.tm-say')})`);
  await ex(10); await runFast(); check((await txt('.tm-say')).includes('exactly what they were 2 steps earlier'), 'turing-machines: bouncer is an exact cycle of 2');
  await ex(11); await page.fill('.tm-limit', '50000'); await runFast(); check((await txt('.tm-fr')) === 'step limit reached' && (await txt('.tm-say')).includes('step limit of 50,000') && (await txt('.tm-say')).includes('does not mean'), 'turing-machines: counter runs to the step limit, not flagged');
  await ex(12); await runFast(); check((await txt('.tm-fr')) === 'stuck (no rule)' && (await txt('.tm-say')).includes('no rule for state c'), `turing-machines: missing rule (${await txt('.tm-say')})`);
  // 5. own machines and errors
  await page.fill('.tm-rules', 'A _ 1 R B\nB _ 1 L A\nA 1 1 R halt\nB 1 1 L halt'); await page.fill('.tm-input', ''); await page.click('.tm-load'); await runFast(); check((await txt('.tm-fr')) === 'halted' && (await txt('.tm-fo')) === '2', `turing-machines: a typed machine runs (${await txt('.tm-say')})`);
  await page.fill('.tm-rules', 'A _ 1 R'); await page.click('.tm-load'); check(await page.locator('.tm-err').isVisible() && (await txt('.tm-err')).includes('Line 1'), 'turing-machines: short line gives a message with the line number');
  await page.fill('.tm-rules', 'A _ 1 X B'); await page.click('.tm-load'); check((await txt('.tm-err')).includes('move must be'), 'turing-machines: bad move explained');
  await page.fill('.tm-rules', 'A _ 1 R B\nA _ 0 L B'); await page.click('.tm-load'); check((await txt('.tm-err')).includes('already has a rule'), 'turing-machines: two rules for one case refused');
  await page.fill('.tm-rules', ''); await page.click('.tm-load'); check(await page.locator('.tm-err').isVisible() && !(await txt('.tm')).includes('NaN'), 'turing-machines: empty rules give a message');
  await page.fill('.tm-rules', 's 1 0 R s\ns * * S halt'); await page.fill('.tm-input', '1110'); await page.click('.tm-load'); await runFast(); check((await txt('.tm-say')).includes('000'), `turing-machines: wildcard rule ends the scan (${await txt('.tm-say')})`);
  await page.fill('.tm-limit', 'abc'); await page.click('.tm-load'); await page.click('.tm-fast'); await page.waitForTimeout(200); check(await page.locator('.tm-err').isVisible(), 'turing-machines: bad step limit gives a message');
  // 6. halting-problem toy
  const before = await txt('.tm-diag-t tr:last-child'); await page.click('.tm-diag-t button[data-i="0"][data-j="0"]'); const after = await txt('.tm-diag-t tr:last-child'); check(before !== after && (await txt('.tm-hsay')).includes('contradiction'), `turing-machines: toggling H flips D's entry (${before} / ${after})`);
};
