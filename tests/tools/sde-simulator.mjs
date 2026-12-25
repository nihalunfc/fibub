// #T1325 SDE simulator
export const path = '/science/sde-simulator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sde-simulator/`); await page.waitForTimeout(3000);
  const txt = async (s) => (await page.textContent(`.ss ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.ss .ss-ex', { label }); await page.waitForTimeout(3000); };
  // Default OU: simulation agrees with exact, FP too
  check((await txt('.ss-status')).includes('agrees'), 'sde-simulator: OU simulation agrees with the exact mean');
  const m = await page.evaluate(() => { const s = window.__ss, K = s.sim.times.length - 1, e = s.exact(K), x = s.fp.x, p = s.fp.p[K], dx = x[1] - x[0]; let m1 = 0, m2 = 0; for (let i = 0; i < x.length; i++) { m1 += x[i] * p[i] * dx; m2 += x[i] * x[i] * p[i] * dx; } return { e, fm: m1, fv: m2 - m1 * m1 }; });
  check(Math.abs(m.fm - m.e.mean) < 0.02 && Math.abs(m.fv - m.e.variance) < 0.01, 'sde-simulator: Fokker-Planck mean and variance match OU exact (' + m.fm.toFixed(4) + ', ' + m.fv.toFixed(4) + ')');
  await ex('Geometric Brownian motion (a share price)');
  check((await txt('.ss-status')).includes('agrees'), 'sde-simulator: GBM agrees with e^(mu t)');
  await ex('Broken: Euler explodes on dX = −X³ dt + noise');
  check((await txt('.ss-status')).includes('Most paths were lost'), 'sde-simulator: Euler explosion flagged');
  await ex('Broken: CIR with noise too big (Feller condition fails)');
  check((await txt('.ss-facts')).includes('Paths lost'), 'sde-simulator: CIR invalid paths counted');
  await ex('Double-well: noise-driven hopping');
  const sd = await page.evaluate(() => { const s = window.__ss.sim, K = s.times.length - 1; const v = Array.from(s.X[K]); return v.filter((x) => x > 0).length / v.length; });
  check(sd > 0.2 && sd < 0.8, 'sde-simulator: double well splits paths between both wells (' + sd + ')');
  await page.click('.ss .ss-conv'); await page.waitForTimeout(3500);
  const r = await page.evaluate(() => window.__ssconv);
  check(r && r.emOrder > 0.35 && r.emOrder < 0.7 && r.milOrder > 0.8, 'sde-simulator: strong orders ~0.5 and ~1 (' + (r && [r.emOrder, r.milOrder]) + ')');
  await page.fill('.ss .ss-a', 'zz*x'); await page.waitForTimeout(600);
  check((await txt('.ss-err')).includes('"zz"') && !(await page.textContent('.ss')).includes('NaN'), 'sde-simulator: unknown letter gives a friendly message');
};
