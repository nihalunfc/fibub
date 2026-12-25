// #T1629 Voronoi diagrams
export const path = '/science/voronoi-delaunay/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/voronoi-delaunay/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.vd .vd-ex', { label }); await page.waitForTimeout(500); };
  // default: Euler's count holds and every circle is empty
  const eul = await page.evaluate(() => { const C = window.__vd.C, n = window.__vd.pts.length; return { t: C.tris.length, want: 2 * n - 2 - C.hull.length, v: C.ec.violations }; });
  check(eul.t === eul.want && eul.v === 0, 'voronoi-delaunay: default points have 2n-2-h triangles and empty circles (' + eul.t + ')');
  // tapping adds a point
  await page.locator('.vd-main').scrollIntoViewIfNeeded(); const box = await page.locator('.vd-main').boundingBox(); const n0 = await page.evaluate(() => window.__vd.pts.length);
  await page.mouse.click(box.x + box.width * 0.93, box.y + box.height * 0.07); await page.waitForTimeout(200);
  check((await page.evaluate(() => window.__vd.pts.length)) === n0 + 1, 'voronoi-delaunay: a tap adds a point');
  // square grid: ties, 16 tie quads, and another order changes the edges
  await ex('Broken: a square grid (the triangulation is not unique)');
  check((await page.evaluate(() => window.__vd.C.ec.tieQuads)) === 16 && (await txt('.vd-status')).includes('not unique'), 'voronoi-delaunay: grid has 16 cocircular squares and says the triangulation is not unique');
  const e1 = await page.evaluate(() => JSON.stringify(window.__vd.C.edges)); let changed = false;
  for (let i = 0; i < 6 && !changed; i++) { await page.click('.vd-order'); await page.waitForTimeout(150); changed = (await page.evaluate(() => JSON.stringify(window.__vd.C.edges))) !== e1; }
  check(changed, 'voronoi-delaunay: another insertion order changes the diagonals');
  // collinear: no triangles
  await ex('Broken: points in a line');
  check((await page.evaluate(() => window.__vd.C.tris.length)) === 0 && (await txt('.vd-status')).includes('one line'), 'voronoi-delaunay: collinear points give no triangles');
  // Lloyd lowers the energy
  await ex('Lloyd relaxation: random to even'); await page.waitForTimeout(500);
  await page.click('.vd-lrun'); await page.waitForTimeout(5500);
  const h = await page.evaluate(() => window.__vd.hist);
  check(h.length > 5 && h[h.length - 1] < h[0] * 0.8 && h.every((v, i) => i === 0 || v <= h[i - 1] + 1e-12), 'voronoi-delaunay: Lloyd energy falls step by step (' + h[0] + ' to ' + h[h.length - 1] + ')');
  // taxicab ties
  await ex('Taxicab distance: borders become blocky');
  check((await page.evaluate(() => window.__vd.metric)) === 'L1' && (await txt('.vd-status')).includes('Taxicab'), 'voronoi-delaunay: taxicab example switches the metric');
  // power diagram swallow
  await ex('Broken: a heavy circle swallows a point');
  check((await txt('.vd-facts')).includes('Points with no cell'), 'voronoi-delaunay: power diagram reports points without a cell');
  const empty = await page.evaluate(() => window.__vd.C.cells.filter((c) => c.length < 3).length);
  check(empty >= 1, 'voronoi-delaunay: the swallowed point has an empty cell (' + empty + ')');
  // NN in MST
  await ex('Nearest neighbour graph and minimum spanning tree');
  check((await txt('.vd-facts')).includes('all in the tree') && (await txt('.vd-facts')).includes('yes'), 'voronoi-delaunay: nearest-neighbour edges are in the tree and the tree is in Delaunay');
};
