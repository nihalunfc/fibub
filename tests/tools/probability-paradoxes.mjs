// #T1801 Probability paradoxes
export const path = '/science/probability-paradoxes/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/probability-paradoxes/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (v) => { await page.selectOption('.pp-sel', v); await page.waitForTimeout(700); };
  const tab = async () => await txt('.pp-tab tbody');
  const sim = async (i, col) => Number(((await page.locator('.pp-tab tbody tr').nth(i).locator('td').nth(col).textContent()) || '').replace(/[%$,]/g, ''));
  // Monty Hall default: stay 33.33%, switch 66.67%, simulated close
  check((await tab()).includes('33.33%') && (await tab()).includes('66.67%'), `probability-paradoxes: Monty Hall exact 1/3 and 2/3 (${(await tab()).slice(0, 120)})`);
  const st = await sim(0, 2), sw = await sim(1, 2);
  check(Math.abs(st - 33.3) < 3.5 && Math.abs(sw - 66.7) < 3.5, `probability-paradoxes: Monty simulation near 33 and 67 (${st}, ${sw})`);
  // play by hand
  await page.locator('.pp-doorsrow').scrollIntoViewIfNeeded(); await page.click('.pp-d[data-d="0"]'); await page.waitForTimeout(200);
  check((await txt('.pp-pstatus')).includes('You picked door 1') && (await txt('.pp-pstatus')).includes('goat'), `probability-paradoxes: host opens a goat (${await txt('.pp-pstatus')})`);
  await page.click('.pp-d[data-d="0"]'); await page.waitForTimeout(200);
  check((await txt('.pp-tally')).includes('Staying:') && /Staying: [01] won of 1 rounds/.test(await txt('.pp-tally')), `probability-paradoxes: staying is tallied (${await txt('.pp-tally')})`);
  // 100 doors, all but one opened: switch 99%
  await page.fill('.pp-doors', '100'); await page.selectOption('.pp-opens', 'all'); await page.waitForTimeout(800);
  check((await tab()).includes('99.00%') && (await tab()).includes('1.00%'), 'probability-paradoxes: 100 doors, switch wins 99%');
  // broken: host who does not know
  await page.fill('.pp-doors', '3'); await page.selectOption('.pp-opens', 'one'); await page.selectOption('.pp-knows', '0'); await page.waitForTimeout(800);
  check((await sim(0, 1)) === 50 && (await sim(1, 1)) === 50, 'probability-paradoxes: ignorant host makes stay and switch both 50%');
  // birthday
  await pick('birthday');
  check((await tab()).includes('50.73%'), `probability-paradoxes: 23 people 50.73% (${(await tab()).slice(0, 100)})`);
  await page.locator('.pp-xread').scrollIntoViewIfNeeded();
  check((await txt('.pp-xread')).includes('from 23 people') && (await txt('.pp-xread')).includes('254 people in all'), `probability-paradoxes: birthday text (${(await txt('.pp-xread')).slice(0, 120)})`);
  await page.fill('.pp-people', '50'); await page.dispatchEvent('.pp-people', 'change'); await page.waitForTimeout(700);
  check((await tab()).includes('97.04%'), 'probability-paradoxes: 50 people 97.04%');
  await page.fill('.pp-people', '1'); await page.dispatchEvent('.pp-people', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.pp-err').isVisible(), 'probability-paradoxes: one person gives a message');
  // boy or girl
  await pick('boygirl'); check((await tab()).includes('33.33%'), 'probability-paradoxes: at least one boy 1/3');
  await page.selectOption('.pp-bg', 'tuesday'); await page.waitForTimeout(700); check((await tab()).includes('48.15%'), 'probability-paradoxes: Tuesday boy 13/27 = 48.15%');
  await pick('box'); check((await tab()).includes('66.67%'), "probability-paradoxes: Bertrand's box 2/3");
  // chord: broken, three answers
  await pick('chord'); check((await tab()).includes('33.33%') && (await tab()).includes('50.00%') && (await tab()).includes('25.00%'), "probability-paradoxes: Bertrand's chord 1/3, 1/2, 1/4");
  check((await txt('.pp-note')).includes('ill-posed'), 'probability-paradoxes: chord note says ill-posed');
  // Simpson
  await pick('simpson');
  check((await txt('.pp-verdict')).includes("Simpson's paradox: option A wins in every group but loses overall") && (await txt('.pp-verdict')).includes('44.5%') && (await txt('.pp-verdict')).includes('75.5%'), `probability-paradoxes: kidney-style table reverses (${(await txt('.pp-verdict')).slice(-160)})`);
  await page.selectOption('.pp-ex', '2'); await page.waitForTimeout(500); check((await txt('.pp-verdict')).includes('No reversal'), 'probability-paradoxes: no-reversal example');
  await page.fill('.pp-s[data-i="00s"]', '150'); await page.waitForTimeout(300); check(await page.locator('.pp-err').isVisible() && !(await txt('.pp-verdict')).includes('NaN'), 'probability-paradoxes: successes above total gives a message');
  // base rate
  await pick('base'); check((await tab()).includes('9.17%'), `probability-paradoxes: 1% prevalence gives 9.17% (${(await tab()).slice(0, 100)})`);
  check((await txt('.pp-xread')).includes('9 sick and positive') && (await txt('.pp-xread')).includes('89 healthy but positive'), `probability-paradoxes: natural frequencies (${(await txt('.pp-xread')).slice(0, 110)})`);
  await page.fill('.pp-prev', '0'); await page.fill('.pp-fpr', '0'); await page.dispatchEvent('.pp-fpr', 'change'); await page.waitForTimeout(300); check(await page.locator('.pp-err').isVisible(), 'probability-paradoxes: nobody positive gives a message');
  // St Petersburg
  await pick('stpete'); check((await tab()).includes('none (infinite)'), 'probability-paradoxes: unlimited bank has no exact value');
  await page.selectOption('.pp-bank', '10'); await page.waitForTimeout(700); check((await tab()).includes('$11'), 'probability-paradoxes: 2^10 bank is worth $11');
  // gambler
  await pick('gambler'); check((await txt('.pp-xread')).includes('97.2%') && (await txt('.pp-xread')).includes('31.5%'), `probability-paradoxes: run probabilities (${(await txt('.pp-xread')).slice(0, 90)})`);
  const g5 = await sim(5, 2); check(g5 > 44 && g5 < 56, `probability-paradoxes: after 5 heads still about 50% (${g5})`);
  await page.click('.pp-r10k'); await page.waitForTimeout(500);
  check(!(await txt('.pp-simcard')).includes('NaN'), 'probability-paradoxes: no NaN after a big run');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pp-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'probability-paradoxes: CSV downloads');
  await pick('chord'); await page.locator('.pp-xcv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'probability-paradoxes-375.png' });
};
