// #T1903 Triangle centres
export const path = '/science/triangle-centres/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/triangle-centres/`); await page.waitForTimeout(2500);
  const T = () => page.evaluate(() => { const t = window.__tc.tri; const c = t.centres; return { O: c.O?.p, H: c.H?.p, G: c.G?.p, I: c.I?.p, N: c.N?.p, R: t.R, r: t.r, kind: t.kind, deg: t.degenerate, fermat: t.fermat && { v: t.fermat.atVertex, p: t.fermat.p } }; });
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const pick = async (v) => { await page.selectOption('.tc .tc-ex', v); await page.waitForTimeout(300); };
  // right 3-4-5
  await pick('right'); let t = await T();
  check(t.kind === 'right' && near(t.R, 2.5) && near(t.r, 1) && near(t.O[0], 0) && near(t.O[1], 0) && near(t.H[0], -2) && near(t.H[1], -1.5), 'triangle-centres: 3-4-5 right triangle has R 2.5, r 1, circumcentre mid-hypotenuse, orthocentre at the right angle');
  const rows = await page.$$eval('.tc .tc-tab tbody tr', (r) => r.map((x) => x.textContent));
  check(rows.length === 14 && rows.some((x) => x.startsWith('X(3)') && x.includes('Circumcentre')) && !rows.join().includes('NaN'), 'triangle-centres: table lists 14 centres with X(n) numbers and no NaN');
  const facts = await page.textContent('.tc .tc-facts');
  check(facts.includes('(equal)') && facts.includes('Circumradius R2.5'), "triangle-centres: Euler's R(R - 2r) matches OI squared: " + facts.slice(0, 120));
  // drag corner C of scalene to the right: orthocentre follows
  await pick('scalene'); await page.locator('.tc .tc-cv').scrollIntoViewIfNeeded();
  const [x0, y0] = await page.evaluate(() => window.__tc.clientOf(-0.4, 3.2)), [x1, y1] = await page.evaluate(() => window.__tc.clientOf(1.5, 2.0));
  await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x1, y1, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200);
  const pts = await page.evaluate(() => window.__tc.pts);
  check(Math.abs(pts[2][0] - 1.5) < 0.2 && Math.abs(pts[2][1] - 2.0) < 0.2, 'triangle-centres: dragging corner C moves it (' + JSON.stringify(pts[2]) + ')');
  // obtuse: O and H leave the triangle
  await pick('obtuse'); t = await T();
  check(t.kind === 'obtuse' && (await page.textContent('.tc .tc-msg')).includes('outside') && t.O[1] > 5 === false, 'triangle-centres: obtuse example says O and H are outside');
  const outside = await page.evaluate(() => { const t = window.__tc.tri; const b = (p) => { const d = (t.B[1] - t.C[1]) * (t.A[0] - t.C[0]) + (t.C[0] - t.B[0]) * (t.A[1] - t.C[1]); const u = ((t.B[1] - t.C[1]) * (p[0] - t.C[0]) + (t.C[0] - t.B[0]) * (p[1] - t.C[1])) / d, v = ((t.C[1] - t.A[1]) * (p[0] - t.C[0]) + (t.A[0] - t.C[0]) * (p[1] - t.C[1])) / d; return Math.min(u, v, 1 - u - v) < 0; }; return [b(t.centres.O.p), b(t.centres.H.p), b(t.centres.I.p)]; });
  check(outside[0] && outside[1] && !outside[2], 'triangle-centres: obtuse: circumcentre and orthocentre outside, incentre inside');
  // Fermat at vertex for 130 degrees
  await pick('f130'); t = await T();
  check(t.fermat.v === 2 && near(t.fermat.p[0], 0.2), 'triangle-centres: angle over 120 degrees puts the Fermat point on the corner');
  await pick('f120'); t = await T(); check(t.fermat.v === 2, 'triangle-centres: exactly 120 degrees also puts it on the corner');
  // equilateral: Euler line undefined
  await pick('equi'); t = await T();
  check(near(t.R, 2 * t.r) && /O = G = H/.test(await page.textContent('.tc .tc-facts')) && (await page.textContent('.tc .tc-msg')).includes('Equilateral'), 'triangle-centres: equilateral has R = 2r and no Euler line');
  // collinear
  await pick('line'); t = await T();
  check(t.deg && (await page.textContent('.tc .tc-msg')).includes('on one line') && !(await page.textContent('.tc')).includes('NaN'), 'triangle-centres: collinear corners give a friendly message, no NaN');
  // typed corners + row tap
  await pick('scalene'); await page.locator('.tc .tc-det summary').click();
  await page.fill('.tc .tc-n[data-k="0"]', '0'); await page.fill('.tc .tc-n[data-k="1"]', '0'); await page.fill('.tc .tc-n[data-k="2"]', '4'); await page.fill('.tc .tc-n[data-k="3"]', '0'); await page.fill('.tc .tc-n[data-k="4"]', '0'); await page.fill('.tc .tc-n[data-k="5"]', '3');
  await page.waitForTimeout(200); t = await T();
  check(near(t.R, 2.5) && near(t.r, 1) && near(t.G[0], 4 / 3) && near(t.I[1], 1), 'triangle-centres: typed corners (0,0) (4,0) (0,3) give R 2.5, r 1, centroid (4/3, 1)');
  await page.locator('.tc .tc-tab tr[data-k="F"]').scrollIntoViewIfNeeded(); await page.click('.tc .tc-tab tr[data-k="F"]'); await page.waitForTimeout(150);
  check((await page.textContent('.tc .tc-sel')).includes('Fermat'), 'triangle-centres: tapping a table row explains that centre');
  await page.click('.tc [data-l="morley"]'); await page.click('.tc [data-l="napo"]'); await page.click('.tc [data-l="feu"]'); await page.click('.tc [data-l="more"]'); await page.click('.tc [data-l="fermat"]');
  check(await page.evaluate(() => { const c = document.querySelector('.tc .tc-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 128 || d[i + 1] < 128) n++; return n > 800; }), 'triangle-centres: canvas draws with all layers on');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.tc .tc-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'triangle-centres: PNG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.tc .tc-csv')]);
  check(d2.suggestedFilename().endsWith('.csv'), 'triangle-centres: CSV downloads');
};
