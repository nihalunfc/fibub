// #T1324 Delay equations
export const path = '/science/delay-equations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/delay-equations/`); await page.waitForTimeout(2500);
  const txt = async (s) => (await page.textContent(`.de ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.de .de-ex', { label }); await page.waitForTimeout(1800); };
  check((await txt('.de-status')).includes('Irregular'), 'delay-equations: Mackey-Glass tau 17 is irregular (chaos)');
  const rng = await page.evaluate(() => { const y = window.__de.sol.y[0]; const s = Array.from(y).slice(-3000); return [Math.min(...s), Math.max(...s)]; });
  check(rng[0] > 0.2 && rng[1] < 1.7 && rng[1] > 1.1, 'delay-equations: Mackey-Glass stays in 0.2..1.7 (' + rng + ')');
  await ex('Mackey–Glass, steady cycle (τ = 10)');
  check((await txt('.de-status')).includes('steady cycle'), 'delay-equations: tau 10 is a steady cycle');
  await ex('Mackey–Glass, settles (τ = 2)');
  check((await txt('.de-status')).includes('Settles') && (await txt('.de-facts')).includes('stable'), 'delay-equations: tau 2 settles and the steady state is stable');
  await ex('Delayed feedback u′ = −a·u(t − τ)');
  const y = await page.evaluate(() => { const s = window.__de.sol, h = s.h; return [s.y[0][Math.round(1 / h)], s.y[0][Math.round(2 / h)]]; });
  check(Math.abs(y[0]) < 1e-6 && Math.abs(y[1] + 0.5) < 1e-6, 'delay-equations: y(1) = 0 and y(2) = -0.5 (' + y + ')');
  await ex('Broken: a·τ above π/2 grows without limit');
  check((await txt('.de-facts')).includes('unstable') && (await txt('.de-why')).includes('Lambert W'), 'delay-equations: a tau = 1.8 flagged unstable');
  await ex('Broken: u′ = u(t − τ)², faster than exponential');
  check((await txt('.de-status')).includes('stopped'), 'delay-equations: super-exponential growth stops the solver');
  await ex('Predator and prey with delayed hunting');
  check(!(await page.textContent('.de')).includes('NaN') && (await txt('.de-leg')).includes('v'), 'delay-equations: 2-equation system runs');
  await ex('Hutchinson (delayed logistic growth)');
  await page.click('.de .de-sweep'); await page.waitForTimeout(6000);
  check((await txt('.de-prog')).includes('Done'), 'delay-equations: sweep finishes');
  await page.fill('.de .de-f1', 'q*u'); await page.waitForTimeout(500);
  check((await txt('.de-err')).includes('"q"') && !(await page.textContent('.de')).includes('NaN'), 'delay-equations: unknown letter gives a friendly message');
};
