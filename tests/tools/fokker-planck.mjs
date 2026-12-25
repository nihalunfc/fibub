// #T2012 Fokker-Planck
export const path = '/science/fokker-planck/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/fokker-planck/`, { timeout: 180000 }); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.fpc ' + c), wait = () => page.waitForTimeout(700);
  check((await t('.fp-big')).includes('mean 0.03664') && (await t('.fp-big')).includes('standard deviation 0.707'), 'fokker-planck: OU example shows mean and sd at t = 4');
  check((await t('.fp-facts')).includes('Exact mean (spring)0.03663') && await page.isVisible('.fpc .fp-c1') && await page.isVisible('.fpc .fp-c3'), 'fokker-planck: exact value and figures shown');
  await page.selectOption('.fpc .fp-ex', '3'); await wait();
  check((await t('.fp-facts')).includes('0.105') && (await t('.fp-big')).includes('% of the probability is still inside'), 'fokker-planck: absorbing box gives MFPT 0.105');
  await page.selectOption('.fpc .fp-ex', '2'); await wait();
  check(await page.isVisible('.fpc .fp-kr') && (await t('.fp-ktab')).includes('0.01557') && (await t('.fp-ktab')).includes('0.0184') && (await t('.fp-ktab')).includes('64.2'), 'fokker-planck: Kramers table (exact 0.01557, formula 0.01848, MFPT 64.24)');
  await page.selectOption('.fpc .fp-ex', '5'); await wait();
  check((await t('.fp-facts')).includes('Stationary mean and sd1 and 0.4618'), 'fokker-planck: CIR stationary mean 1');
  await page.fill('.fpc .fp-D', '-1'); await wait();
  check((await t('.fp-err')).includes('must be positive'), 'fokker-planck: negative diffusion message');
  await page.fill('.fpc .fp-D', 'D2'); await wait();
  check((await t('.fp-err')).includes('is not a letter'), 'fokker-planck: unknown name message');
  await page.selectOption('.fpc .fp-ex', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fpc .fp-csv')]); const f = OUT + 'fp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'x,density,stationary' && r.length === 801, 'fokker-planck: CSV of the density'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fpc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'fokker-planck.pdf', 'fokker-planck: PDF report'); }
};
