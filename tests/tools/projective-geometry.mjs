// #T1904 Projective geometry
export const path = '/science/projective-geometry/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/projective-geometry/`); await page.waitForTimeout(2500);
  const R = () => page.evaluate(() => window.__pg.res);
  const mode = async (m) => { await page.click(`.pg .pg-modes [data-m="${m}"]`); await page.waitForTimeout(250); };
  const ex = async (i) => { await page.selectOption('.pg .pg-ex', String(i)); await page.waitForTimeout(250); };
  const msg = () => page.textContent('.pg .pg-msg');
  const nan = async () => !(await page.textContent('.pg')).includes('NaN');
  // Pascal
  let r = await R(); check(r.off < 1e-9 && /Collinearity error/.test(await msg()), 'projective-geometry: Pascal hexagon gives three collinear points (error ' + r.off + ')');
  await page.locator('.pg .pg-cv').scrollIntoViewIfNeeded();
  const [x0, y0] = await page.evaluate(() => window.__pg.clientOf(2)); await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + 25, y0 - 20, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200);
  r = await R(); check(r.off < 1e-9, 'projective-geometry: still collinear after dragging a point (' + r.off + ')');
  await ex(3); r = await R(); check(r.undefinedSide && /not defined/.test(await msg()) && await nan(), 'projective-geometry: two coincident points: side not defined, friendly message');
  // Brianchon
  await mode('brian'); r = await R(); check(r.off < 1e-9 && !r.atInf, 'projective-geometry: Brianchon diagonals concurrent (' + r.off + ')');
  await ex(2); r = await R(); check(r.atInf && /parallel/.test(await msg()), 'projective-geometry: parallel tangents put a corner at infinity');
  // Desargues
  await mode('desargues'); r = await R(); check(r.off < 1e-9 && !r.bad, 'projective-geometry: Desargues axis collinear (' + r.off + ')');
  await ex(1); r = await R(); check(r.inf.every(Boolean) && /at infinity/.test(await msg()), 'projective-geometry: equal scaling gives the line at infinity as axis');
  await ex(2); r = await R(); check(r.bad && await nan(), 'projective-geometry: centre on a side line is flagged');
  // Pappus
  await mode('pappus'); r = await R(); check(r.off < 1e-9, 'projective-geometry: Pappus line (' + r.off + ')');
  await ex(2); r = await R(); check(r.bad, 'projective-geometry: coincident points in Pappus flagged');
  // Cross ratio
  await mode('cross'); r = await R(); check(Math.abs(r.cr1 - r.cr2) < 1e-9 && Math.abs(r.cr1 - r.cr3) < 1e-9, `projective-geometry: cross ratio equal on three views (${r.cr1.toFixed(4)}, ${r.cr2.toFixed(4)}, ${r.cr3.toFixed(4)})`);
  await ex(1); r = await R(); check(Math.abs(r.cr1 + 1) < 1e-9 && Math.abs(r.cr2 + 1) < 1e-9, 'projective-geometry: harmonic example has cross ratio -1 on both lines (' + r.cr1 + ')');
  await ex(2); r = await R(); check(r.inf >= 1 && Math.abs(r.cr1 - r.cr2) < 1e-6, 'projective-geometry: ray parallel to second line: point at infinity, same cross ratio (' + r.cr1.toFixed(4) + ' vs ' + r.cr2.toFixed(4) + ')');
  await ex(3); r = await R(); check(await nan() && /undefined|denominator/.test(await msg()), 'projective-geometry: coincident points: cross ratio undefined, no NaN shown: ' + (await msg()).slice(0, 80));
  // Horizon
  await mode('horizon'); r = await R(); check(Math.abs(r.horizonY - 4 * Math.tan(15 * Math.PI / 180)) < 1e-9 && Math.abs(r.v1[1] - r.horizonY) < 1e-9, 'projective-geometry: vanishing point is on the horizon');
  await ex(3); check(/stay parallel/.test(await msg()), 'projective-geometry: rails across the view stay parallel');
  await ex(4); check(/no horizon/.test(await msg()), 'projective-geometry: straight down has no horizon');
  // Homography
  await mode('homog'); r = await R(); check(!r.singular && Math.max(...r.err) < 1e-6 && Math.abs(r.H[2][2] - 1) < 1e-12, 'projective-geometry: homography sends 4 corners to 4 corners (' + Math.max(...r.err).toExponential(1) + ')');
  const px = await page.evaluate(() => { const c = document.querySelector('.pg .pg-cd'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let dark = 0, red = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60) dark++; if (d[i] > 190 && d[i + 1] < 120 && d[i + 2] < 60) red++; } return { dark, red }; });
  check(px.dark > 800 && px.red > 100, 'projective-geometry: rectified board drawn (' + JSON.stringify(px) + ')');
  check((await page.textContent('.pg .pg-mat')).includes('determinant'), 'projective-geometry: matrix shown');
  await ex(2); r = await R(); check(r.singular && /singular/.test(await msg()) && await nan(), 'projective-geometry: three collinear corners: singular, friendly message');
  await ex(3); r = await R(); check(r.twisted || r.flipped, 'projective-geometry: bow-tie corners flagged');
  // Duality
  await mode('dual'); r = await R(); check(r.off < 1e-9 && r.pole, 'projective-geometry: polars of points on a line pass through the pole (' + r.off + ')');
  await ex(2); r = await R(); check(r.centreOnLine && /infinity/.test(await msg()), 'projective-geometry: line through the centre has its pole at infinity');
  await ex(3); r = await R(); check(r.l1centre && /line at infinity/.test(await msg()), 'projective-geometry: centre point has the line at infinity as polar');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pg .pg-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'projective-geometry: PNG downloads');
};
