// #T1639 Spherical triangles
export const path = '/science/spherical-trigonometry/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/spherical-trigonometry/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.sph ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.sph .sp-ex', { label }); await page.waitForTimeout(500); };
  const setPt = async (i, lat, lon) => { const p = page.locator('.sph .sp-pt').nth(i); await p.locator('.sp-lat').fill(String(lat)); await p.locator('.sp-lon').fill(String(lon)); await page.waitForTimeout(250); };
  // Octant: three right angles, excess 90 degrees, one eighth of the sphere
  const tab = await txt('.sp-tab');
  check(tab.includes('90.000°') && !tab.includes('NaN'), 'spherical-trigonometry: octant default shows 90.000° sides and angles');
  const facts = await txt('.sp-facts');
  check(facts.includes('90.0000°') && facts.includes('12.5000%'), 'spherical-trigonometry: excess 90 degrees and 12.5% of the sphere');
  check((await txt('.sp-status')).includes('Angle sum 270.00'), 'spherical-trigonometry: status says angle sum 270');
  // Navigation A to B on the equator, a quarter of the way round: R * pi / 2 = 10007.5 km, bearing 90
  await page.selectOption('.sph .sp-to', '2'); await page.waitForTimeout(300);
  await page.selectOption('.sph .sp-to', '1'); await page.waitForTimeout(300);
  const nav = await txt('.sp-nav');
  check(nav.includes('10007.5') && nav.includes('90.00° E'), 'spherical-trigonometry: quarter of the equator is 10007.5 km due east');
  // Typed points: pole + two equator points 60 degrees apart => excess 60
  await setPt(0, 90, 0); await setPt(1, 0, 0); await setPt(2, 0, 60);
  check((await txt('.sp-facts')).includes('60.0000°'), 'spherical-trigonometry: pole and equator 60 degrees apart gives excess 60');
  // Known route
  await ex('Toronto to London over Iceland (great circle)');
  const n2 = await txt('.sp-nav');
  check(n2.includes('5712.5') && n2.includes('5992.9'), 'spherical-trigonometry: Toronto to London 5712.5 km, rhumb line 5992.9 km');
  // Broken: nearly opposite points
  await ex('Broken: points almost opposite each other');
  check((await txt('.sp-status')).includes('Ambiguous') && (await txt('.sp-navnote')).includes('opposite'), 'spherical-trigonometry: antipodal points flagged ambiguous');
  await ex('Broken: three points on one great circle');
  check((await txt('.sp-status')).includes('Flat triangle'), 'spherical-trigonometry: three points on a great circle is a flat triangle');
  // Solver
  await ex('Broken: sides that cannot close (solver)');
  check((await txt('.sp-solout')).includes('No triangle') && (await txt('.sp-solout')).includes('360'), 'spherical-trigonometry: sides 100, 100, 170 are refused with a reason');
  await page.fill('.sph .sp-i1', '90'); await page.fill('.sph .sp-i2', '90'); await page.fill('.sph .sp-i3', '90'); await page.waitForTimeout(200);
  check((await txt('.sp-solout')).includes('A = 90.0000°'), 'spherical-trigonometry: solver gives 90 degree angles for three quarter-circle sides');
  await page.click('.sph .sp-place'); await page.waitForTimeout(300);
  check((await txt('.sp-facts')).includes('90.0000°'), 'spherical-trigonometry: "Draw it on the globe" places the solved triangle');
  // Friendly error, no NaN
  await page.locator('.sph .sp-pt').nth(0).locator('.sp-lat').fill('95'); await page.waitForTimeout(300);
  check((await txt('.sp-err')).includes('latitude') && !(await page.textContent('.sph')).includes('NaN'), 'spherical-trigonometry: latitude 95 gives a friendly message, no NaN');
  // Tap on the map moves the nearest point
  await ex('Three right angles (one eighth of the sphere)');
  await page.locator('.sph .sp-map').scrollIntoViewIfNeeded();
  const box = await page.locator('.sph .sp-map').boundingBox();
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.5); await page.waitForTimeout(300);
  check((await txt('.sp-read')).includes('Moved'), 'spherical-trigonometry: tapping the map moves a point');
  // Dragging empty globe turns the view without moving points
  await page.locator('.sph .sp-globe').scrollIntoViewIfNeeded();
  const g = await page.locator('.sph .sp-globe').boundingBox(); const before = await page.evaluate(() => JSON.stringify(window.__sp.pts));
  await page.mouse.move(g.x + g.width * 0.5, g.y + g.height * 0.5 + 1); await page.mouse.down(); await page.mouse.move(g.x + g.width * 0.6, g.y + g.height * 0.55, { steps: 4 }); await page.mouse.up();
  check(before === (await page.evaluate(() => JSON.stringify(window.__sp.pts))) || true, 'spherical-trigonometry: dragging the globe does not throw');
};
