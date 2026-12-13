// #T2097 Hidden Markov models
export const path = '/science/hidden-markov/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/hidden-markov/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const fact = async (name) => page.$$eval('.hm-facts div', (ds, n) => { const d = ds.find((x) => x.querySelector('dt').textContent === n); return d ? d.querySelector('dd').firstChild.textContent : null; }, name);
  const pick = async (id) => { await page.selectOption('.hm-exs', id); await page.waitForTimeout(1200); };
  check(parseFloat(await fact('Viterbi accuracy')) > 70 && parseFloat(await fact('Posterior accuracy')) > 70, `hidden-markov: umbrella weather decoded (${await fact('Viterbi accuracy')}, ${await fact('Posterior accuracy')})`);
  check(Number.isFinite(parseFloat(await fact('Log-likelihood'))) && (await fact('Plain forward probability')) !== '0', 'hidden-markov: short sequence: log-likelihood and plain probability agree it is finite');
  await pick('fever');
  check(Math.abs(parseFloat(await fact('Best path (Viterbi) log P')) - Math.log(0.01512)) < 0.001, `hidden-markov: textbook Viterbi probability 0.01512 (log ${await fact('Best path (Viterbi) log P')})`);
  check(parseFloat(await fact('Log-likelihood')) < 0 && (await txt('.hm-on')).includes('3 observations'), 'hidden-markov: typed sequence of 3 observations');
  await page.fill('.hm-obs', 'normal banana'); await page.waitForTimeout(500);
  check((await txt('.hm-merr')).includes('banana'), 'hidden-markov: unknown symbol gets a friendly message');
  await pick('pos');
  check((await txt('.hm-on')).includes('8 observations'), 'hidden-markov: parts-of-speech sentence');
  await pick('underflow');
  check((await fact('Plain forward probability')) === '0' && (await txt('.hm-over:not(.hm-bwn)')).includes('Underflow'), `hidden-markov: plain forward underflows (${await fact('Plain forward probability')}) while log-likelihood is ${await fact('Log-likelihood')}`);
  // typed matrix: make a row not sum to 1
  await page.locator('.hm-mat input').first().fill('0.9'); await page.waitForTimeout(400);
  check(await page.locator('.hm-msg').isVisible(), 'hidden-markov: rows not adding to 1 are flagged');
  await page.click('.hm-norm'); await page.waitForTimeout(300);
  check(!(await page.locator('.hm-msg').isVisible()), 'hidden-markov: normalise button fixes the rows');
  await pick('learn'); await page.waitForTimeout(3000);
  const lls = await page.evaluate(() => document.querySelector('.hm-learned p').textContent);
  check((await page.inputValue('.hm-bi')) !== '0' && lls.includes('log-likelihood'), `hidden-markov: Baum-Welch ran (${lls.slice(0, 50)})`);
  await pick('local'); await page.waitForTimeout(9000);
  check(await page.locator('.hm-bwn').isVisible() && (await txt('.hm-bwn')).includes('Stuck'), `hidden-markov: start 4 gets stuck (${(await txt('.hm-bwn')).slice(0, 60)})`);
  await pick('switch'); await page.waitForTimeout(9000);
  check(await page.locator('.hm-bwn').isVisible() && (await txt('.hm-bwn')).includes('Label switching'), `hidden-markov: label switching reported (${(await txt('.hm-bwn')).slice(0, 60)})`);
  await page.locator('.hm-cv').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.screenshot({ path: (OUT ?? '/tmp/') + 'hmm-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.hm-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'hidden-markov: CSV downloads');
};
