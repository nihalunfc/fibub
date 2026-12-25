// #T1668 Floquet analysis
export const path = '/science/floquet-analysis/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/floquet-analysis/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.fac ' + c), wait = (ms = 500) => page.waitForTimeout(ms);
  check((await t('.fa-big')).startsWith('Unstable: largest |ρ| = 1.85343'), 'floquet: Mathieu a = 1, q = 0.4 is unstable with |rho| = 1.85343 (scipy)');
  check((await t('.fa-mult')).includes('−1.85343') && (await t('.fa-mult')).includes('−0.539541') && (await t('.fa-facts')).includes('det M'), 'floquet: both multipliers and the Liouville check are shown');
  check(await page.isVisible('.fac .fa-fig1') && await page.isVisible('.fac .fa-fig2') && await page.isVisible('.fac .fa-fig3'), 'floquet: multiplier plane, trajectory and Floquet mode are drawn');
  await page.waitForFunction(() => document.querySelector('.fac .fa-prog')?.textContent === '', null, { timeout: 60000 }).catch(() => {});
  check(await page.isVisible('.fac .fa-fig4') && !(await t('.fa-prog')).includes('Computing'), 'floquet: the stability map finishes');
  await page.fill('.fac .fa-par', 'a = 2, q = 0.4'); await wait(900);
  check((await t('.fa-big')).startsWith('Stable (neutral)') && (await t('.fa-facts')).includes('−0.70256'), 'floquet: a = 2 gives trace -0.7026 and a neutral stable verdict');
  await page.selectOption('.fac .fa-pre', 'constant'); await wait(900);
  check((await t('.fa-big')).startsWith('Asymptotically stable') && (await t('.fa-mono')).length > 20, 'floquet: constant-coefficient example is asymptotically stable');
  await page.selectOption('.fac .fa-pre', 'coupled'); await wait(1200);
  check((await page.locator('.fac .fa-mult tbody tr').count()) === 4, 'floquet: the 4 x 4 example gives four multipliers');
  await page.selectOption('.fac .fa-pre', 'kapitza'); await wait(900);
  check((await t('.fa-big')).startsWith('Stable'), 'floquet: inverted pendulum with W = 20 is stable (Kapitza)');
  await page.fill('.fac .fa-par', 'w0 = 1, r = 0.1, W = 5'); await wait(900);
  check((await t('.fa-big')).startsWith('Unstable'), 'floquet: with W = 5 the inverted pendulum falls');
  await page.fill('.fac .fa-par', 'w0 = 1, r = 0.1, W = oops'); await wait(500);
  check((await t('.fa-err')).includes('name = value'), 'floquet: bad parameters give a friendly message');
  await page.selectOption('.fac .fa-pre', 'mathieu'); await page.fill('.fac .fa-T', '-3'); await wait(500);
  check((await t('.fa-err')).includes('greater than 0'), 'floquet: a negative period gives a friendly message');
  await page.selectOption('.fac .fa-pre', 'mathieu'); await wait(900);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fac .fa-csv')]); const f = OUT + 'fa.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 't,x1,x2' && r.length > 100, 'floquet: CSV of the trajectory'); }
};
