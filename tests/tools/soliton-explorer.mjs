// #T1370 Soliton explorer
export const path = '/science/soliton-explorer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/soliton-explorer/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.se .se-ex', { label }); await page.waitForTimeout(2500); };
  // KdV two-soliton collision: solver matches the exact solution to 1e-3 and mass stays at 2(k1+k2) = 5
  await ex('KdV: two solitons pass through and come out shifted');
  const e = await page.evaluate(() => window.__se.err); check(e < 2e-3, 'soliton-explorer: KdV two-soliton solver error vs exact is ' + e);
  const m = await page.evaluate(() => window.__se.kdv.mass()); check(Math.abs(m - 5) < 1e-3, 'soliton-explorer: KdV mass 2(k1+k2) = 5 (' + m + ')');
  check((await txt('.se-facts')).includes('2.146'), 'soliton-explorer: predicted collision shift +2.146 shown');
  // 6 sech^2: predicts two solitons of heights 8 and 2
  await ex('KdV: a 6 sech²(x) hump splits into two solitons (heights 8 and 2)');
  const pr = await page.evaluate(() => window.__se.pred.map((p) => p.height));
  check(pr.length === 2 && Math.abs(pr[0] - 8) < 0.01 && Math.abs(pr[1] - 2) < 0.01, 'soliton-explorer: 6 sech^2 predicts heights ' + pr.map((v) => v.toFixed(3)).join(' and '));
  // single KdV soliton: error tiny
  await ex('KdV: one soliton, speed = 2 × height');
  const e1 = await page.evaluate(() => window.__se.err); check(e1 < 1e-4, 'soliton-explorer: KdV single soliton error ' + e1);
  // NLS soliton conserves mass 2 eta
  await ex('NLS: one bright soliton drifts without changing shape');
  const nm = await page.evaluate(() => window.__se.nls.mass()); check(Math.abs(nm - 2) < 1e-6, 'soliton-explorer: NLS soliton mass is 2 eta = 2 (' + nm + ')');
  // sine-Gordon kink pair energy 2 x 8 gamma
  await ex('Sine-Gordon: a kink and an antikink pass through each other');
  check((await txt('.se-facts')).includes('18.47'), 'soliton-explorer: two kinks at v = 0.5 carry energy 18.475');
  // broken: step has no solitons (no predicted soliton count) and a bad formula
  await ex('Broken: a KdV step has no solitons, only a spreading wave train');
  check((await txt('.se-why')).includes('Broken case'), 'soliton-explorer: broken example is labelled');
  await page.fill('.se-typed', 'bogus(x)'); await page.waitForTimeout(900);
  check(!(await page.$eval('.se-err', (el) => el.hidden)), 'soliton-explorer: bad formula shows a friendly message');
  check(!(await txt('.se-status')).includes('NaN'), 'soliton-explorer: no NaN on screen');
};
