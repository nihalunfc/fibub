// #T1509 Replicator dynamics
export const path = '/science/replicator-dynamics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/replicator-dynamics/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default hawk-dove: mixed rest point 50 % hawks, stable ESS
  const r = await txt('.rd-rest');
  check(r.includes('Hawk 50 %') && r.includes('stable node') && r.includes('ESS'), `rd: hawk-dove mixed point at 50 % is a stable ESS (${r.slice(0, 120)})`);
  // rock-paper-scissors: neutral centre, spiral in, spiral out
  await page.selectOption('.rd-ex', { label: 'Rock-paper-scissors, neutral cycles' }); await page.waitForTimeout(400);
  check((await txt('.rd-rest')).includes('centre (neutral cycles)'), 'rd: neutral RPS centre');
  await page.selectOption('.rd-ex', { label: 'Rock-paper-scissors, spiral in' }); await page.waitForTimeout(400);
  const spi = await txt('.rd-rest'); check(spi.includes('stable spiral') && spi.includes('ESS'), 'rd: win +2 loss -1 is a stable spiral and an ESS');
  const end = await page.evaluate(() => window.__rd.paths[0].x.at(-1)); check(end.every((v) => Math.abs(v - 1 / 3) < 0.01), `rd: path reaches the centre (${end.map((v) => v.toFixed(3))})`);
  await page.selectOption('.rd-ex', { label: 'Rock-paper-scissors, spiral out' }); await page.waitForTimeout(400);
  check((await txt('.rd-rest')).includes('unstable spiral'), 'rd: win +1 loss -2 is an unstable spiral');
  // broken: Euler drift of x1 x2 x3
  await page.selectOption('.rd-ex', { label: 'Broken: Euler destroys the neutral cycles' }); await page.waitForTimeout(500);
  const f = await txt('.rd-facts'); check(f.includes('0.03') && /×10\^−?\d/.test(f), `rd: Euler loses the conserved product (${f.slice(0, 120)})`);
  // broken: all payoffs equal
  await page.selectOption('.rd-ex', { label: 'Broken: all payoffs equal' }); await page.waitForTimeout(400);
  check((await txt('.rd-note')).includes('degenerate') && !(await txt('.rd')).includes('NaN'), 'rd: equal payoffs reported as degenerate, no NaN');
  // Moran: neutral drift gives 1/N and PD favours the defector
  await page.selectOption('.rd-ex', { label: 'Prisoner\'s dilemma' }); await page.waitForTimeout(400);
  await page.fill('.rd-w', '0.3'); await page.click('.rd-moran'); await page.waitForTimeout(500);
  const m = await txt('.rd-mfacts'); check(m.includes('29.79') || m.includes('29.8'), `rd: Moran lone defector fixation 29.8 % (${m.slice(0, 160)})`);
  await page.fill('.rd-N', '1'); await page.click('.rd-moran'); check(await page.locator('.rd-err').isVisible(), 'rd: N = 1 gives a message');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'rd: fits 375 px');
};
