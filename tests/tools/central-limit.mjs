// #T1800 Central limit
export const path = '/science/central-limit/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/central-limit/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const setN = async (i) => { await page.fill('.cl-n', String(i)); await page.dispatchEvent('.cl-n', 'input'); await page.waitForTimeout(500); };
  // default: exponential, n = 5, 5,000 means; theory sd 1/sqrt(5) = 0.4472, skewness 2/sqrt(5) = 0.894
  check((await txt('.cl-facts')).includes('theory 0.4472') && (await txt('.cl-facts')).includes('γ/√n = 0.894'), `central-limit: exponential n=5 theory sd 0.4472 and skew 0.894 (${(await txt('.cl-facts')).slice(0, 120)})`);
  check((await txt('.cl-verdict')).startsWith('Not normal yet'), 'central-limit: n = 5 exponential is not normal yet');
  check((await txt('.cl-facts')).includes('Berry-Esseen bound0.513'), 'central-limit: Berry-Esseen bound at n = 5 is 0.513');
  // n = 30: standard error 0.1826, bound 0.209, looks normal
  await setN(8);
  check((await txt('.cl-nv')) === '30' && (await txt('.cl-facts')).includes('theory 0.1826') && (await txt('.cl-facts')).includes('Berry-Esseen bound0.209'), `central-limit: n = 30 gives 0.1826 and 0.209 (${(await txt('.cl-facts')).slice(0, 160)})`);
  check((await txt('.cl-verdict')).startsWith('Looks normal'), `central-limit: n = 30 looks normal (${(await txt('.cl-verdict')).slice(0, 60)})`);
  // tap a bar
  await page.locator('.cl-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.cl-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.5, b.y + b.height / 2); await page.waitForTimeout(200);
  check(/of 5,000 .*bell predicts/.test(await txt('.cl-read')), `central-limit: tapping a bar reads its share (${await txt('.cl-read')})`);
  // standard error table
  check((await txt('.cl-tab')).includes('1000') && (await txt('.cl-tab tbody tr:first-child td')) === '1', 'central-limit: standard error table is filled');
  // sums
  await page.click('.cl-stat [data-s="sum"]'); await page.waitForTimeout(500);
  check((await txt('.cl-facts')).includes('theory 30') && (await txt('.cl-facts')).includes('theory 5.477'), `central-limit: sums of 30 centre on 30 with sd 5.477 (${(await txt('.cl-facts')).slice(0, 100)})`);
  await page.click('.cl-stat [data-s="mean"]');
  // fair die
  await page.selectOption('.cl-par', 'die'); await page.waitForTimeout(500);
  check((await txt('.cl-facts')).includes('theory 3.5') && !(await txt('.cl')).includes('NaN'), 'central-limit: die means centre on 3.5, no NaN');
  // broken: Cauchy
  await page.selectOption('.cl-par', 'cauchy'); await page.waitForTimeout(500);
  check((await txt('.cl-verdict')).startsWith('Broken') && (await txt('.cl-facts')).includes('does not apply'), 'central-limit: Cauchy is flagged broken, no Berry-Esseen');
  await setN(0); const s1 = Number((await txt('.cl-facts')).match(/Typical spread([\d.]+)/)[1]); await setN(11); const s2 = Number((await txt('.cl-facts')).match(/Typical spread([\d.]+)/)[1]);
  check(s1 > 1.2 && s1 < 1.8 && s2 > 1.2 && s2 < 1.8, `central-limit: Cauchy spread stays about 1.48 at n = 1 (${s1}) and n = 100 (${s2})`);
  // broken: Pareto 1.5
  await page.selectOption('.cl-par', 'pareto'); await page.waitForTimeout(500);
  check((await txt('.cl-verdict')).includes('infinite variance') && (await txt('.cl-lt')).includes('no bell'), 'central-limit: Pareto 1.5 has infinite variance, no bell');
  await page.fill('.cl-alpha', '5'); await page.dispatchEvent('.cl-alpha', 'change'); await page.waitForTimeout(500);
  check((await txt('.cl-facts')).includes('theory 1.25'), `central-limit: Pareto alpha 5 has mean 1.25 and a bell (${(await txt('.cl-facts')).slice(0, 80)})`);
  await page.fill('.cl-alpha', '0.5'); await page.dispatchEvent('.cl-alpha', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.cl-err').isVisible(), 'central-limit: tail index 0.5 gives a message');
  // custom list
  await page.selectOption('.cl-par', 'custom'); await page.fill('.cl-text', '1 2 2 3 10'); await page.waitForTimeout(500);
  check((await txt('.cl-facts')).includes('theory 3.6'), `central-limit: custom list 1 2 2 3 10 has mean 3.6 (${(await txt('.cl-facts')).slice(0, 80)})`);
  await page.fill('.cl-text', '7 7 7'); await page.waitForTimeout(300);
  check(await page.locator('.cl-err').isVisible(), 'central-limit: all-equal list gives a message');
  await page.fill('.cl-text', ''); await page.waitForTimeout(300);
  check(await page.locator('.cl-err').isVisible() && !(await txt('.cl')).includes('NaN'), 'central-limit: empty list gives a message, no NaN');
  // Galton board
  await page.locator('.cl-d1k').scrollIntoViewIfNeeded(); await page.click('.cl-d1k'); await page.waitForTimeout(300);
  check((await txt('.cl-gread')).startsWith('1,000 balls: average slot') && (await txt('.cl-gread')).includes('theory 5'), `central-limit: Galton 1,000 balls (${await txt('.cl-gread')})`);
  await page.click('.cl-gc'); check((await txt('.cl-gread')) === 'No balls yet.', 'central-limit: clear empties the board');
  await page.click('.cl-d100'); await page.waitForTimeout(6000);
  check((await txt('.cl-gread')).startsWith('100 balls'), `central-limit: animated drop of 100 lands all (${await txt('.cl-gread')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cl-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'central-limit: CSV downloads');
  await page.locator('.cl-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'central-limit-375.png' });
};
