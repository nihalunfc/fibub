// #T1323 Fractional derivatives
export const path = '/science/fractional-derivatives/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/fractional-derivatives/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.fd ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.fd .fd-ex', { label }); await page.waitForTimeout(900); };
  // Default: half-derivative of t matches 2 sqrt(t/pi)
  check((await txt('.fd-status')).includes('Matches the closed form'), 'fractional-derivatives: half-derivative of t matches the closed form');
  const v = await page.evaluate(() => { const c = window.__fd.curve[0]; return c.y[c.y.length - 1]; });
  check(Math.abs(v - 2 * Math.sqrt(3 / Math.PI)) < 2e-3, 'fractional-derivatives: D^1/2 t at t=3 is 1.9544 (' + v + ')');
  // alpha = 1 gives 1 (derivative of t)
  await page.fill('.fd .fd-av', '1'); await page.waitForTimeout(600);
  const d1 = await page.evaluate(() => { const c = window.__fd.curve[0]; return c.y[200]; });
  check(Math.abs(d1 - 1) < 1e-6, 'fractional-derivatives: alpha=1 gives the ordinary derivative 1 (' + d1 + ')');
  // Broken: constant under RL is not zero
  await ex('Broken: the half-derivative of a constant is not 0'); await page.waitForTimeout(500);
  check((await txt('.fd-why')).includes('Caputo'), 'fractional-derivatives: constant example explains Caputo vs RL');
  // sqrt(t) Caputo 1.5 is flagged
  await ex('Broken: √t has no ordinary derivative at 0');
  check((await txt('.fd-status')).includes('not defined'), 'fractional-derivatives: Caputo of sqrt(t) at 1.5 flagged');
  // Fractional ODE relaxation matches Mittag-Leffler
  await ex('Relaxation D^½ y = −y (stretched, power-law)'); await page.waitForTimeout(1200);
  check((await txt('.fd-status')).includes('Matches the exact'), 'fractional-derivatives: relaxation matches Mittag-Leffler');
  await ex('Broken: finite-time blow-up D^0.8 y = 1 + y²'); await page.waitForTimeout(800);
  check((await txt('.fd-status')).includes('blew up'), 'fractional-derivatives: blow-up flagged');
  // Random walk MSD close to theory
  await ex('Ordinary Brownian motion: α = 1'); await page.waitForTimeout(1500);
  const slope = Number((await txt('.fd-facts')).match(/Fitted slope([\d.−-]+)/)?.[1]?.replace('−', '-'));
  check(slope > 0.8 && slope < 1.2, 'fractional-derivatives: random walk slope near 1 (' + slope + ')');
  // Bad formula: friendly message, no NaN
  await ex('Half-derivative of t'); await page.fill('.fd .fd-f', 'q+1'); await page.waitForTimeout(500);
  check((await txt('.fd-err')).includes('"q"') && !(await page.textContent('.fd')).includes('NaN'), 'fractional-derivatives: unknown letter gives a friendly message');
};
