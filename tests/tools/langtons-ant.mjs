// #T1902 Langton's ant
export const path = '/science/langtons-ant/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/langtons-ant/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const waitStep = async (n, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await txt('.la-steps')) === n) return true; await page.waitForTimeout(150); } return false; };
  const ex = (i) => page.selectOption('.la-ex', String(i));
  check(await waitStep('12,000'), 'langtons-ant: classic ant reaches step 12,000');
  const m = await txt('.la-msg'); check(m.includes('Highway') && m.includes('104') && /since about step (9,9|10,0)/.test(m), `langtons-ant: highway of period 104 found near step 10,000 (${m.slice(0, 120)})`);
  { const px = await page.evaluate(() => { const c = document.querySelector('.la-cv'); const d = c.getContext('2d').getImageData(0, 0, 360, 360).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 128) n++; return n; }); check(px > 300, `langtons-ant: board is painted (${px} dark pixels)`); }
  // reversibility
  const col = parseInt((await txt('.la-col')).replace(/,/g, '')); check(col > 500, `langtons-ant: ${col} coloured cells before running back`);
  await page.click('.la-home');
  check(await waitStep('0'), 'langtons-ant: run back reaches step 0');
  await page.waitForTimeout(200); check((await txt('.la-col')) === '0' && (await txt('.la-msg')).includes('empty again'), `langtons-ant: board empty again after running back (${await txt('.la-col')})`);
  // single step and jump
  await page.click('.la-step'); check((await txt('.la-steps')) === '1' && (await txt('.la-col')) === '1', 'langtons-ant: one step colours one cell');
  await page.fill('.la-jump', '5000'); await page.click('.la-go'); check(await waitStep('5,000'), 'langtons-ant: jump to 5,000');
  check((parseInt((await txt('.la-col')).replace(/,/g, '')) & 1) === 0, 'langtons-ant: coloured cells have the same parity as the step count');
  // LLRR
  await ex(2); check(await waitStep('40,000', 20000) && !(await txt('.la-msg')).includes('Highway'), 'langtons-ant: LLRR grows with no highway');
  check(parseInt((await txt('.la-col')).replace(/,/g, '')) > 200 && (await page.locator('.la-key span').count()) === 4, 'langtons-ant: LLRR has four colours in the key');
  // 12 colours
  await ex(4); check(await waitStep('60,000', 20000) && (await page.locator('.la-key span').count()) === 12, 'langtons-ant: twelve-colour rule runs 60,000 steps');
  // two ants
  await ex(6); check(await waitStep('15,000', 20000), 'langtons-ant: two ants run'); check((await page.inputValue('.la-ants')) === '2', 'langtons-ant: ants selector shows 2');
  await page.click('.la-home'); check(await waitStep('0'), 'langtons-ant: two ants also run back to the start');
  await page.waitForTimeout(200); check((await txt('.la-col')) === '0', 'langtons-ant: two-ant board empty again');
  // RR broken
  await ex(9); check(await waitStep('1,001'), 'langtons-ant: RR example'); check(parseInt(await txt('.la-col')) <= 4, `langtons-ant: RR stays in a tiny loop (${await txt('.la-col')} cells)`);
  // scatter start
  await ex(10); check(await waitStep('30,000', 20000), 'langtons-ant: random start runs'); check(parseInt((await txt('.la-col')).replace(/,/g, '')) > 50, 'langtons-ant: scattered start has cells');
  // typing a rule, bad rule, follow view
  await page.fill('.la-rule', 'rlr'); await page.dispatchEvent('.la-rule', 'change'); check((await page.locator('.la-key span').count()) === 3 && !(await page.locator('.la-err').isVisible()), 'langtons-ant: typed rlr gives 3 colours');
  await page.fill('.la-rule', 'RLX'); await page.dispatchEvent('.la-rule', 'change'); check((await page.locator('.la-err').isVisible()) && (await txt('.la-err')).includes('"X"'), 'langtons-ant: bad letter gives a message');
  await page.fill('.la-rule', 'R'); await page.dispatchEvent('.la-rule', 'change'); check((await txt('.la-err')).includes('at least two'), 'langtons-ant: one letter gives a message');
  await page.fill('.la-rule', 'RL'); await page.dispatchEvent('.la-rule', 'change'); await page.fill('.la-jump', '3000'); await page.click('.la-go'); await waitStep('3,000'); await page.click('.la-follow');
  check((await page.getAttribute('.la-follow', 'aria-pressed')) === 'true' && !(await txt('.la')).includes('NaN'), 'langtons-ant: follow view works');
  // play for a moment
  await page.click('.la-fit'); await page.selectOption('.la-speed', '1000'); await page.click('.la-play'); await page.waitForTimeout(600); await page.click('.la-play'); check(parseInt((await txt('.la-steps')).replace(/,/g, '')) > 3000, 'langtons-ant: Play advances the ant');
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.la-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'langtons-ant-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.la-png')]); check(dl.suggestedFilename().endsWith('.png'), 'langtons-ant: PNG downloads');
};
