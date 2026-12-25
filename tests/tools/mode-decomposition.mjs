// #T1670 Mode decomposition
export const path = '/science/mode-decomposition/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/mode-decomposition/`); await page.waitForFunction(() => /Rank \d/.test(document.querySelector('.mdc .md-big')?.textContent || ''), null, { timeout: 90000 });
  const t = (c) => page.textContent('.mdc ' + c), wait = (ms = 1500) => page.waitForTimeout(ms);
  check((await t('.md-big')).startsWith('Rank 4 (optimal hard threshold)'), 'mode-decomposition: waves example finds rank 4: ' + (await t('.md-big')));
  { const tab = await t('.md-tab'); check(tab.includes('0.3183') && tab.includes('0.5411'), 'mode-decomposition: frequencies 0.3183 and 0.5411 in the table'); }
  check(await page.isVisible('.mdc .md-f1') && await page.isVisible('.mdc .md-f2') && await page.isVisible('.mdc .md-f6'), 'mode-decomposition: figures shown');
  await page.selectOption('.mdc .md-pre', 'decay'); await wait(2500);
  { const tab = await t('.md-tab'); check((await t('.md-big')).startsWith('Rank 4') && tab.includes('−0.2') && tab.includes('−0.05') && tab.includes('0.3978'), 'mode-decomposition: decay example: growth -0.2, -0.05, frequency 0.3979'); }
  await page.selectOption('.mdc .md-pre', 'wake'); await wait(4000);
  check((await t('.md-big')).startsWith('Rank 5') && (await t('.md-tab')).includes('0.6366'), 'mode-decomposition: 2D wake: rank 5, harmonic 0.6366: ' + (await t('.md-big')));
  await page.selectOption('.mdc .md-rm', 'fixed'); await page.fill('.mdc .md-rv', '2'); await wait(3500);
  check((await t('.md-big')).startsWith('Rank 2 (chosen by you)'), 'mode-decomposition: fixed rank 2');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mdc .md-csv1')]); const f = OUT + 'md-modes.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('index,frequency'), 'mode-decomposition: modes CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mdc .md-svg[data-i="0"]')]); check((await d.suggestedFilename()).endsWith('.svg'), 'mode-decomposition: SVG'); }
  // own data: rows = time, columns = sensors, a damped rotation
  const rows = []; for (let j = 0; j < 60; j++) { const a = 0.2 * j, e = Math.exp(-0.02 * j); rows.push([e * Math.cos(a), e * Math.sin(a), e * Math.cos(a + 1)].join(',')); }
  await page.selectOption('.mdc .md-pre', 'own'); await page.selectOption('.mdc .md-or', 'ts'); await page.fill('.mdc .md-dt', '0.5'); await page.fill('.mdc .md-in', 's1,s2,s3\n' + rows.join('\n')); await page.selectOption('.mdc .md-rm', 'auto'); await wait(2500);
  check((await t('.md-big')).startsWith('Rank 2') && (await t('.md-tab')).includes('−0.04'), 'mode-decomposition: own data (rows = time): rank 2, growth -0.04: ' + (await t('.md-big')) + (await t('.md-err')));
  await page.fill('.mdc .md-in', 'a,b\n1,2\n3,x'); await wait(1500);
  check((await t('.md-err')).includes('not a number'), 'mode-decomposition: bad data message: ' + (await t('.md-err')));
  await page.fill('.mdc .md-in', '1,2,3\n4,5,6'); await wait(1500);
  check((await t('.md-err')).includes('at least 5 snapshots'), 'mode-decomposition: too few snapshots message');
};
