// #T2057 Iterated dilemma
export const path = '/science/iterated-dilemma/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/iterated-dilemma/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(s + ' div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  const ex = async (i) => { await page.selectOption('.id-ex', String(i)); await page.waitForTimeout(900); };
  const painted = (sel) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[i + 2]) > 60) k++; return k; }, sel);
  // 1. tournament (example 0)
  await ex(0); const rows = await page.$$eval('.id-rank tr', (r) => r.map((x) => [...x.children].map((c) => c.textContent)));
  check(rows.length === 8 && parseFloat(rows[0][2]) > 2.4 && parseFloat(rows[0][2]) >= parseFloat(rows[7][2]), `iterated-dilemma: ranked table of 8 (best ${rows[0]?.[1]} ${rows[0]?.[2]})`);
  const tft = rows.find((r) => r[1] === 'Tit for tat'); check(tft && parseFloat(tft[2]) > 2.4, `iterated-dilemma: tit for tat scores above 2.4 per round (${tft?.[2]})`);
  const alld = rows.find((r) => r[1] === 'Always defect'); check(alld && parseFloat(alld[2]) < parseFloat(tft[2]), 'iterated-dilemma: always-defect scores less than tit for tat in the classic field');
  check((await painted('.id-c2')) > 1000, 'iterated-dilemma: match heatmap painted');
  // 2. matches
  await ex(1); check((await fact('.id-facts', 'A (Tit for tat) total')) === '49' && (await fact('.id-facts', 'B (Always defect) total')) === '54', 'iterated-dilemma: TFT 49 and ALLD 54 over 50 rounds');
  check((await painted('.id-c1')) > 300, 'iterated-dilemma: the move strip is painted');
  await ex(2); check((await fact('.id-facts', 'A (Pavlov (win-stay, lose-shift)) total')) === '25', 'iterated-dilemma: Pavlov against ALLD scores 25 of 50 rounds');
  await ex(3); check((await txt('.id-msg')).includes('echo feud'), 'iterated-dilemma: noise with two TFT players explains the echo feud');
  // 3. noise and forgiving strategies
  await ex(4); const nrows = await page.$$eval('.id-rank tr', (r) => r.map((x) => [...x.children].map((c) => c.textContent))); const idx = (n) => nrows.findIndex((r) => r[1] === n);
  check(nrows.length === 6 && parseFloat(nrows[idx('Always cooperate')][2]) < parseFloat(nrows[0][2]), 'iterated-dilemma: tournament with 5% mistakes runs on 6 strategies');
  // 4. evolution
  await ex(5); check((await painted('.id-c3')) > 1000, 'iterated-dilemma: evolution areas painted');
  const share = parseFloat(await page.evaluate(() => document.querySelector('.id-efacts dd').textContent)); check(share > 20, `iterated-dilemma: leading strategy has a clear share (${share} %)`);
  await ex(6); check((await txt('.id-efacts')).includes('Tit for tat'), 'iterated-dilemma: tit for tat is among the survivors against ALLD and ALLC');
  // 5. shadow of the future
  await ex(7); check(parseFloat(await fact('.id-ffacts', 'Critical w')) === 0.5 && parseFloat(await fact('.id-ffacts', 'Two TFT')) === 10, 'iterated-dilemma: w* = 0.5 and two TFT players total 10 at w = 0.7');
  check((await txt('.id-fmsg')).includes('stable'), 'iterated-dilemma: w = 0.7 says cooperation is stable');
  await page.locator('.id-fplay').scrollIntoViewIfNeeded(); await page.click('.id-fplay'); check((await txt('.id-fsim')).includes('4,000 games'), 'iterated-dilemma: playing 4000 games checks the formula');
  await ex(8); check((await txt('.id-fmsg')).includes('below'), 'iterated-dilemma: w = 0.3 is below w*');
  // 6. last round
  await ex(9); check((await fact('.id-lfacts', 'Mutual best')) === 'defect from round 1 against defect from round 1' && (await fact('.id-lfacts', 'Score if both')).startsWith('15'), 'iterated-dilemma: only (defect from 1, defect from 1) is stable; cooperating to the end gives 15');
  check((await painted('.id-c5')) > 1000, 'iterated-dilemma: ladder heatmap painted');
  // 7. grid
  await ex(10); await page.locator('.id-gstep').scrollIntoViewIfNeeded(); for (let i = 0; i < 3; i++) await page.click('.id-gstep'); check((await fact('.id-gfacts', 'Generation')) === '3', 'iterated-dilemma: three grid steps');
  check((await painted('.id-c6')) > 1000, 'iterated-dilemma: grid painted'); const coop = parseFloat(await fact('.id-gfacts', 'Cooperators')); check(coop > 50 && coop < 100, `iterated-dilemma: most cells still cooperate after 3 steps (${coop} %)`);
  await page.click('.id-gplay'); await page.waitForTimeout(900); const g1 = parseInt(await fact('.id-gfacts', 'Generation')); check(g1 > 3, `iterated-dilemma: Play advances generations (${g1})`); await page.click('.id-gplay'); check((await txt('.id-gplay')) === 'Play', 'iterated-dilemma: Pause button returns to Play');
  // 8. validation and broken payoffs
  await ex(13); check(await page.locator('.id-err').isVisible() && (await txt('.id-err')).includes('2R'), 'iterated-dilemma: payoffs that are not a dilemma give a message');
  await page.fill('.id-T', '5'); await page.dispatchEvent('.id-T', 'change'); check(!(await page.locator('.id-err').isVisible()), 'iterated-dilemma: fixing the payoffs clears it');
  await page.fill('.id-rounds', '0'); await page.dispatchEvent('.id-rounds', 'change'); check(await page.locator('.id-err').isVisible(), 'iterated-dilemma: 0 rounds gives a message');
  await page.fill('.id-rounds', '100'); await page.fill('.id-noise', '80'); await page.dispatchEvent('.id-noise', 'change'); check(await page.locator('.id-err').isVisible(), 'iterated-dilemma: 80 percent mistakes gives a message');
  await page.fill('.id-noise', '0'); await page.dispatchEvent('.id-noise', 'change');
  // 9. extortion preset
  await ex(12); check((await page.inputValue('.id-m1')) === '0.6923' && (await page.inputValue('.id-m3')) === '0.5385', 'iterated-dilemma: extortion strategy fills 9/13 and 7/13');
  check((await page.$$eval('.id-rank tr', (r) => r.length)) === 7, 'iterated-dilemma: tournament includes the typed strategy');
  await page.setViewportSize({ width: 375, height: 800 }); await ex(0); await page.locator('.id-c2').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'iterated-dilemma-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.id-png2')]); check(dl.suggestedFilename().endsWith('.png'), 'iterated-dilemma: PNG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.id-csv2')]); check(d2.suggestedFilename().endsWith('.csv'), 'iterated-dilemma: CSV downloads');
  check(!(await txt('.id')).includes('NaN'), 'iterated-dilemma: no NaN on the page');
};
