// #T1610 Circle inversion
export const path = '/science/circle-inversion/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/circle-inversion/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.ci ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.ci .ci-ex', { label }); await page.waitForTimeout(500); };
  const S = () => page.evaluate(() => ({ c: window.__ci.S.circles.map((x) => x.c), l: window.__ci.S.lines.map((x) => x.l) }));
  const at = async (wx, wy) => page.evaluate(([x, y]) => { const v = window.__ci.view, r = document.querySelector('.ci .ci-cv').getBoundingClientRect(), W = r.width, k = r.width / (window.innerWidth > 0 ? r.width : 1); void k; const cw = document.querySelector('.ci .ci-cv').width / Math.min(2, window.devicePixelRatio || 1); const sx = r.width / cw; return [r.left + (W / sx / 2 + (x - v.cx) * v.sc) * sx, r.top + ((r.height / sx) / 2 - (y - v.cy) * v.sc) * sx]; }, [wx, wy]);
  const tap = async (wx, wy) => { await page.locator('.ci .ci-cv').scrollIntoViewIfNeeded(); const [x, y] = await at(wx, wy); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150); };
  // circle (centre 1.6, 0.3; radius 0.7) in the unit circle: power 2.16, image radius 0.7/2.16
  let s = await S(); check(Math.abs(s.c[1].r - 0.7 / 2.16) < 1e-6, 'circle-inversion: image radius 0.7/2.16 = 0.3241 (' + s.c[1].r + ')');
  await page.evaluate(() => window.__ci.setInv(0, 0)); await page.locator('.ci .ci-cv').scrollIntoViewIfNeeded();
  await page.selectOption('.ci .ci-ex', { label: 'A circle becomes a circle' });
  await tap(2, 0); await page.waitForTimeout(100);
  const hv = await txt('.ci-hover'); check(hv.includes('(0.500, 0)') && hv.includes('product = 1'), 'circle-inversion: point (2,0) goes to (0.5,0), product 1: ' + hv);
  await tap(0, 0); const h0 = await txt('.ci-hover'); check(h0.includes('no image'), 'circle-inversion: centre has no image: ' + h0);
  // line to circle
  await ex('A line becomes a circle through the centre'); s = await S(); check(s.c.length === 1 && Math.abs(s.c[0].r - 0.5) < 1e-6 && s.l.length === 1, 'circle-inversion: line y = 1 gives circle of radius 0.5');
  await ex('A circle through the centre becomes a line'); s = await S(); check(s.l.length === 1 && (await txt('.ci-verdict')).includes('straight line'), 'circle-inversion: circle through O gives a line: ' + await txt('.ci-verdict'));
  await ex('A line through the centre stays put'); check((await txt('.ci-verdict')).includes('own image'), 'circle-inversion: line through O is its own image');
  await ex('A circle at right angles to the inversion circle is its own image'); s = await S(); check(Math.abs(s.c[0].r - s.c[1].r) < 1e-6 && Math.abs(s.c[0].cx - s.c[1].cx) < 1e-6, 'circle-inversion: orthogonal circle is fixed');
  await ex('A square grid becomes two families of circles'); s = await S(); check(s.c.length > 20, 'circle-inversion: grid gives circles (' + s.c.length + ')');
  await ex('A square becomes four circular arcs'); check((await txt('.ci-verdict')).includes('four circular arcs'), 'circle-inversion: square gives arcs');
  // gasket
  await ex('Apollonian gasket (−1, 2, 2, 3)'); check((await txt('.ci-facts')).includes('every circle'), 'circle-inversion: gasket has whole-number curvatures');
  await tap(0, 2 / 3); const g = await txt('.ci-hover'); check(g.includes('curvature 3,'), 'circle-inversion: tap reads curvature 3: ' + g);
  check((await txt('.ci-dout')).includes('k4 = 3'), 'circle-inversion: Descartes (-1,2,2) gives 3: ' + await txt('.ci-dout'));
  await page.fill('.ci .ci-k1', '2'); await page.fill('.ci .ci-k2', '3'); await page.fill('.ci .ci-k3', '6'); check((await txt('.ci-dout')).includes('23') && (await txt('.ci-dout')).includes('−1'), 'circle-inversion: Descartes (2,3,6) gives 23 or -1: ' + await txt('.ci-dout'));
  await page.fill('.ci .ci-k1', '-1'); await page.fill('.ci .ci-k2', '1'); await page.fill('.ci .ci-k3', '1'); check((await txt('.ci-dout')).includes('No real k4'), 'circle-inversion: Descartes (-1,1,1) has no answer');
  await ex('Apollonian gasket (−6, 10, 15, 19)'); check((await txt('.ci-facts')).includes('-6, 10, 15, 19'), 'circle-inversion: second root');
  await ex('A gasket inverted in a circle is another gasket'); check(await page.evaluate(() => window.__ci.S.gas.img === true), 'circle-inversion: image of gasket drawn');
  // Steiner
  await ex('Steiner chain that closes (6 circles)'); check((await txt('.ci-verdict')).includes('chain closes'), 'circle-inversion: 6-circle chain closes: ' + await txt('.ci-verdict'));
  check((await txt('.ci-facts')).includes('exactly 1'), 'circle-inversion: exactly one turn');
  await ex('Broken: a Steiner chain that does not close'); check((await txt('.ci-verdict')).includes('does not close') && (await txt('.ci-facts')).includes('1.224'), 'circle-inversion: 7 circles wind 1.224 turns: ' + await txt('.ci-verdict'));
  await page.click('.ci .ci-snap'); await page.waitForTimeout(300); check((await txt('.ci-verdict')).includes('chain closes'), 'circle-inversion: snapping closes the chain: ' + await txt('.ci-verdict'));
  // Pappus and Ford
  await ex('Pappus chain in an arbelos'); check((await txt('.ci-facts')).includes('0.19780'), 'circle-inversion: Pappus circle 3 has height 0.19780 = 3 diameters');
  await ex('Ford circles'); check((await txt('.ci-facts')).includes('18 of 18'), 'circle-inversion: Ford neighbours all touch');
  await tap(0.5, 0.125); const f = await txt('.ci-hover'); check(f.includes('1/2'), 'circle-inversion: tap Ford circle 1/2: ' + f);
  // broken
  await ex('Broken: Descartes with no fourth circle'); check((await txt('.ci-verdict')).includes('No real fourth circle'), 'circle-inversion: broken Descartes');
  await ex('Broken: a shape through the centre'); check((await txt('.ci-verdict')).includes('no image'), 'circle-inversion: square through O flagged: ' + await txt('.ci-verdict'));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ci .ci-png')]); check(dl.suggestedFilename().endsWith('.png'), 'circle-inversion: PNG download');
};
