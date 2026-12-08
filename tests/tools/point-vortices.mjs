// #T1630 Point vortices
export const path = '/science/point-vortices/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/point-vortices/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.pv .pv-ex', { label }); await page.waitForTimeout(300); await page.evaluate(() => window.__pv.stop()); };
  const adv = (T) => page.evaluate((T) => { window.__pv.advance(T); return window.__pv.t; }, T);
  // pair translates at G/(2 pi d)
  await ex('A pair that travels (equal and opposite)'); const p0 = await page.evaluate(() => window.__pv.x[0]); const tb = await page.evaluate(() => window.__pv.t); const t1 = await adv(4); const p1 = await page.evaluate(() => window.__pv.x[0]);
  // the tool may do less than asked in one go (step budget); the clock it shows is the truth
  const el = t1 - tb; check(el > 1 && Math.abs(Math.abs(p1 - p0) / el - 1 / (2 * Math.PI)) < 2e-4, 'point-vortices: pair speed is G/(2 pi d) = 0.1592 (' + Math.abs(p1 - p0) / el + ')');
  // conserved quantities stay put in the chaotic four
  await ex('Four vortices: chaos'); await adv(20);
  const last = await page.evaluate(() => window.__pv.series.at(-1)); check(last.H < 1e-8 && last.P < 1e-8, 'point-vortices: four vortices keep H and impulse to 1e-8 (' + last.H + ', ' + last.P + ')');
  check(await page.evaluate(() => !!window.__pv.twin) && (await page.evaluate(() => window.__pv.series.at(-1).sep)) > 1e-8, 'point-vortices: the twin has drifted apart from 1e-9');
  // collapse stops at t = 1
  await ex('Broken: three vortices collapse in finite time'); await adv(0.9); await adv(0.2); await page.waitForTimeout(200);
  const col = await page.evaluate(() => ({ f: window.__pv.frozen, t: window.__pv.t })); check(col.f && Math.abs(col.t - 1) < 1e-3 && (await txt('.pv-status')).includes('Collision'), 'point-vortices: collapse is caught at t = 1 (' + col.t + ')');
  // ring of 8 breaks, ring of 6 does not
  const dev = async () => page.evaluate(() => { const x = window.__pv.x, y = window.__pv.y; return Math.max(...x.map((v, i) => Math.abs(Math.hypot(v, y[i]) - 1))); });
  await ex('Six vortices on a ring (still stable)'); await adv(30); await adv(30); check((await dev()) < 0.02, 'point-vortices: ring of 6 stays on its ring (' + (await dev()) + ')');
  await ex('Broken: a ring of eight breaks up'); for (let i = 0; i < 8; i++) await adv(8); check((await dev()) > 0.1, 'point-vortices: ring of 8 comes apart (' + (await dev()) + ')');
  // fixed big step drifts H and is flagged
  await ex('Broken: a close pass with a step that is too big'); for (let i = 0; i < 6; i++) await adv(5);
  check((await page.evaluate(() => window.__pv.series.at(-1).H)) > 1e-4 || (await page.evaluate(() => window.__pv.frozen)), 'point-vortices: step 0.1 loses the Hamiltonian or stops');
  // street speed
  await ex('Kármán street, h/a = 0.281'); const sx0 = await page.evaluate(() => window.__pv.x.reduce((a, b) => a + b, 0)); await adv(5); const sx1 = await page.evaluate(() => window.__pv.x.reduce((a, b) => a + b, 0));
  check(Math.abs((sx1 - sx0) / 16 / 5 - 0.5 * Math.tanh(Math.PI * 0.281)) < 5e-3, 'point-vortices: street moves at (G/2a) tanh(pi h/a) = 0.354');
  // adding a vortex by tap
  await ex('A pair that circles (equal strengths)'); await page.selectOption('.pv .pv-tool', 'add'); await page.locator('.pv-main').scrollIntoViewIfNeeded(); const box = await page.locator('.pv-main').boundingBox(); await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.2); await page.waitForTimeout(200);
  check((await page.evaluate(() => window.__pv.nV)) === 3, 'point-vortices: a tap adds a vortex');
  check(!(await page.textContent('.pv')).includes('NaN'), 'point-vortices: no NaN on the page');
};
