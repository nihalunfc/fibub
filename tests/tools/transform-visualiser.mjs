// #T1327 Transform visualiser
export const path = '/science/transform-visualiser/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/transform-visualiser/`); await page.waitForTimeout(1500);
  const facts = async () => ((await page.textContent('.tv .tv-facts')) || '').replace(/\s+/g, ' ');
  const form = async () => ((await page.textContent('.tv .tv-formula')) || '');
  const ex = async (v) => { await page.selectOption('.tv .tv-ex', v); await page.waitForTimeout(700); };
  const mode = async (m) => { await page.click(`.tv .tv-modes [data-m="${m}"]`); await page.waitForTimeout(900); };
  // Laplace default 1/(s+1): stable, f = e^-t, final value 0
  check((await facts()).includes('Stable') && (await form()).includes('e^(−t)'), 'transform-visualiser: 1/(s+1) is stable with f(t) = e^(-t)');
  // damped sine pair: poles -0.5 +- 3i, f(0)=0
  await ex('damped'); check((await facts()).includes('−0.5 + 3i') && (await facts()).includes('f(0+)0'), 'transform-visualiser: damped sine poles at -0.5 +- 3i');
  await ex('sine'); check((await facts()).includes('Marginal'), 'transform-visualiser: poles on the imaginary axis are marginal');
  await ex('rhp'); check((await facts()).includes('Unstable'), 'transform-visualiser: right half-plane pole is unstable');
  await ex('improper'); check((await form()).includes('δ') && (await page.textContent('.tv .tv-note')).includes('impulses'), 'transform-visualiser: improper F(s) shows impulses');
  // edge: bad coefficients give a friendly message, no NaN
  await ex('custom'); await page.fill('.tv .tv-den', '1, x'); await page.waitForTimeout(400);
  check(await page.locator('.tv .tv-err').isVisible() && !(await page.textContent('.tv')).includes('NaN'), 'transform-visualiser: bad coefficients give a message, no NaN');
  // z-transform
  await mode('z'); check((await facts()).includes('Stable'), 'transform-visualiser: z one-pole filter a=0.8 is stable');
  await ex('blow'); check((await facts()).includes('Unstable'), 'transform-visualiser: pole at 1.1 is unstable');
  await ex('fib'); check((await facts()).includes('1.618'), 'transform-visualiser: Fibonacci filter has a pole at 1.618');
  // Hilbert
  await mode('hilbert'); check((await facts()).includes('Compared with the exact answer'), 'transform-visualiser: Hilbert of cos is compared with sin');
  const hd = (await facts()).match(/largest difference ([^ ]+)( × 10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/); check(hd && (hd[2] || Number(hd[1]) < 1e-6), 'transform-visualiser: Hilbert error is tiny for whole periods (' + (hd && hd[0]) + ')');
  // Mellin: e^-x at s = 2.5 is Gamma(2.5) = 1.32934039
  await mode('mellin'); check((await facts()).includes('1.3293403'), 'transform-visualiser: Mellin of e^-x at s=2.5 is Gamma(2.5) = 1.32934039');
  await ex('one'); check((await facts()).includes('nowhere'), 'transform-visualiser: the constant 1 has no strip of convergence');
  // Radon
  await mode('radon'); const err = async () => Number(/([\d.]+)% \(root-mean-square/.exec(await facts())[1]);
  const good = await err(); await ex('few'); const few = await err();
  check(few > good * 1.5, `transform-visualiser: 12 angles are much worse than 180 (${good}% vs ${few}%)`);
  await ex('disc'); check((await facts()).includes('Exact value for the disc'), 'transform-visualiser: disc shows the exact 2 sqrt(R^2 - s^2)');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.tv .tv-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'transform-visualiser: CSV downloads');
};
