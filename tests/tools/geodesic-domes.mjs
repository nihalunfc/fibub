// #T1905 Geodesic domes
export const path = '/science/geodesic-domes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/geodesic-domes/`); await page.waitForTimeout(2500);
  const G = () => page.evaluate(() => ({ v: window.__gd.sph.v, V: window.__gd.sph.verts.length, E: window.__gd.sph.edges.length, F: window.__gd.sph.faces.length, d: { v: window.__gd.dome.vertIds.length, e: window.__gd.dome.edgeIds.length, f: window.__gd.dome.faceIds.length, flat: window.__gd.dome.flat, cutEdges: window.__gd.dome.cutEdges, ratio: window.__gd.dome.ratio }, rows: window.__gd.rows, view: window.__gd.view }));
  const ex = async (v) => { await page.selectOption('.gd .gd-ex', v); await page.waitForTimeout(300); };
  let g = await G();
  check(g.v === 3 && g.V === 92 && g.E === 270 && g.F === 180 && g.V - g.E + g.F === 2, 'geodesic-domes: 3V icosahedron has 92 hubs, 270 struts, 180 panels, Euler 2');
  const r3 = g.rows.map((r) => r.count).join(',');
  check(r3.length > 0 && g.d.v > 0 && !(await page.textContent('.gd')).includes('NaN'), 'geodesic-domes: default 3/8 dome lists struts (' + r3 + ')');
  await ex('full'); g = await G();
  check(g.rows.map((r) => r.count).join() === '60,90,120' && Math.abs(g.rows[0].factor - 0.34862) < 5e-6 && Math.abs(g.rows[1].factor - 0.40355) < 5e-6, 'geodesic-domes: 3V chord factors 0.34862, 0.40355, 0.41241 with 60, 90, 120 struts');
  // radius scales the lengths
  await page.fill('.gd .gd-r', '5'); await page.waitForTimeout(200); g = await G();
  check(Math.abs(g.rows[0].len - 0.34862 * 5) < 1e-4, 'geodesic-domes: radius 5 gives strut A length 1.7431 (' + g.rows[0].len + ')');
  await page.fill('.gd .gd-al', '0.01'); await page.waitForTimeout(200); g = await G();
  check(Math.abs(g.rows[0].cutLen - (g.rows[0].len - 0.02)) < 1e-9, 'geodesic-domes: hub allowance shortens the cut length at both ends');
  await page.fill('.gd .gd-r', '-2'); await page.waitForTimeout(200);
  check(await page.locator('.gd .gd-err').isVisible() && !(await page.textContent('.gd')).includes('NaN'), 'geodesic-domes: negative radius gives a friendly message, no NaN');
  await page.fill('.gd .gd-r', '3'); await page.fill('.gd .gd-al', '0');
  // 4V half dome flat, 3V half not
  await ex('4v12'); g = await G(); check(g.d.flat && /flat/.test(await page.textContent('.gd .gd-msg')), 'geodesic-domes: 4V half sphere has a flat base');
  await ex('odd'); g = await G(); check(!g.d.flat && g.d.cutEdges > 0 && /not flat/.test(await page.textContent('.gd .gd-msg')), 'geodesic-domes: 3V half sphere is not flat (' + g.d.cutEdges + ' struts cross)');
  await page.check('.gd .gd-snap'); await page.waitForTimeout(250); g = await G();
  check(/no flat level/.test(await page.textContent('.gd .gd-msg')), 'geodesic-domes: snapping finds no flat level for 3V');
  await page.uncheck('.gd .gd-snap');
  // five-way hubs
  await ex('five'); g = await G(); check(g.v === 8 && g.V === 642 && /12/.test(await page.textContent('.gd .gd-facts')), 'geodesic-domes: 8V has 642 hubs and the page says 12 five-way hubs');
  // octahedron
  await ex('oct4'); g = await G(); check(g.V === 66 && g.E === 192 && g.F === 128, 'geodesic-domes: 4V octahedron 66 hubs, 192 struts, 128 panels');
  // dual and ball
  await ex('gold'); const f1 = await page.textContent('.gd .gd-facts'); check(/Pentagons12/.test(f1) && /Hexagons80/.test(f1), 'geodesic-domes: Goldberg dual of 3V has 12 pentagons and 80 hexagons: ' + f1.slice(0, 120));
  await ex('ball'); const f2 = await page.textContent('.gd .gd-facts'); check(/60/.test(f2) && /90/.test(f2) && /12 pentagons \+ 20 hexagons/.test(f2), 'geodesic-domes: soccer ball 60 corners, 90 edges, 12 pentagons + 20 hexagons');
  const ink = () => page.evaluate(() => { const c = document.querySelector('.gd .gd-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 140 && d[i + 1] < 140) n++; return n; });
  check(await ink() > 500, 'geodesic-domes: soccer ball is drawn');
  // drag rotates
  await ex('2v58'); const a = await ink(); await page.locator('.gd .gd-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.gd .gd-cv').boundingBox();
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await page.mouse.down(); await page.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.4, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200);
  check(a > 500 && await ink() > 500, 'geodesic-domes: dome drawn and still drawn after dragging to rotate');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.gd .gd-csv')]);
  const text = (await (await import('node:fs')).promises.readFile(await dl.path(), 'utf8'));
  check(dl.suggestedFilename().endsWith('.csv') && text.startsWith('type,chord_factor,count') && /^A,0\.54653/m.test(text), 'geodesic-domes: CSV cut list downloads with chord factor 0.54653 for 2V strut A: ' + text.split('\n')[1]);
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.gd .gd-png')]);
  check(d2.suggestedFilename().endsWith('.png'), 'geodesic-domes: PNG downloads');
};
