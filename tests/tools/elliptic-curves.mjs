// #T1339 Elliptic curves
export const path = '/science/elliptic-curves/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/elliptic-curves/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default: real curve y^2=x^3+x+1, one piece, j = 222.97
  check((await txt('.ec-out')).includes('P + Q = (') && (await txt('.ec-inv')).includes('real pieces: 1'), `elliptic-curves: real group law shown (${(await txt('.ec-out')).slice(0, 60)})`);
  // finite field example: 19 points
  await page.selectOption('.ec-ex', 'p17'); await page.waitForTimeout(500);
  const o = await txt('.ec-out');
  check(o.includes('#E(F_17) = 19') && o.includes('cyclic, Z/19') && o.includes('Hasse'), `elliptic-curves: y^2=x^3+2x+2 mod 17 has 19 points, cyclic (${o.slice(0, 80)})`);
  // multiples of G=(5,1)
  await page.selectOption('.ec-g', '5,1'); await page.waitForTimeout(300);
  check((await txt('.ec-out')).includes('2G = (6, 3)') && (await txt('.ec-out')).includes('3G = (10, 6)'), 'elliptic-curves: 2G = (6,3), 3G = (10,6)');
  // key exchange
  await page.selectOption('.ec-ex', 'dh17'); await page.waitForTimeout(500);
  const d = await txt('.ec-out');
  check(d.includes('They agree') && d.includes('(6, 3)') && d.includes('after 3 steps'), `elliptic-curves: key exchange agrees on (6,3) (${d.slice(0, 80)})`);
  // rational torsion
  await page.selectOption('.ec-ex', 'z7'); await page.waitForTimeout(500);
  check((await txt('.ec-out')).includes('cyclic, Z/7'), 'elliptic-curves: y^2=x^3-43x+166 has torsion Z/7');
  // broken: cusp, composite p, bad reduction
  await page.selectOption('.ec-ex', 'cusp'); await page.waitForTimeout(400);
  check((await txt('.ec-out')).includes('cusp') && (await txt('.ec-inv')).includes('singular'), 'elliptic-curves: cusp is flagged singular');
  await page.selectOption('.ec-ex', 'comp'); await page.waitForTimeout(400);
  check((await page.locator('.ec-err').isVisible()) && (await txt('.ec-err')).includes('not prime'), 'elliptic-curves: p = 15 refused with a message');
  await page.selectOption('.ec-ex', 'bad'); await page.waitForTimeout(400);
  check((await txt('.ec-out')).includes('Singular mod 2'), 'elliptic-curves: bad reduction mod 2 flagged');
  // junk input never shows NaN
  await page.fill('.ec-a', 'abc'); await page.waitForTimeout(300);
  check((await page.locator('.ec-err').isVisible()) && !(await txt('.ec')).includes('NaN'), 'elliptic-curves: junk gives a friendly message, no NaN');
  // research section: 37a and 11a, point count by baby-step giant-step
  await page.waitForTimeout(1500);
  const r = async () => ((await page.textContent('.ecr-out')) || '').replace(/\s+/g, ' ');
  await page.waitForFunction(() => !document.querySelector('.ecr-out').hidden, null, { timeout: 15000 });
  let ro = await r();
  check(ro.includes('Conductor N37') && ro.includes('trivial') || (ro.includes('Conductor N37') && ro.includes('order 1')), `elliptic-curves: research section shows 37a conductor 37, trivial torsion (${ro.slice(0, 120)})`);
  await page.selectOption('.ecr-preset', '11a'); await page.waitForTimeout(2500);
  ro = await r();
  check(ro.includes('Conductor N11') && ro.includes('order 5'), 'elliptic-curves: research 11a has conductor 11 and torsion of order 5');
  await page.selectOption('.ecr-preset', 'big'); await page.waitForTimeout(3000);
  ro = await r();
  check(ro.includes('baby-step') && ro.includes('satisfied'), 'elliptic-curves: research counts points mod 10^9+7 by baby-step giant-step inside the Hasse bound');
  await page.fill('.ecr-p', '15'); await page.waitForTimeout(2500);
  check((await page.locator('.ecr-err').isVisible()) && (await txt('.ecr-err')).includes('not a prime'), 'elliptic-curves: research p = 15 refused with a message');
  await page.screenshot({ path: `${OUT}elliptic-curves.png`, fullPage: true });
};
