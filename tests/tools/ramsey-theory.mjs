// #T1808 Ramsey theory
export const path = '/science/ramsey-theory/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/ramsey-theory/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.rt ${s}`)) || '').trim();
  const ex = async (label) => { await page.selectOption('.rt .rt-ex', { label }); await page.waitForTimeout(700); };
  const vtx = async (i, n) => { await page.locator('.rt .rt-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.rt .rt-cv').boundingBox(), W = bb.width, r = W / 2 - 28 * (W / bb.width); return [bb.x + W / 2 + r * Math.cos((2 * Math.PI * i) / n - Math.PI / 2), bb.y + W / 2 + r * Math.sin((2 * Math.PI * i) / n - Math.PI / 2)]; };
  const tap = async (a, b, n) => { for (const v of [a, b]) { const [x, y] = await vtx(v, n); await page.mouse.click(x, y); await page.waitForTimeout(80); } };
  // pentagon
  check((await txt('.rt-out')).includes('R(3,3) > 5') && (await txt('.rt-out')).includes('Only 12 of the 1,024') && (await txt('.rt-facts')).includes('Red K30'), `ramsey-theory: pentagon colouring of K5 has no single-colour triangle (${(await txt('.rt-out')).slice(0, 100)})`);
  // tapping two points cycles the colour of that line (the pentagon line 1-2 is red -> blue)
  await tap(0, 1, 5); check(await page.evaluate(() => window.__rt.col[0][1]) === 2, 'ramsey-theory: tapping points 1 and 2 turns the red line blue');
  await tap(0, 1, 5); check(await page.evaluate(() => window.__rt.col[0][1]) === 0, 'ramsey-theory: a third tap clears the line');
  // K6 random: a triangle is certain
  await ex('K6, random colouring: a single-colour triangle always appears');
  check((await txt('.rt-out')).includes('certain once every line is coloured: R(3,3) = 6') && /Found \d+ red and \d+ blue/.test(await txt('.rt-out')), 'ramsey-theory: K6 always has a single-colour triangle');
  const g = (await txt('.rt-facts')).match(/Triangles by Goodman(\d+)/)?.[1], rb = (await txt('.rt-facts')).match(/Red K3(\d+)Blue K3(\d+)/);
  check(g && rb && Number(g) === Number(rb[1]) + Number(rb[2]) && Number(g) >= 2, `ramsey-theory: Goodman's count ${g} equals red + blue triangles ${rb?.[1]} + ${rb?.[2]}, at least 2`);
  // Paley 17
  await ex('Paley graph on 17 points: no single-colour K4');
  check((await txt('.rt-out')).includes('R(4,4) > 17') && (await txt('.rt-facts')).includes('Red K40') && (await txt('.rt-facts')).includes('68 / 68'), `ramsey-theory: Paley 17 has no K4 and 68 red / 68 blue lines (${(await txt('.rt-facts')).slice(0, 60)})`);
  await page.selectOption('.rt .rt-s', '3'); await page.waitForTimeout(300); check((await txt('.rt-facts')).includes('Red K368'), 'ramsey-theory: Paley 17 has 68 red triangles');
  await ex('Broken: a random colouring of K17 is full of single-colour K4s');
  check(/Found \d+ red and \d+ blue/.test(await txt('.rt-out')), 'ramsey-theory: random K17 has single-colour K4s');
  // circulant on K5 and input checks
  await page.fill('.rt .rt-n', '40'); await page.waitForTimeout(600); check((await txt('.rt-err')).includes('between 3 and 17') && !(await page.textContent('.rt')).includes('NaN'), `ramsey-theory: n = 40 is kept in range with a message (${await txt('.rt-err')} / ${(await page.textContent('.rt')).includes('NaN')})`);
  await page.fill('.rt .rt-n', '5'); await page.waitForTimeout(600); await page.fill('.rt .rt-dist', '9'); await page.click('.rt .rt-circ'); check((await txt('.rt-err')).includes('Type distances'), 'ramsey-theory: a bad distance gives a message');
  await page.fill('.rt .rt-dist', '2'); await page.click('.rt .rt-circ'); await page.selectOption('.rt .rt-s', '3'); check((await txt('.rt-out')).includes('R(3,3) > 5'), 'ramsey-theory: circulant distance 2 is the pentagram, also triangle-free');
  // Sim
  await ex('Play Sim against the computer');
  await tap(0, 1, 6); await page.waitForTimeout(1200);
  const m1 = await page.evaluate(() => [window.__rt.sMe, window.__rt.sCpu]); check(m1[0] === 1 && m1[1] !== 0 && (m1[1] & 1) === 0, `ramsey-theory: Sim: I claimed a line and the computer replied (${m1})`);
  await page.click('.rt .rt-hint'); check((await txt('.rt-read')).includes('No winning move') || (await txt('.rt-read')).includes('Highlighted'), `ramsey-theory: Hint answers (${await txt('.rt-read')})`);
  for (let g2 = 0; g2 < 15; g2++) { if (/lose|win/.test(await txt('.rt-out'))) break; const used = await page.evaluate(() => window.__rt.sMe | window.__rt.sCpu); let done = false; for (let a = 0; a < 6 && !done; a++) for (let b = a + 1; b < 6 && !done; b++) { const e = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]].findIndex(([x, y]) => x === a && y === b); if (!((used >> e) & 1)) { await tap(a, b, 6); done = true; } } await page.waitForTimeout(800); }
  check(/lose|win/.test(await txt('.rt-out')), `ramsey-theory: the Sim game ends with a result (${await txt('.rt-out')})`);
  // known numbers
  await ex('Table of known Ramsey numbers');
  check((await txt('.rt-tab')).includes('R(4, 4)') && (await txt('.rt-tab')).includes('18') && (await txt('.rt-out')).includes('Radziszowski') && (await txt('.rt-out')).includes('2026-12-08'), 'ramsey-theory: the table lists R(4,4) = 18 and cites the survey with a date');
  await ex('Broken: exact search for R(5,5) is hopeless'); check((await txt('.rt-facts')).includes('× 10^271') && (await txt('.rt-why')).includes('2^903'), 'ramsey-theory: K43 has 2^903 about 10^271 colourings');
  // Schur and vdW
  await ex('Schur: colour 1 to 13 in 3 colours with no x + y = z');
  check((await txt('.rt-out')).includes('Found a colouring') && (await page.locator('.rt .rt-num').count()) === 13, 'ramsey-theory: Schur S(3) = 13 colouring found for 1..13');
  await page.fill('.rt .rt-nn', '14'); await page.waitForTimeout(800); check((await txt('.rt-out')).includes('No such colouring exists'), 'ramsey-theory: 1..14 in 3 colours is proven impossible');
  await ex('van der Waerden: colour 1 to 8 with no 3-term progression'); check((await txt('.rt-out')).includes('Found a colouring'), 'ramsey-theory: 8 numbers can avoid a 3-term progression');
  await page.fill('.rt .rt-nn', '9'); await page.waitForTimeout(800); check((await txt('.rt-out')).includes('No such colouring exists'), 'ramsey-theory: W(2,3) = 9: 9 numbers cannot');
  await page.fill('.rt .rt-k', '9'); await page.waitForTimeout(600); check((await txt('.rt-err')).includes('Colours 2 to 5'), 'ramsey-theory: 9 colours gives a message');
  await ex('Broken: Schur 1 to 45 in 4 colours runs out of search time');
  await page.waitForFunction(() => /budget|No such/.test(document.querySelector('.rt-out').textContent), null, { timeout: 40000 }); check((await txt('.rt-out')).includes('not a proof'), `ramsey-theory: S(4) search says it is not a proof (${(await txt('.rt-out')).slice(0, 90)})`);
  // pigeonhole
  await ex('Pigeonhole: 10 numbers hide a rising or falling run of 4');
  check((await txt('.rt-out')).includes('⌈10/3⌉ = 4') && (await txt('.rt-facts')).includes('Guaranteed monotone run4'), 'ramsey-theory: 10 items in 3 boxes gives 4; 10 numbers guarantee a run of 4');
  const runs = (await txt('.rt-facts')).match(/Found(\d+) up, (\d+) down/); check(Math.max(+runs[1], +runs[2]) >= 4, `ramsey-theory: the random list has a run of at least 4 (${runs[0]})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rt .rt-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'ramsey-theory: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'ramsey-theory: fits 375 px');
  await ex('Paley graph on 17 points: no single-colour K4'); await page.locator('.rt .rt-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/h3/') + 'ramsey-theory-375.png' });
};
