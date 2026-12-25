// #T1380 Nested sampling
export const path = '/science/nested-sampling/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nested-sampling/`);
  const done = async () => { await page.waitForFunction(() => /Done|Stopped/.test(document.querySelector('.ns .ns-status')?.textContent || ''), null, { timeout: 90000 }); await page.waitForTimeout(200); };
  const t = (c) => page.textContent('.ns ' + c);
  await done();
  let big = await t('.ns-big');
  check(/ln Z\(A\) = −?[\d.]+ ± [\d.]+;  ln Z\(B\)/.test(big), `nested: default example shows both evidences (${big.slice(0, 70)})`);
  const bf = await t('.ns-bf');
  check(/ln B\(A over B\) = \+[\d.]+/.test(bf) && /evidence for model A/.test(bf), `nested: Bayes factor favours the line with Jeffreys wording (${bf.slice(0, 120)})`);
  check((await page.$$('.ns .ns-mb canvas')).length >= 8, 'nested: corner, band and run plots drawn for both models');
  await page.selectOption('.ns .ns-pre', 'eggbox'); await page.waitForTimeout(300); await done();
  big = await t('.ns-big');
  const z = parseFloat(big.replace('ln Z = ', '').replace('−','-'));
  check(Math.abs(z - 235.856) < 0.6 && (await t('.ns-models')).includes('18 of 18'), `nested: eggbox ln Z near 235.856 and all 18 peaks (${big})`);
  await page.selectOption('.ns .ns-pre', 'gauss5'); await page.waitForTimeout(300); await done();
  check(Math.abs(parseFloat((await t('.ns-big')).replace('ln Z = ', '').replace('−','-')) + 0.115) < 0.5, 'nested: 5-d Gaussian ln Z near -0.115');
  await page.selectOption('.ns .ns-pre', 'decay'); await page.waitForTimeout(300); await done();
  check(!(await page.isVisible('.ns .ns-bf')) && (await t('.ns-models')).includes('tau'), 'nested: one-model example hides the Bayes factor');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ns .ns-csv')]); const f = OUT + 'ns.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(/^model,A,tau,ln_likelihood,ln_prior_volume,weight$/.test(r[0]) && r.length > 100, 'nested: CSV of weighted samples'); }
  await page.fill('.ns .ns-f-a', 'exp(x'); await page.waitForTimeout(1500);
  check((await t('.ns-err')).includes('formula:'), 'nested: bad formula gives a plain message');
  await page.fill('.ns .ns-f-a', 'A*exp(-x/tau)'); await page.fill('.ns .ns-nl', '5'); await page.waitForTimeout(1500);
  check((await t('.ns-err')).includes('between 20 and 3,000'), 'nested: too few live points message');
  await page.fill('.ns .ns-nl', '150'); await page.waitForTimeout(500); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ns .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'nested-sampling.pdf', 'nested: PDF report'); }
};
