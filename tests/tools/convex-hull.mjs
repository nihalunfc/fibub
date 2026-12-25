// #T1961 Convex hull
export const path = '/science/convex-hull/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/convex-hull/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.ch-ex', String(i)); await page.waitForTimeout(400); };
  const row = async (name) => (await page.locator('.ch-cost tr', { hasText: name }).first().innerText()).replace(/\s+/g, ' ');
  const tests = async (name) => parseInt((await row(name)).replace(/,/g, '').match(/(\d+)\s+n/)?.[1] ?? '0');
  // default: 200 random points in a square
  const h0 = parseInt(await txt('.ch-fh')), n0 = parseInt(await txt('.ch-fn'));
  check(n0 === 200 && h0 >= 5 && h0 <= 30, `convex-hull: 200 random square points have a small hull (${h0} corners)`);
  check(h0 === (await page.evaluate(() => window.__ch.hull.length)), 'convex-hull: corner count matches the drawn hull');
  check((await page.locator('.ch-cost tr').count()) === 8, 'convex-hull: cost table lists 5 algorithms and 2 references');
  const px = await page.evaluate(() => { const c = document.querySelector('.ch-cv'); const d = c.getContext('2d').getImageData(0, 0, 360, 360).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 100 && d[i + 1] < 100) k++; return k; });
  check(px > 300, `convex-hull: points are painted (${px} dark pixels)`);
  // Jarvis does about n x h tests; monotone about n log n
  await page.selectOption('.ch-alg', 'jarvis'); await page.waitForTimeout(300);
  const tj = await tests('Gift wrapping'), nh = 200 * h0;
  check(tj > 0.9 * nh && tj < 1.1 * nh, `convex-hull: gift wrapping makes about n x h tests (${tj} vs ${nh})`);
  // steps
  const total = parseInt(await page.getAttribute('.ch-step', 'max'));
  check(total + 1 >= h0, `convex-hull: ${total + 1} animation steps recorded`);
  await page.fill('.ch-step', '0'); await page.dispatchEvent('.ch-step', 'input');
  check((await txt('.ch-note')).startsWith('Step 1 of'), `convex-hull: slider to step 1 (${(await txt('.ch-note')).slice(0, 60)})`);
  await page.click('.ch-next'); check((await txt('.ch-note')).startsWith('Step 2 of'), 'convex-hull: next button moves one step');
  await page.click('.ch-end'); check((await txt('.ch-note')).includes('tests in all'), 'convex-hull: show result ends the animation');
  // circle: h = n and Jarvis ~ n^2
  await ex(7); check((await txt('.ch-fh')) === '200', `convex-hull: 200 points on a circle are all corners (${await txt('.ch-fh')})`);
  const tc = await tests('Gift wrapping'); check(tc > 39000, `convex-hull: gift wrapping on a circle is about n squared (${tc})`);
  check((await tests('Monotone')) < 200 * 12, 'convex-hull: monotone chain stays near n log n on the circle');
  // Chan on a big disc beats Jarvis
  await ex(4); const tch = await tests('Chan'), tjv = await tests('Gift wrapping'); check(tch < tjv && tch > 0, `convex-hull: Chan ${tch} vs gift wrapping ${tjv} on 3,000 disc points`);
  // broken: all on a line
  await ex(8); check((await txt('.ch-fh')) === '2' && (await txt('.ch-warn')).includes('one line'), 'convex-hull: points on a line give 2 corners and a warning');
  check(!(await txt('.ch')).includes('NaN'), 'convex-hull: no NaN on a flat hull');
  // broken: repeated points
  await ex(9); check(parseInt(await txt('.ch-fn')) <= 6 && (await txt('.ch-warn')).includes('repeated'), `convex-hull: repeats merged (${await txt('.ch-fn')} distinct)`);
  // broken: careless scan
  await ex(10); check((await txt('.ch-warn')).includes('careless scan') && (await txt('.ch-fh')) === '4', `convex-hull: careless scan reports extra corners (${(await txt('.ch-warn')).slice(0, 80)})`);
  // my own points: triangle (-0.5,-0.5) (0.5,-0.5) (0,0.5), area 0.5
  await page.click('.ch-clear'); await page.locator('.ch-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.ch-cv').boundingBox();
  const at = (x, y) => page.mouse.click(b.x + ((x + 1.15) / 2.3) * b.width, b.y + (1 - (y + 1.15) / 2.3) * b.height);
  await at(-0.5, -0.5); await at(0.5, -0.5); await at(0, 0.5); await at(0, -0.1);
  check((await txt('.ch-fn')) === '4' && (await txt('.ch-fh')) === '3', `convex-hull: tapped 4 points, 3 corners (${await txt('.ch-fh')})`);
  const area = parseFloat(await txt('.ch-fa')); check(Math.abs(area - 0.5) < 0.03, `convex-hull: triangle area about 0.5 (${area})`);
  // calipers on a unit-ish set
  await ex(6); check((await txt('.ch-fd')) !== '0' && (await txt('.ch-fr')).includes('×'), `convex-hull: diameter and rectangle shown (${await txt('.ch-fr')})`);
  // onion layers
  await ex(5); const L = parseInt(await txt('.ch-fl')); check(L >= 5, `convex-hull: onion layers counted (${L})`);
  // simulation vs theory
  await page.selectOption('.ch-kind', 'square'); await page.fill('.ch-n', '1000'); await page.dispatchEvent('.ch-n', 'change'); await page.waitForTimeout(300);
  await page.click('.ch-sim'); const so = await txt('.ch-simout'); const mean = parseFloat(so.match(/: ([\d.]+) corners/)?.[1]);
  check(mean > 14 && mean < 24, `convex-hull: mean hull size for 1,000 square points is near (8/3) ln n = 18.4 (${so.slice(0, 90)})`);
  // floating point
  await page.click('.ch-kett'); const ko = await txt('.ch-kout'); const wrong = parseInt(ko.match(/gets ([\d,]+) of/)?.[1].replace(/,/g, ''));
  check(wrong > 500 && ko.includes('16,384'), `convex-hull: floating-point test finds wrong signs (${ko.slice(0, 80)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ch-png')]); check(dl.suggestedFilename().endsWith('.png'), 'convex-hull: PNG downloads');
  // bad input
  await page.fill('.ch-n', 'abc'); await page.dispatchEvent('.ch-n', 'change'); check(!(await txt('.ch')).includes('NaN'), 'convex-hull: bad count gives no NaN');
};
