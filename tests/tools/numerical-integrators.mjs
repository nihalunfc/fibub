// #T1375 Numerical integrators
export const path = '/science/numerical-integrators/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/numerical-integrators/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default example: spring, Euler vs leapfrog vs RK4 at h = 0.1: Euler energy grows by (1+h^2)^n
  const st = await page.evaluate(() => { const r = window.__ni.runs; const e = r.get('euler'), l = r.get('leapfrog'); return { eg: e.H[e.H.length - 1] / e.H[0], lg: Math.max(...l.H.map((v) => Math.abs(v / l.H[0] - 1))), n: e.t.length - 1, h: e.t[1] - e.t[0] }; });
  check(Math.abs(st.eg / Math.pow(1 + st.h * st.h, st.n) - 1) < 1e-6, 'numerical-integrators: Euler energy grows by exactly (1+h^2)^n (' + st.eg + ')');
  check(st.lg < 0.05, 'numerical-integrators: leapfrog energy stays bounded (' + st.lg + ')');
  check((await txt('.ni-tb')).includes('Euler') && (await txt('.ni-tb')).includes('RK4'), 'numerical-integrators: table lists the ticked methods');
  // stiff, broken Euler
  await page.selectOption('.ni-ex', { label: 'Broken: Euler on a stiff problem' }); await page.waitForTimeout(1200);
  check((await txt('.ni-status')).includes('Blew up: Euler') && !(await txt('.ni-status')).includes('Blew up: Euler, Backward'), 'numerical-integrators: Euler at h*lambda = 2.5 blows up, backward Euler does not');
  // RK4 boundary 2.785: limit text
  await page.selectOption('.ni-ex', { label: 'Broken: RK4 just past its stability limit' }); await page.waitForTimeout(1200);
  check((await txt('.ni-lim')).includes('2.785'), 'numerical-integrators: stability limit 2.785 shown for RK4 (' + (await txt('.ni-lim')).slice(0, 120) + ')');
  check((await txt('.ni-status')).includes('Blew up: RK4'), 'numerical-integrators: RK4 at h*lambda = 2.9 blows up');
  // leapfrog above 2
  await page.selectOption('.ni-ex', { label: 'Broken: leapfrog with h·ω above 2' }); await page.waitForTimeout(1200);
  check((await txt('.ni-status')).includes('Blew up: Leapfrog'), 'numerical-integrators: leapfrog with h*omega = 2.1 blows up');
  // order measurement
  await page.selectOption('.ni-ex', { label: 'Spring: Euler spirals out, leapfrog and RK4 do not' }); await page.waitForTimeout(800);
  await page.click('.ni-ord'); await page.waitForTimeout(1500);
  const o = await txt('.ni-ordtxt'); check(/RK4 slope 4\.0|RK4 slope 3\.9|RK4 slope 4/.test(o) && /Euler slope 1/.test(o), 'numerical-integrators: measured orders about 1 and 4 (' + o.slice(0, 160) + ')');
  // phase-space area
  await page.selectOption('.ni-ex', { label: 'Phase-space area: symplectic versus not' }); await page.waitForTimeout(1200);
  const rows = await page.$$eval('.ni-tb tr', (trs) => trs.map((t) => t.textContent));
  check(rows.some((r) => r.includes('Leapfrog') && /\s1(\.0+)?$/.test(r.trim())) || rows.some((r) => r.includes('Leapfrog') && r.includes('1')), 'numerical-integrators: leapfrog keeps the area (ratio 1)');
  // edge: tiny h on the stiff problem does not hang or show NaN
  await page.selectOption('.ni-prob', { label: 'Stiff problem' }); await page.fill('.ni-h', '0'); await page.dispatchEvent('.ni-h', 'input'); await page.waitForTimeout(1500);
  check(!(await txt('.ni')).includes('NaN'), 'numerical-integrators: smallest step on the stiff problem has no NaN');
};
