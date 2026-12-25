// #T1371 Dynamical billiards
export const path = '/science/dynamical-billiards/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/dynamical-billiards/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.db .db-ex', { label }); await page.waitForTimeout(1800); };
  // default stadium: chaotic, positive Lyapunov exponent shown
  check((await txt('.db-facts')).includes('Lyapunov') && (await txt('.db-status')).includes('Chaotic'), 'dynamical-billiards: default stadium orbit is flagged chaotic');
  // circle pentagram closes: after 5 bounces we are back at the start
  await ex('Circle: a pentagram (closes after 5 bounces)');
  const closed = await page.evaluate(() => { const r = window.__db.runs[0].o; const P = window.__db.table.P; const d = Math.abs(r.s[5] - r.s[0]); return Math.min(d, P - d) / P; });
  check(closed < 1e-8, 'dynamical-billiards: circle with rotation number 2/5 closes after 5 bounces (' + closed + ')');
  check((await txt('.db-facts')).includes('0.4'), 'dynamical-billiards: rotation number 0.4 shown');
  // ellipse caustic: the product of focal distances is shown and a caustic kind named
  await ex('Ellipse: an orbit with a hyperbola caustic');
  check((await txt('.db-facts')).includes('hyperbolic caustic'), 'dynamical-billiards: ellipse orbit between the foci has a hyperbolic caustic');
  await ex('Ellipse: an orbit with an elliptical caustic');
  check((await txt('.db-facts')).includes('elliptical caustic'), 'dynamical-billiards: ellipse orbit outside the foci has an elliptical caustic');
  // broken: rectangle corner stops the orbit
  await ex('Broken: a rectangle has corners');
  check((await txt('.db-status')).includes('corner'), 'dynamical-billiards: rectangle orbit stops at a corner with a message');
  // broken: reverse a chaotic orbit
  await ex('Broken: reverse a chaotic orbit and it does not come back');
  check((await txt('.db-status')).includes('misses the start'), 'dynamical-billiards: reversed stadium run misses the start');
  // typed shape: a bad formula gives a friendly message, a good one builds
  await page.selectOption('.db .db-shape', 'typed'); await page.waitForTimeout(500);
  await page.fill('.db .db-typed', 'foo(t)'); await page.waitForTimeout(700);
  check(!(await page.$eval('.db-err', (e) => e.hidden)), 'dynamical-billiards: bad formula shows a message');
  await page.fill('.db .db-typed', '1+0.2*cos(3*t)'); await page.waitForTimeout(900);
  check(await page.$eval('.db-err', (e) => e.hidden), 'dynamical-billiards: good formula clears the message');
  // periodic orbit button
  await page.selectOption('.db .db-shape', 'ellipse'); await page.waitForTimeout(500); await page.click('.db-period'); await page.waitForTimeout(600);
  check((await txt('.db-facts')).includes('Periodic orbit'), 'dynamical-billiards: finds a periodic orbit in the ellipse');
};
