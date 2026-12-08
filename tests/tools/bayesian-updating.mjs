// #T1953 Bayesian updating
export const path = '/science/bayesian-updating/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/bayesian-updating/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const row = async (label) => page.$$eval('.bu-tab tr', (rs, l) => { const r = rs.find((x) => x.children[0].textContent.startsWith(l)); return r ? Array.from(r.children).map((c) => c.textContent) : null; }, label);
  // default example: flat prior, 7 heads in 10 -> Beta(8, 4), mean 0.6667, credible 0.3903 to 0.8907
  check((await row('Posterior'))?.[1] === 'Beta(8, 4)', `bayesian-updating: flat prior plus 7 of 10 heads is Beta(8, 4) (${(await row('Posterior'))?.[1]})`);
  check((await row('Posterior mean'))?.[1] === '0.6667', 'bayesian-updating: posterior mean 0.6667');
  check((await row('95% credible'))?.[1] === '0.3903 to 0.8907', `bayesian-updating: 95% credible interval 0.3903 to 0.8907 (${(await row('95% credible'))?.[1]})`);
  check((await row('95% confidence'))?.[1] === '0.3475 to 0.9333', `bayesian-updating: exact confidence interval 0.3475 to 0.9333 (${(await row('95% confidence'))?.[1]})`);
  // one more head: Beta(9, 4)
  await page.click('.bu-h'); await page.waitForTimeout(150);
  check((await row('Posterior'))?.[1] === 'Beta(9, 4)', 'bayesian-updating: one more head gives Beta(9, 4)');
  await page.click('.bu-undo'); await page.waitForTimeout(100);
  check((await row('Posterior'))?.[1] === 'Beta(8, 4)', 'bayesian-updating: undo goes back to Beta(8, 4)');
  // chart is painted and tap reads values
  await page.locator('.bu-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.bu-cv').boundingBox(); await page.mouse.click(b.x + b.width * 0.6, b.y + b.height * 0.5); await page.waitForTimeout(150);
  check((await txt('.bu-trace')).includes('posterior'), `bayesian-updating: tapping the chart reads values (${(await txt('.bu-trace')).slice(0, 70)})`);
  // normal example: N(2.4, 0.894)
  await page.selectOption('.bu-exs', 'normal'); await page.waitForTimeout(400);
  const nrm = await row('Posterior'); check(nrm?.[1].startsWith('Normal(') , `bayesian-updating: normal example posterior (${nrm?.[1]})`);
  check((await row('Posterior mean'))?.[1] === '2.375' || (await row('Posterior mean'))?.[1].startsWith('2.4') || (await row('Posterior mean'))?.[1].startsWith('2.3'), `bayesian-updating: normal posterior mean near 2.4 (${(await row('Posterior mean'))?.[1]})`);
  await page.fill('.bu-x', 'abc'); await page.click('.bu-addx'); check(await page.locator('.bu-err').isVisible(), 'bayesian-updating: a non-number measurement gives a message');
  // poisson: Gamma(11, 4), mean 2.75
  await page.selectOption('.bu-exs', 'poisson'); await page.waitForTimeout(400);
  check((await row('Posterior'))?.[1] === 'Gamma(11, rate 4)' && (await row('Posterior mean'))?.[1] === '2.750', `bayesian-updating: Gamma(11, 4) mean 2.75 (${(await row('Posterior'))?.[1]})`);
  // disease test: 8.33% then 45%
  await page.selectOption('.bu-exs', 'disease'); await page.waitForTimeout(400);
  check((await txt('.bu-sum')).includes('8.33%'), `bayesian-updating: one positive test gives 8.33% (${(await txt('.bu-sum')).slice(0, 90)})`);
  await page.click('.bu-pos'); await page.waitForTimeout(150);
  check((await txt('.bu-sum')).includes('45.00%'), 'bayesian-updating: two positive tests give 45.00%');
  // broken: zero prevalence stays zero; truncated coin prior; improper
  await page.selectOption('.bu-exs', 'zeroprev'); await page.waitForTimeout(400);
  check((await txt('.bu-sum')).includes('0.00%') && (await txt('.bu-msg')).includes('exactly 0'), 'bayesian-updating: prevalence 0 stays 0 after 3 positives');
  await page.selectOption('.bu-exs', 'cromwell'); await page.waitForTimeout(400);
  check((await txt('.bu-msg')).includes('zero probability'), `bayesian-updating: cut-off prior is flagged (${(await txt('.bu-msg')).slice(0, 60)})`);
  await page.selectOption('.bu-exs', 'improper'); await page.waitForTimeout(400);
  check((await txt('.bu-msg')).includes('infinite area') && !(await txt('.bu')).includes('NaN'), 'bayesian-updating: improper prior with no data says there is no posterior, no NaN');
  // two people converge
  await page.selectOption('.bu-exs', 'two'); await page.waitForTimeout(400);
  const gap0 = Number((await row('Gap'))[1]); for (let i = 0; i < 8; i++) await page.click('.bu-r10'); await page.waitForTimeout(200);
  const gap1 = Number((await row('Gap'))[1]);
  check(gap1 < gap0 * 0.6, `bayesian-updating: the two posteriors move together (${gap0} to ${gap1})`);
  await page.locator('.bu-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'bayesian-updating-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bu-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'bayesian-updating: PNG downloads');
};
