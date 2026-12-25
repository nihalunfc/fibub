// #T1301 Markov chains
export const path = '/science/markov-chains/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/markov-chains/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.mkc ' + c), wait = () => page.waitForTimeout(300);
  check((await t('.mk-sum')).startsWith('Irreducible and aperiodic'), 'markov: weather is irreducible and aperiodic');
  check((await t('.mk-stat')).includes('21/46') && (await t('.mk-stat')).includes('13/46') && (await t('.mk-stat')).includes('6/23'), 'markov: stationary distribution 21/46, 13/46, 6/23');
  check((await t('.mk-pass')).includes('23/6'), 'markov: mean return time to Rainy is 23/6');
  check(await page.isVisible('.mkc .mk-graph') && await page.isVisible('.mkc .mk-evo') && (await t('.mk-xn')).startsWith('Distribution after 5 steps'), 'markov: graph and plot shown');
  await page.selectOption('.mkc .mk-preset', 'gambler'); await wait();
  check((await t('.mk-sum')).includes('3 communicating classes') && await page.isVisible('.mkc .mk-abs') && (await t('.mk-probs')).includes('2/5'), "markov: gambler's ruin absorption (2/5)");
  check((await t('.mk-steps')).includes('6'), "markov: expected game length 6");
  await page.selectOption('.mkc .mk-preset', 'cycle'); await wait();
  check((await t('.mk-sum')).includes('period 2'), 'markov: cycle has period 2');
  await page.selectOption('.mkc .mk-preset', 'queue'); await wait();
  check((await t('.mk-stat')).includes('16/31') && (await t('.mk-pn-h')).includes('exp(Qt)'), 'markov: queue generator, stationary 16/31, exp(Qt)');
  await page.selectOption('.mkc .mk-preset', 'weather'); await wait();
  await page.fill('.mkc .mk-names', 'A, B'); await page.fill('.mkc .mk-x0', '1, 0'); await page.fill('.mkc .mk-mat', '1/2 1/3\n1/2 1/2'); await wait();
  check((await t('.mk-err')).includes('adds to 5/6') && await page.isHidden('.mkc .mk-out'), 'markov: friendly message when a row does not add to 1');
  await page.fill('.mkc .mk-mat', '1 1\n1 3'); await wait();
  await page.click('.mkc .mk-norm'); await wait();
  check((await page.inputValue('.mkc .mk-mat')) === '1/2 1/2\n1/4 3/4' && (await t('.mk-stat')).includes('1/3'), 'markov: scale rows, then π = (1/3, 2/3)');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mkc .mk-csv')]); const f = OUT + 'mk.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 3, 'markov: CSV of P^n'); }
  await page.fill('.mkc .mk-seed', '3'); await page.click('.mkc .mk-run'); await wait();
  const a = await t('.mk-path'); await page.click('.mkc .mk-run'); await wait();
  check(a === (await t('.mk-path')) && a.startsWith('Seed 3'), 'markov: same seed, same path');
  await page.fill('.mkc .mk-n', 'abc'); await wait();
  check((await t('.mk-nerr')).includes('whole number'), 'markov: friendly message for a bad n');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mkc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'markov-chain.pdf', 'markov: PDF report'); }
  await page.selectOption('.mkc .mk-preset', 'weather'); await wait();
  check((await t('.mk-kem')).includes('70/23'), "markov: Kemeny's constant of the weather chain is 70/23");
  await page.click('.mkc .mk-gb summary'); await page.fill('.mkc .mk-edges', 'A B\nB C\nC D\nD E\nE A\nA C'); await page.click('.mkc .mk-build'); await wait();
  check((await t('.mk-kem')).includes('245/66') && (await page.inputValue('.mkc .mk-names')) === 'A, B, C, D, E', 'markov: 5-cycle with a chord built from edges gives K = 245/66');
  await page.fill('.mkc .mk-edges', 'A B\nC'); await page.click('.mkc .mk-build'); await wait();
  check((await t('.mk-gerr')).includes('two node names'), 'markov: bad edge line gives a plain message');
};
